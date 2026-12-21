export const CHAT_LIMIT = 20;
// Tool-result continuations are part of the same visitor turn, so they get a
// separate, higher cap instead of eating the visitor-turn budget.
export const CONTINUATION_LIMIT = 80;
export const CHAT_WINDOW_MS = 10 * 60 * 1000;
export const EMAIL_LIMIT = 5;
export const EMAIL_WINDOW_MS = 60 * 60 * 1000;
export const MAX_MESSAGES = 20;
export const MAX_TOTAL_CHARS = 8000;

export function isRateLimited(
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

export function clientIpFromHeaders(headers: {
  get(name: string): string | null;
}): string {
  const forwarded = headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export function isContinuationRequest(body: unknown): boolean {
  return (
    typeof body === "object" &&
    body !== null &&
    (body as { continuation?: unknown }).continuation === true
  );
}

export function isValidMessages(messages: unknown): boolean {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= MAX_MESSAGES &&
    JSON.stringify(messages).length <= MAX_TOTAL_CHARS
  );
}

export interface EmailTemplateParams {
  subject: string;
  content: string;
  senderName: string;
  senderEmail: string;
}

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildEmailHtml(
  { subject, content, senderName, senderEmail }: EmailTemplateParams,
  now: Date = new Date(),
): string {
  const currentDate = now.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  const safeSubject = escapeHtml(subject);
  const safeContent = escapeHtml(content);
  const safeSenderName = escapeHtml(senderName);
  const safeSenderEmail = escapeHtml(senderEmail);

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
      <h1>${safeSubject}</h1>
      <div class="message">${safeContent}</div>
    </div>
    <div class="sender-info">
      <h3>Sent on behalf of:</h3>
      <p><strong>Name:</strong> ${safeSenderName}</p>
      <p><strong>Email:</strong> ${safeSenderEmail}</p>
    </div>
    <div class="footer">Sent via Advocado &copy; ${now.getFullYear()} Stevanus Satria</div>
  </div></body></html>`;
}

export interface EmailPayload {
  from: string;
  to: string[];
  cc: string[];
  subject: string;
  html: string;
}

export interface EmailSendResult {
  data: { id: string } | null;
  error: { message: string } | null;
}

export type SendEmailResult =
  | { success: true; id: string | undefined; message: string }
  | { success: false; error: string };

export function createSendEmailExecutor(deps: {
  send: (payload: EmailPayload) => Promise<EmailSendResult>;
  hits: number[];
  now?: () => number;
}): (params: EmailTemplateParams) => Promise<SendEmailResult> {
  const now = deps.now ?? Date.now;
  return async ({ subject, content, senderName, senderEmail }) => {
    if (isRateLimited(deps.hits, EMAIL_LIMIT, EMAIL_WINDOW_MS, now())) {
      return {
        success: false,
        error: "Too many messages sent recently. Please try again later.",
      };
    }
    try {
      const { data, error } = await deps.send({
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
  };
}
