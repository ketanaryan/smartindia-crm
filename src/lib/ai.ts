import Anthropic from '@anthropic-ai/sdk';

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');

export function isAiConfigured() {
  return Boolean(
    process.env.GEMINI_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_API_KEY ||
      process.env.ANTHROPIC_AUTH_TOKEN
  );
}

export class AiUnavailableError extends Error {}

function stripAdditionalProperties(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(stripAdditionalProperties);
  }
  if (node && typeof node === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (k === 'additionalProperties') continue;
      out[k] = stripAdditionalProperties(v);
    }
    return out;
  }
  return node;
}

async function askGeminiForJson<T>(options: {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  schema: Record<string, unknown>;
  maxTokens: number;
}): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY!;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = options.messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: options.system }] },
      contents,
      generationConfig: {
        responseMimeType: 'application/json',
        responseJsonSchema: stripAdditionalProperties(options.schema),
        maxOutputTokens: options.maxTokens,
      },
    }),
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    console.error('Gemini API error:', res.status, data.error?.message || data);
    throw new AiUnavailableError('The AI service is temporarily unavailable');
  }

  const text = data.candidates?.[0]?.content?.parts?.map((p: any) => p.text || '').join('') || '';
  if (!text) {
    throw new AiUnavailableError('The model returned an empty response');
  }

  return JSON.parse(text) as T;
}

async function askOpenAiForJson<T>(options: {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  schema: Record<string, unknown>;
  maxTokens: number;
}): Promise<T> {
  const apiKey = process.env.OPENAI_API_KEY!;
  const res = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: OPENAI_MODEL,
      max_tokens: options.maxTokens,
      messages: [
        {
          role: 'system',
          content: `${options.system}\n\nRespond ONLY with valid JSON matching this schema:\n${JSON.stringify(options.schema)}`,
        },
        ...options.messages,
      ],
      response_format: { type: 'json_object' },
    }),
  });

  const data = await res.json();
  if (!res.ok || data.error) {
    console.error('OpenAI-compatible API error:', res.status, data.error?.message || data);
    throw new AiUnavailableError('The AI service is temporarily unavailable');
  }

  const text = data.choices?.[0]?.message?.content || '';
  if (!text) {
    throw new AiUnavailableError('The model returned an empty response');
  }

  return JSON.parse(text) as T;
}

/**
 * One model call that must answer as JSON matching `schema`. The model gets no
 * tools: everything it returns is data that our own code validates and stores.
 * Supports GEMINI_API_KEY, OPENAI_API_KEY (or Groq/OpenRouter), and ANTHROPIC_API_KEY.
 */
export async function askForJson<T>(options: {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  schema: Record<string, unknown>;
  effort: 'low' | 'medium' | 'high';
  maxTokens: number;
}): Promise<T> {
  if (!isAiConfigured()) {
    throw new AiUnavailableError('No AI API key configured (set GEMINI_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY)');
  }

  try {
    if (process.env.GEMINI_API_KEY) {
      return await askGeminiForJson<T>(options);
    }

    if (process.env.OPENAI_API_KEY) {
      return await askOpenAiForJson<T>(options);
    }

    const client = new Anthropic({ timeout: 90_000, maxRetries: 1 });
    const response = await client.beta.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: options.maxTokens,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      cache_control: { type: 'ephemeral' },
      system: options.system,
      messages: options.messages,
      output_config: { effort: options.effort, format: { type: 'json_schema', schema: options.schema } },
    });

    if (response.stop_reason === 'refusal') throw new AiUnavailableError('The model declined this request');
    if (response.stop_reason === 'max_tokens') throw new AiUnavailableError('The model response was cut off');

    const text = response.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    return JSON.parse(text) as T;
  } catch (error) {
    if (error instanceof AiUnavailableError) throw error;
    if (error instanceof Anthropic.APIError) {
      console.error(`Claude API error ${error.status}: ${error.message}`);
    } else {
      console.error('AI request failed:', error);
    }
    throw new AiUnavailableError('The AI service is temporarily unavailable');
  }
}

/** Object schema with every property required, as structured outputs expect. */
export function objectSchema(properties: Record<string, unknown>) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
}
