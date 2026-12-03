import Anthropic from '@anthropic-ai/sdk';

const MODEL = process.env.ANTHROPIC_MODEL || 'claude-opus-5-5';

export function isAiConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
}

export class AiUnavailableError extends Error {}

/**
 * One model call that must answer as JSON matching `schema`. The model gets no
 * tools: everything it returns is data that our own code validates and stores.
 */
export async function askForJson<T>(options: {
  system: string;
  messages: { role: 'user' | 'assistant'; content: string }[];
  schema: Record<string, unknown>;
  effort: 'low' | 'medium' | 'high';
  maxTokens: number;
}): Promise<T> {
  if (!isAiConfigured()) throw new AiUnavailableError('ANTHROPIC_API_KEY is not set');

  const client = new Anthropic({ timeout: 90_000, maxRetries: 1 });
  try {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: options.maxTokens,
      // If a safety classifier declines a request, the API retries it on a fallback model.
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
      console.error('Claude request failed:', error);
    }
    throw new AiUnavailableError('The AI service is temporarily unavailable');
  }
}

/** Object schema with every property required, as structured outputs expect. */
export function objectSchema(properties: Record<string, unknown>) {
  return { type: 'object', properties, required: Object.keys(properties), additionalProperties: false };
}
