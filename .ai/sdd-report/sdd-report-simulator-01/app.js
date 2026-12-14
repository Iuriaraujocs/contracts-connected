(() => {
  const D = window.FACTORY_DATA;
  const ROOT = 'https://github.com/Iuriaraujocs/contracts-connected/blob/main/';
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const state = { view: 'overview', backlogFilter: 'all', backlogType: 'all', backlogQuery: '', selectedDemand: 'US0020', demandTab: 'journey', activityFilter: 'all', artifactGroup: 'Product', selectedArtifact: 'product.md', lang: (() => { try { return localStorage.getItem('sdd-simulator-lang') === 'en' ? 'en' : 'pt'; } catch (e) { return 'pt'; } })() };

  const iconPaths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    workflow: '<circle cx="6" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8 6h4a4 4 0 0 1 4 4v4a4 4 0 0 0 4 4"/><path d="M6 8v5a4 4 0 0 0 4 4h5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6M2 13h2M20 13h2"/><circle cx="12" cy="3" r="1"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z" transform="translate(-1 -1)"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    external: '<path d="M14 3h7v7M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    git: '<circle cx="7" cy="6" r="2"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/><path d="M7 8v8M17 16v-2a4 4 0 0 0-4-4H9"/>',
    alert: '<path d="M10.3 3.9 1.9 18.2A2 2 0 0 0 3.6 21h16.8a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22Z"/><path d="M4 4.5v15A2.5 2.5 0 0 1 6.5 17H20"/>',
    package: '<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3Z"/><path d="m3 7.5 9 5 9-5M12 12.5V21M7.5 5.3l9 5"/>',
    layers2: '<path d="m12 2 10 5-10 5L2 7l10-5Z"/><path d="m2 12 10 5 10-5M2 17l10 5 10-5"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    code: '<path d="m8 17-5-5 5-5M16 7l5 5-5 5M14 4l-4 16"/>',
    spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    filter: '<path d="M4 5h16M7 12h10M10 19h4"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m16.2 7.8-2.1 6.4-6.4 2.1 2.1-6.4Z"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2.5 4L16 12H5"/>'
  };
  // O ícone carrega os padrões de traço no próprio elemento: sem depender do
  // contexto de CSS, nunca renderiza como forma preta preenchida ou em tamanho
  // padrão do navegador. Regras de contexto seguem vencendo pelo cascade.
  function svg(name, cls='') { return `<svg class="icon ${cls}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name] || iconPaths.file}</svg>`; }
  function esc(v='') { return String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

  // Idioma: os templates continuam gerando o português original (modo PT é
  // idêntico ao anterior). No modo EN, as frases de i18n.js são aplicadas
  // sobre o DOM renderizado — textos, title, aria-label e placeholder.
  const isEn = () => state.lang === 'en';
  const MONTHS_EN = { jan:'Jan', fev:'Feb', mar:'Mar', abr:'Apr', mai:'May', jun:'Jun', jul:'Jul', ago:'Aug', set:'Sep', out:'Oct', nov:'Nov', dez:'Dec' };
  const EN_PHRASES = (window.SDD_I18N_EN || []).slice().sort((a, b) => b[0].length - a[0].length);
  const EN_REGEX = [
    [/(\d{1,2})–(\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez) (\d{4})/g, (m, d1, d2, mon, y) => `${MONTHS_EN[mon]} ${d1}–${d2}, ${y}`],
    [/(\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez) (\d{4})/g, (m, d, mon, y) => `${MONTHS_EN[mon]} ${d}, ${y}`],
    [/(\d{1,2}) (jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\b/g, (m, d, mon) => `${MONTHS_EN[mon]} ${d}`],
    [/Última atualização simulada há (\d+)s/g, (m, n) => `Last simulated update ${n}s ago`],
    [/Exibindo (\d+) de 26 itens · origem/g, (m, n) => `Showing ${n} of 26 items · source`],
    [/(\d+) item\(ns\) agrupado\(s\)/g, (m, n) => `${n} grouped item(s)`],
    [/(\d+) etapas concluídas/g, (m, n) => `${n} completed stages`],
    [/(\d+) ciclo\(s\)/g, (m, n) => `${n} cycle(s)`],
    [/(\d+) eventos · mais recentes primeiro/g, (m, n) => `${n} events · most recent first`],
    [/(\d+) retornos encontrados/g, (m, n) => `${n} returns found`],
    [/(\d+) agentes/g, (m, n) => `${n} agents`],
    [/PR #(\d+) (aberto|mergeado)/g, (m, n, w) => `PR #${n} ${w === 'aberto' ? 'opened' : 'merged'}`],
    [/^Abrir /g, () => 'Open '],
    [/\bàs\b/g, () => 'at'],
  ];
  function translateString(s) {
    if (!isEn() || !s) return s;
    let out = String(s);
    // Frases longas primeiro: as regex genéricas (PR #n mergeado/aberto,
    // "10 agentes", "Abrir …") quebrariam o match das frases completas.
    for (const [pt, en] of EN_PHRASES) if (out.includes(pt)) out = out.split(pt).join(en);
    for (const [re, fn] of EN_REGEX) out = out.replace(re, fn);
    return out;
  }
  function i18nWalk(root, shouldSkip) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName) || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return shouldSkip && shouldSkip(p) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => { n.nodeValue = translateString(n.nodeValue); });
    const sel = '[title],[aria-label],[placeholder]';
    const els = root === document ? [...document.querySelectorAll(sel)]
      : [...(root.matches && root.matches(sel) ? [root] : []), ...root.querySelectorAll(sel)];
    els.forEach(el => {
      if (shouldSkip && shouldSkip(el)) return;
      ['title', 'aria-label', 'placeholder'].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, translateString(el.getAttribute(a))); });
    });
  }
  function applyI18n(root = document) {
    if (!isEn()) return;
    i18nWalk(root, root === document ? (el) => !!el.closest('#pageContent,#detailDrawer,#toastRegion,.language-switch') : null);
  }
  // O shell estático (sidebar/topbar/footer) só existe no HTML: o original
  // em PT é guardado uma vez para ser restaurado ao voltar ao português.
  let staticSnapshotDone = false;
  const inDynamicRegion = (el) => !!el.closest('#pageContent,#drawerBody,#toastRegion,.language-switch');
  function snapshotStatic() {
    if (staticSnapshotDone) return;
    staticSnapshotDone = true;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName) || inDynamicRegion(p)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) n.__ptOriginal = n.nodeValue;
    document.querySelectorAll('[title],[aria-label],[placeholder]').forEach(el => {
      if (inDynamicRegion(el)) return;
      el.__ptAttrs = {};
      ['title', 'aria-label', 'placeholder'].forEach(a => { if (el.hasAttribute(a)) el.__ptAttrs[a] = el.getAttribute(a); });
    });
  }
  function restoreStatic() {
    if (!staticSnapshotDone) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName) || inDynamicRegion(p)) return NodeFilter.FILTER_REJECT;
        return node.__ptOriginal !== undefined ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let n;
    while ((n = walker.nextNode())) n.nodeValue = n.__ptOriginal;
    document.querySelectorAll('[title],[aria-label],[placeholder]').forEach(el => {
      if (!el.__ptAttrs) return;
      Object.entries(el.__ptAttrs).forEach(([a, v]) => el.setAttribute(a, v));
    });
  }
  function setLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'pt';
    try { localStorage.setItem('sdd-simulator-lang', state.lang); } catch (e) { /* arquivo local sem storage */ }
    document.documentElement.lang = isEn() ? 'en' : 'pt-BR';
    $$('[data-language]').forEach(b => {
      const on = b.dataset.language === state.lang;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', isEn()
      ? 'Navigable prototype of the SDD Factory Command Center, based on real artifacts from the contracts-connected repository.'
      : 'Protótipo navegável do SDD Factory Command Center, baseado nos artefatos reais do repositório contracts-connected.');
    closeDrawer();
    if (isEn()) { snapshotStatic(); render(); applyI18n(document); }
    else { restoreStatic(); render(); }
  }
  function shortDate(iso) { const m=String(iso).match(/^(\d{4})-(\d{2})-(\d{2})/); if(!m)return String(iso); if(state.lang==='en'){ const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']; return `${months[Number(m[2])-1]} ${Number(m[3])}`; } const months=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez']; return `${Number(m[3])} ${months[Number(m[2])-1]}`; }
  function shortTime(iso) { const m=String(iso).match(/T(\d{2}:\d{2})/); return m?m[1]:'—'; }
  function badge(label, kind='neutral') { return `<span class="badge ${kind}">${esc(label)}</span>`; }
  function statusBadge(status) {
    const map = { done:['Done','success'], ready:['Ready','warning'], implementation:['Implementation','info'], approved:['Aprovado','success'], pending:['Pendente','neutral'], current:['Em andamento','info'] };
    const item = map[status] || [status,'neutral']; return badge(item[0], item[1]);
  }
  function typeTag(type) { const labels = {technical:'technical', 'user-story':'user story', bug:'bug'}; return `<span class="type-tag ${type}">${labels[type] || type}</span>`; }
  function githubUrl(path) { return ROOT + path.replace(/^\//,''); }
  // Os artefatos de cada fase em data.js são paths abreviados em relação ao
  // produto (.ai/product/), com exceções que partem de .ai/ ou da raiz do repo.
  function phaseArtifactPath(a) {
    if (a.startsWith('.cursor/')) return a;
    if (a.startsWith('backlog/') || a.startsWith('specs/') || a.startsWith('product/')) return '.ai/' + a;
    return '.ai/product/' + a;
  }
  function phaseArtifactUrl(a) {
    const path = phaseArtifactPath(a);
    // GitHub abre diretórios (terminados em /) na vista tree, não na blob.
    return path.endsWith('/') ? ROOT.replace('/blob/main/', '/tree/main/') + path : githubUrl(path);
  }
  function heading(eyebrow, title, subtitle, actions='') { return `<div class="page-heading"><div><div class="eyebrow">${eyebrow}</div><h1 class="page-title">${title}</h1><p class="page-subtitle">${subtitle}</p></div><div class="heading-actions">${actions}</div></div>`; }
  function panelHeader(title, desc='', link='') { return `<div class="panel-header"><div><h2 class="panel-title">${title}</h2>${desc?`<div class="panel-description">${desc}</div>`:''}</div>${link?`<button class="panel-link" data-view="${link.view}">${link.label} ${svg('arrow')}</button>`:''}</div>`; }

  // Ícone semântico de cada fase do product-flow. O status (aprovada, atual,
  // pendente) continua comunicado pela cor do nó/marcador e pelo badge.
  const phaseIcons = { discovery: 'compass', prd: 'fileText', prototype: 'layout', architecture: 'layers', 'tech-backlog': 'code', 'functional-backlog': 'list', implementation: 'git', 'mvp-close': 'flag' };
  function phaseIcon(p) { return svg(phaseIcons[p.id] || 'file'); }
  function phaseStatusLabel(status) { return status === 'approved' ? 'aprovada' : status === 'current' ? 'fase atual' : 'pendente'; }

  function renderOverview() {
    const m = D.snapshot;
    const latest = D.events.slice(0,5);
    return `${heading('PROJECT OVERVIEW','Primeiro contrato','Acompanhe o ciclo de vida do produto, as execuções de demanda e os artefatos produzidos pelo framework SDD.', `<button class="btn subtle" data-action="snapshot">${svg('clock')} Snapshot 12/12/2026</button><button class="btn primary" data-view="activity">${svg('activity')} Ver atividade</button>`)}
      <div class="metric-grid">
        <a class="panel metric-card" href="#backlog" data-view="backlog" title="Ver Backlog explorer" aria-label="Itens no backlog: ver Backlog explorer"><div class="metric-top"><span>Itens no backlog</span><span class="metric-icon">${svg('list')}</span></div><div class="metric-value">${m.totalBacklogItems}</div><div class="metric-foot">${m.backlogDone} done · ${m.backlogReady} ready no frontmatter</div></a>
        <a class="panel metric-card metric-green" href="#demands" data-view="demands" title="Ver Demand explorer" aria-label="Demand executions: ver Demand explorer"><div class="metric-top"><span>Demand executions</span><span class="metric-icon">${svg('layers')}</span></div><div class="metric-value">${m.totalDemandExecutions}</div><div class="metric-foot"><strong>13 concluídas</strong> · 0 em execução no snapshot</div></a>
        <a class="panel metric-card metric-purple" href="https://github.com/Iuriaraujocs/contracts-connected/pulls?q=is%3Apr+state%3Aclosed" target="_blank" rel="noreferrer" title="Abrir Pull requests no GitHub (nova aba)" aria-label="Pull requests: abrir lista de PRs fechados no GitHub em nova aba"><div class="metric-top"><span>Pull requests</span><span class="metric-icon">${svg('git')}</span></div><div class="metric-value">${m.uniqueMergedPrs}</div><div class="metric-foot"><strong>Todos merged</strong> · #1, #2, #3, #4, #5, #9, #11, #14, #16</div></a>
        <a class="panel metric-card metric-amber" href="#integrity" data-view="integrity" title="Ver Integrity &amp; diagnostics" aria-label="Integridade documental: ver Integrity &amp; diagnostics"><div class="metric-top"><span>Integridade documental</span><span class="metric-icon">${svg('alert')}</span></div><div class="metric-value">4</div><div class="metric-foot">2 divergências de status prioritárias</div></a>
      </div>
      <div class="overview-grid">
        <div class="overview-left">
          <section class="panel lifecycle-mini">
            <div class="lifecycle-mini-head"><div><div class="eyebrow">PRODUCT LIFECYCLE</div><h2 class="panel-title">Do discovery à implementação</h2><div class="panel-description">Fases aprovadas e estado de encerramento do MVP.</div></div>${badge('Implementation','info')}</div>
            <div class="lifecycle-track">${D.phases.map((p,i)=>`<div class="lifecycle-node ${p.status==='current'?'current':p.status==='pending'?'pending':''}" data-phase="${p.id}" role="button" tabindex="0" aria-label="${esc(p.title)}: ${phaseStatusLabel(p.status)}" title="${esc(p.title)}: ${phaseStatusLabel(p.status)}"><div class="node-dot">${phaseIcon(p)}</div><div class="node-label">${p.title.replace(' & System Design','').replace('Backlog técnico','Backlog técnico').replace('Backlog funcional','Backlog funcional')}</div></div>`).join('')}</div>
            <div class="mini-lifecycle-foot"><span>6 gates aprovados</span><span>Implementação concluída nas demandas · encerramento pendente</span><button class="panel-link" data-view="lifecycle">Abrir lifecycle ${svg('arrow')}</button></div>
          </section>
          <section class="panel">
            ${panelHeader('Atividade recente','Eventos extraídos dos logs globais e individuais.',{view:'activity',label:'Timeline completa'})}
            <div class="panel-body"><div class="activity-list">${latest.map(activityRow).join('')}</div></div>
          </section>
          <section class="panel">
            ${panelHeader('Demandas recentes','Execuções mais recentes registradas em 12/12/2026.',{view:'demands',label:'Todas as demandas'})}
            <div class="panel-body">${D.demands.slice(-3).reverse().map(d=>`<div class="demand-home-row" data-demand="${d.id}"><div class="demand-home-main"><span class="table-id">${d.id}</span><strong>${esc(d.title)}</strong><small>${d.items.join(' · ')} · ${d.checkout}</small></div><div class="demand-home-right">${statusBadge(d.status)}<a href="https://github.com/Iuriaraujocs/contracts-connected/pull/${d.pr}" target="_blank" rel="noreferrer" class="pr-link" onclick="event.stopPropagation()">PR #${d.pr} ↗</a></div></div>`).join('')}</div>
          </section>
        </div>
        <div class="overview-right">
          <section class="integrity-summary">
            <div class="integrity-summary-head"><div class="integrity-summary-title">${svg('alert')} Integridade precisa de atenção</div>${badge('4 diagnósticos','warning')}</div>
            <p>Os documentos contam histórias diferentes sobre o estado de algumas demandas. O protótipo preserva cada fonte e não corrige automaticamente os arquivos.</p>
            <div class="integrity-items"><div class="integrity-item"><i class="mini-alert"></i><span>product.md indica bugs ainda abertos</span><span>3 IDs</span></div><div class="integrity-item"><i class="mini-alert"></i><span>Backlog vs. demand.md</span><span>5 itens</span></div><div class="integrity-item"><i class="mini-alert"></i><span>Logs globais e individuais</span><span>2 níveis</span></div></div>
            <button class="panel-link" data-view="integrity">Ver diagnóstico e evidências ${svg('arrow')}</button>
          </section>
          <section class="panel">
            ${panelHeader('Status do produto','Dados do frontmatter de product.md.')}
            <div class="panel-body"><div class="status-pair"><span>Fase atual</span><strong>${badge('Implementation','info')}</strong></div><div class="status-pair"><span>Última atualização declarada</span><strong>12 dez 2026</strong></div><div class="status-pair"><span>Próxima ação em product.md</span><strong class="muted-value">Desenvolvimento fullstack</strong></div><div class="status-pair"><span>Encerramento do MVP</span><strong>${badge('Pendente','warning')}</strong></div></div>
          </section>
          <section class="panel">
            ${panelHeader('Framework detectado','Estrutura reconhecida no workspace.')}
            <div class="panel-body"><div class="framework-stat"><div class="framework-stat-icon">${svg('bot')}</div><div><strong>10 agentes</strong><span>.cursor/agents/*.md</span></div></div><div class="framework-stat"><div class="framework-stat-icon purple">${svg('book')}</div><div><strong>Skills e contratos</strong><span>product-flow · demand-flow · us2spec</span></div></div><div class="framework-stat"><div class="framework-stat-icon green">${svg('activity')}</div><div><strong>Eventos append-only</strong><span>product/events + 13 demand logs</span></div></div></div>
          </section>
          <section class="panel">
            ${panelHeader('Fora do escopo imediato','Itens adiados no backlog.')}
            <div class="panel-body">${D.deferred.map(x=>`<div class="deferred-row"><span class="table-id">${x.id}</span><div><strong>${esc(x.title)}</strong><small>${esc(x.reason)}</small></div>${badge('Adiado','neutral')}</div>`).join('')}</div>
          </section>
        </div>
      </div>`;
  }

  function activityRow(e) {
    const symbol = e.tone==='success'?'✓':e.tone==='warning'?'!':'↗';
    return `<div class="activity-row" data-event="${D.events.indexOf(e)}"><span class="activity-time">${shortDate(e.at)} ${shortTime(e.at)}</span><span class="activity-symbol ${e.tone||''}">${symbol}</span><span class="activity-summary"><strong>${esc(e.summary)}</strong><span>${esc(e.actor)} · ${esc(e.type)}</span></span><span class="activity-entity">${esc(e.entity)}</span></div>`;
  }

  function renderLifecycle() {
    const stageHTML = D.phases.map((p,i)=>`<div class="lifecycle-stage" data-phase="${p.id}"><div class="stage-marker ${p.status==='current'?'current':p.status==='pending'?'pending':''}">${phaseIcon(p)}</div><div class="stage-content"><h3>${i+1}. ${esc(p.title)}</h3><p>${esc(p.subtitle)}</p><div class="stage-artifacts">${p.artifacts.map(a=>`<span class="stage-artifact">${esc(a)}</span>`).join('')}</div></div><div class="stage-state">${statusBadge(p.status)}<small>${p.date} · ${p.rounds}</small></div></div>`).join('');
    return `${heading('PRODUCT LIFECYCLE','Ciclo de vida do produto','Navegue da descoberta inicial à implementação. Cada fase apresenta os gates humanos e os artefatos que materializam as decisões.',`<button class="btn" data-view="artifacts">${svg('file')} Explorar artefatos</button>`)}
      <div class="panel lifecycle-board"><div class="panel-header"><div><h2 class="panel-title">Fases do product-flow</h2><div class="panel-description">A ordem abaixo segue o contrato da skill .cursor/skills/product-flow/SKILL.md.</div></div>${badge('6 aprovadas · 1 fase atual · 1 pendente','info')}</div><div class="lifecycle-stage-list">${stageHTML}</div></div>
      <section class="panel" style="margin-top:14px">${panelHeader('Registro de aprovações','Aprovações extraídas de .ai/product/product.md.')}
        <div class="table-wrap"><table class="approval-table"><thead><tr><th>Gate</th><th>Resultado</th><th>Data</th><th>Nota</th></tr></thead><tbody>${D.approvals.map(a=>`<tr><td>${esc(a.stage)}</td><td>${a.result==='Aprovado'?badge(a.result,'success'):badge(a.result,'warning')}</td><td>${esc(a.date)}</td><td class="note">${esc(a.note)}</td></tr>`).join('')}</tbody></table></div>
      </section>
      <div class="callout-note"><span>${svg('alert')}</span><div><strong>Estado atual preservado</strong><p>O produto permanece em <code>implementation</code>. As 13 execuções de demanda registram <code>done</code>, mas o encerramento do MVP continua pendente de decisão humana.</p></div></div>`;
  }

  function renderBacklog() {
    const filtered = D.backlog.filter(x => {
      const matchStatus = state.backlogFilter==='all' || x.status===state.backlogFilter;
      const matchType = state.backlogType==='all' || x.type===state.backlogType;
      const q = state.backlogQuery.toLowerCase();
      const matchQ = !q || `${x.id} ${x.title} ${x.deps.join(' ')} ${x.relatedDemand}`.toLowerCase().includes(q);
      return matchStatus && matchType && matchQ;
    });
    return `${heading('WORK MANAGEMENT','Backlog explorer','26 itens priorizados, com dependências, classificação e rastreabilidade até a execução demand-flow.',`<button class="btn" data-action="backlogExport">${svg('download')} Exportar visão</button>`)}
      <div class="backlog-summary"><div class="backlog-mini"><span>Itens no índice</span><strong>26</strong><small>US técnicas, histórias e bugs</small></div><div class="backlog-mini"><span>Status done no backlog</span><strong>21</strong><small>Frontmatter dos itens</small></div><div class="backlog-mini"><span>Status ready no backlog</span><strong>5</strong><small>US0001–US0005</small></div><div class="backlog-mini"><span>Adiados</span><strong>2</strong><small>US0010 e US0011</small></div></div>
      <section class="panel"><div class="toolbar"><div class="filter-row"><button class="filter-pill ${state.backlogFilter==='all'?'active':''}" data-backlog-status="all">Todos <b>26</b></button><button class="filter-pill ${state.backlogFilter==='done'?'active':''}" data-backlog-status="done">Done <b>21</b></button><button class="filter-pill ${state.backlogFilter==='ready'?'active':''}" data-backlog-status="ready">Ready <b>5</b></button><span class="toolbar-separator"></span><button class="filter-pill ${state.backlogType==='all'?'active':''}" data-backlog-type="all">Todos os tipos</button><button class="filter-pill ${state.backlogType==='technical'?'active':''}" data-backlog-type="technical">Technical</button><button class="filter-pill ${state.backlogType==='user-story'?'active':''}" data-backlog-type="user-story">User story</button><button class="filter-pill ${state.backlogType==='bug'?'active':''}" data-backlog-type="bug">Bug</button></div><label class="table-search">${svg('search')}<input id="backlogSearch" placeholder="Filtrar por ID ou título" value="${esc(state.backlogQuery)}"></label></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Item</th><th>Tipo</th><th>Prioridade</th><th>Dependências</th><th>Status no backlog</th><th>Execução</th></tr></thead><tbody id="backlogRows">${filtered.map(backlogRow).join('')}</tbody></table>${filtered.length?`<div class="table-footer"><span>Exibindo ${filtered.length} de 26 itens · origem .ai/backlog/BACKLOG.md</span><span>Status do índice confirmado com frontmatter</span></div>`:`<div class="no-results">Nenhum item corresponde aos filtros.</div>`}</div>
      </section>
      <section class="panel" style="margin-top:13px">${panelHeader('Itens adiados','Fora do escopo imediato, conforme seção Adiado do BACKLOG.md.')}
        <div class="panel-body deferred-grid">${D.deferred.map(x=>`<div class="deferred-card"><span class="table-id">${x.id}</span><strong>${esc(x.title)}</strong><p>${esc(x.reason)}</p>${badge('Adiado','neutral')}</div>`).join('')}</div>
      </section>`;
  }
  function hasBacklogConflict(id) { return ['US0001','US0002','US0003','US0004','US0005'].includes(id); }
  function backlogRow(x) {
    const conflict = hasBacklogConflict(x.id);
    return `<tr data-backlog-id="${x.id}"><td><span class="table-id">${x.id}</span></td><td><div class="table-title">${esc(x.title)}${conflict?`<span class="row-flag">${svg('alert')} divergent</span>`:''}</div><div class="table-sub">Execução: ${esc(x.relatedDemand)}</div></td><td>${typeTag(x.type)}</td><td>${x.priority==='alta'?badge('Alta','warning'):badge('Média','neutral')}</td><td><div class="dep-list">${x.deps.length?x.deps.join(' · '):'—'}</div></td><td>${statusBadge(x.status)}</td><td>${conflict?badge('Demand: done','danger'):badge('Vinculada','success')}</td></tr>`;
  }

  function renderDemands() {
    const selected = D.demands.find(d=>d.id===state.selectedDemand) || D.demands[0];
    return `${heading('EXECUTION MANAGEMENT','Demand explorer','Cada execução pode agrupar vários itens de backlog. Explore status, branch, QA, PR, eventos e artefatos da execução.',`<button class="btn" data-action="showDemandNote">${svg('alert')} Sobre o modelo de demanda</button>`)}
      <div class="demand-layout">
        <section class="panel demand-list"><div class="demand-list-head"><strong>EXECUÇÕES REGISTRADAS</strong><span>13 / 13 done</span></div>${D.demands.map(d=>`<button class="demand-list-item ${d.id===selected.id?'active':''}" data-select-demand="${d.id}"><span class="demand-item-type ${d.type==='bug'?'bug':''}">${d.type==='bug'?'BUG':d.id.replace('US','')}</span><span class="demand-item-copy"><strong>${esc(d.title)}</strong><span>${d.items.join(' · ')} · PR #${d.pr}</span></span><span class="demand-item-status">✓</span></button>`).join('')}</section>
        <div class="demand-main">${renderDemandDetail(selected)}</div>
      </div>`;
  }

  function renderDemandDetail(d) {
    const isUS20 = d.id==='US0020';
    const isBug2 = d.id==='BUG0002';
    const isBug1 = d.id==='BUG0001';
    const qaLabel = isUS20 ? 'manual pelo humano' : isBug1 ? 'dispensado pelo humano' : d.qaCycles ? `${d.qaCycles} ciclo(s)` : '0 ciclos registrados';
    const detailEvents = isUS20 ? D.demandDetailEvents.US0020 : isBug2 ? [
      {time:'14:33',actor:'qa-engineer',type:'qa.verdict',title:'Relatório de QA aceito',detail:'Ciclo 1: somente sintaxe, por orientação explícita do humano.'},
      {time:'14:41',actor:'delivery-engineer',type:'delivery.pr',title:'PR #14 aberto',detail:'Dois commits na branch fix/BUG0002-address-visual-fixes.'},
      {time:'14:51',actor:'delivery-engineer',type:'merge.confirmed',title:'PR #14 mergeado',detail:'BUG0002–BUG0006 marcados como done.'}
    ] : isBug1 ? [
      {time:'04:13',actor:'spec-analyst',type:'artifact.written',title:'Spec conjunta produzida',detail:'BUG0001, BUG0007 e BUG0008 tratados em uma execução.'},
      {time:'04:23',actor:'human',type:'approval.granted',title:'Solução 1 aprovada',detail:'Troca efêmera no SuperDoc; blob original preservado.'},
      {time:'08:20',actor:'delivery-engineer',type:'delivery.pr',title:'PR #11 aberto',detail:'Entrega para main.'},
      {time:'08:22',actor:'delivery-engineer',type:'merge.confirmed',title:'PR #11 mergeado',detail:'Três bugs marcados como done.'}
    ] : [
      {time:'—',actor:'orchestrator',type:'status.changed',title:'Demanda concluída',detail:`O frontmatter de demand.md registra status done. PR #${d.pr} consta no registro da demanda.`},
      {time:'—',actor:'delivery-engineer',type:'merge.confirmed',title:`PR #${d.pr} mergeado`,detail:'O evento de merge está registrado no histórico individual da demanda.'}
    ];
    const prUrl = `https://github.com/Iuriaraujocs/contracts-connected/pull/${d.pr}`;
    const tabs = `<div class="detail-tabs"><button class="detail-tab ${state.demandTab==='journey'?'active':''}" data-demand-tab="journey">Jornada</button><button class="detail-tab ${state.demandTab==='artifacts'?'active':''}" data-demand-tab="artifacts">Artefatos</button><button class="detail-tab ${state.demandTab==='delivery'?'active':''}" data-demand-tab="delivery">Delivery</button></div>`;
    let tabBody = '';
    if(state.demandTab==='journey') tabBody = `<div class="demand-timeline">${detailEvents.map((e,i)=>`<div class="demand-timeline-row"><div class="demand-timeline-time">${e.time}</div><div class="demand-timeline-dot">${e.actor==='human'?'H':e.actor==='orchestrator'?'O':'✓'}</div><div class="demand-timeline-copy"><strong>${esc(e.title)} <span class="muted mono tiny">· ${esc(e.actor)}</span></strong><p>${esc(e.detail)}</p></div></div>`).join('')}</div>`;
    if(state.demandTab==='artifacts') tabBody = `<div class="demand-artifact-list">${['demand.md','spec.md','plan.md','changes.md','decisions.md','lessons.md','events.ndjson','delivery/pr.md'].map(name=>`<a class="artifact-mini" href="${githubUrl(d.path+'/'+name)}" target="_blank" rel="noreferrer" title="Abrir ${esc(name)} no GitHub (nova aba)" aria-label="Abrir artefato ${esc(name)} da demanda ${d.id} no GitHub em nova aba"><span class="file-glyph">MD</span><span><strong>${esc(name)}</strong><span>${esc(d.path+'/'+name)}</span></span>${svg('external')}</a>`).join('')}</div>`;
    if(state.demandTab==='delivery') tabBody = `<div class="delivery-detail"><div class="delivery-pr-card"><div><span class="eyebrow">PULL REQUEST</span><h3>PR #${d.pr} · ${esc(d.title)}</h3><p>${esc(d.branch)} → main</p></div>${badge('Merged','success')}</div><div class="drawer-kv"><span>Branch</span><span class="mono">${esc(d.branch)}</span></div><div class="drawer-kv"><span>Repositório</span><span>Iuriaraujocs/contracts-connected</span></div><div class="drawer-kv"><span>QA cycles</span><span>${d.qaCycles}</span></div><div class="drawer-kv"><span>Checkout</span><span>${esc(d.checkout)}</span></div><a class="btn primary" target="_blank" rel="noreferrer" href="${prUrl}">${svg('external')} Abrir PR no GitHub</a></div>`;
    return `<section class="panel demand-hero"><div class="demand-title-row"><div><div class="demand-id">${d.id} · ${d.items.length} item(ns) agrupado(s)</div><h2 class="demand-title">${esc(d.title)}</h2><div class="demand-subtitle">${d.items.map(esc).join(' · ')} · ${d.type==='bug'?'Bug fix':'Product delivery'}</div></div>${statusBadge('done')}</div><div class="demand-attributes"><div class="attribute"><label>Branch</label><strong class="mono">${esc(d.branch)}</strong></div><div class="attribute"><label>Pull request</label><strong><a href="${prUrl}" target="_blank" rel="noreferrer">#${d.pr} ↗</a></strong></div><div class="attribute"><label>QA cycles</label><strong>${d.qaCycles}</strong></div><div class="attribute"><label>Checkout</label><strong>${esc(d.checkout)}</strong></div><div class="attribute"><label>Atualizado</label><strong>${d.updated}</strong></div></div></section>
      <section class="panel" style="margin-top:12px"><div class="panel-header"><div><h2 class="panel-title">Pipeline da execução</h2><div class="panel-description">A jornada reflete o estado atual; eventos históricos ficam na aba Jornada.</div></div>${badge('6 etapas concluídas','success')}</div><div class="demand-pipeline">${['Spec','Plano','Desenvolvimento','QA','Delivery','Merge'].map((s,i)=>`<div class="pipeline-step"><span class="step-icon">✓</span><strong>${s}</strong><span>${['approved','approved','done',qaLabel,'PR #'+d.pr,'merged'][i]}</span></div>`).join('')}</div>${tabs}<div class="detail-tab-panel">${tabBody}</div></section>`;
  }

  function renderAgents() {
    const product = D.agents.filter(a=>a.group==='Product');
    const demand = D.agents.filter(a=>a.group==='Demand');
    return `${heading('AGENT OBSERVABILITY','Agent observatory','Catálogo dos 10 agentes definidos em .cursor/agents, modelos configurados e retornos históricos disponíveis.',`<button class="btn" data-action="agentContract">${svg('fileText')} Contrato de retorno</button>`)}
      <div class="agent-summary"><div class="panel agent-summary-card"><strong>10</strong><span>Agentes configurados no Cursor</span></div><div class="panel agent-summary-card"><strong>2</strong><span>Grupos: Product e Demand</span></div><div class="panel agent-summary-card"><strong>3</strong><span>Retornos com modelo e tempo encontrados no histórico consultado</span></div></div>
      <div class="section-label">PRODUCT AGENTS <span>4 agentes</span></div><div class="agent-grid">${product.map(agentCard).join('')}</div>
      <div class="section-label section-spaced">DEMAND AGENTS <span>6 agentes</span></div><div class="agent-grid">${demand.map(agentCard).join('')}</div>
      <section class="panel" style="margin-top:16px">${panelHeader('Execuções com metadados históricos','Exemplos encontrados nos transcripts exportados em ai-history/. Isso não representa todas as execuções.')}
        <div class="table-wrap"><table class="run-table"><thead><tr><th>Agent</th><th>Tarefa</th><th>Model</th><th>Tempo ativo</th><th>Registrado em</th><th>Fonte</th></tr></thead><tbody>${D.agentRuns.map(r=>`<tr><td><span class="table-id">${esc(r.agent)}</span></td><td>${esc(r.task)}</td><td>${esc(r.model)}</td><td>${esc(r.duration)}</td><td>${esc(r.at)}</td><td><button class="panel-link" data-agent-run="${D.agentRuns.indexOf(r)}">Ver retorno ↗</button></td></tr>`).join('')}</tbody></table></div>
      </section>
      <div class="callout-note"><span>${svg('spark')}</span><div><strong>Sobre a simulação</strong><p>O indicador de atividade desta interface é visual. Não há agente em execução neste snapshot. Modelo e tempo só são exibidos quando aparecem nos retornos ou históricos consultados.</p></div></div>`;
  }
  function agentCard(a) {
    return `<article class="panel agent-card" data-agent="${a.id}"><div class="agent-card-top"><div class="agent-avatar ${a.group==='Product'?'product':''}">${svg('bot')}</div><div><h3>${esc(a.id)}</h3><div class="agent-group">${a.group.toUpperCase()}</div></div></div><p>${esc(a.role)}</p><div class="agent-card-foot"><span class="agent-model">${esc(a.model)}</span>${badge(a.runCount===null?'Runs n/d':`${a.runCount} retornos encontrados`,a.runCount===null?'neutral':'info')}</div></article>`;
  }

  function renderActivity() {
    const events = D.events.filter(e=>state.activityFilter==='all'||(state.activityFilter==='human'&&e.actor==='human')||(state.activityFilter==='agents'&&!['human','orchestrator'].includes(e.actor))||(state.activityFilter==='orchestrator'&&e.actor==='orchestrator'));
    const grouped = events.reduce((acc,e)=>{const k=shortDate(e.at);(acc[k] ||= []).push(e);return acc;},{});
    return `${heading('OBSERVABILITY','Activity timeline','Histórico unificado de eventos globais e individuais. Cada linha preserva o arquivo de origem para rastreabilidade.',`<button class="btn" data-action="timelineExport">${svg('download')} Exportar eventos</button>`)}
      <div class="timeline-layout"><section class="panel"><div class="toolbar"><div class="filter-row"><button class="filter-pill ${state.activityFilter==='all'?'active':''}" data-activity-filter="all">Todos</button><button class="filter-pill ${state.activityFilter==='human'?'active':''}" data-activity-filter="human">Human</button><button class="filter-pill ${state.activityFilter==='orchestrator'?'active':''}" data-activity-filter="orchestrator">Orchestrator</button><button class="filter-pill ${state.activityFilter==='agents'?'active':''}" data-activity-filter="agents">Agents</button></div><span class="muted tiny mono">${events.length} eventos · mais recentes primeiro</span></div><div class="event-feed">${Object.entries(grouped).map(([date,items])=>`<div class="event-date">${date.toUpperCase()} 2026</div>${items.map((e)=>eventCard(e)).join('')}`).join('')}</div></section>
      <aside class="timeline-side"><section class="panel">${panelHeader('Fontes agregadas','Não existe um único arquivo global com todos os eventos.')}
        <div class="panel-body source-key"><div class="source-key-row"><i class="source-key-dot"></i>.ai/product/events.ndjson <span class="muted mono" style="margin-left:auto">88</span></div><div class="source-key-row"><i class="source-key-dot demand"></i>13 demand events.ndjson <span class="muted mono" style="margin-left:auto">13 logs</span></div><div class="source-key-row"><i class="source-key-dot human"></i>Aprovações humanas <span class="muted mono" style="margin-left:auto">actor</span></div><div class="source-key-row"><i class="source-key-dot agent"></i>Retornos de agentes <span class="muted mono" style="margin-left:auto">ai-history</span></div></div></section>
        <section class="panel">${panelHeader('Eventos suportados','Tipos definidos nos contratos do framework.')}
        <div class="panel-body event-types">${['status.changed','approval.requested','approval.granted','approval.rejected','artifact.written','qa.verdict','delivery.pr','pr.checked','merge.confirmed','backlog.status','us.selected','interview.round'].map(t=>`<span>${t}</span>`).join('')}</div></section></aside></div>`;
  }
  function eventCard(e) {
    const symbol = e.tone==='success'?'✓':e.tone==='warning'?'!':'↗';
    return `<div class="event-card" data-event-ref="${D.events.indexOf(e)}"><span class="event-clock">${shortTime(e.at)}</span><span class="event-icon ${e.tone||''}">${symbol}</span><span class="event-content"><strong>${esc(e.summary)}</strong><p>${esc(e.actor)} · ${esc(e.type)}</p><span class="event-meta"><span>Fonte: ${esc(e.source.split('/').slice(0,3).join('/'))}</span><span>${esc(e.entity)}</span></span></span><span class="event-entity">${esc(e.entity)}</span></div>`;
  }

  function renderArtifacts() {
    const filtered = D.artifacts.filter(a=>a.group===state.artifactGroup);
    let selected = D.artifacts.find(a=>a.name===state.selectedArtifact);
    if(!selected || selected.group!==state.artifactGroup) { selected=filtered[0] || D.artifacts[0]; state.selectedArtifact=selected.name; }
    const groups = ['Product','Discovery','Backlog','Demand','QA','Delivery','Framework'];
    return `${heading('KNOWLEDGE & TRACEABILITY','Artifact explorer','Navegação semântica pelos arquivos do projeto. Leia o documento, localize sua origem e siga para o contexto relacionado.',`<button class="btn" data-action="artifactSearch">${svg('search')} Busca documental</button>`)}
      <div class="artifact-layout">
        <aside class="panel artifact-tree"><div class="tree-title">WORKSPACE TREE</div>${D.repoTree.map(treeRoot).join('')}</aside>
        <section class="panel artifact-file-list"><div class="tree-title">DOCUMENTOS · ${state.artifactGroup.toUpperCase()}</div><div class="filter-row artifact-group-filters">${groups.map(g=>`<button class="filter-pill ${state.artifactGroup===g?'active':''}" data-artifact-group="${g}">${g}</button>`).join('')}</div>${filtered.map(a=>`<button class="artifact-file-row ${a.name===state.selectedArtifact?'active':''}" data-artifact-select="${a.name}"><span class="file-glyph">${a.name.endsWith('.ndjson')?'ND':a.name.endsWith('.md')?'MD':'FILE'}</span><span class="file-row-copy"><strong>${esc(a.name)}</strong><span>${esc(a.kind)}</span></span></button>`).join('')}</section>
        <section class="panel doc-viewer"><div class="doc-viewer-head"><div class="doc-viewer-title"><strong>${esc(selected.name)} <span class="muted">· ${esc(selected.kind)}</span></strong><span>${esc(selected.path)}</span></div><a class="btn" href="${githubUrl(selected.path)}" target="_blank" rel="noreferrer">${svg('external')} GitHub</a></div><div class="doc-preview">${renderPreview(selected.preview)}</div><div class="doc-viewer-foot"><span>Atualizado: ${esc(selected.updated)}</span><span>Prévia textual · conteúdo baseado no repositório</span></div></section>
      </div>`;
  }
  function treeRoot(root) {
    const isOpen = true;
    return `<div class="tree-root"><button class="tree-node" data-tree-root="${esc(root.label)}"><span class="tree-caret">⌄</span><span class="tree-folder">▣</span><strong>${esc(root.label)}</strong></button>${(root.children||[]).map(c=>`<button class="tree-node depth-1" data-tree-group="${esc(c.label==='product'?'Product':c.label==='backlog'?'Backlog':c.label==='specs'?'Demand':c.label==='agents'?'Framework':c.label==='skills'?'Framework':c.label==='rules'?'Framework':c.label==='ai-history'?'Framework':c.label==='references'?'Framework':'Product')}"><span class="tree-caret">·</span><span class="tree-folder">${c.children?'▣':'▤'}</span>${esc(c.label)}${c.children?`<span class="muted tiny" style="margin-left:auto">${c.children.length}</span>`:''}</button>`).join('')}</div>`;
  }
  function renderPreview(text) {
    return text.split('\n').map(line=>{
      const t=esc(line);
      if(line.startsWith('# ')) return `<div class="md-h1">${t.slice(2)}</div>`;
      if(line.startsWith('## ')) return `<h2 class="md-h2">${t.slice(3)}</h2>`;
      if(line.startsWith('- ')) return `<p>• ${t.slice(2)}</p>`;
      if(!line.trim()) return '<div style="height:5px"></div>';
      return `<p>${t.replace(/`([^`]+)`/g,'<code class="md-code">$1</code>')}</p>`;
    }).join('');
  }

  function renderIntegrity() {
    return `${heading('DATA QUALITY','Integrity & diagnostics','O sistema não deve mascarar divergências. Cada alerta aponta as fontes envolvidas e sugere uma reconciliação sem modificar o repositório.',`<button class="btn" data-action="diagnosticExport">${svg('download')} Exportar diagnóstico</button>`)}
      <div class="metric-grid"><div class="panel metric-card metric-amber"><div class="metric-top"><span>Diagnósticos</span><span class="metric-icon">${svg('alert')}</span></div><div class="metric-value">4</div><div class="metric-foot">Encontrados no snapshot</div></div><div class="panel metric-card metric-red"><div class="metric-top"><span>Prioridade alta</span><span class="metric-icon">${svg('shield')}</span></div><div class="metric-value">2</div><div class="metric-foot">Divergências de status</div></div><div class="panel metric-card"><div class="metric-top"><span>Itens afetados</span><span class="metric-icon">${svg('list')}</span></div><div class="metric-value">8</div><div class="metric-foot">IDs distintos nas divergências de status</div></div><div class="panel metric-card metric-green"><div class="metric-top"><span>Modo de segurança</span><span class="metric-icon">${svg('check')}</span></div><div class="metric-value">Read-only</div><div class="metric-foot">Nenhum documento será alterado</div></div></div>
      <div class="diagnostic-grid">${D.diagnostics.map(diagnosticCard).join('')}</div>
      <section class="panel">${panelHeader('Regra de reconciliação proposta','As fontes são exibidas lado a lado; divergências não são resolvidas silenciosamente.')}
        <div class="panel-body reconciliation"><div><span class="recon-label">PRODUCT STATUS</span><strong>product.md</strong><p>Fase macro do produto e gates aprovados.</p></div><div class="recon-symbol">↔</div><div><span class="recon-label">DEMAND STATUS</span><strong>demand.md + events.ndjson</strong><p>Estado detalhado da execução, aprovações, QA e merge.</p></div><div class="recon-symbol">↔</div><div><span class="recon-label">BACKLOG STATUS</span><strong>Frontmatter do item</strong><p>Estado resumido da US ou Bug para a visão de planejamento.</p></div></div>
      </section>`;
  }
  function diagnosticCard(d) {
    const kind = d.severity==='high'?'danger':d.severity==='medium'?'warning':'neutral';
    return `<article class="panel diagnostic-card"><div class="diagnostic-top">${badge(d.severity==='high'?'Alta':d.severity==='medium'?'Média':'Baixa',kind)}<span class="mono tiny muted">${d.id}</span></div><h3>${esc(d.title)}</h3><p>${esc(d.detail)}</p><div class="diagnostic-affected">${d.affected.map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="diagnostic-source">${svg('file')} ${esc(d.source)}</div><div class="diagnostic-suggestion"><b>Reconciliação sugerida:</b> ${esc(d.suggestion)}</div></article>`;
  }

  function renderAbout() {
    return `${heading('PROTOTYPE NOTES','Sobre este protótipo','Uma demonstração navegável de como o Command Center pode apresentar os artefatos reais de uma software factory SDD.',`<a class="btn" href="https://github.com/Iuriaraujocs/contracts-connected" target="_blank" rel="noreferrer">${svg('external')} Repositório fonte</a>`)}
      <div class="about-grid"><section class="panel about-card"><h3>O que está sendo simulado</h3><p>Este protótipo apresenta uma fotografia documental do repositório contracts-connected, com o último estado histórico identificado em 12/12/2026. O indicador pulsante e o contador de atualização demonstram a experiência de monitoramento, mas não consultam arquivos nem alteram status.</p><ul><li>Dados históricos são navegáveis.</li><li>Status do produto permanece em implementation.</li><li>13 demandas aparecem como done.</li><li>Nenhum agente está efetivamente executando.</li></ul></section><section class="panel about-card"><h3>Stack do protótipo</h3><p>HTML, CSS e JavaScript puro, sem backend, banco ou dependências de build. O CSS é próprio, com tokens de design; não foi incluído Tailwind CDN para manter o protótipo acessível localmente mesmo sem conexão.</p><ul><li>Layout responsivo desktop-first.</li><li>Dados separados em data.js.</li><li>Navegação client-side e painéis laterais.</li><li>Links para arquivos e PRs reais do GitHub.</li></ul></section><section class="panel about-card"><h3>Snapshot e fontes</h3><p>Os dados foram organizados a partir de .ai/product, .ai/backlog, .ai/specs, .cursor/agents, .cursor/skills e ai-history. Os previews documentais são resumos fiéis dos documentos, não cópias integrais.</p><p><span class="code-path">12 dez 2026 · 15:28 UTC−3</span> é o último evento de merge observado no histórico de US0020.</p></section><section class="panel about-card"><h3>O que não é funcional ainda</h3><ul><li>Não monitora mudanças no filesystem.</li><li>Não lê outros workspaces dinamicamente.</li><li>Não executa skills ou agentes.</li><li>Não consulta tokens, custos ou usage de modelos.</li><li>Não escreve de volta nos arquivos .md ou .ndjson.</li></ul></section></div>`;
  }

  function render() {
    const views = {overview:renderOverview,lifecycle:renderLifecycle,backlog:renderBacklog,demands:renderDemands,agents:renderAgents,activity:renderActivity,artifacts:renderArtifacts,integrity:renderIntegrity,about:renderAbout};
    $('#pageContent').innerHTML = (views[state.view] || renderOverview)();
    const currentNav = $(`.nav-item[data-view="${state.view}"]`);
    $$('.nav-item').forEach(n=>n.classList.toggle('active',n===currentNav));
    $('#breadcrumbCurrent').textContent = ({overview:'Overview',lifecycle:'Product lifecycle',backlog:'Backlog explorer',demands:'Demand explorer',agents:'Agent observatory',activity:'Activity timeline',artifacts:'Artifact explorer',integrity:'Integrity & diagnostics',about:isEn()?'About this prototype':'Sobre o protótipo'})[state.view] || 'Overview';
    if (isEn()) applyI18n($('#pageContent'));
  }

  function navigate(view) { if(!['overview','lifecycle','backlog','demands','agents','activity','artifacts','integrity','about'].includes(view)) return; state.view=view; render(); window.scrollTo({top:0,behavior:'auto'}); $('#sidebar').classList.remove('open'); }
  function toast(message) { const t=document.createElement('div');t.className='toast';t.textContent=translateString(message);$('#toastRegion').appendChild(t);setTimeout(()=>t.remove(),3100); }
  function openDrawer(eyebrow,title,body) { $('#drawerEyebrow').textContent=eyebrow;$('#drawerTitle').textContent=title;$('#drawerBody').innerHTML=body;document.body.classList.add('drawer-open');$('#detailDrawer').setAttribute('aria-hidden','false'); if(isEn()) applyI18n($('#detailDrawer')); }
  function closeDrawer() { document.body.classList.remove('drawer-open');$('#detailDrawer').setAttribute('aria-hidden','true'); }

  function backlogFilePath(id) {
    const slugs = {
      US0001:'scaffold-monorepo-container', US0002:'sqlite-migrations', US0003:'ai-service-demo-catalog',
      US0004:'quality-eslint-vitest', US0005:'document-analyze-api', US0006:'frontend-vue-superdoc',
      US0007:'template-persist-remove', US0008:'docx-generation-merge', US0009:'gemini-groq-providers',
      US0012:'cadastrar-contrato-origem', US0013:'provider-canto-pagina', US0014:'validar-sugestao-sim-nao',
      US0015:'resumir-confirmar-template', US0016:'manter-remover-template', US0017:'escolher-template-preencher-campos',
      US0018:'conferir-baixar-docx', US0019:'backend-layered-refactor', US0020:'sucesso-apos-download',
      BUG0001:'contrato-gerado-nao-substitui-valores', BUG0002:'endereco-sem-hash-e-sem-new',
      BUG0003:'id-longo-estoura-card', BUG0004:'listagem-template-acoes-na-linha',
      BUG0005:'resumo-contador-review-again', BUG0006:'template-pronto-marca-sucesso',
      BUG0007:'conferencia-faixa-e-sublinhado', BUG0008:'formulario-abre-com-dados-do-template'
    };
    const slug = slugs[id];
    return slug ? `.ai/backlog/${id}-${slug}/${id}-${slug}.md` : '.ai/backlog/BACKLOG.md';
  }

  function openBacklogDetail(id) {
    const x=D.backlog.find(i=>i.id===id); if(!x)return;
    const d=D.demands.find(z=>z.id===x.relatedDemand)||D.demands.find(z=>z.items.includes(id));
    const conflict=hasBacklogConflict(x.id);
    const sourcePath=backlogFilePath(x.id);
    openDrawer('BACKLOG ITEM',`${x.id} · ${x.title}`,`
      <div class="drawer-section"><div style="display:flex;gap:7px;flex-wrap:wrap">${typeTag(x.type)}${statusBadge(x.status)}${x.priority==='alta'?badge('Prioridade alta','warning'):badge('Prioridade média','neutral')}</div></div>
      <div class="drawer-section"><h3>Metadados</h3>${drawerKV('ID',x.id)}${drawerKV('Tipo',x.type)}${drawerKV('Prioridade',x.priority)}${drawerKV('Dependências',x.deps.join(', ')||'—')}<div class="drawer-kv"><span>Arquivo fonte</span><span><a class="drawer-artifact-link" href="${githubUrl(sourcePath)}" target="_blank" rel="noreferrer" title="Abrir ${esc(sourcePath)} no GitHub (nova aba)" aria-label="Abrir arquivo fonte ${esc(sourcePath)} no GitHub em nova aba">${esc(sourcePath)}${svg('external')}</a></span></div></div>
      <div class="drawer-section"><h3>Rastreabilidade</h3><p class="drawer-text">${d?`Vinculado à execução <b>${d.id}</b>, que agrupa ${d.items.join(', ')}. Status registrado em demand.md: <b>${d.status}</b>.`:'Nenhuma execução correlacionada no snapshot.'}</p>${d?`<button class="btn" data-drawer-demand="${d.id}">Abrir execução ${svg('arrow')}</button>`:''}</div>
      ${conflict?`<div class="drawer-alert">${svg('alert')} <div><strong>Divergência de status detectada</strong><p>O frontmatter deste item está como <b>ready</b>, enquanto a demanda vinculada registra <b>done</b> e o PR foi mergeado. O protótipo mantém as duas fontes visíveis.</p></div></div>`:''}
      <div class="drawer-section"><h3>Dependências</h3><div class="drawer-text">${x.deps.length?x.deps.map(id=>`<span class="code-path">${id}</span>`).join(' '):'Este item não possui dependência declarada.'}</div></div>
      <a class="btn primary" target="_blank" rel="noreferrer" href="${githubUrl(sourcePath)}">Abrir no GitHub ${svg('external')}</a>`);
  }

  function drawerKV(k,v){return `<div class="drawer-kv"><span>${esc(k)}</span><span>${esc(v)}</span></div>`;}

  function openDemandDetail(id) {
    const d=D.demands.find(x=>x.id===id);if(!d)return;
    openDrawer('DEMAND EXECUTION',`${d.id} · ${d.title}`,`<div class="drawer-section"><div style="display:flex;gap:7px;flex-wrap:wrap">${typeTag(d.type)}${statusBadge(d.status)}</div></div><div class="drawer-section"><h3>Execução</h3>${drawerKV('Itens agrupados',d.items.join(', '))}${drawerKV('Branch',d.branch)}${drawerKV('Checkout',d.checkout)}${drawerKV('QA cycles',String(d.qaCycles))}${drawerKV('Atualizado',d.updated)}</div><div class="drawer-section"><h3>Delivery</h3>${drawerKV('Pull request',`#${d.pr}`)}<a class="btn" href="https://github.com/Iuriaraujocs/contracts-connected/pull/${d.pr}" target="_blank" rel="noreferrer">Abrir PR no GitHub ${svg('external')}</a></div><div class="drawer-section"><h3>Arquivo principal</h3><div class="drawer-code">${esc(d.path+'/demand.md')}</div><button class="btn" data-drawer-artifact="demand.md">Ver prévia no Artifact Explorer</button></div><div class="drawer-section"><h3>Estado</h3><p class="drawer-text">O frontmatter da demanda registra <b>${d.status}</b>. O histórico de eventos individual confirma o fechamento pelo merge do PR.</p></div>`);
  }

  function openArtifact(a) {
    openDrawer('ARTIFACT PREVIEW',a.name,`<div class="drawer-section"><div class="drawer-code">${esc(a.path)}</div></div><div class="drawer-section"><h3>${esc(a.kind)}</h3><div class="drawer-text">${renderPreview(a.preview)}</div></div><div class="drawer-section"><h3>Contexto</h3>${drawerKV('Grupo',a.group)}${drawerKV('Atualizado',a.updated)}<a class="btn primary" href="${githubUrl(a.path)}" target="_blank" rel="noreferrer">Abrir arquivo no GitHub ${svg('external')}</a></div>`);
  }

  function openAgent(a) {
    openDrawer('AGENT DEFINITION',a.id,`<div class="drawer-section"><div style="display:flex;gap:8px;align-items:center">${badge(a.group,'purple')}${badge(`model: ${a.model}`,'info')}</div></div><div class="drawer-section"><h3>Responsabilidade</h3><p class="drawer-text">${esc(a.role)}.</p></div><div class="drawer-section"><h3>Artefatos de saída</h3>${a.outputs.map(x=>`<div class="drawer-kv"><span>Output</span><span>${esc(x)}</span></div>`).join('')}</div><div class="drawer-section"><h3>Metadados de execução</h3>${drawerKV('Retornos indexados',a.runCount===null?'Não quantificado':String(a.runCount))}${drawerKV('Modelo configurado',a.model)}<p class="drawer-text">O valor <code>inherit</code> indica herança do modelo do host. O modelo configurado não deve ser confundido com o modelo efetivamente usado em cada execução.</p></div><div class="drawer-section"><h3>Definição real</h3><div class="drawer-code">.cursor/agents/${a.id}.md</div></div>`);
  }

  function showEvent(index) {
    const e=D.events[index];if(!e)return;
    openDrawer('EVENT RECORD',e.type,`<div class="drawer-section">${badge(e.tone==='success'?'Concluído':e.tone==='warning'?'Atenção':'Evento',e.tone==='success'?'success':e.tone==='warning'?'warning':'info')}</div><div class="drawer-section"><h3>Evento</h3><p class="drawer-text">${esc(e.summary)}</p>${drawerKV('At',`${shortDate(e.at)} ${shortTime(e.at)} UTC−3`)}${drawerKV('Actor',e.actor)}${drawerKV('Type',e.type)}${drawerKV('Entity',e.entity)}</div><div class="drawer-section"><h3>Fonte do evento</h3><div class="drawer-code">${esc(e.source)}</div><a class="btn" href="${githubUrl(e.source)}" target="_blank" rel="noreferrer">Abrir fonte no GitHub ${svg('external')}</a></div>`);
  }

  function globalSearch(q) {
    const s=q.trim().toLowerCase(); if(!s)return [];
    const results=[];
    D.backlog.filter(x=>`${x.id} ${x.title}`.toLowerCase().includes(s)).slice(0,5).forEach(x=>results.push({kind:'Backlog',title:`${x.id} · ${x.title}`,sub:'Item de backlog',action:()=>{navigate('backlog');openBacklogDetail(x.id);}}));
    D.demands.filter(x=>`${x.id} ${x.title} ${x.items.join(' ')}`.toLowerCase().includes(s)).slice(0,5).forEach(x=>results.push({kind:'Demand',title:`${x.id} · ${x.title}`,sub:'Execução de demanda',action:()=>{state.selectedDemand=x.id;navigate('demands');}}));
    D.agents.filter(x=>`${x.id} ${x.role}`.toLowerCase().includes(s)).slice(0,4).forEach(x=>results.push({kind:'Agent',title:x.id,sub:x.role,action:()=>{navigate('agents');openAgent(x);}}));
    D.artifacts.filter(x=>`${x.name} ${x.path} ${x.kind}`.toLowerCase().includes(s)).slice(0,5).forEach(x=>results.push({kind:'Artifact',title:x.name,sub:x.path,action:()=>{state.artifactGroup=x.group;state.selectedArtifact=x.name;navigate('artifacts');}}));
    return results.slice(0,12);
  }
  function openSearch(q) {
    const results=globalSearch(q);
    openDrawer('GLOBAL SEARCH',`Resultados para “${q}”`,results.length?results.map((r,i)=>`<button class="search-result" data-search-result="${i}"><span class="search-result-kind">${r.kind}</span><strong>${esc(r.title)}</strong><small>${esc(r.sub)}</small></button>`).join(''):`<div class="empty-state">Nenhum resultado encontrado para “${esc(q)}”.</div>`);
    $$('.search-result').forEach((b,i)=>b.addEventListener('click',()=>{closeDrawer();results[i].action();}));
  }

  // Delegação única de cliques e de digitação, registrada uma vez no fim do
  // IIFE. O conteúdo de #pageContent é reconstruído a cada render(), então
  // listeners por elemento viram lixo a cada navegação — e, nos elementos
  // persistentes fora dele (sidebar, drawer), se acumulavam a cada render:
  // cada clique disparava navigate() uma vez por listener acumulado, cada
  // render somava mais listeners, e o custo por clique dobrava até travar.
  // Com delegação, um clique sempre executa exatamente uma ação.
  function handlePageClick(e) {
    const closest = (sel) => e.target.closest(sel);
    let el;
    if ((el = closest('[data-language]'))) { setLanguage(el.dataset.language); return; }
    if ((el = closest('[data-drawer-demand]'))) { closeDrawer(); state.selectedDemand = el.dataset.drawerDemand; navigate('demands'); return; }
    if ((el = closest('[data-drawer-artifact]'))) { closeDrawer(); state.artifactGroup = 'Demand'; state.selectedArtifact = 'demand.md'; navigate('artifacts'); return; }
    if ((el = closest('[data-backlog-status]'))) { state.backlogFilter = el.dataset.backlogStatus; render(); return; }
    if ((el = closest('[data-backlog-type]'))) { state.backlogType = el.dataset.backlogType; render(); return; }
    if ((el = closest('[data-activity-filter]'))) { state.activityFilter = el.dataset.activityFilter; render(); return; }
    if ((el = closest('[data-artifact-group]'))) { state.artifactGroup = el.dataset.artifactGroup; state.selectedArtifact = (D.artifacts.find(a => a.group === state.artifactGroup) || D.artifacts[0]).name; render(); return; }
    if ((el = closest('[data-artifact-select]'))) { state.selectedArtifact = el.dataset.artifactSelect; render(); return; }
    if ((el = closest('[data-tree-group]'))) { state.artifactGroup = el.dataset.treeGroup; state.selectedArtifact = (D.artifacts.find(a => a.group === state.artifactGroup) || D.artifacts[0]).name; render(); return; }
    if ((el = closest('[data-demand-tab]'))) { state.demandTab = el.dataset.demandTab; render(); return; }
    if ((el = closest('[data-select-demand]'))) { state.selectedDemand = el.dataset.selectDemand; state.demandTab = 'journey'; render(); return; }
    if ((el = closest('[data-agent-run]'))) { const r = D.agentRuns[Number(el.dataset.agentRun)]; if (r) openDrawer('AGENT RETURN', r.agent, `<div class="drawer-section">${badge(r.model,'info')} ${badge(r.duration,'success')}</div><div class="drawer-section"><h3>Tarefa executada</h3><p class="drawer-text">${esc(r.task)}</p>${drawerKV('Modelo',r.model)}${drawerKV('Tempo ativo',r.duration)}${drawerKV('Registrado em',r.at)}</div><div class="drawer-section"><h3>Nota de origem</h3><p class="drawer-text">${esc(r.note)}</p><div class="drawer-code">${esc(r.source)}</div></div>`); return; }
    if ((el = closest('[data-agent]'))) { openAgent(D.agents.find(x => x.id === el.dataset.agent)); return; }
    if ((el = closest('[data-phase]'))) { const p = D.phases.find(x => x.id === el.dataset.phase); if (p) openDrawer('PRODUCT PHASE', p.title, `<p class="drawer-text">${esc(p.subtitle)}</p><div class="drawer-section"><h3>Status</h3>${statusBadge(p.status)} ${drawerKV('Data',p.date)}${drawerKV('Histórico',p.rounds)}</div><div class="drawer-section"><h3>Artefatos associados</h3>${p.artifacts.map(a=>`<div class="drawer-kv"><span>Artifact</span><span><a class="drawer-artifact-link" href="${phaseArtifactUrl(a)}" target="_blank" rel="noreferrer" title="Abrir ${esc(a)} no GitHub (nova aba)" aria-label="Abrir artefato ${esc(a)} no GitHub em nova aba">${esc(a)}${svg('external')}</a></span></div>`).join('')}</div>`); return; }
    if ((el = closest('[data-event-ref]'))) { showEvent(Number(el.dataset.eventRef)); return; }
    if ((el = closest('[data-event]'))) { showEvent(Number(el.dataset.event)); return; }
    if ((el = closest('[data-backlog-id]'))) { openBacklogDetail(el.dataset.backlogId); return; }
    if ((el = closest('[data-demand]'))) { state.selectedDemand = el.dataset.demand; navigate('demands'); return; }
    if ((el = closest('[data-action]'))) { handleAction(el.dataset.action); return; }
    if ((el = closest('[data-view]'))) { e.preventDefault(); navigate(el.dataset.view); }
  }
  function handleBacklogSearchInput(e) {
    if (e.target.id !== 'backlogSearch') return;
    state.backlogQuery = e.target.value;
    const table = $('#backlogRows');
    if (table) table.innerHTML = D.backlog.filter(x => (state.backlogFilter === 'all' || x.status === state.backlogFilter) && (state.backlogType === 'all' || x.type === state.backlogType) && (`${x.id} ${x.title} ${x.deps.join(' ')} ${x.relatedDemand}`).toLowerCase().includes(state.backlogQuery.toLowerCase())).map(backlogRow).join('');
  }

  function handleAction(action) {
    if(action==='snapshot') toast('Snapshot documental fixo: 12/12/2026 · 15:28 UTC−3.');
    if(action==='backlogExport') toast('Exportação demonstrativa: os dados permanecem neste protótipo estático.');
    if(action==='timelineExport') toast('Timeline demonstrativa. A fonte permanece em events.ndjson.');
    if(action==='diagnosticExport') toast('Diagnóstico pronto para revisão; nenhuma correção automática foi aplicada.');
    if(action==='showDemandNote') openDrawer('DATA MODEL','Demanda ≠ item de backlog',`<p class="drawer-text">Uma execução demand-flow pode agrupar mais de uma US ou Bug. Exemplo: BUG0001, BUG0007 e BUG0008 compartilham um diretório de demanda e o PR #11.</p><p class="drawer-text">Por isso, o Command Center representa separadamente <b>BacklogItem</b>, <b>DemandExecution</b> e <b>Delivery</b>.</p>`);
    if(action==='agentContract') { const a=D.artifacts.find(x=>x.name==='retorno.md'); if(a)openArtifact(a); }
    if(action==='artifactSearch') { const q=prompt(isEn()?'Search document by name or path:':'Buscar documento por nome ou path:');if(q)openSearch(q); }
  }

  // Global bindings — registrados uma única vez. A delegação cobre a sidebar
  // ([data-view]), o conteúdo recriado a cada render() e os botões do drawer.
  document.addEventListener('click', handlePageClick);
  document.addEventListener('input', handleBacklogSearchInput);
  $('#drawerClose').addEventListener('click',closeDrawer);
  $('#drawerBackdrop').addEventListener('click',closeDrawer);
  $('#menuToggle').addEventListener('click',()=>$('#sidebar').classList.add('open'));
  $('#sidebarClose').addEventListener('click',()=>$('#sidebar').classList.remove('open'));
  $('#notificationButton').addEventListener('click',()=>navigate('integrity'));
  const search=$('#globalSearch');
  search.addEventListener('keydown',e=>{if(e.key==='Enter'&&search.value.trim())openSearch(search.value);if(e.key==='Escape'){search.value='';search.blur();}});
  document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();}if(e.key==='Escape')closeDrawer();if(e.altKey&&/^[1-5]$/.test(e.key)){const views=['overview','lifecycle','backlog','demands','agents'];navigate(views[Number(e.key)-1]);}});

  // Simulação: atualiza somente o contador visual, nunca o snapshot ou os status.
  let simulatedSeconds=0;
  setInterval(()=>{simulatedSeconds++;const el=$('#simulationClock');if(el)el.textContent=isEn()?`Last simulated update ${simulatedSeconds}s ago`:`Última atualização simulada há ${simulatedSeconds}s`;},1000);

  $$('[data-icon]').forEach(el => { el.innerHTML = svg(el.dataset.icon); });
  setLanguage(state.lang);
})();
