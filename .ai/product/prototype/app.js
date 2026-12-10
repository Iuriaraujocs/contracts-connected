/* Navigable prototype. Not product code. */
(function () {
  var STORE_KEY = "cc-prototype-v1";
  var ROUTES = {
    "#/templates/new": "screen-templates-new",
    "#/templates/new/analysis": "screen-templates-new-analysis",
    "#/templates/new/review": "screen-templates-new-review",
    "#/templates/new/summary": "screen-templates-new-summary",
    "#/templates/new/ready": "screen-templates-new-ready",
    "#/contracts/new": "screen-contracts-new",
    "#/contracts/new/fill": "screen-contracts-new-fill",
    "#/contracts/new/review": "screen-contracts-new-review"
  };
  var STATUSES = [
    "Reading the document…",
    "Looking for details that can change from one subcontract to the next…",
    "Getting them ready for you to review…",
    "Ready."
  ];

  var state = {
    provider: "demo",
    templates: [],
    setup: blankSetup(),
    draft: null,
    readyId: "",
    generation: null,
    preview: "flow",
    modal: null,
    returnFocus: null,
    timer: null,
    finishWait: null,
    fileWait: null,
    openingFile: "",
    lastField: "",
    focusId: "",
    focusSelector: "",
    seenHash: ""
  };

  var main = document.getElementById("main");
  var modalRoot = document.getElementById("modal-root");
  var providerSelect = document.getElementById("provider");
  var previewSelect = document.getElementById("preview-state");

  function blankSetup() {
    return { title: "", category: "", sourceId: "", fileName: "", simulated: false, error: "" };
  }

  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (data.provider === "gemini" || data.provider === "groq" || data.provider === "demo") state.provider = data.provider;
      if (Array.isArray(data.templates)) state.templates = data.templates.filter(validTemplate);
    } catch (err) {
      state.templates = [];
    }
  }

  function validTemplate(tpl) {
    return tpl && typeof tpl.id === "string" && typeof tpl.title === "string" && typeof tpl.sourceId === "string" && Array.isArray(tpl.fields);
  }

  function saveStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ provider: state.provider, templates: state.templates }));
    } catch (err) { /* preview still runs without storage */ }
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function icon(name) {
    var paths = {
      arrow: '<path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      back: '<path d="M19 12H5M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      check: '<path d="M5 13l4 4L19 7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      file: '<path d="M7 3.5h7l5 5V20.5H7zM14 3.5V9h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
      lock: '<rect x="6" y="11" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 11V8a3 3 0 0 1 6 0v3" fill="none" stroke="currentColor" stroke-width="1.6"/>',
      repeat: '<path d="M7 8h11l-2.2-2.2M17 16H6l2.2 2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>'
    };
    return '<svg class="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (paths[name] || "") + "</svg>";
  }

  var T = {
    progress: "mx-auto mb-8 max-w-3xl",
    progressHead: "mb-2 flex items-end justify-between gap-3",
    eyebrow: "font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted",
    progressLabel: "text-sm text-muted",
    track: "h-1.5 overflow-hidden rounded-full bg-line",
    trackFill: "h-full bg-action transition-[width] duration-500",
    intro: "mx-auto mb-8 max-w-2xl text-center",
    h1: "font-display text-[2.5rem] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink",
    lede: "mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted",
    card: "relative mx-auto max-w-3xl rounded-2xl border border-line bg-paper px-6 py-8 shadow-card md:px-10",
    kicker: "font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted",
    label: "mb-1 mt-3 block text-sm font-bold",
    optional: "font-normal text-muted",
    input: "w-full rounded-md border border-line bg-paper px-3 py-2.5 text-base outline-none focus:border-ink",
    inputBad: "w-full rounded-md border-2 border-oxblood bg-paper px-3 py-2.5 text-base outline-none",
    hint: "mt-1 block text-sm leading-snug text-muted",
    grid: "mt-5 grid gap-4 sm:grid-cols-2",
    primary: "inline-flex w-full items-center justify-center gap-2 rounded-md bg-action px-4 py-3 text-sm font-semibold text-white shadow-none disabled:cursor-not-allowed disabled:opacity-40",
    secondary: "inline-flex w-full items-center justify-center rounded-md bg-navy px-4 py-3 text-sm font-semibold text-white shadow-none",
    text: "inline-flex items-center justify-center gap-2 px-2 py-2 text-sm font-semibold text-muted",
    danger: "inline-flex flex-1 items-center justify-center rounded-md bg-oxblood px-4 py-3 text-sm font-bold text-paper",
    workspace: "grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]",
    shell: "clipboard order-2 rounded-2xl border border-line p-3 md:p-4 lg:order-1 lg:max-h-[calc(100vh-12rem)] lg:overflow-auto",
    toolbar: "mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-muted",
    pill: "inline-flex items-center gap-2 rounded-md border border-line bg-paper px-2.5 py-1.5",
    panel: "slip rise-late relative z-10 order-1 rounded-2xl border border-line bg-paper p-5 pt-7 shadow-card lg:order-2 lg:sticky lg:top-24",
    panelTitle: "mt-2 font-display text-[1.7rem] font-extrabold leading-tight tracking-[-0.03em]",
    panelCopy: "mt-2 text-sm leading-relaxed text-muted",
    counter: "mt-3 flex items-center justify-between gap-3 rounded-md bg-manila px-3 py-2.5 text-sm",
    question: "mt-4 font-display text-xl font-extrabold leading-snug tracking-[-0.03em]",
    source: "mt-3 rounded-md bg-manila p-3",
    sourceLabel: "mb-1 font-mono text-[11px] font-normal uppercase tracking-[0.05em] text-muted",
    sourceText: "font-doc text-[15px] leading-relaxed",
    choice: "choice-option mt-2 flex w-full items-start gap-3 rounded-xl border border-line bg-paper p-3 text-left",
    choiceOn: "choice-option is-chosen mt-2 flex w-full items-start gap-3 rounded-xl border-2 border-action bg-wash p-3 text-left",
    choiceIcon: "grid h-8 w-8 shrink-0 place-items-center rounded-md bg-manila text-muted",
    choiceIconOn: "grid h-8 w-8 shrink-0 place-items-center rounded-md bg-paper text-ink",
    actions: "mt-4 flex gap-2",
    prev: "grid h-11 w-11 shrink-0 place-items-center rounded-md border border-line bg-manila disabled:opacity-40",
    next: "inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-action px-4 py-3 text-sm font-semibold text-white shadow-none disabled:cursor-not-allowed disabled:opacity-40",
    legend: "mx-auto mt-3 max-w-3xl text-center text-sm leading-relaxed text-muted",
    footer: "mx-auto mt-5 flex max-w-3xl items-center justify-between gap-3",
    reviewFoot: "mt-4 flex flex-wrap items-center justify-between gap-3",
    library: "mx-auto grid max-w-3xl gap-3",
    row: "flex flex-col gap-4 rounded-2xl border border-line bg-paper p-4 shadow-card sm:flex-row sm:items-center sm:justify-between",
    empty: "mx-auto mt-8 max-w-lg text-center",
    finish: "rise-late mx-auto max-w-xl rounded-2xl border border-line bg-paper px-8 py-10 text-center shadow-card",
    drop: "mt-4 rounded-2xl border-2 border-dashed border-line bg-manila px-5 py-8 text-center",
    fileBtn: "mt-3 inline-flex cursor-pointer items-center gap-2 rounded-md border border-line bg-paper px-3 py-2 text-sm font-bold",
    fileOn: "grid w-full gap-0.5 rounded-xl border-2 border-action bg-wash px-3 py-3 text-left",
    fileOff: "grid w-full gap-0.5 rounded-xl border border-line bg-paper px-3 py-3 text-left",
    info: "my-3 rounded-md bg-manila px-3 py-3 text-sm leading-snug text-ink",
    modalBack: "fixed inset-0 z-30 grid place-items-center p-4",
    modal: "max-h-[86vh] w-full max-w-md overflow-auto rounded-2xl border border-line bg-paper p-6 shadow-card",
    modalH: "font-display text-3xl font-extrabold leading-tight tracking-[-0.03em]",
    modalActions: "mt-4 flex gap-2",
    passageBox: "max-h-36 overflow-auto font-doc text-sm leading-relaxed"
  };

  function fieldById(id) {
    for (var i = 0; i < CC_DATA.fields.length; i++) if (CC_DATA.fields[i].id === id) return CC_DATA.fields[i];
    return null;
  }

  function sourceById(id) {
    for (var i = 0; i < CC_DATA.sources.length; i++) if (CC_DATA.sources[i].id === id) return CC_DATA.sources[i];
    return null;
  }

  function isWordName(name) {
    return /\.(doc|docx)$/i.test(String(name || "").split(/[/\\]/).pop());
  }

  function sourceByFile(name) {
    var lower = String(name || "").toLowerCase().split(/[/\\]/).pop();
    for (var i = 0; i < CC_DATA.sources.length; i++) {
      if (CC_DATA.sources[i].standIn) continue;
      if (CC_DATA.sources[i].fileName.toLowerCase() === lower) return CC_DATA.sources[i];
    }
    return null;
  }

  function templateById(id) {
    for (var i = 0; i < state.templates.length; i++) if (state.templates[i].id === id) return state.templates[i];
    return null;
  }

  function titleTaken(title) {
    var key = String(title || "").trim().toLowerCase();
    if (!key) return false;
    return state.templates.some(function (tpl) { return tpl.title.trim().toLowerCase() === key; });
  }

  function blankCountLabel(n) {
    return n === 1 ? "1 blank to fill" : n + " blanks to fill";
  }

  function clearTimer() {
    if (state.timer) clearInterval(state.timer);
    if (state.finishWait) clearTimeout(state.finishWait);
    state.timer = null;
    state.finishWait = null;
  }

  function go(hash) {
    if (location.hash === hash) render();
    else location.hash = hash;
  }

  function page(opts) {
    var head = opts.hideIntro ? "" : '<div class="' + T.intro + '"><h1 class="' + T.h1 + '">' + esc(opts.title) + '</h1><p class="' + T.lede + '">' + esc(opts.subtitle) + "</p></div>";
    return '<section id="' + opts.id + '" data-route="' + opts.route + '" class="rise">' +
      progress(opts.step, opts.total, opts.eyebrow) + head + opts.body + "</section>";
  }

  function progress(step, total, eyebrow) {
    return '<div class="' + T.progress + '"><div class="' + T.progressHead + '"><span class="' + T.eyebrow + '">' + esc(eyebrow) +
      '</span><span class="' + T.progressLabel + '">Step ' + step + " of " + total + "</span></div>" +
      '<div class="' + T.track + '" aria-hidden="true"><div id="step-fill" class="' + T.trackFill + '" style="width:' + Math.round((step / total) * 100) + '%"></div></div></div>';
  }

  function callout(kind, text, id) {
    var tone = {
      danger: "my-3 rounded-md bg-danger-soft px-3 py-3 text-sm leading-snug text-danger-ink",
      warning: "my-3 rounded-md bg-warning-soft px-3 py-3 text-sm leading-snug text-warning-ink",
      success: "my-3 rounded-md bg-success-soft px-3 py-3 text-sm leading-snug text-success-ink",
      info: T.info
    };
    return '<div class="' + tone[kind] + '"' + (id ? ' id="' + id + '"' : "") + ' role="alert">' + esc(text) + "</div>";
  }

  function formModel() {
    return state.draft || state.setup;
  }

  function syncFilePhase() {
    if (!state.draft) return;
    if (state.draft.phase !== "review" && state.draft.phase !== "holding") return;
    var same = state.draft.sourceId && state.draft.sourceId === state.draft.analyzedSourceId && state.draft.fileName === state.draft.analyzedFileName && Object.keys(state.draft.decisions).length;
    state.draft.phase = same ? "review" : "holding";
  }

  function displayName(field, draft) {
    var edit = draft && draft.edits && draft.edits[field.id];
    return (edit && edit.name) || field.name;
  }

  function displayDesc(field, draft) {
    var edit = draft && draft.edits && draft.edits[field.id];
    return (edit && edit.description) || field.description;
  }

  function moneyText(raw) {
    var words = CC_DATA.amountInWords(raw);
    if (!words) return String(raw || "");
    return words + " (" + raw + ")";
  }

  function acceptedFromDraft(draft) {
    var source = sourceById(draft.sourceId);
    var list = [];
    CC_DATA.fields.forEach(function (field) {
      if (draft.decisions[field.id] !== "variable") return;
      list.push({
        id: field.id,
        name: displayName(field, draft),
        description: displayDesc(field, draft),
        sourceValue: source.values[field.id],
        money: !!field.money,
        wide: !!field.wide,
        long: !!field.long,
        extra: false
      });
    });
    draft.extras.forEach(function (extra) {
      list.push({
        id: "extra:" + extra.id,
        name: extra.name,
        description: extra.description,
        sourceValue: extra.sourceText,
        wide: true,
        long: extra.sourceText.length > 90,
        extra: true,
        passageId: extra.passageId
      });
    });
    return list;
  }

  function resolveField(part, ctx) {
    var id = part.f;
    var field = fieldById(id);
    var sourceValue = ctx.source.values[id] || "";
    var accepted = ctx.accepted.has(id);
    var raw = ctx.mode === "check" && accepted ? (ctx.values[id] || "") : sourceValue;
    var empty = ctx.mode === "check" && accepted && !String(raw).trim();
    var text = empty ? "Still to fill in" : (field && field.money && String(raw).trim() ? moneyText(raw) : raw);
    if (!accepted && ctx.mode === "check") {
      return { html: esc(field && field.money ? moneyText(sourceValue) : sourceValue), plain: field && field.money ? moneyText(sourceValue) : sourceValue };
    }
    if (ctx.mode === "check" || ctx.mode === "summary") {
      var cls = "mark" + (empty ? " is-empty" : " is-variable") + (part.upper ? " is-upper" : "") + (part.block ? " is-block" : "");
      var shown = ctx.mode === "summary" ? (field && field.money ? moneyText(sourceValue) : sourceValue) : text;
      if (ctx.mode === "summary" && ctx.decisions[id] === "fixed") cls = "mark is-fixed" + (part.upper ? " is-upper" : "") + (part.block ? " is-block" : "");
      if (ctx.mode === "summary" && !ctx.decisions[id]) cls = "mark is-pending" + (part.upper ? " is-upper" : "") + (part.block ? " is-block" : "");
      return { html: '<span class="' + cls + '">' + esc(shown) + "</span>", plain: shown };
    }
    var classes = ["mark"];
    if (ctx.currentId === id) classes.push("is-current");
    else if (ctx.decisions[id] === "fixed") classes.push("is-fixed");
    else if (ctx.decisions[id] === "variable") classes.push("is-variable");
    else classes.push("is-pending");
    if (part.upper) classes.push("is-upper");
    if (part.block) classes.push("is-block");
    var current = ctx.currentId === id ? ' aria-current="true"' : "";
    return {
      html: '<button type="button" class="' + classes.join(" ") + '" data-action="goto-field" data-field="' + id + '"' + current + ">" + esc(text) + "</button>",
      plain: text
    };
  }

  function resolvePassage(id, ctx) {
    var passage = CC_DATA.passages[id];
    var extra = null;
    (ctx.extras || []).forEach(function (item) { if (item.passageId === id) extra = item; });
    if (!extra || ctx.mode === "review") return { html: esc(passage.text), plain: passage.text };
    if (ctx.mode === "summary") {
      return {
        html: '<button type="button" class="mark is-variable is-block" data-action="edit-extra" data-extra="' + extra.id + '">' + esc(passage.text) + "</button>",
        plain: passage.text
      };
    }
    var key = "extra:" + extra.id;
    var raw = ctx.values[key] || "";
    var empty = !String(raw).trim();
    var text = empty ? "Still to fill in" : raw;
    return {
      html: '<span class="mark is-block ' + (empty ? "is-empty" : "is-variable") + '">' + esc(text) + "</span>",
      plain: text
    };
  }

  function passageButton(id) {
    var passage = CC_DATA.passages[id];
    return '<button type="button" class="passage is-block" data-action="add-passage" data-passage="' + id + '">' + esc(passage.text) + "</button>";
  }

  function renderDocument(ctx) {
    var lines = [];
    var plain = [];
    function pushParts(parts, block) {
      var html = "";
      var text = "";
      parts.forEach(function (part) {
        if (part.t) { html += esc(part.t); text += part.t; return; }
        if (part.f) {
          var resolved = resolveField(part, ctx);
          html += resolved.html;
          text += resolved.plain;
        }
      });
      lines.push(block ? html : "<p>" + html + "</p>");
      plain.push(text);
    }
    var headerLines = [
      [CC_DATA.header[0]],
      [CC_DATA.header[1], CC_DATA.header[2]],
      [CC_DATA.header[3], CC_DATA.header[4]]
    ];
    var headerHtml = '<div class="doc-header">';
    var headerPlain = [];
    headerLines.forEach(function (line) {
      var html = "<div>";
      var text = "";
      line.forEach(function (part) {
        if (part.t) { html += esc(part.t); text += part.t; }
        if (part.f) {
          var bit = resolveField(part, ctx);
          html += bit.html;
          text += part.upper ? String(bit.plain).toUpperCase() : bit.plain;
        }
      });
      headerHtml += html + "</div>";
      headerPlain.push(text);
    });
    headerHtml += "</div>";
    lines.push(headerHtml);
    plain.push(headerPlain.join("\n"));

    CC_DATA.blocks.forEach(function (block) {
      if (block.type === "title") {
        lines.push('<h2 class="doc-title">' + esc(block.text) + "</h2>");
        plain.push(block.text);
      } else if (block.type === "scope") {
        var scope = resolveField({ f: "scope_name" }, ctx);
        lines.push('<p class="doc-sub">' + scope.html + "</p>");
        plain.push(scope.plain);
      } else if (block.type === "h") {
        lines.push('<p class="doc-heading">' + esc(block.text) + "</p>");
        plain.push(block.text);
      } else if (block.type === "p") {
        pushParts(block.parts);
      } else if (block.type === "passage") {
        var extra = (ctx.extras || []).some(function (item) { return item.passageId === block.id; });
        if (ctx.mode === "summary" && !extra) {
          lines.push("<p>" + passageButton(block.id) + "</p>");
          plain.push(CC_DATA.passages[block.id].text);
        } else {
          var resolved = resolvePassage(block.id, ctx);
          lines.push("<p>" + resolved.html + "</p>");
          plain.push(resolved.plain);
        }
      } else if (block.type === "meta") {
        var meta = '<dl class="doc-meta">';
        CC_DATA.meta.forEach(function (row) {
          var item = resolveField({ f: row[1] }, ctx);
          meta += "<dt>" + esc(row[0]) + "</dt><dd>" + item.html + "</dd>";
          plain.push(row[0] + ": " + item.plain);
        });
        lines.push(meta + "</dl>");
      } else if (block.type === "signatures") {
        lines.push(signatureHtml(ctx));
        plain.push(signaturePlain(ctx));
      }
    });

    var footerBits = [
      resolveField({ f: "selling_company_name" }, ctx),
      { html: "Subcontractor Initials: ________", plain: "Subcontractor Initials: ________" },
      { html: "Page 1 of 1", plain: "Page 1 of 1" }
    ];
    lines.push('<footer class="doc-footer"><span>' + footerBits[0].html + "</span><span>" + footerBits[1].html + "</span><span>" + footerBits[2].html + "</span></footer>");
    plain.push([footerBits[0].plain, footerBits[1].plain, footerBits[2].plain].join("  "));

    return { html: lines.join(""), plain: plain.join("\n\n") };
  }

  function signatureHtml(ctx) {
    return '<div class="signs"><div class="sign-col"><div class="sign-label">CONTRACTOR</div><div>' +
      resolveField({ f: "buying_company_name", upper: true }, ctx).html +
      '</div><div>By: ______________________________</div><div>Name: ' +
      resolveField({ f: "buying_company_default_signer_name" }, ctx).html +
      "</div><div>Title: " + resolveField({ f: "buying_company_default_signer_title" }, ctx).html +
      "</div><div>Date: " + resolveField({ f: "effective_date" }, ctx).html +
      '</div><div class="sign-col"><div class="sign-label">SUBCONTRACTOR</div><div>' +
      resolveField({ f: "selling_company_name", upper: true }, ctx).html +
      '</div><div>By: ______________________________</div><div>Name: ' +
      resolveField({ f: "selling_company_default_signer_name" }, ctx).html +
      "</div><div>Title: " + resolveField({ f: "selling_company_default_signer_title" }, ctx).html +
      "</div><div>Date: " + resolveField({ f: "effective_date" }, ctx).html + "</div></div>";
  }

  function signaturePlain(ctx) {
    function val(id, upper) {
      var text = resolveField({ f: id, upper: upper }, ctx).plain;
      return upper ? String(text).toUpperCase() : text;
    }
    return [
      "CONTRACTOR", val("buying_company_name", true), "By: ______________________________",
      "Name: " + val("buying_company_default_signer_name"), "Title: " + val("buying_company_default_signer_title"),
      "Date: " + val("effective_date"), "",
      "SUBCONTRACTOR", val("selling_company_name", true), "By: ______________________________",
      "Name: " + val("selling_company_default_signer_name"), "Title: " + val("selling_company_default_signer_title"),
      "Date: " + val("effective_date")
    ].join("\n");
  }

  function docContext(source, mode, extra) {
    var accepted = extra.accepted || new Set(CC_DATA.fields.map(function (field) { return field.id; }));
    return {
      source: source,
      mode: mode,
      decisions: extra.decisions || {},
      currentId: extra.currentId || "",
      extras: extra.extras || [],
      values: extra.values || {},
      accepted: accepted
    };
  }

  function shell(fileName, note, docHtml, summary, review) {
    return '<div class="' + T.shell + '"><div class="' + T.toolbar + '"><span class="' + T.pill + '">' + icon("file") + " " + esc(fileName) +
      '</span><span class="' + T.pill + '">' + esc(note) + '</span></div><article class="document' +
      (summary ? " is-summary" : "") + (review ? " is-review" : "") + '">' + docHtml + "</article></div>";
  }

  function renderUpload(model, locked) {
    var title = model.title || "";
    var category = model.category || "";
    var error = "";
    if (model.error === "title") error = callout("danger", "Give this template a title to continue.", "form-error");
    if (model.error === "need-file") error = callout("danger", "Choose a Word file to continue.", "form-error");
    if (model.error === "file") error = callout("danger", "We couldn't open that file, so nothing was saved. Your title and category are still here. Choose a Word subcontract and try again.", "form-error");
    var note = titleTaken(title) ? callout("warning", "You already have a template with this title. Change it before you save.") : "";
    var opening = !!state.openingFile;
    var fileLabel = opening ? "Opening your file…" : (model.fileName || "Drop a Word file here");
    var fieldClass = model.error === "title" ? T.inputBad : T.input;
    var described = model.error === "title" ? ' aria-invalid="true" aria-describedby="form-error"' : "";
    var fileMark = opening
      ? '<div class="file-spin" aria-hidden="true"></div>'
      : '<div class="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-xl bg-paper text-action">' + icon("file") + "</div>";
    var body = '<div class="' + T.card + '"><p class="' + T.kicker + '">Original document</p>' + error + note +
      '<div class="' + T.drop + '" id="dropzone"' + (opening ? ' aria-busy="true"' : "") + ">" + fileMark +
      '<strong class="block"' + (opening ? ' role="status"' : "") + ">" + esc(fileLabel) +
      '</strong><p class="' + T.hint + '">One Word file from your computer.</p>' +
      '<label class="' + T.fileBtn + '">Choose a file<input id="file-input" class="sr-only" type="file" accept=".doc,.docx"></label></div>' +
      '<label class="' + T.label + '" for="template-title">Template title</label>' +
      '<input class="' + fieldClass + '" id="template-title" value="' + esc(title) + '" placeholder="For example, Northgate subcontract"' + described + (locked ? " disabled" : "") + ">" +
      '<label class="' + T.label + '" for="template-category">Category <span class="' + T.optional + '">(optional)</span></label>' +
      '<input class="' + T.input + '" id="template-category" value="' + esc(category) + '" placeholder="For example, Schools"' + (locked ? " disabled" : "") + ">" +
      '<button type="button" class="' + T.primary + ' mt-5" data-action="read-document"' + (locked || opening ? " disabled" : "") + ">Read my document " + icon("arrow") + "</button></div>";
    return page({
      id: "screen-templates-new",
      route: "#/templates/new",
      step: 1,
      total: 4,
      eyebrow: "New template",
      title: "Let's prepare your template.",
      subtitle: "Start with a subcontract you already use. We'll help you see what can change from one subcontract to the next.",
      body: body
    });
  }

  function renderAnalysis(failed, model) {
    var draft = model || state.draft;
    var body;
    if (failed) {
      var who = draft && draft.providerUsed === "groq" ? "Groq" : "Gemini";
      body = '<div class="' + T.finish + '"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-danger-soft text-danger-ink">' + icon("file") + '</div><h1 class="' + T.h1 + '">We didn\'t get a reading back.</h1>' +
        callout("danger", who + " didn't send a reading back. Your title, category, and file are still here. Choose another option in the corner and read the file again.") +
        '<div class="mt-4 text-left"><div class="' + T.counter + '"><span>Title</span><strong>' + esc(draft.title) + "</strong></div>" +
        '<div class="' + T.counter + '"><span>Category</span><strong>' + esc(draft.category || "None") + "</strong></div>" +
        '<div class="' + T.counter + '"><span>File</span><strong>' + esc(draft.fileName) + "</strong></div></div>" +
        '<button type="button" class="' + T.primary + ' mt-5" data-action="read-again">Read the file again ' + icon("arrow") + "</button>" +
        '<button type="button" class="' + T.text + ' mt-2 w-full" data-action="back-upload">Back</button></div>';
    } else {
      body = '<div class="' + T.finish + '"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-wash text-action">' + icon("file") + '</div><h1 class="' + T.h1 + '">We\'re getting to know your document.</h1>' +
        '<p class="' + T.lede + '">Looking for details that can change from one subcontract to the next. This takes a moment.</p>' +
        '<div class="' + T.track + ' mx-auto mt-6 max-w-md" aria-hidden="true"><div class="' + T.trackFill + '" id="analysis-fill"></div></div>' +
        '<p class="mt-3 text-sm text-muted" id="analysis-status" role="status">Reading the document…</p></div>';
    }
    return page({
      id: "screen-templates-new-analysis",
      route: "#/templates/new/analysis",
      step: 1,
      total: 4,
      eyebrow: "New template",
      title: "",
      subtitle: "",
      hideIntro: true,
      body: body
    });
  }

  function renderReview() {
    var draft = state.draft;
    var source = sourceById(draft.sourceId);
    var index = draft.index;
    var field = CC_DATA.fields[index];
    var decision = draft.decisions[field.id] || "";
    var phrase = field.money ? moneyText(source.values[field.id]) : source.values[field.id];
    var doc = renderDocument(docContext(source, "review", { decisions: draft.decisions, currentId: field.id, extras: [] }));
    var name = displayName(field, draft);
    var desc = displayDesc(field, draft);
    var uncertain = "";
    if (field.uncertain) {
      uncertain = callout("info", "This may change from one subcontract to the next. The name is a suggestion. Change it if it doesn't sound right.") +
        '<label class="' + T.label + '" for="suggest-name">Suggested name</label><input class="' + T.input + '" id="suggest-name" value="' + esc(name) + '">' +
        '<label class="' + T.label + '" for="suggest-desc">Suggested description</label><textarea class="' + T.input + '" id="suggest-desc" rows="3">' + esc(desc) + "</textarea>";
    }
    var yesSmall = field.uncertain ? "You'll fill this in on each new subcontract." : desc + " You'll fill this in on each new subcontract.";
    var note = draft.note ? callout("warning", draft.note) : "";
    if (draft.simulated) note += callout("info", "This is a sample subcontract. The preview didn't open the words in your file.");
    var walked = Math.round(((index + 1) / CC_DATA.fields.length) * 100);
    var panel = '<aside class="' + T.panel + '"><p class="' + T.kicker + '">Review together</p><div class="' + T.counter + '"><span>Blank ' + (index + 1) + " of " + CC_DATA.fields.length +
      '</span><strong>' + (decision ? "Decided" : "Needs a decision") + '</strong></div><div class="' + T.track + ' mt-2" aria-hidden="true"><div class="' + T.trackFill + '" style="width:' + walked + '%"></div></div>' + note +
      '<h2 class="' + T.panelTitle + '">' + esc(field.uncertain ? "We need your help with this one." : name) + "</h2>" +
      '<p class="' + T.panelCopy + '">Look at the marked phrase and decide. The same detail is marked in every place it appears on the page.</p>' +
      '<div class="' + T.source + '"><div class="' + T.sourceLabel + '">Phrase in the document</div><div class="' + T.sourceText + '">' + esc(phrase) + "</div></div>" + uncertain +
      '<p class="' + T.question + '">Does this change from one subcontract to the next?</p>' +
      choiceButton("variable", decision, "Yes, this changes", yesSmall, "repeat") +
      choiceButton("fixed", decision, "No, keep it as written", "This stays the same on every subcontract made from this template.", "lock") +
      '<div class="' + T.actions + '"><button type="button" class="' + T.prev + '" data-action="prev-field"' + (index === 0 ? " disabled" : "") + ' aria-label="Previous blank">' + icon("back") + "</button></div></aside>";
    var body = '<div class="' + T.workspace + '">' + shell(source.fileName, "Page 1 of 1", doc.html, false, true) + panel + "</div>" +
      '<div class="' + T.reviewFoot + '"><button type="button" class="' + T.text + '" data-action="back-upload">' + icon("back") + ' Back</button><p class="text-sm text-muted">You can go back and change any decision.</p></div>' +
      '<p class="' + T.legend + '">The outlined phrase is the one you are deciding. A dotted phrase still needs a decision. A solid underline will change on each subcontract. A dashed underline stays as written.</p>';
    return page({
      id: "screen-templates-new-review",
      route: "#/templates/new/review",
      step: 2,
      total: 4,
      eyebrow: "Review",
      title: "Let's review this together.",
      subtitle: "We found details that may change on each subcontract. Look at the marked phrase and decide one at a time.",
      body: body
    });
  }

  function choiceButton(value, decision, title, small, glyph) {
    var on = decision === value;
    return '<button type="button" class="' + (on ? T.choiceOn : T.choice) + '" data-action="choose" data-choice="' + value + '"><span class="' + (on ? T.choiceIconOn : T.choiceIcon) + '">' +
      icon(glyph) + '</span><span><strong class="block text-sm">' + esc(title) + '</strong><small class="mt-1 block text-sm leading-snug text-muted">' + esc(small) + "</small></span></button>";
  }

  function renderSummary() {
    var draft = state.draft;
    var source = sourceById(draft.sourceId);
    var variable = Object.keys(draft.decisions).filter(function (id) { return draft.decisions[id] === "variable"; }).length + draft.extras.length;
    var fixed = Object.keys(draft.decisions).filter(function (id) { return draft.decisions[id] === "fixed"; }).length;
    var doc = renderDocument(docContext(source, "summary", { decisions: draft.decisions, extras: draft.extras }));
    var error = "";
    if (draft.error === "title") error = callout("danger", "Give this template a title to continue.", "summary-error");
    if (draft.error === "title-taken") error = callout("danger", "You already saved a template with this title. Change the title. Everything you decided stays.", "summary-error");
    var canSave = variable > 0;
    if (!canSave && draft.error !== "title" && draft.error !== "title-taken") {
      error = callout("warning", "Save stays off until at least one detail is set to change. Say yes to one, or click a passage and add a blank.", "summary-error");
    }
    var invalid = draft.error === "title" || draft.error === "title-taken";
    var panel = '<aside class="' + T.panel + '"><p class="' + T.kicker + '">Review summary</p><h2 class="' + T.panelTitle + '">All reviewed.</h2>' +
      '<p class="' + T.panelCopy + '">Check the counts. You can go back through the decisions, or click a passage that is not marked and add a blank of your own.</p>' + error +
      '<label class="' + T.label + '" for="summary-title">Template title</label><input class="' + (invalid ? T.inputBad : T.input) + '" id="summary-title" value="' + esc(draft.title) + '"' +
      (invalid ? ' aria-invalid="true" aria-describedby="summary-error"' : "") + ">" +
      '<label class="' + T.label + '" for="summary-category">Category <span class="' + T.optional + '">(optional)</span></label><input class="' + T.input + '" id="summary-category" value="' + esc(draft.category || "") + '">' +
      '<div class="' + T.counter + '"><span>Blanks that change</span><strong>' + variable + "</strong></div>" +
      '<div class="' + T.counter + '"><span>Kept as written</span><strong>' + fixed + "</strong></div>" +
      '<div class="' + T.counter + '"><span>Additional blanks</span><strong>' + draft.extras.length + "</strong></div>" +
      '<p class="' + T.hint + '">Additional blanks are included in the blanks that change.</p>' +
      '<button type="button" class="' + T.secondary + ' mt-3" data-action="review-again">Review again</button>' +
      '<button type="button" class="' + T.primary + ' mt-3" data-action="save-template"' + (canSave ? "" : " disabled") + ">Save my template " + icon("arrow") + "</button>" +
      '<div class="' + T.info + '">Click a passage that is not marked. Name it and describe it. There is no type to choose.</div></aside>';
    var body = '<div class="' + T.workspace + '">' + shell(source.fileName, "Click a passage to add a blank", doc.html, true) + panel + "</div>";
    return page({
      id: "screen-templates-new-summary",
      route: "#/templates/new/summary",
      step: 3,
      total: 4,
      eyebrow: "Summary",
      title: "You're almost done.",
      subtitle: "Look over what you decided. You can also click any unmarked passage to add a blank of your own.",
      body: body
    });
  }

  function renderReady(tpl) {
    var body = '<div class="' + T.finish + '"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-success-soft text-success-ink">' + icon("check") + '</div><h1 class="' + T.h1 + '">Your template is ready.</h1>' +
      '<p class="' + T.lede + '">You can use it whenever you create a subcontract. The language you kept as written stays as it was.</p>' +
      '<div class="' + T.counter + '"><span>' + esc(tpl.title) + (tpl.category ? " · " + esc(tpl.category) : "") + '</span><strong class="status-pill">Saved</strong></div>' +
      '<button type="button" class="' + T.primary + ' mt-5" data-action="create-from-ready">Create a subcontract with this template ' + icon("arrow") + "</button>" +
      '<button type="button" class="' + T.text + ' mt-2 w-full" data-action="setup-another">Set up another template</button></div>';
    return page({
      id: "screen-templates-new-ready",
      route: "#/templates/new/ready",
      step: 4,
      total: 4,
      eyebrow: "Ready",
      title: "",
      subtitle: "",
      hideIntro: true,
      body: body
    });
  }

  function renderChoose(templates) {
    var body;
    if (!templates.length) {
      body = '<div class="' + T.empty + '"><div class="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full border border-line bg-paper text-action">' + icon("file") + '</div><h1 class="' + T.h1 + '">No template yet.</h1>' +
        '<p class="' + T.lede + '">Set one up from a subcontract you already use. Until you save it, it won\'t be here to choose.</p>' +
        '<button type="button" class="' + T.primary + ' mx-auto mt-5 max-w-xs" data-action="go-setup">Set up a template ' + icon("arrow") + "</button></div>";
    } else {
      var cards = templates.map(function (tpl) {
        var meta = (tpl.category ? esc(tpl.category) + " · " : "") + blankCountLabel(tpl.fields.length);
        return '<article class="' + T.row + '"><div class="flex items-center gap-3"><div class="grid h-14 w-12 shrink-0 place-items-center rounded-md bg-manila text-ink">' + icon("file") + '</div><div><h2 class="font-display text-xl font-extrabold tracking-[-0.03em]">' + esc(tpl.title) +
          '</h2><p class="text-sm text-muted">' + meta + '</p></div></div><div class="flex items-center gap-2"><button type="button" class="' + T.text + '" data-action="remove-template" data-template="' + tpl.id +
          '">Remove</button><button type="button" class="' + T.primary + ' w-auto" data-action="choose-template" data-template="' + tpl.id + '">Choose ' + icon("arrow") + "</button></div></article>";
      }).join("");
      body = '<div class="' + T.library + '">' + cards + "</div>";
    }
    return page({
      id: "screen-contracts-new",
      route: "#/contracts/new",
      step: 1,
      total: 3,
      eyebrow: "New subcontract",
      title: "Which subcontract are you creating?",
      subtitle: "Choose a template. You'll only fill in the blanks that template asks for.",
      hideIntro: !templates.length,
      body: body
    });
  }

  function renderFill() {
    var gen = state.generation;
    var tpl = templateById(gen.templateId);
    var fields = tpl.fields.map(function (field) {
      var wide = field.wide || field.long || field.money ? "sm:col-span-2" : "";
      var domId = "fill-" + String(field.id).replace(/[^A-Za-z0-9_-]/g, "-");
      var control = field.long
        ? '<textarea class="' + T.input + '" id="' + domId + '" data-field="' + field.id + '" rows="4">' + esc(gen.values[field.id] || "") + "</textarea>"
        : '<input class="' + T.input + '" id="' + domId + '" data-field="' + field.id + '" value="' + esc(gen.values[field.id] || "") + '">';
      var words = "";
      if (field.money) {
        var written = CC_DATA.amountInWords(gen.values[field.id]);
        words = '<p class="' + T.hint + ' font-doc" id="words-line">' + (written ? "Written out as: " + esc(written) + ". You don't type this." : "The written amount follows the dollar amount. You don't type it.") + "</p>";
      }
      return '<div class="' + wide + '"><label class="' + T.label + '" for="' + domId + '">' + esc(field.name) + "</label>" +
        control + '<span class="' + T.hint + '">' + esc(field.description) + "</span>" + words + "</div>";
    }).join("");
    var body = '<div class="' + T.card + '"><p class="' + T.kicker + '">Details for this subcontract</p><div class="' + T.grid + '">' + fields + "</div>" +
      '<button type="button" class="' + T.primary + ' mt-5" data-action="see-contract">See my subcontract ' + icon("arrow") + "</button></div>" +
      '<div class="' + T.footer + '"><button type="button" class="' + T.text + '" data-action="back-templates">' + icon("back") + " Back to templates</button></div>";
    return page({
      id: "screen-contracts-new-fill",
      route: "#/contracts/new/fill",
      step: 2,
      total: 3,
      eyebrow: "Fill in",
      title: "Let's fill in this subcontract.",
      subtitle: "These are the only details this one needs. They start with the values from the file you used to set up the template.",
      body: body
    });
  }

  function emptyNames(tpl, values) {
    return tpl.fields.filter(function (field) { return !String(values[field.id] || "").trim(); }).map(function (field) { return field.name; });
  }

  function renderCheck(tpl, values, downloaded) {
    var source = sourceById(tpl.sourceId);
    var accepted = new Set(tpl.fields.filter(function (field) { return !field.extra; }).map(function (field) { return field.id; }));
    var extras = tpl.fields.filter(function (field) { return field.extra; }).map(function (field) {
      return { id: field.id.replace(/^extra:/, ""), passageId: field.passageId, sourceText: field.sourceValue };
    });
    var doc = renderDocument(docContext(source, "check", { accepted: accepted, extras: extras, values: values }));
    var missing = emptyNames(tpl, values);
    var alert = "";
    if (missing.length) {
      alert = callout("danger", missing.join(", ") + (missing.length === 1 ? " is" : " are") + " still empty. The download stays off until every blank has a value. The written-out amount follows the dollar amount. You don't type it.", "check-error");
    } else if (downloaded) {
      alert = '<div class="my-3 rounded-md bg-success-soft px-3 py-3 text-sm leading-snug text-success-ink" role="status">Downloaded. The file stays with you. We don\'t keep a list of subcontracts here.</div>';
    } else {
      alert = '<div class="my-3 rounded-md bg-success-soft px-3 py-3 text-sm leading-snug text-success-ink" role="status">Every blank has a value. You can download the Word file.</div>';
    }
    var body = '<div class="mx-auto max-w-4xl">' + alert + shell(tpl.title, "Page 1 of 1", doc.html, false) +
      '<button type="button" class="' + T.primary + ' mt-5" data-action="download"' + (missing.length ? ' disabled aria-describedby="check-error"' : "") + ">" +
      icon("file") + " Download Word file</button></div>" +
      '<div class="' + T.footer + '"><button type="button" class="' + T.text + '" data-action="back-fill">' + icon("back") + " Back and edit</button></div>";
    return page({
      id: "screen-contracts-new-review",
      route: "#/contracts/new/review",
      step: 3,
      total: 3,
      eyebrow: "Check",
      title: "Check your subcontract.",
      subtitle: "See where your details landed. The language you kept as written is unchanged.",
      body: body
    });
  }

  function renderPreview(kind) {
    var source = sourceById("palmetto");
    if (kind === "empty") {
      main.innerHTML = renderChoose([]);
      return;
    }
    if (kind === "loading") {
      main.innerHTML = renderAnalysis(false);
      var fill = document.getElementById("analysis-fill");
      var status = document.getElementById("analysis-status");
      if (fill) fill.style.width = "62%";
      if (status) status.textContent = STATUSES[1];
      return;
    }
    if (kind === "error-file") {
      main.innerHTML = renderUpload({ title: "Lakewood subcontract", category: "Schools", sourceId: "", fileName: "site-notes.txt", error: "file" }, true);
      return;
    }
    if (kind === "error-provider") {
      main.innerHTML = renderAnalysis(true, {
        title: CC_DATA.previewTitle,
        category: CC_DATA.previewCategory,
        fileName: source.fileName,
        providerUsed: "gemini"
      });
      return;
    }
    if (kind === "error-title" || kind === "success-template") {
      var specimen = specimenDraft();
      if (kind === "error-title") {
        specimen.error = "title-taken";
        specimen.title = CC_DATA.previewTitle;
        var savedDraft = state.draft;
        state.draft = specimen;
        main.innerHTML = renderSummary();
        state.draft = savedDraft;
        return;
      }
      main.innerHTML = renderReady({ title: CC_DATA.previewTitle, category: CC_DATA.previewCategory });
      return;
    }
    var tpl = specimenTemplate();
    var values = {};
    tpl.fields.forEach(function (field) { values[field.id] = field.sourceValue; });
    Object.keys(CC_DATA.bayside).forEach(function (key) { if (values[key] != null) values[key] = CC_DATA.bayside[key]; });
    if (kind === "error-empty") values.selling_company_name = "";
    main.innerHTML = renderCheck(tpl, values, kind === "success-download");
  }

  function specimenDraft() {
    var decisions = {};
    CC_DATA.fields.forEach(function (field) {
      decisions[field.id] = CC_DATA.previewFixed.indexOf(field.id) >= 0 ? "fixed" : "variable";
    });
    return {
      title: CC_DATA.previewTitle,
      category: CC_DATA.previewCategory,
      sourceId: "palmetto",
      fileName: sourceById("palmetto").fileName,
      decisions: decisions,
      edits: {},
      extras: [],
      index: 0,
      error: ""
    };
  }

  function specimenTemplate() {
    return {
      id: "preview",
      title: CC_DATA.previewTitle,
      category: CC_DATA.previewCategory,
      sourceId: "palmetto",
      fileName: sourceById("palmetto").fileName,
      fields: acceptedFromDraft(specimenDraft())
    };
  }

  function render() {
    closeModal(true);
    var hash = location.hash;
    if (state.preview !== "flow") {
      renderPreview(state.preview);
      syncModes(state.preview.indexOf("contract") >= 0 || state.preview === "empty" || state.preview === "error-empty" || state.preview === "success-download" ? "#/contracts/new" : "#/templates/new");
      syncAcceptAll();
      return;
    }
    if (!ROUTES[hash]) hash = "#/templates/new";
    if ((hash === "#/templates/new/analysis" || hash === "#/templates/new/review" || hash === "#/templates/new/summary") && !state.draft) {
      location.hash = "#/templates/new";
      return;
    }
    if (state.draft && hash === "#/templates/new/analysis" && state.draft.phase === "review") {
      location.hash = "#/templates/new/review";
      return;
    }
    if (state.draft && hash === "#/templates/new/analysis" && state.draft.phase === "holding") {
      location.hash = "#/templates/new";
      return;
    }
    if (state.draft && (hash === "#/templates/new/review" || hash === "#/templates/new/summary") && state.draft.phase !== "review") {
      location.hash = state.draft.phase === "reading" || state.draft.phase === "failed" ? "#/templates/new/analysis" : "#/templates/new";
      return;
    }
    if (hash === "#/templates/new/summary" && state.draft) {
      var hole = firstHole();
      if (hole >= 0) {
        state.draft.index = hole;
        location.hash = "#/templates/new/review";
        return;
      }
    }
    if (hash === "#/templates/new/ready" && !templateById(state.readyId)) {
      location.hash = "#/templates/new";
      return;
    }
    if ((hash === "#/contracts/new/fill" || hash === "#/contracts/new/review") && (!state.generation || !templateById(state.generation.templateId))) {
      state.generation = null;
      location.hash = "#/contracts/new";
      return;
    }
    syncModes(hash);
    if (hash === "#/templates/new") main.innerHTML = renderUpload(formModel(), false);
    else if (hash === "#/templates/new/analysis") main.innerHTML = renderAnalysis(state.draft.phase === "failed");
    else if (hash === "#/templates/new/review") main.innerHTML = renderReview();
    else if (hash === "#/templates/new/summary") main.innerHTML = renderSummary();
    else if (hash === "#/templates/new/ready") main.innerHTML = renderReady(templateById(state.readyId));
    else if (hash === "#/contracts/new") main.innerHTML = renderChoose(state.templates);
    else if (hash === "#/contracts/new/fill") main.innerHTML = renderFill();
    else if (hash === "#/contracts/new/review") main.innerHTML = renderCheck(templateById(state.generation.templateId), state.generation.values, state.generation.downloaded);
    afterRender(hash);
    ensureTimer();
    syncAcceptAll();
  }

  function reviewReady() {
    return state.preview === "flow" && location.hash === "#/templates/new/review" && state.draft && state.draft.phase === "review";
  }

  function syncAcceptAll() {
    var button = document.getElementById("accept-all");
    if (button) button.disabled = !reviewReady();
  }

  function acceptAll() {
    if (!reviewReady()) return;
    state.draft.edits = state.draft.edits || {};
    CC_DATA.fields.forEach(function (field) {
      state.draft.decisions[field.id] = "variable";
      if (field.uncertain && !state.draft.edits[field.id]) {
        state.draft.edits[field.id] = { name: field.name, description: field.description };
      }
    });
    state.draft.note = "";
    state.draft.phase = "review";
    go("#/templates/new/summary");
  }

  function firstHole() {
    for (var i = 0; i < CC_DATA.fields.length; i++) if (!state.draft.decisions[CC_DATA.fields[i].id]) return i;
    return -1;
  }

  function paintMode(id, on) {
    var el = document.getElementById(id);
    el.className = "border-0 bg-transparent px-1 py-2 text-sm " + (on ? "font-bold text-ink" : "font-medium text-muted");
    el.setAttribute("aria-pressed", on ? "true" : "false");
  }

  function syncModes(hash) {
    var setup = String(hash).indexOf("#/contracts") !== 0 && state.preview !== "empty";
    if (state.preview === "empty" || state.preview === "error-empty" || state.preview === "success-download") setup = false;
    paintMode("mode-setup", setup);
    paintMode("mode-create", !setup);
  }

  function afterRender(hash) {
    if (hash !== state.seenHash) {
      state.seenHash = hash;
      state.lastField = "";
      window.scrollTo(0, 0);
    }
    if (hash === "#/templates/new/review" && state.draft) {
      var current = document.querySelector(".mark.is-current");
      var id = current && current.getAttribute("data-field");
      if (current && id !== state.lastField) {
        state.lastField = id;
        var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        var behavior = reduce ? "auto" : "smooth";
        var tray = current.closest(".clipboard");
        if (tray && tray.scrollHeight > tray.clientHeight + 8) {
          var delta = current.getBoundingClientRect().top - tray.getBoundingClientRect().top;
          tray.scrollTo({ top: tray.scrollTop + delta - tray.clientHeight / 2 + current.offsetHeight / 2, behavior: behavior });
        } else {
          current.scrollIntoView({ block: "center", behavior: behavior });
        }
      }
    }
    if (state.focusId) {
      var node = document.getElementById(state.focusId);
      state.focusId = "";
      if (node) node.focus();
    } else if (state.focusSelector) {
      var button = document.querySelector('[data-action="' + state.focusSelector + '"]');
      state.focusSelector = "";
      if (button) button.focus();
    }
  }

  function ensureTimer() {
    if (state.preview !== "flow") return;
    if (location.hash !== "#/templates/new/analysis") return;
    if (!state.draft || state.draft.phase !== "reading") return;
    if (state.timer || state.finishWait) return;
    runTimer();
  }

  function readInputsInto(model) {
    var title = document.getElementById("template-title") || document.getElementById("summary-title");
    var category = document.getElementById("template-category") || document.getElementById("summary-category");
    if (title) model.title = title.value;
    if (category) model.category = category.value;
  }

  function startAnalysis() {
    var model = formModel();
    readInputsInto(model);
    var title = model.title.trim();
    model.title = title;
    model.category = model.category.trim();
    if (!title) { model.error = "title"; state.focusId = "template-title"; render(); return; }
    if (!model.sourceId) { model.error = model.fileName ? "file" : "need-file"; render(); return; }
    if (state.draft && state.draft.phase === "review" && state.draft.analyzedSourceId === model.sourceId && state.draft.analyzedFileName === model.fileName && state.draft.providerUsed === state.provider && Object.keys(state.draft.decisions).length) {
      state.draft.title = title;
      state.draft.category = model.category;
      state.draft.fileName = model.fileName;
      go("#/templates/new/review");
      return;
    }
    state.draft = {
      title: title,
      category: model.category,
      sourceId: model.sourceId,
      fileName: model.fileName,
      analyzedFileName: model.fileName,
      simulated: !!model.simulated,
      analyzedSourceId: model.sourceId,
      phase: "reading",
      providerUsed: state.provider,
      index: 0,
      decisions: {},
      edits: {},
      extras: [],
      error: "",
      note: ""
    };
    state.setup = blankSetup();
    go("#/templates/new/analysis");
  }

  function runTimer() {
    clearTimer();
    var step = 0;
    function tick() {
      var fill = document.getElementById("analysis-fill");
      var status = document.getElementById("analysis-status");
      var total = state.draft && state.draft.simulated ? 2 : 4;
      if (fill) fill.style.width = Math.min(100, ((step + 1) / total) * 100) + "%";
      if (status) status.textContent = STATUSES[Math.min(step, STATUSES.length - 1)];
      step += 1;
      if (step >= (state.draft && state.draft.simulated ? 2 : 4)) {
        clearTimer();
        state.finishWait = setTimeout(finishReading, 350);
      }
    }
    var quick = state.draft && state.draft.simulated;
    tick();
    state.timer = setInterval(tick, quick ? 280 : 520);
  }

  function finishReading() {
    if (!state.draft || state.draft.phase !== "reading") return;
    if (state.draft.providerUsed === "demo") {
      state.draft.phase = "review";
      state.draft.index = 0;
      if (state.preview === "flow") go("#/templates/new/review");
    } else {
      state.draft.phase = "failed";
      if (state.preview === "flow") render();
    }
  }

  function readAgain() {
    if (!state.draft) return;
    state.draft.phase = "reading";
    state.draft.providerUsed = state.provider;
    state.draft.analyzedSourceId = state.draft.sourceId;
    state.draft.decisions = {};
    state.draft.edits = {};
    state.draft.extras = [];
    state.draft.index = 0;
    state.draft.error = "";
    go("#/templates/new/analysis");
  }

  function choose(choice) {
    var field = CC_DATA.fields[state.draft.index];
    if (field.uncertain && choice === "variable") {
      var name = document.getElementById("suggest-name").value.trim();
      var desc = document.getElementById("suggest-desc").value.trim();
      if (!name || !desc) {
        state.draft.note = "Give this blank a name and a short description.";
        state.focusId = name ? "suggest-desc" : "suggest-name";
        render();
        return;
      }
      state.draft.edits[field.id] = { name: name, description: desc };
    }
    state.draft.decisions[field.id] = choice;
    state.draft.note = "";
    nextField();
  }

  function nextField() {
    var field = CC_DATA.fields[state.draft.index];
    if (!state.draft.decisions[field.id]) return;
    if (state.draft.index < CC_DATA.fields.length - 1) {
      state.draft.index += 1;
      state.draft.note = "";
      render();
      return;
    }
    var hole = firstHole();
    if (hole >= 0) {
      state.draft.index = hole;
      state.draft.note = "This one still needs a yes or no.";
      render();
      return;
    }
    state.draft.phase = "review";
    go("#/templates/new/summary");
  }

  function saveTemplate() {
    var draft = state.draft;
    draft.title = document.getElementById("summary-title").value.trim();
    draft.category = document.getElementById("summary-category").value.trim();
    if (!draft.title) { draft.error = "title"; state.focusId = "summary-title"; render(); return; }
    if (titleTaken(draft.title)) { draft.error = "title-taken"; state.focusId = "summary-title"; render(); return; }
    var fields = acceptedFromDraft(draft);
    if (!fields.length) { draft.error = "none"; render(); return; }
    var tpl = {
      id: "tpl-" + Date.now(),
      title: draft.title,
      category: draft.category,
      sourceId: draft.sourceId,
      fileName: draft.fileName,
      fields: fields
    };
    state.templates.push(tpl);
    saveStore();
    state.readyId = tpl.id;
    state.draft = null;
    clearTimer();
    go("#/templates/new/ready");
  }

  function saveText(filename, text) {
    var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function dirtyGeneration() {
    var gen = state.generation;
    var tpl = gen && templateById(gen.templateId);
    if (!tpl) return false;
    return tpl.fields.some(function (field) { return String(gen.values[field.id] || "") !== String(field.sourceValue || ""); });
  }

  function download() {
    var tpl = templateById(state.generation.templateId);
    if (!tpl || emptyNames(tpl, state.generation.values).length) return;
    var source = sourceById(tpl.sourceId);
    var accepted = new Set(tpl.fields.filter(function (field) { return !field.extra; }).map(function (field) { return field.id; }));
    var extras = tpl.fields.filter(function (field) { return field.extra; }).map(function (field) {
      return { id: field.id.replace(/^extra:/, ""), passageId: field.passageId };
    });
    var doc = renderDocument(docContext(source, "check", { accepted: accepted, extras: extras, values: state.generation.values }));
    var name = (state.generation.values.selling_company_name || tpl.title || "subcontract").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
    saveText((name || "subcontract") + "-subcontract.txt", doc.plain);
    state.generation.downloaded = true;
    render();
  }

  function openModal(modal) {
    state.returnFocus = document.activeElement;
    state.modal = modal;
    paintModal();
  }

  function closeModal(silent) {
    state.modal = null;
    modalRoot.innerHTML = "";
    if (!silent && state.returnFocus && state.returnFocus.focus) state.returnFocus.focus();
  }

  function paintModal() {
    var modal = state.modal;
    if (!modal) { modalRoot.innerHTML = ""; return; }
    var body = "";
    if (modal.type === "extra") {
      var passage = CC_DATA.passages[modal.passageId];
      var failed = modal.failed ? callout("warning", "We couldn't suggest a name. You can write it. What you already decided stays.") : "";
      var suggesting = modal.suggesting ? '<p class="' + T.hint + '" role="status">Suggesting a name…</p>' : "";
      var err = modal.error ? callout("danger", modal.error) : "";
      body = '<p class="' + T.kicker + '">Additional blank</p><h2 class="' + T.modalH + '" id="modal-title">What should change in this passage?</h2>' +
        '<p class="mt-2 text-sm leading-relaxed text-muted">Give it a plain name. A short description tells the next person what to fill in.</p>' + failed + suggesting + err +
        '<div class="' + T.source + '"><div class="' + T.sourceLabel + '">Passage</div><div class="' + T.passageBox + '">' + esc(passage.text) + "</div></div>" +
        '<label class="' + T.label + '" for="extra-name">Name</label><input class="' + T.input + '" id="extra-name" value="' + esc(modal.name || "") + '"' + (modal.suggesting ? " disabled" : "") + ">" +
        '<label class="' + T.label + '" for="extra-desc">Description</label><textarea class="' + T.input + '" id="extra-desc" rows="3"' + (modal.suggesting ? " disabled" : "") + ">" + esc(modal.description || "") + "</textarea>" +
        '<div class="' + T.modalActions + '"><button type="button" class="' + T.secondary + '" data-action="close-modal">Cancel</button>' +
        '<button type="button" class="' + T.primary + '" data-action="save-extra"' + (modal.suggesting ? " disabled" : "") + ">Add blank</button></div>";
    } else {
      body = '<h2 class="' + T.modalH + '" id="modal-title">' + esc(modal.title) + '</h2><p class="mt-2 text-sm leading-relaxed text-muted">' + esc(modal.copy) + "</p>" +
        '<div class="' + T.modalActions + '"><button type="button" class="' + T.primary + '" data-action="close-modal">' + esc(modal.stay) + "</button>" +
        '<button type="button" class="' + T.danger + '" data-action="' + modal.confirmAction + '">' + esc(modal.confirm) + "</button></div>";
    }
    modalRoot.innerHTML = '<div class="' + T.modalBack + '" style="background:rgba(28,20,12,0.55)" data-action="backdrop"><div class="' + T.modal + '" role="dialog" aria-modal="true" aria-labelledby="modal-title">' + body + "</div></div>";
    var focus = modalRoot.querySelector("input, button");
    if (focus) focus.focus();
  }

  function openExtra(passageId, existing) {
    var token = Date.now();
    var demo = state.provider === "demo" && !existing;
    openModal({
      type: "extra",
      passageId: passageId,
      extraId: existing ? existing.id : "",
      token: token,
      suggesting: demo,
      failed: state.provider !== "demo" && !existing,
      name: existing ? existing.name : "",
      description: existing ? existing.description : "",
      error: ""
    });
    if (!demo) return;
    setTimeout(function () {
      if (!state.modal || state.modal.token !== token) return;
      var passage = CC_DATA.passages[passageId];
      state.modal.suggesting = false;
      state.modal.name = passage.suggestName;
      state.modal.description = passage.suggestDescription;
      paintModal();
    }, 500);
  }

  function saveExtra() {
    var name = document.getElementById("extra-name").value.trim();
    var desc = document.getElementById("extra-desc").value.trim();
    if (!name || !desc) {
      state.modal.error = "Give this blank a name and a short description.";
      state.modal.name = name;
      state.modal.description = desc;
      paintModal();
      return;
    }
    var passageId = state.modal.passageId;
    var found = null;
    state.draft.extras.forEach(function (extra) { if (extra.passageId === passageId) found = extra; });
    if (found) { found.name = name; found.description = desc; }
    else {
      state.draft.extras.push({
        id: "x" + Date.now(),
        passageId: passageId,
        name: name,
        description: desc,
        sourceText: CC_DATA.passages[passageId].text
      });
    }
    closeModal(true);
    render();
  }

  function leaveDraft(next) {
    if (!state.draft) { next(); return; }
    openModal({
      type: "confirm",
      title: "Leave before saving?",
      copy: "This template is not saved. If you leave now, these decisions are discarded. Templates you already saved stay in the list.",
      stay: "Stay",
      confirm: "Leave",
      confirmAction: "confirm-leave",
      next: next
    });
  }

  function onMode(setup) {
    var wasPreview = state.preview !== "flow";
    state.preview = "flow";
    previewSelect.value = "flow";
    if (setup) {
      if (!wasPreview && location.hash.indexOf("#/templates") === 0) return;
      var goSetup = function () { state.generation = null; go("#/templates/new"); };
      if (dirtyGeneration()) {
        openModal({
          type: "confirm",
          title: "Leave this subcontract?",
          copy: "What you typed is not saved. The template stays, with the values from the original file.",
          stay: "Stay",
          confirm: "Leave",
          confirmAction: "confirm-leave",
          next: goSetup
        });
      } else goSetup();
      return;
    }
    if (!wasPreview && location.hash.indexOf("#/contracts") === 0) return;
    leaveDraft(function () {
      clearTimer();
      state.draft = null;
      state.setup = blankSetup();
      go("#/contracts/new");
    });
  }

  function onClick(event) {
    var target = event.target.closest("[data-action]");
    if (!target) return;
    if (state.preview !== "flow") {
      if (target.getAttribute("data-action") === "download" && state.preview === "success-download") {
        downloadSpecimen();
        return;
      }
      state.preview = "flow";
      previewSelect.value = "flow";
      var map = { "go-setup": "#/templates/new", "create-from-ready": "#/contracts/new", "setup-another": "#/templates/new", "back-templates": "#/contracts/new", "back-fill": "#/contracts/new" };
      go(map[target.getAttribute("data-action")] || "#/templates/new");
      return;
    }
    var action = target.getAttribute("data-action");
    if (action === "read-document") startAnalysis();
    else if (action === "read-again") readAgain();
    else if (action === "back-upload") { clearTimer(); if (state.draft && state.draft.phase === "reading") state.draft.phase = "holding"; go("#/templates/new"); }
    else if (action === "choose") choose(target.getAttribute("data-choice"));
    else if (action === "prev-field" && state.draft.index > 0) { state.draft.index -= 1; state.draft.note = ""; render(); }
    else if (action === "next-field") nextField();
    else if (action === "goto-field") {
      var found = CC_DATA.fields.findIndex(function (field) { return field.id === target.getAttribute("data-field"); });
      if (found >= 0) { state.draft.index = found; state.draft.note = ""; render(); }
    } else if (action === "review-again") { state.draft.index = 0; state.draft.note = ""; go("#/templates/new/review"); }
    else if (action === "save-template") saveTemplate();
    else if (action === "add-passage") openExtra(target.getAttribute("data-passage"));
    else if (action === "edit-extra") {
      var extraId = target.getAttribute("data-extra");
      var extra = null;
      state.draft.extras.forEach(function (item) { if (item.id === extraId) extra = item; });
      if (extra) openExtra(extra.passageId, extra);
    } else if (action === "create-from-ready" || action === "go-setup") {
      go(action === "go-setup" ? "#/templates/new" : "#/contracts/new");
    } else if (action === "setup-another") {
      state.draft = null;
      state.setup = blankSetup();
      state.readyId = "";
      go("#/templates/new");
    } else if (action === "choose-template") {
      var tpl = templateById(target.getAttribute("data-template"));
      if (!tpl) return;
      var values = {};
      tpl.fields.forEach(function (field) { values[field.id] = field.sourceValue; });
      state.generation = { templateId: tpl.id, values: values, downloaded: false };
      go("#/contracts/new/fill");
    } else if (action === "remove-template") {
      var id = target.getAttribute("data-template");
      var removing = templateById(id);
      openModal({
        type: "confirm",
        title: "Remove this template?",
        copy: "It leaves the list, and the title is free again. A Word file you already downloaded stays with you.",
        stay: "Keep it",
        confirm: "Remove",
        confirmAction: "confirm-remove",
        templateId: id,
        templateTitle: removing ? removing.title : ""
      });
    } else if (action === "confirm-remove") {
      state.templates = state.templates.filter(function (tpl) { return tpl.id !== state.modal.templateId; });
      saveStore();
      if (state.generation && state.generation.templateId === state.modal.templateId) state.generation = null;
      closeModal(true);
      render();
    } else if (action === "confirm-leave") {
      var next = state.modal.next;
      closeModal(true);
      if (next) next();
    } else if (action === "close-modal") closeModal();
    else if (action === "backdrop" && event.target === target) closeModal();
    else if (action === "save-extra") saveExtra();
    else if (action === "back-templates") {
      var leave = function () { state.generation = null; go("#/contracts/new"); };
      if (dirtyGeneration()) {
        openModal({
          type: "confirm",
          title: "Leave this subcontract?",
          copy: "What you typed is not saved. The template stays, with the values from the original file.",
          stay: "Stay",
          confirm: "Leave",
          confirmAction: "confirm-leave",
          next: leave
        });
      } else leave();
    } else if (action === "back-fill") go("#/contracts/new/fill");
    else if (action === "see-contract") go("#/contracts/new/review");
    else if (action === "download") download();
  }

  function downloadSpecimen() {
    var tpl = specimenTemplate();
    var values = {};
    tpl.fields.forEach(function (field) { values[field.id] = field.sourceValue; });
    Object.keys(CC_DATA.bayside).forEach(function (key) { if (values[key] != null) values[key] = CC_DATA.bayside[key]; });
    var source = sourceById(tpl.sourceId);
    var accepted = new Set(tpl.fields.map(function (field) { return field.id; }));
    var doc = renderDocument(docContext(source, "check", { accepted: accepted, extras: [], values: values }));
    saveText("Bayside-Concrete-Co-subcontract.txt", doc.plain);
  }

  function onInput(event) {
    if (state.preview !== "flow") return;
    var el = event.target;
    if (el.id === "template-title" || el.id === "template-category" || el.id === "summary-title" || el.id === "summary-category") {
      var model = el.id.indexOf("summary") === 0 ? state.draft : formModel();
      if (!model) return;
      if (el.id.indexOf("title") >= 0) model.title = el.value;
      else model.category = el.value;
      if (model.error === "title" || model.error === "title-taken") model.error = "";
    }
    if (el.getAttribute("data-field") && state.generation) {
      state.generation.values[el.getAttribute("data-field")] = el.value;
      state.generation.downloaded = false;
      if (el.getAttribute("data-field") === "scope_amount") {
        var line = document.getElementById("words-line");
        if (line) {
          var written = CC_DATA.amountInWords(el.value);
          line.textContent = written ? "Written out as: " + written + ". You don't type this." : "The written amount follows the dollar amount. You don't type it.";
        }
      }
    }
  }

  function clearFileWait() {
    if (state.fileWait) clearTimeout(state.fileWait);
    state.fileWait = null;
  }

  function onFile(file) {
    if (!file || state.preview !== "flow") return;
    var model = formModel();
    if (!isWordName(file.name)) {
      clearFileWait();
      state.openingFile = "";
      model.fileName = file.name;
      model.sourceId = "";
      model.simulated = false;
      model.error = "file";
      syncFilePhase();
      render();
      return;
    }
    clearFileWait();
    state.openingFile = file.name;
    if (model.error === "file" || model.error === "need-file") model.error = "";
    render();
    state.fileWait = setTimeout(function () {
      state.fileWait = null;
      var name = state.openingFile;
      state.openingFile = "";
      if (!name || state.preview !== "flow") return;
      var current = formModel();
      if (!current) return;
      readInputsInto(current);
      var active = document.activeElement;
      if (active && (active.id === "template-title" || active.id === "template-category")) state.focusId = active.id;
      current.fileName = name;
      var source = sourceByFile(name);
      current.sourceId = source ? source.id : "stand-in";
      current.simulated = !source;
      current.error = "";
      syncFilePhase();
      render();
    }, 700);
  }

  function bind() {
    providerSelect.value = state.provider;
    providerSelect.addEventListener("change", function () {
      state.provider = providerSelect.value;
      saveStore();
    });
    previewSelect.addEventListener("change", function () {
      state.preview = previewSelect.value;
      if (state.preview !== "flow") {
        clearTimer();
        clearFileWait();
        state.openingFile = "";
      }
      render();
    });
    document.getElementById("accept-all").addEventListener("click", acceptAll);
    document.getElementById("mode-setup").addEventListener("click", function () { onMode(true); });
    document.getElementById("mode-create").addEventListener("click", function () { onMode(false); });
    main.addEventListener("click", onClick);
    modalRoot.addEventListener("click", onClick);
    main.addEventListener("input", onInput);
    main.addEventListener("change", function (event) {
      if (event.target.id === "file-input") {
        onFile(event.target.files && event.target.files[0]);
        event.target.value = "";
      }
    });
    main.addEventListener("dragover", function (event) {
      if (!event.target.closest("#dropzone")) return;
      event.preventDefault();
      event.target.closest("#dropzone").classList.add("is-over");
    });
    main.addEventListener("dragleave", function (event) {
      var zone = event.target.closest && event.target.closest("#dropzone");
      if (zone) zone.classList.remove("is-over");
    });
    main.addEventListener("drop", function (event) {
      var zone = event.target.closest && event.target.closest("#dropzone");
      if (!zone) return;
      event.preventDefault();
      zone.classList.remove("is-over");
      var file = event.dataTransfer.files && event.dataTransfer.files[0];
      onFile(file);
    });
    document.addEventListener("keydown", function (event) {
      if (!state.modal) {
        if (event.key === "Enter" && event.target.id === "template-title") { event.preventDefault(); startAnalysis(); }
        return;
      }
      if (event.key === "Escape") { event.preventDefault(); closeModal(); return; }
      if (event.key !== "Tab") return;
      var nodes = Array.prototype.slice.call(modalRoot.querySelectorAll("button, input, textarea")).filter(function (el) { return !el.disabled; });
      if (!nodes.length) return;
      var first = nodes[0];
      var last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    window.addEventListener("hashchange", function () {
      var hash = location.hash;
      if (state.draft && hash.indexOf("#/templates/new") !== 0) {
        clearTimer();
        state.draft = null;
        state.setup = blankSetup();
      }
      if (state.generation && hash !== "#/contracts/new/fill" && hash !== "#/contracts/new/review") state.generation = null;
      if (state.preview !== "flow") { state.preview = "flow"; previewSelect.value = "flow"; }
      render();
    });
  }

  loadStore();
  bind();
  if (!ROUTES[location.hash]) location.hash = "#/templates/new";
  else render();
})();
