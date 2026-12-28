// Limits and the order of AI providers. Model ids change, so they live here and nowhere else.
export const LIMITS = { perDay: 15, keep: 8, chars: 600, replyChars: 3500, timeoutMs: 20000, cards: 10, maxTokens: 1500 };

// tried in this order; any failure moves to the next one
export const CHAIN = [
  { kind: 'groq', model: 'openai/gpt-oss-120b' },
  { kind: 'groq', model: 'openai/gpt-oss-20b' },
  { kind: 'gemini', model: 'gemini-3.5-flash-lite' },
];
