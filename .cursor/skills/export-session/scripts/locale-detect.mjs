const PT_RE =
  /\b(não|nao|você|voce|também|tambem|está|estou|vou|agora|apenas|através|atraves|usuário|usuario|arquivo|diretorio|diretório|conforme|removi|apaguei|atualizei|passa|entrou|bloco|orquestrador|subagent|sessão|sessao|exportação|exportacao|turnos|máscaras|mascaras|agnóstic|limpe|exclua|crie|zere|tirei|ficaram|curtas|será|porém|porem|porque|continuam|continua|restam|ficou|foram|estão|estao|faço|mexer|mapeando|versão|versao|português|portugues|excluí|exclui|gerando|traduzindo|traduz|assistente|registrei|nenhum|nenhuma)\b/gi;
const EN_RE =
  /\b(the|I'm|I'll|I've|I'd|going to|workspace|whether|considering|haven't|hasn't|Next I'll|user wants|since this|which says|though the|help me|looking|trying|found|only the|Then I'll|This is|that is|should|would|could|before|after|without|into|through)\b/gi;

export function detectLang(text) {
  const t = text.trim();
  if (!t) return 'neutral';
  if (t.startsWith('```')) return 'neutral';
  if (/^<details>|^<\/details>|^## |^### /m.test(t)) return 'neutral';
  if (/^[-|]/.test(t) && t.includes('`')) return 'neutral';

  let pt = (t.match(PT_RE) || []).length;
  let en = (t.match(EN_RE) || []).length;
  if (/\b(ção|ções|ões|ência|ário|õe|ã)\b/i.test(t)) pt += 2;
  if (/\bI'm\b|\bI'll\b/.test(t)) en += 2;

  if (pt >= 2 && pt > en) return 'pt';
  if (en >= 2 && en > pt) return 'en';
  if (pt >= 1 && en === 0) return 'pt';
  if (en >= 1 && pt === 0) return 'en';
  if (pt > en) return 'pt';
  if (en > pt) return 'en';
  return 'unknown';
}

export function splitProseParagraphs(text) {
  return text
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Texto do turno: no .en.md, parágrafos PT ficam marcados para tradução. */
export function formatTextForEn(text) {
  const parts = splitProseParagraphs(text);
  const out = [];
  for (const p of parts) {
    let lang = detectLang(p);
    if (lang === 'unknown' && /[ãõçÃÕÇ]|(?:ção|ções|ões|ência|ário)\b/.test(p)) lang = 'pt';
    if (lang === 'pt') out.push('<!-- i18n:pt -->', p, '<!-- /i18n:pt -->', '');
    else out.push(p, '');
  }
  return out.join('\n').trimEnd();
}