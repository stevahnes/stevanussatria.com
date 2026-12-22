import { NextRequest } from "next/server";
import { streamText, tool, type CoreMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { Resend } from "resend";
import { z } from "zod";
import { SITE_CONTEXT } from "../../src/context";
import { buildSystemPrompt } from "../../src/prompt";
import {
  CHAT_LIMIT,
  CHAT_WINDOW_MS,
  CONTINUATION_LIMIT,
  clientIpFromHeaders,
  createSendEmailExecutor,
  isContinuationRequest,
  isRateLimited,
  isValidMessages,
} from "../../src/chat";
import { clientTools } from "../../src/tools";

const resend = new Resend(process.env.RESEND_API_KEY!);

// Rate limiting is best-effort and in-memory: serverless instances are
// ephemeral and may run in parallel, so this is a speed bump against casual
// abuse rather than a hard guarantee. For strict limits, back this with
// Upstash Redis / Vercel KV.
const chatHits = new Map<string, number[]>();
const continuationHits = new Map<string, number[]>();
const emailHits: number[] = [];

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
  execute: createSendEmailExecutor({
    hits: emailHits,
    send: (payload) => resend.emails.send(payload),
  }),
});

export async function POST(req: NextRequest) {
  const body: unknown = await req.json().catch(() => null);
  const continuation = isContinuationRequest(body);
  const ip = clientIpFromHeaders(req.headers);
  // Count visitor-initiated turns against CHAT_LIMIT; tool-result
  // continuations of the same turn get their own higher cap.
  const hitsMap = continuation ? continuationHits : chatHits;
  const hits = hitsMap.get(ip) ?? [];
  hitsMap.set(ip, hits);
  const limit = continuation ? CONTINUATION_LIMIT : CHAT_LIMIT;
  if (isRateLimited(hits, limit, CHAT_WINDOW_MS, Date.now())) {
    return new Response("Too many requests. Please try again later.", {
      status: 429,
      headers: { "Retry-After": "600" },
    });
  }

  const messages = (body as { messages?: unknown } | null)?.messages;
  if (!isValidMessages(messages)) {
    return new Response("Invalid request.", { status: 400 });
  }

  const result = streamText({
    model: openai(process.env.OPENAI_MODEL || "gpt-5.4-mini"),
    system: buildSystemPrompt(SITE_CONTEXT),
    messages: messages as CoreMessage[],
    tools: { send_email: sendEmailTool, ...clientTools },
    maxSteps: 5,
    maxTokens: 500,
    onError: (err) => {
      console.error("Error in Advocado chat:", err);
    },
  });

  return result.toDataStreamResponse();
}
