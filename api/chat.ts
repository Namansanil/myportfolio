import Anthropic from '@anthropic-ai/sdk';
import { buildTwinSystemPrompt, TWIN_LIMITS } from '../src/data/twin.js';

/**
 * POST /api/chat — the portfolio's AI twin.
 * Streams newline-delimited JSON events to the browser:
 *   {"t":"delta","text":"…"}  {"t":"done","stop":"end_turn"}  {"t":"error","code":"…"}
 * Needs ANTHROPIC_API_KEY in the environment (Vercel → Settings → Environment Variables).
 */

const MODEL = 'claude-opus-5-5';
const SYSTEM_PROMPT = buildTwinSystemPrompt();

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

type Validated = { ok: true; messages: ChatMessage[] } | { ok: false; error: string };

export function validateMessages(body: unknown): Validated {
  if (!body || typeof body !== 'object' || !Array.isArray((body as { messages?: unknown }).messages)) {
    return { ok: false, error: 'messages must be an array' };
  }
  const raw = (body as { messages: unknown[] }).messages;
  if (raw.length === 0) return { ok: false, error: 'messages is empty' };

  const messages: ChatMessage[] = [];
  for (const m of raw) {
    if (!m || typeof m !== 'object') return { ok: false, error: 'bad message' };
    const { role, content } = m as { role?: unknown; content?: unknown };
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') return { ok: false, error: 'bad message' };
    const text = content.trim();
    if (!text) continue;
    if (role === 'user' && text.length > TWIN_LIMITS.maxMessageChars) return { ok: false, error: 'message too long' };
    messages.push({ role, content: role === 'assistant' ? text.slice(0, 4000) : text });
  }

  // Keep the most recent turns, and make sure the conversation starts and ends with the visitor.
  let recent = messages.slice(-TWIN_LIMITS.maxTurns * 2);
  while (recent.length && recent[0].role !== 'user') recent = recent.slice(1);
  if (!recent.length || recent[recent.length - 1].role !== 'user') return { ok: false, error: 'last message must be from the user' };
  return { ok: true, messages: recent };
}

// Best-effort, per-instance rate limit (serverless instances don't share memory).
const hits = new Map<string, number[]>();
function rateLimited(ip: string, now = Date.now()): boolean {
  const windowMs = 60_000;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 10 * windowMs);
  const lastMinute = list.filter((t) => now - t < windowMs).length;
  if (lastMinute >= 8 || list.length >= 40) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && host && new URL(origin).host !== host) return json({ error: 'forbidden' }, 403);

  if (!process.env.ANTHROPIC_API_KEY) return json({ error: 'offline' }, 503);

  const ip = (request.headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  if (rateLimited(ip)) return json({ error: 'rate_limited' }, 429);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid json' }, 400);
  }
  const v = validateMessages(body);
  if (!v.ok) return json({ error: v.error }, 400);

  const client = new Anthropic();
  const encoder = new TextEncoder();
  const send = (controller: ReadableStreamDefaultController<Uint8Array>, event: Record<string, unknown>) =>
    controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        const response = client.beta.messages.stream(
          {
            model: MODEL,
            max_tokens: 1024,
            betas: ['server-side-fallback-2026-07-01'],
            fallbacks: 'default',
            output_config: { effort: 'low' },
            system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
            messages: v.messages,
          },
          { signal: request.signal },
        );

        for await (const event of response) {
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
            send(controller, { t: 'delta', text: event.delta.text });
          }
        }
        const final = await response.finalMessage();
        send(controller, { t: 'done', stop: final.stop_reason });
      } catch (error) {
        let code = 'upstream';
        if (error instanceof Anthropic.RateLimitError) code = 'busy';
        else if (error instanceof Anthropic.AuthenticationError) code = 'offline';
        else if (error instanceof Anthropic.APIUserAbortError) code = 'aborted';
        else if (error instanceof Anthropic.APIError) code = `upstream_${error.status ?? 'error'}`;
        send(controller, { t: 'error', code });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}
