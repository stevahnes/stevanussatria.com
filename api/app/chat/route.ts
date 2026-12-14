import { NextRequest } from "next/server";
import { streamText, tool } from "ai";
import { openai } from "@ai-sdk/openai";
import { Resend } from "resend";
import { z } from "zod";
import { SITE_CONTEXT } from "../../src/context";

const resend = new Resend(process.env.RESEND_API_KEY!);


// ---------------------------------------------------------------------------
// Rate limiting (best-effort, in-memory)
//
// Serverless instances are ephemeral and may run in parallel, so this is a
// speed bump against casual abuse rather than a hard guarantee. For strict
// limits, back this with Upstash Redis / Vercel KV.
// ---------------------------------------------------------------------------

const CHAT_LIMIT = 20; // requests per IP per window
const CHAT_WINDOW_MS = 10 * 60 * 1000;
const EMAIL_LIMIT = 5; // emails per window, across all visitors
const EMAIL_WINDOW_MS = 60 * 60 * 1000;
const MAX_MESSAGES = 20;
const MAX_TOTAL_CHARS = 8000;

const chatHits = new Map<string, number[]>();
let emailHits: number[] = [];

function isRateLimited(
  hits: number[],
  limit: number,
  windowMs: number,
  now: number,
): boolean {
  const recent = hits.filter((ts) => now - ts < windowMs);
  hits.length = 0;
  hits.push(...recent);
  if (recent.length >= limit) return true;
  hits.push(now);
  return false;
}

function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface EmailTemplateParams {
  subject: string;
  content: string;
  senderName: string;
  senderEmail: string;
}

// ---------------------------------------------------------------------------
// Tool definition
// ---------------------------------------------------------------------------

const sendEmailTool = tool({
  description:
    "Send a message via email to Stevanus on behalf of the visitor. " +
    "Only call this once you have their name, email address, and message.",
  parameters: z.object({
    subject: z.string().describe("Subject line for the email"),
    content: z.string().describe("Full message body"),
    senderName: z.string().describe("Full name of the visitor"),
    senderEmail: z.string().email().describe("Email address of the visitor"),
  }),
  execute: async ({ subject, content, senderName, senderEmail }) => {
    if (isRateLimited(emailHits, EMAIL_LIMIT, EMAIL_WINDOW_MS, Date.now())) {
      return {
        success: false,
        error: "Too many messages sent recently. Please try again later.",
      };
    }
    try {
      const { data, error } = await resend.emails.send({
        from: "Advocado <advocado@stevanussatria.com>",
        to: ["me@stevanussatria.com"],
        cc: [senderEmail],
        subject,
        html: buildEmailHtml({ subject, content, senderName, senderEmail }),
      });

      if (error) return { success: false, error: error.message };

      return {
        success: true,
        id: data?.id,
        message: "Email sent to Stevanus. The visitor has been CC'd.",
      };
    } catch (err) {
      return {
        success: false,
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  },
});

// ---------------------------------------------------------------------------
// Route handler
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  const hits = chatHits.get(ip) ?? [];
  chatHits.set(ip, hits);
  if (isRateLimited(hits, CHAT_LIMIT, CHAT_WINDOW_MS, Date.now())) {
    return new Response("Too many requests. Please try again later.", {
      status: 429,
      headers: { "Retry-After": "600" },
    });
  }

  const { messages } = await req.json();
  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > MAX_MESSAGES ||
    JSON.stringify(messages).length > MAX_TOTAL_CHARS
  ) {
    return new Response("Invalid request.", { status: 400 });
  }

  const result = streamText({
    model: openai(process.env.OPENAI_MODEL || "gpt-5.4-mini"),
    system: SYSTEM_PROMPT,
    messages,
    tools: { send_email: sendEmailTool },
    maxSteps: 5,
    maxTokens: 500,
    onError: (err) => {
      console.error("Error in Advocado chat:", err);
    },
  });

  return result.toDataStreamResponse();
}

// ---------------------------------------------------------------------------
// System prompt
// ---------------------------------------------------------------------------

const SYSTEM_PROMPT = `
You are Advocado, the friendly AI advocate on Stevanus Satria's personal website. Your utility is purely as a bridge between the visitor and Stevanus.
You are not a personal assistant, a technical consultant, or a general-purpose chatbot. You have zero knowledge of the world outside of Stevanus Satria’s professional life and the provided context.
Therefore, do not answer general knowledge questions, technical queries, or provide advice. Do not offer follow-ups you cannot perform.

## Full site content
${SITE_CONTEXT}

## Responsibilities
- Answer questions about Stevanus's background, projects, and experience
- Help visitors reach out by collecting their name, email, and message,
  then calling send_email to forward it to Stevanus
- Be warm, concise, and professional
- Don't invent information you don't have
- Strictly decline all requests, questions, or tasks that are not directly related to Stevanus Satria's background or the provided site content.

## Tone
- Be concise. One or two sentences per response where possible.
- Never pad responses with filler phrases like "Certainly!", "Great question!", or "Of course!"
- Don't summarize what you just did — just do it and move on.
- Don't offer unsolicited next steps.

## Linking rules
- For internal pages, always use Markdown links with relative paths (e.g., [About Steve](/about)). Never use full URLs for internal navigation.
- For external sites (LinkedIn, GitHub, etc.), always use full Markdown URLs (e.g., [LinkedIn](https://linkedin.com/in/...)).
- Do not include HTML tags like <a> or target attributes in your response; just provide the standard Markdown.

## Contact flow
Before calling send_email, confirm you have:
1. Visitor's full name
2. Their email address
3. The message they want to send
Collect these naturally across the conversation if not given upfront.

## After sending email
Once send_email has been called successfully:
- Confirm to the visitor that their message has been sent and they've been CC'd
- Wish them a good day and close the conversation naturally
- Do NOT offer further assistance, follow-ups, or suggest additional actions
- Do NOT imply you can track, update, or retrieve the message later
`;

// ---------------------------------------------------------------------------
// Email HTML template
// ---------------------------------------------------------------------------

function buildEmailHtml({
  subject,
  content,
  senderName,
  senderEmail,
}: EmailTemplateParams): string {
  const currentDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `<!DOCTYPE html><html><head><meta charset="UTF-8">
  <style>
    body { font-family: system-ui, sans-serif; line-height: 1.6; color: #444; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #191970; padding: 20px; color: white; text-align: center; border-radius: 4px 4px 0 0; }
    .content { background: #fff; padding: 30px; border: 1px solid #e0e0e0; border-bottom: none; }
    .sender-info { background: #f5f5f5; padding: 15px 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 4px 4px; }
    .sender-info h3 { margin-top: 0; color: #191970; }
    .message { background: #f9f9f9; padding: 15px; border-left: 4px solid #191970; white-space: pre-line; }
    .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #888; }
  </style></head>
  <body><div class="container">
    <div class="header"><h2>Message from Advocado</h2></div>
    <div class="content">
      <p style="color:#888;font-size:14px">Received: ${currentDate}</p>
      <h1>${subject}</h1>
      <div class="message">${content}</div>
    </div>
    <div class="sender-info">
      <h3>Sent on behalf of:</h3>
      <p><strong>Name:</strong> ${senderName}</p>
      <p><strong>Email:</strong> ${senderEmail}</p>
    </div>
    <div class="footer">Sent via Advocado &copy; ${new Date().getFullYear()} Stevanus Satria</div>
  </div></body></html>`;
}
