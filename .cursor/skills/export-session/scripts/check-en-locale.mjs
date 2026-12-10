#!/usr/bin/env node
// Falha se .en.md ainda tiver marcadores de tradução ou parágrafos claramente em português
// (fora de <details>, fences e cabeçalhos).

import fs from 'node:fs';
import path from 'node:path';
import { detectLang, splitProseParagraphs } from './locale-detect.mjs';

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--dir') args.dir = argv[++i];
    else if (argv[i] === '--file') args.file = argv[++i];
    else throw new Error(`Argumento desconhecido: ${argv[i]}`);
  }
  return args;
}

function resolveEnFile(args) {
  if (args.file) return path.resolve(args.file);
  if (!args.dir) throw new Error('Passe --dir <pasta-da-sessão> ou --file <caminho.en.md>');
  const dir = path.resolve(args.dir);
  const meta = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
  return path.join(dir, `${meta.basename}.en.md`);
}

function proseOutsideDetails(md) {
  const chunks = [];
  const re = /<details>[\s\S]*?<\/details>/g;
  let last = 0;
  let m;
  while ((m = re.exec(md))) {
    chunks.push(md.slice(last, m.index));
    last = m.index + m[0].length;
  }
  chunks.push(md.slice(last));
  return chunks.join('\n');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const file = resolveEnFile(args);
  if (!fs.existsSync(file)) {
    console.error(`Arquivo não encontrado: ${file}`);
    process.exit(1);
  }
  const md = fs.readFileSync(file, 'utf8');
  const problems = [];

  if (/<!--\s*i18n:pt\s*-->/.test(md)) {
    problems.push('Marcadores <!-- i18n:pt --> ainda presentes (traduza e remova).');
  }

  const body = proseOutsideDetails(md);
  const inFence = { active: false };
  for (const line of body.split('\n')) {
    if (line.startsWith('```')) {
      inFence.active = !inFence.active;
      continue;
    }
    if (inFence.active) continue;
    if (/^#{1,6}\s/.test(line)) continue;
    if (!line.trim()) continue;
    if (line.startsWith('- ') && line.includes('`')) continue;
    if (line.startsWith('|')) continue;
    if (/\[[^\]]+\]\([^)]+\.pt-BR\.md\)/.test(line)) continue;
  }

  for (const para of splitProseParagraphs(proseOutsideDetails(md))) {
    if (para.includes('```') || para.startsWith('#')) continue;
    const lang = detectLang(para);
    if (lang === 'pt') {
      problems.push(`Parágrafo em português: ${para.slice(0, 100)}${para.length > 100 ? '…' : ''}`);
    }
  }

  const unique = [...new Set(problems)];
  if (unique.length) {
    console.error(`check-en-locale: ${unique.length} problema(s) em ${file}\n`);
    for (const p of unique.slice(0, 40)) console.error(`- ${p}`);
    if (unique.length > 40) console.error(`… e mais ${unique.length - 40}`);
    process.exit(1);
  }
  console.log(`OK: ${file}`);
}

main();