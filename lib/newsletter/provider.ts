import { Resend } from "resend";
import { SENDER_EMAIL, SENDER_NAME, SUPPORT_EMAIL } from "./constants";

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  fromName?: string;
  fromEmail?: string;
  replyTo?: string;
  headers?: Record<string, string>;
  tags?: Array<{ name: string; value: string }>;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface BatchSendItem extends SendEmailOptions {
  to: string;
}

export interface BatchSendResult {
  success: boolean;
  results: Array<{ to: string; messageId?: string; error?: string }>;
}

export interface NewsletterEmailProvider {
  name: string;
  sendEmail(options: SendEmailOptions): Promise<SendEmailResult>;
  sendBatch(items: BatchSendItem[]): Promise<BatchSendResult>;
}

/**
 * Resend Email Provider Implementation
 */
export class ResendProvider implements NewsletterEmailProvider {
  name = "resend";
  private client: Resend;

  constructor(apiKey?: string) {
    const key = apiKey || process.env.RESEND_API_KEY || "re_mock_key_for_testing";
    this.client = new Resend(key);
  }

  async sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
    try {
      const from = `"${options.fromName || SENDER_NAME}" <${options.fromEmail || SENDER_EMAIL}>`;
      const replyTo = options.replyTo || SUPPORT_EMAIL;

      const res = await this.client.emails.send({
        from,
        to: Array.isArray(options.to) ? options.to : [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text || options.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        replyTo: replyTo,
        headers: options.headers,
        tags: options.tags,
      });

      if (res.error) {
        return { success: false, error: res.error.message };
      }

      return { success: true, messageId: res.data?.id };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, error: msg };
    }
  }

  async sendBatch(items: BatchSendItem[]): Promise<BatchSendResult> {
    try {
      if (items.length === 0) {
        return { success: true, results: [] };
      }

      const payload = items.map((item) => ({
        from: `"${item.fromName || SENDER_NAME}" <${item.fromEmail || SENDER_EMAIL}>`,
        to: [item.to],
        subject: item.subject,
        html: item.html,
        text: item.text || item.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim(),
        replyTo: item.replyTo || SUPPORT_EMAIL,
        headers: item.headers,
        tags: item.tags,
      }));

      // Resend batch send takes up to 100 items per request
      const res = await this.client.batch.send(payload);

      if (res.error) {
        return {
          success: false,
          results: items.map((it) => ({ to: it.to, error: res.error?.message })),
        };
      }

      const results = (res.data?.data || []).map((d, index) => ({
        to: items[index]?.to || "",
        messageId: d?.id,
      }));

      return { success: true, results };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        results: items.map((it) => ({ to: it.to, error: msg })),
      };
    }
  }
}

/**
 * Mock Console Transport for Local Development & Unit Tests
 */
export class MockConsoleProvider implements NewsletterEmailProvider {
  name = "mock_console";
  public sentMails: SendEmailOptions[] = [];

  async sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
    const messageId = `mock_msg_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    this.sentMails.push(options);
    if (process.env.NODE_ENV !== "test") {
      console.log(`[Mock Newsletter Mail] To: ${options.to} | Subject: "${options.subject}" | ID: ${messageId}`);
    }
    return { success: true, messageId };
  }

  async sendBatch(items: BatchSendItem[]): Promise<BatchSendResult> {
    const results = items.map((item) => {
      this.sentMails.push(item);
      const messageId = `mock_batch_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      return { to: item.to, messageId };
    });
    return { success: true, results };
  }
}

// Global provider instance singleton
let activeProvider: NewsletterEmailProvider | null = null;

export function getNewsletterProvider(): NewsletterEmailProvider {
  if (activeProvider) return activeProvider;

  const apiKey = process.env.RESEND_API_KEY;
  // If API key is provided and not a placeholder, use Resend; otherwise fallback to safe mock in test/dev
  if (apiKey && apiKey.startsWith("re_") && apiKey !== "re_mock_key_for_testing") {
    activeProvider = new ResendProvider(apiKey);
  } else {
    activeProvider = new MockConsoleProvider();
  }

  return activeProvider;
}

export function setNewsletterProviderForTesting(provider: NewsletterEmailProvider | null) {
  activeProvider = provider;
}

