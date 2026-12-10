#!/usr/bin/env node
// Exporta transcript do Cursor para ai-history/<YYYYMMDD-HHMMSS>-<slug-en>/
//   <mesmo-nome>.pt-BR.md  +  meta.json  (o .en.md é escrito pelo agente)
//
// Uso:
//   node export-session.mjs --slug <english-kebab> [--id <uuid>] [--transcripts <dir>]
//                           [--out ai-history] [--workspace <path>] [--include-subagents]
//   node export-session.mjs --list [--transcripts <dir>]
//   node export-session.mjs --merge <dir-da-sessão>

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { formatTextForEn } from './locale-detect.mjs';

function parseArgs(argv) {
  const args = { includeSubagents: false, list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--slug') args.slug = next();
    else if (a === '--id') args.id = next();
    else if (a === '--transcripts') args.transcripts = next();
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

function workspaceSlug(workspace) {
  return path.resolve(workspace).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function resolveTranscriptsDir(args, workspace) {
  if (args.transcripts) return args.transcripts;
  const projects = path.join(os.homedir(), '.cursor', 'projects');
  const wanted = workspaceSlug(workspace).toLowerCase();
  if (fs.existsSync(projects)) {
    const match = fs.readdirSync(projects).find((d) => d.toLowerCase() === wanted);
    if (match) return path.join(projects, match, 'agent-transcripts');
  }
  return path.join(projects, workspaceSlug(workspace), 'agent-transcripts');
}

function listSessions(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(dir, d.name, `${d.name}.jsonl`))
    .filter((f) => fs.existsSync(f))
    .map((f) => ({ id: path.basename(f, '.jsonl'), file: f, mtime: fs.statSync(f).mtime }))
    .sort((a, b) => b.mtime - a.mtime);
}

function readJsonl(file) {
  return fs
    .readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line);
      } catch {
        return null;
      }
    })
    .filter((x) => x && x.message && Array.isArray(x.message.content));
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

const NOISE_TAGS = [
  'system_reminder', 'system-reminder', 'attached_files', 'open_and_recently_viewed_files',
  'user_info', 'agent_transcripts', 'rules', 'agent_skills', 'system_notification',
  'git_status', 'terminal_files_information', 'available_subagent_types',
  'available_subagent_models', 'dynamic_tools', 'manually_attached_skills',
];

function stripNoise(text) {
  let body = text.replace(/<timestamp>[\s\S]*?<\/timestamp>/g, '');
  for (const tag of NOISE_TAGS) {
    body = body.replace(new RegExp(`<${tag}[^>]*>[\\s\\S]*?<\\/${tag}>`, 'g'), '');
  }
  body = body.replace(/<user_query>[\s\S]*?<\/user_query>/g, '');
  return body.trim();
}

function extractUser(text) {
  const timestamp = (text.match(/<timestamp>([\s\S]*?)<\/timestamp>/) || [])[1]?.trim() || '';
  const query = text.match(/<user_query>([\s\S]*?)<\/user_query>/);
  const body = (query ? query[1] : stripNoise(text)).trim();
  return { timestamp, body };
}

function summarizeTool(part) {
  const input = part.input || {};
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

function render(entries) {
  const turns = [];
  let lastUserBody = '';
  for (const e of entries) {
    const role = e.role === 'user' ? 'user' : 'assistant';
    let last = turns[turns.length - 1];
    if (!last || last.role !== role) {
      last = { role, blocks: [], timestamp: '' };
      turns.push(last);
    }
    for (const part of e.message.content) {
      if (part.type === 'text' && typeof part.text === 'string') {
        if (role === 'user') {
          const { timestamp, body } = extractUser(part.text);
          if (!body) continue;
          if (body === lastUserBody) continue;
          lastUserBody = body;
          if (timestamp && !last.timestamp) last.timestamp = timestamp;
          last.blocks.push({ kind: 'text', text: body });
        } else if (part.text.trim()) {
          last.blocks.push({ kind: 'text', text: part.text.trim() });
        }
      } else if (part.type === 'tool_use') {
        const prev = last.blocks[last.blocks.length - 1];
        const line = summarizeTool(part);
        if (prev && prev.kind === 'tools') prev.lines.push(line);
        else last.blocks.push({ kind: 'tools', lines: [line] });
      }
    }
  }
  return turns.filter((t) => t.blocks.length);
}

function turnsToMarkdown(turns, lang) {
  const out = [];
  let n = 0;
  const userLabel = lang === 'pt-BR' ? 'Usuário' : 'User';
  const asstLabel = lang === 'pt-BR' ? 'Assistente' : 'Assistant';
  const toolLabel = lang === 'pt-BR' ? 'Chamadas de ferramenta' : 'Tool calls';
  for (const t of turns) {
    if (t.role === 'user') n++;
    const title = t.role === 'user' ? `## [${n}] ${userLabel}` : `### ${asstLabel}`;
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

/** slug em inglês, kebab-case, sem acentos */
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
    '- Resultados de ferramentas não entram no transcript do Cursor; chamadas aparecem como resumo de uma linha.',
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
    '- Tool results are not stored in Cursor transcripts; tool calls are listed as one-line summaries.',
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

function refreshEn(outDir) {
  const meta = readMeta(outDir);
  if (!meta?.session_id || !meta.basename) throw new Error('meta.json precisa de session_id e basename');
  const workspace = process.cwd();
  const dir = resolveTranscriptsDir({}, workspace);
  const sessions = listSessions(dir);
  const session = sessions.find((s) => s.id === meta.session_id);
  if (!session) throw new Error(`Sessão ${meta.session_id} não encontrada em ${dir}`);
  const turns = render(readJsonl(session.file));
  const resolved = path.resolve(outDir);
  const basename = meta.basename;
  const enFile = `${basename}.en.md`;
  const ptBrPath = path.join(resolved, `${basename}.pt-BR.md`);
  const ptHeader = ptBrHeader({
    basename,
    slug: meta.slug,
    sessionId: meta.session_id,
    exportedAt: meta.exported_at,
    enFile,
  });
  fs.writeFileSync(ptBrPath, redact(ptHeader + turnsToMarkdown(turns, 'pt-BR')));
  const enPath = writeEnFile({
    outDir: resolved,
    basename,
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
        refreshed_pt_br: ptBrPath,
        refreshed_en: enPath,
        user_prompts: meta.user_prompts,
        marked_pt_blocks: (fs.readFileSync(enPath, 'utf8').match(/<!-- i18n:pt -->/g) || []).length,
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

  const workspace = args.workspace || process.cwd();
  const dir = resolveTranscriptsDir(args, workspace);
  const sessions = listSessions(dir);

  if (args.list) {
    if (!sessions.length) console.log(`Nenhuma sessão em ${dir}`);
    for (const s of sessions) console.log(`${s.id}  ${s.mtime.toISOString()}`);
    return;
  }

  const session = args.id ? sessions.find((s) => s.id === args.id) : sessions[0];
  if (!session) {
    console.error(`Sessão não encontrada em ${dir}${args.id ? ` (id ${args.id})` : ''}.`);
    process.exit(1);
  }

  const turns = render(readJsonl(session.file));
  const slug = slugifyEnglish(args.slug || 'session');
  if (!args.slug) {
    console.error('Passe --slug em inglês (kebab-case), ex.: --slug sdd-framework-bootstrap');
    process.exit(1);
  }

  const exportedAt = new Date();
  const basename = `${stamp(exportedAt)}-${slug}`;
  const outDir = path.resolve(workspace, args.out || 'ai-history', basename);
  fs.mkdirSync(outDir, { recursive: true });

  let body = turnsToMarkdown(turns, 'pt-BR');

  const subagents = [];
  const subDir = path.join(path.dirname(session.file), 'subagents');
  if (fs.existsSync(subDir)) {
    for (const f of fs.readdirSync(subDir).filter((x) => x.endsWith('.jsonl'))) {
      const id = path.basename(f, '.jsonl');
      subagents.push(id);
      if (args.includeSubagents) {
        body += `\n\n---\n\n# Subagent ${id}\n\n${turnsToMarkdown(render(readJsonl(path.join(subDir, f))), 'pt-BR')}`;
      }
    }
  }

  const enFile = `${basename}.en.md`;
  const ptBrPath = path.join(outDir, `${basename}.pt-BR.md`);
  const header = ptBrHeader({
    basename,
    slug,
    sessionId: session.id,
    exportedAt: exportedAt.toISOString(),
    enFile,
  });
  const redacted = redact(header + body);
  const redactions = (redacted.match(/\[REDACTED\]/g) || []).length;
  fs.writeFileSync(ptBrPath, redacted);

  writeEnFile({
    outDir,
    basename,
    slug,
    sessionId: session.id,
    exportedAt: exportedAt.toISOString(),
    turns,
  });

  const meta = {
    session_id: session.id,
    basename,
    slug,
    exported_at: exportedAt.toISOString(),
    user_prompts: turns.filter((t) => t.role === 'user').length,
    subagents,
    subagents_included: args.includeSubagents,
    redactions,
    files: [`${basename}.pt-BR.md`, `${basename}.en.md`],
  };
  fs.writeFileSync(path.join(outDir, 'meta.json'), `${JSON.stringify(meta, null, 2)}\n`);

  console.log(
    JSON.stringify(
      {
        outDir,
        basename,
        pt_br: ptBrPath,
        en_expected: path.join(outDir, enFile),
        bytes: Buffer.byteLength(redacted),
        lines: redacted.split('\n').length,
        redactions,
        user_prompts: meta.user_prompts,
        subagents: subagents.length,
      },
      null,
      2,
    ),
  );
}

main();