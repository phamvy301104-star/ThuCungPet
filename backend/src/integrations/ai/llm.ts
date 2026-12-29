import { env } from '../../config/env.js';

export type ContentPart = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };
export interface LlmMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | ContentPart[];
}

export const llmEnabled = () => env.aiApiKey.length > 0;

/** One chat-completions call against an OpenAI-compatible endpoint. Throws on HTTP/timeout/empty answers. */
const RETRYABLE = new Set([429, 500, 502, 503, 504]);

export async function complete(messages: LlmMessage[], opts: { json?: boolean; temperature?: number; timeoutMs?: number } = {}): Promise<string> {
  const body = JSON.stringify({
    model: env.aiModel,
    messages,
    temperature: opts.temperature ?? 0.5,
    ...(opts.json ? { response_format: { type: 'json_object' } } : {}),
  });

  // Hosted models sometimes answer 503 "high demand" for a moment; one short retry hides most of those.
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${env.aiBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.aiApiKey}` },
      body,
      signal: AbortSignal.timeout(opts.timeoutMs ?? 30_000),
    });
    if (res.ok) {
      const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] };
      const text = data.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error('LLM returned an empty answer');
      return text;
    }
    if (attempt < 2 && RETRYABLE.has(res.status)) {
      await new Promise((r) => setTimeout(r, 700 * (attempt + 1)));
      continue;
    }
    // Never echo the key; the provider's error text is enough to diagnose quota/model problems.
    const detail = (await res.text().catch(() => '')).slice(0, 300);
    throw new Error(`LLM ${res.status}: ${detail}`);
  }
}
/** Parses a JSON object out of a model answer, tolerating ```json fences or surrounding prose. */
export function parseJson<T>(text: string): T {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1] ?? text;
  const start = fenced.indexOf('{');
  const end = fenced.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('No JSON object in model answer');
  return JSON.parse(fenced.slice(start, end + 1)) as T;
}
