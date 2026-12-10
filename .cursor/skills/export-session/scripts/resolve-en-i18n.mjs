#!/usr/bin/env node
// Traduz blocos <!-- i18n:pt -->...<!-- /i18n:pt --> no .en.md (rascunho automático; revisar termos técnicos).

import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dir') args.dir = argv[++i];
    else if (argv[i] === '--file') args.file = argv[++i];
    else if (argv[i] === '--dry-run') args.dryRun = true;
    else throw new Error(`Argumento desconhecido: ${argv[i]}`);
  }
  return args;
}

function resolveEnFile(args) {
  if (args.file) return path.resolve(args.file);
  if (!args.dir) throw new Error('Passe --dir ou --file');
  const meta = JSON.parse(fs.readFileSync(path.join(path.resolve(args.dir), 'meta.json'), 'utf8'));
  return path.join(path.resolve(args.dir), `${meta.basename}.en.md`);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function translateChunk(text) {
  const q = text.trim();
  if (!q) return q;
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=pt-BR|en-US`;
  for (let attempt = 0; attempt < 20; attempt++) {
    const res = await fetch(url);
    if (res.status === 429) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
    const json = await res.json();
    const out = json?.responseData?.translatedText;
    if (!out) throw new Error(`MyMemory sem resposta para: ${q.slice(0, 60)}…`);
    return out;
  }
  throw new Error(`MyMemory rate limit após retries: ${q.slice(0, 60)}…`);
}

async function translateParagraph(text) {
  const max = 480;
  if (text.length <= max) return translateChunk(text);
  const sentences = text.split(/(?<=[.!?])\s+/);
  const parts = [];
  let buf = '';
  for (const s of sentences) {
    if ((buf + s).length > max && buf) {
      parts.push(await translateChunk(buf));
      buf = s;
    } else buf = buf ? `${buf} ${s}` : s;
  }
  if (buf) parts.push(await translateChunk(buf));
  return parts.join(' ');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const file = resolveEnFile(args);
  let md = fs.readFileSync(file, 'utf8');
  const re = /<!-- i18n:pt -->\n([\s\S]*?)\n<!-- \/i18n:pt -->/g;
  const matches = [...md.matchAll(re)];
  if (!matches.length) {
    console.log('Nenhum bloco i18n:pt.');
    return;
  }
  let n = 0;
  for (const m of matches) {
    n++;
    const pt = m[1];
    console.error(`[${n}/${matches.length}] ${pt.slice(0, 70)}…`);
    const en = args.dryRun ? `[EN] ${pt}` : await translateParagraph(pt);
    md = md.replace(m[0], en);
    if (!args.dryRun) fs.writeFileSync(file, md);
    await sleep(4000);
  }
  md = md.replace(
    '- Paragraphs wrapped in `<!-- i18n:pt -->` must be translated to English and unwrapped before the export is complete.\n',
    '',
  );
  if (!args.dryRun) fs.writeFileSync(file, md);
  console.log(args.dryRun ? 'dry-run ok' : `Atualizado: ${file} (${matches.length} blocos)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});