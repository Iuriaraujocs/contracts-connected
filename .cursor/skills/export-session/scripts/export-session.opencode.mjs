#!/usr/bin/env node
// Exporta transcript do OpenCode para ai-history/<YYYYMMDD-HHMMSS>-<slug-en>/
//   <mesmo-nome>.pt-BR.md  +  <mesmo-nome>.en.md  +  meta.json
//
// Uso:
//   node export-session.opencode.mjs --slug <english-kebab> [--id ses_...] [--out ai-history]
//                                    [--workspace <path>] [--include-subagents]
//   node export-session.opencode.mjs --list [--workspace <path>]
//   node export-session.opencode.mjs --refresh-en "ai-history/<basename>"
//   node export-session.opencode.mjs --merge "ai-history/<basename>"
//
// Lê a sessão pela CLI (`opencode session export`), que devolve JSON.

import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { formatTextForEn } from './locale-detect.mjs';

const BIN = process.env.OPENCODE_BIN || 'opencode';

function parseArgs(argv) {
  const args = { includeSubagents: false, list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--slug') args.slug = next();
    else if (a === '--id') args.id = next();
    else if (a === '--out') args.out = next();
    else if (a === '--workspace') args.workspace = next();
    else if (a === '--include-subagents') args.includeSubagents = true;
    else if (a === '--list') args.list = true;
    else if (a === '--merge') args.merge = next();
    else if (a === '--refresh-en') args.refreshEn = next();
    else throw new Error(`Argumento desconhecido: ${a}`);
  }
  return args;
}

function opencode(args) {
  return execSync(`${BIN} ${args}`, {
    encoding: 'utf8',
    maxBuffer: 256 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function sameDir(a, b) {
  return path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();
}

function listSessions(workspace) {
  const raw = opencode('session list --max-count 200 --format json');
  const list = JSON.parse(raw);
  return list
    .filter((s) => !s.directory || sameDir(s.directory, workspace))
    .map((s) => ({
      id: s.id,
      title: s.title || '',
      mtime: new Date(s.updated || s.created),
      directory: s.directory,
    }))
    .sort((a, b) => b.mtime - a.mtime);
}

function exportSession(id) {
  if (!/^ses_[A-Za-z0-9]+$/.test(id)) throw new Error(`ID de sessão inválido: ${id}`);
  return JSON.parse(opencode(`session export ${id}`));
}

const SECRET_PATTERNS = [
  /\bghp_[A-Za-z0-9]{36}\b/g,
  /\bgho_[A-Za-z0-9]{36}\b/g,
  /\bgithub_pat_[A-Za-z0-9_]{22,}\b/g,
  /\bglpat-[A-Za-z0-9_-]{20,}\b/g,
  /\bsk-[A-Za-z0-9_-]{20,}\b/g,
  /\bAKIA[0-9A-Z]{16}\b/g,
  /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/g,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g,
];
const KEY_VALUE = /(\b(?:password|passwd|pwd|senha|secret|client[_-]?secret|api[_-]?key|access[_-]?token|auth[_-]?token|private[_-]?key)\b["']?\s*[:=]\s*["']?)([^\s"'`,;}{]{6,})/gi;

function redact(text) {
  let out = text;
  for (const re of SECRET_PATTERNS) out = out.replace(re, '[REDACTED]');
  out = out.replace(KEY_VALUE, (m, key, value) => (value.startsWith('${') ? m : `${key}[REDACTED]`));
  return out;
}

function summarizeTool(part) {
  const input = part.state?.input || part.input || {};
  const keys = ['description', 'path', 'command', 'pattern', 'glob_pattern', 'target_directory', 'toolName', 'namespace', 'url', 'query', 'prompt'];
  const bits = [];
  for (const k of keys) {
    if (input[k] === undefined || input[k] === null) continue;
    let v = typeof input[k] === 'string' ? input[k] : JSON.stringify(input[k]);
    v = v.replace(/\s+/g, ' ').trim();
    if (v.length > 160) v = `${v.slice(0, 157)}...`;
    bits.push(`${k}: ${v}`);
    if (bits.length >= 2) break;
  }
  return `- \`${part.name}\`${bits.length ? ` — ${bits.join(' · ')}` : ''}`;
}

function iso(ms) {
  return ms ? new Date(ms).toISOString() : '';
}

function renderMessages(messages) {
  const out = [];
  let n = 0;
  let lastUserBody = '';
  for (const m of messages) {
    if (m.type === 'user') {
      const body = (m.text || '').trim();
      if (!body || body === lastUserBody) continue;
      lastUserBody = body;
      n++;
      out.push({ role: 'user', seq: n, timestamp: iso(m.time?.created), blocks: [{ kind: 'text', text: body }] });
    } else if (m.type === 'assistant' && Array.isArray(m.content)) {
      const blocks = [];
      for (const part of m.content) {
        if (part.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
          blocks.push({ kind: 'text', text: part.text.trim() });
        } else if (part.type === 'tool') {
          const line = summarizeTool(part);
          const prev = blocks[blocks.length - 1];
          if (prev && prev.kind === 'tools') prev.lines.push(line);
          else blocks.push({ kind: 'tools', lines: [line] });
        }
      }
      if (!blocks.length) continue;
      out.push({ role: 'assistant', timestamp: '', blocks });
    }
  }
  return out;
}

function turnsToMarkdown(turns, lang) {
  const out = [];
  const userLabel = lang === 'pt-BR' ? 'Usuário' : 'User';
  const asstLabel = lang === 'pt-BR' ? 'Assistente' : 'Assistant';
  const toolLabel = lang === 'pt-BR' ? 'Chamadas de ferramenta' : 'Tool calls';
  for (const t of turns) {
    const title = t.role === 'user' ? `## [${t.seq}] ${userLabel}` : `### ${asstLabel}`;
    out.push(t.timestamp ? `${title} — ${t.timestamp}` : title, '');
    for (const b of t.blocks) {
      if (b.kind === 'text') {
        if (lang === 'en') out.push(formatTextForEn(b.text), '');
        else out.push(b.text, '');
      } else out.push(`<details><summary>${toolLabel}</summary>`, '', ...b.lines, '', '</details>', '');
    }
  }
  return out.join('\n');
}

function slugifyEnglish(text) {
  return (
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .split('-')
      .filter(Boolean)
      .slice(0, 8)
      .join('-') || 'session'
  );
}

function stamp(d = new Date()) {
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}

function readMeta(dir) {
  const p = path.join(dir, 'meta.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

function merge(dir) {
  const meta = readMeta(dir);
  if (!meta?.basename) throw new Error('meta.json sem basename');
  const base = meta.basename;
  const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const merged = [];
  for (const lang of ['pt-BR', 'en']) {
    const re = new RegExp(`^${escaped}\\.${lang}\\.part\\d+\\.md$`);
    const parts = fs.readdirSync(dir).filter((f) => re.test(f)).sort();
    if (!parts.length) continue;
    const content = parts.map((f) => fs.readFileSync(path.join(dir, f), 'utf8').trimEnd()).join('\n\n');
    fs.writeFileSync(path.join(dir, `${base}.${lang}.md`), `${content}\n`);
    for (const f of parts) fs.unlinkSync(path.join(dir, f));
    merged.push(`${base}.${lang}.md (${parts.length} partes)`);
  }
  console.log(merged.length ? `Mesclado: ${merged.join(', ')}` : 'Nenhuma parte encontrada.');
}

function ptBrHeader({ basename, slug, sessionId, exportedAt, enFile }) {
  return [
    `# Sessão: ${slug}`,
    '',
    `- Exportado em: ${exportedAt}`,
    `- ID da sessão: \`${sessionId}\``,
    `- Diretório: \`${basename}\``,
    `- [English](${enFile})`,
    '- Transcript do OpenCode: resultados de ferramentas e raciocínio do modelo não entram; chamadas aparecem como resumo de uma linha.',
    '',
    '---',
    '',
    '',
  ].join('\n');
}

function enHeader({ basename, slug, sessionId, exportedAt, ptBrFile }) {
  return [
    `# Session: ${slug}`,
    '',
    `- Exported at: ${exportedAt}`,
    `- Session ID: \`${sessionId}\``,
    `- Directory: \`${basename}\``,
    `- [Português](${ptBrFile})`,
    '- OpenCode transcript: tool results and model reasoning are not included; tool calls are listed as one-line summaries.',
    '- Paragraphs wrapped in `<!-- i18n:pt -->` must be translated to English and unwrapped before the export is complete.',
    '',
    '---',
    '',
    '',
  ].join('\n');
}

function writeEnFile({ outDir, basename, slug, sessionId, exportedAt, turns }) {
  const ptBrFile = `${basename}.pt-BR.md`;
  const enFile = `${basename}.en.md`;
  const header = enHeader({ basename, slug, sessionId, exportedAt, ptBrFile });
  const body = turnsToMarkdown(turns, 'en');
  const enPath = path.join(outDir, enFile);
  fs.writeFileSync(enPath, redact(header + body));
  return enPath;
}

function writeExport({ outDir, basename, slug, sessionId, exportedAt, turns }) {
  const enFile = `${basename}.en.md`;
  const ptBrPath = path.join(outDir, `${basename}.pt-BR.md`);
  const header = ptBrHeader({
    basename,
    slug,
    sessionId,
    exportedAt: exportedAt instanceof Date ? exportedAt.toISOString() : exportedAt,
    enFile,
  });
  const redacted = redact(header + turnsToMarkdown(turns, 'pt-BR'));
  fs.writeFileSync(ptBrPath, redacted);

  const enPath = writeEnFile({
    outDir,
    basename,
    slug,
    sessionId,
    exportedAt: exportedAt instanceof Date ? exportedAt.toISOString() : exportedAt,
    turns,
  });

  return { ptBrPath, enPath, redactions: (redacted.match(/\[REDACTED\]/g) || []).length };
}

function refreshEn(dir) {
  const meta = readMeta(dir);
  if (!meta?.session_id || !meta.basename) throw new Error('meta.json precisa de session_id e basename');
  const data = exportSession(meta.session_id);
  const turns = renderMessages(data.messages || []);
  const resolved = path.resolve(dir);
  const out = writeExport({
    outDir: resolved,
    basename: meta.basename,
    slug: meta.slug,
    sessionId: meta.session_id,
    exportedAt: meta.exported_at,
    turns,
  });
  meta.user_prompts = turns.filter((t) => t.role === 'user').length;
  fs.writeFileSync(path.join(resolved, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);
  console.log(
    JSON.stringify(
      {
        refreshed_pt_br: out.ptBrPath,
        refreshed_en: out.enPath,
        user_prompts: meta.user_prompts,
        marked_pt_blocks: (fs.readFileSync(out.enPath, 'utf8').match(/<!-- i18n:pt -->/g) || []).length,
      },
      null,
      2,
    ),
  );
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.merge) return merge(args.merge);
  if (args.refreshEn) return refreshEn(args.refreshEn);

  const workspace = path.resolve(args.workspace || process.cwd());
  const sessions = listSessions(workspace);

  if (args.list) {
    if (!sessions.length) console.log(`Nenhuma sessão do OpenCode em ${workspace}`);
    for (const s of sessions) console.log(`${s.id}  ${s.mtime.toISOString()}  ${s.title}`);
    return;
  }

  const session = args.id ? sessions.find((s) => s.id === args.id) : sessions[0];
  if (!session) {
    console.error(`Sessão não encontrada em ${workspace}${args.id ? ` (id ${args.id})` : ''}.`);
    process.exit(1);
  }

  if (!args.slug) {
    console.error('Passe --slug em inglês (kebab-case), ex.: --slug sdd-framework-bootstrap');
    process.exit(1);
  }

  const data = exportSession(session.id);
  const turns = renderMessages(data.messages || []);
  const slug = slugifyEnglish(args.slug);
  const exportedAt = new Date();
  const basename = `${stamp(exportedAt)}-${slug}`;
  const outDir = path.resolve(workspace, args.out || 'ai-history', basename);
  fs.mkdirSync(outDir, { recursive: true });

  const out = writeExport({ outDir, basename, slug, sessionId: session.id, exportedAt, turns });

  const meta = {
    host: 'opencode',
    session_id: session.id,
    basename,
    slug,
    exported_at: exportedAt.toISOString(),
    session_title: session.title,
    user_prompts: turns.filter((t) => t.role === 'user').length,
    subagents: [],
    subagents_included: false,
    redactions: out.redactions,
    files: [`${basename}.pt-BR.md`, `${basename}.en.md`],
  };
  fs.writeFileSync(path.join(outDir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);

  console.log(
    JSON.stringify(
      {
        outDir,
        basename,
        pt_br: out.ptBrPath,
        en_expected: out.enPath,
        bytes: fs.statSync(out.ptBrPath).size,
        lines: fs.readFileSync(out.ptBrPath, 'utf8').split('\n').length,
        redactions: out.redactions,
        user_prompts: meta.user_prompts,
        subagents: 0,
        note: args.includeSubagents
          ? 'Subagents do OpenCode não são exportados nesta versão.'
          : undefined,
      },
      null,
      2,
    ),
  );
}

main();
