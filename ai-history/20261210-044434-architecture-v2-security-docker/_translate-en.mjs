import fs from 'node:fs';

const dir = 'ai-history/20261210-044434-architecture-v2-security-docker';
const path = `${dir}/20261210-044434-architecture-v2-security-docker.en.md`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function myMemory(q) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=pt-BR|en-US`;
  for (let attempt = 0; attempt < 12; attempt++) {
    const res = await fetch(url);
    if (res.status === 429) {
      await sleep(8000 * (attempt + 1));
      continue;
    }
    if (!res.ok) break;
    const json = await res.json();
    const out = json?.responseData?.translatedText;
    if (out) return out;
    break;
  }
  return null;
}

async function libreTranslate(q) {
  const body = JSON.stringify({ q, source: 'pt', target: 'en', format: 'text' });
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch('https://libretranslate.com/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });
      if (res.ok) {
        const j = await res.json();
        if (j.translatedText) return j.translatedText;
      }
    } catch {
      /* ignore */
    }
    await sleep(5000 * (attempt + 1));
  }
  return null;
}

async function translate(text) {
  const q = text.trim();
  if (!q) return q;
  const max = 420;
  if (q.length <= max) return translateChunk(q);
  const sentences = q.split(/(?<=[.!?])\s+/);
  const parts = [];
  let buf = '';
  for (const s of sentences) {
    if ((buf + s).length > max && buf) {
      parts.push(await translateChunk(buf));
      buf = s;
      await sleep(6000);
    } else buf = buf ? `${buf} ${s}` : s;
  }
  if (buf) parts.push(await translateChunk(buf));
  return parts.join(' ');
}

async function translateChunk(q) {
  const en = (await myMemory(q)) ?? (await libreTranslate(q));
  if (!en) throw new Error(`translate failed: ${q.slice(0, 60)}…`);
  return en;
}

let md = fs.readFileSync(path, 'utf8');
const re = /<!-- i18n:pt -->\n([\s\S]*?)\n<!-- \/i18n:pt -->/g;
const matches = [...md.matchAll(re)];
if (!matches.length) {
  md = md.replace(
    '- Paragraphs wrapped in `<!-- i18n:pt -->` must be translated to English and unwrapped before the export is complete.\n',
    '',
  );
  fs.writeFileSync(path, md);
  console.log('No i18n blocks left.');
  process.exit(0);
}

let n = 0;
for (const m of matches) {
  n++;
  console.error(`[${n}/${matches.length}] ${m[1].slice(0, 50)}…`);
  const en = await translate(m[1]);
  md = md.replace(m[0], en);
  fs.writeFileSync(path, md);
  await sleep(6000);
}
md = md.replace(
  '- Paragraphs wrapped in `<!-- i18n:pt -->` must be translated to English and unwrapped before the export is complete.\n',
  '',
);
fs.writeFileSync(path, md);
console.log(`Updated ${path} (${matches.length} blocks)`);