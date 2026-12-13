// Compares chat models on Groq and OpenRouter with real coach questions.
// Usage: node scripts/ai/compare-models.mjs   (reads GROQ_API_KEY / OPENROUTER_API_KEY from .env.local)
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../../.env.local', import.meta.url));
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim();
}

const PROVIDERS = {
  groq: { url: 'https://api.groq.com/openai/v1', key: process.env.GROQ_API_KEY },
  openrouter: { url: 'https://openrouter.ai/api/v1', key: process.env.OPENROUTER_API_KEY },
};

const groqPreferred = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'llama-3.3-70b-versatile', 'qwen/qwen3-32b', 'moonshotai/kimi-k2-instruct'];

const PROMPTS = [
  'Soy hombre, 30 años, 75 kg, 178 cm, entreno pesas 4 días. Quiero bajar grasa sin perder músculo. ¿Cuántas calorías y proteína al día?',
  'What should I eat for dinner if I have 600 kcal and 40 g of protein left today?',
];

async function list(provider) {
  const p = PROVIDERS[provider];
  const r = await fetch(`${p.url}/models`, { headers: p.key ? { Authorization: `Bearer ${p.key}` } : {} });
  const ids = (await r.json()).data.map((m) => m.id);
  if (provider === 'groq') return groqPreferred.filter((id) => ids.includes(id));
  return ids.filter((id) => id.endsWith(':free')).concat('openrouter/free');
}

async function ask(provider, model, prompt) {
  const p = PROVIDERS[provider];
  const t = Date.now();
  try {
    const r = await fetch(`${p.url}/chat/completions`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${p.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], temperature: 0.7, max_tokens: 800 }),
      signal: AbortSignal.timeout(45000),
    });
    const d = await r.json();
    const text = d.choices?.[0]?.message?.content ?? '';
    return { ok: r.ok && text.length > 40, ms: Date.now() - t, text, err: d.error?.message };
  } catch (e) {
    return { ok: false, ms: Date.now() - t, text: '', err: e.message };
  }
}

const rows = [];
for (const provider of Object.keys(PROVIDERS)) {
  if (!PROVIDERS[provider].key) { console.log(`skip ${provider}: no key`); continue; }
  for (const model of await list(provider)) {
    const res = await Promise.all(PROMPTS.map((q) => ask(provider, model, q)));
    rows.push({ provider, model, ok: res.filter((x) => x.ok).length + '/' + res.length, avgMs: Math.round(res.reduce((s, x) => s + x.ms, 0) / res.length), err: res.find((x) => x.err)?.err?.slice(0, 60) ?? '' });
    console.log(`\n=== ${provider} ${model}\n${res.map((x) => x.text.slice(0, 500)).join('\n---\n')}`);
  }
}
console.table(rows);
