import { createLlmsResponse } from "@/lib/llms";

/**
 * /llms.txt route handler
 * Serves the authoritative, factual llms.txt content for AI search engines and agents.
 */
export async function GET() {
  return createLlmsResponse();
}

