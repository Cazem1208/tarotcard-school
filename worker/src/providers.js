// Asks the AI companies in order until one answers. Keys travel only in headers, never in an address.
import { CHAIN, LIMITS } from './config.js';

const GROQ = 'https://api.groq.com/openai/v1/chat/completions';
const gemini = model => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

async function viaGroq(model, system, messages, key, fetchImpl) {
  const body = { model, messages: [{ role: 'system', content: system }, ...messages], max_tokens: LIMITS.maxTokens };
  if (model.startsWith('openai/gpt-oss')) body.reasoning_effort = 'low'; // so thinking does not eat the reply's allowance
  const res = await fetchImpl(GROQ, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify(body), signal: AbortSignal.timeout(LIMITS.timeoutMs) });
  if (!res.ok) return '';
  return (await res.json())?.choices?.[0]?.message?.content ?? '';
}

async function viaGemini(model, system, messages, key, fetchImpl) {
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })),
    generationConfig: { maxOutputTokens: LIMITS.maxTokens * 4 }, // Gemini counts its thinking in this too
  };
  const res = await fetchImpl(gemini(model), { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body), signal: AbortSignal.timeout(LIMITS.timeoutMs) });
  if (!res.ok) return '';
  const parts = (await res.json())?.candidates?.[0]?.content?.parts ?? [];
  return parts.map(p => p.text ?? '').join('');
}

export async function askChain(system, messages, env, fetchImpl = fetch) {
  for (const { kind, model } of CHAIN) {
    const key = kind === 'groq' ? env.GROQ_API_KEY : env.GEMINI_API_KEY;
    if (!key) continue;
    try {
      const text = (await (kind === 'groq' ? viaGroq : viaGemini)(model, system, messages, key, fetchImpl)).trim();
      if (text) return { text, by: `${kind}:${model}` };
    } catch { /* a network error is just another reason to try the next one */ }
  }
  return null;
}
