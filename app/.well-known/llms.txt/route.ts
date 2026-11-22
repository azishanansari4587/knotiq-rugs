import { createLlmsResponse } from "@/lib/llms";

/**
 * /.well-known/llms.txt route handler
 * Serves the authoritative, factual llms.txt content for AI search engines, agents, and well-known directory crawlers.
 */
export async function GET() {
  return createLlmsResponse();
}
