/* ════════════════════════════════════════════════════════════
   Xeremiers del Drac · funcionament de la web
   Les dades (cançons, passacarrers, qui som) vénen de dades.js, que es genera
   tot sol a partir de les carpetes. No cal tocar aquest fitxer per afegir-ne.
   ════════════════════════════════════════════════════════════ */
"use strict";

// Enllaç de la recomanació de partitures (pàgina de repertori)
const PARTITURES_PEP_TONI = "https://sites.google.com/view/peptonirubio/partitures?authuser=0";

/* ── Utilitats ── */
const strip = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = s => strip(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const fold = s => strip(s).toLowerCase();
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const byTitle = (a, b) => a.titol.localeCompare(b.titol, "ca", { sensitivity: "base" });
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const ICON = {
  notes: '<svg viewBox="0 0 24 24"><path d="M4 5h16v2H4zm0 4h16v2H4zm0 4h10v2H4zm0 4h10v2H4z"/></svg>',
  score: '<svg viewBox="0 0 24 24"><path d="M6 2h9l5 5v15H6zm8 1.5V8h4.5zM8 12h8v1.5H8zm0 3h8v1.5H8zm0 3h5v1.5H8z"/></svg>',
  audio: '<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l3.4-3.4a1 1 0 1 1 1.4 1.4L12 13.4a1 1 0 0 1-1.4 0zM8.5 19a4.5 4.5 0 0 1-3.2-7.7l2.1-2.1 1.4 1.4-2.1 2.1a2.5 2.5 0 1 0 3.5 3.5l2.1-2.1 1.4 1.4-2.1 2.1A4.5 4.5 0 0 1 8.5 19zm8.1-4.2-1.4-1.4 2.1-2.1a2.5 2.5 0 1 0-3.5-3.5l-2.1 2.1-1.4-1.4 2.1-2.1a4.5 4.5 0 0 1 6.4 6.4z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><path d="M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-1 8v7h2v-7zm0-3v2h2V7z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M13 5l7 7-7 7-1.4-1.4 4.6-4.6H4v-2h12.2l-4.6-4.6z"/></svg>',
  down: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M11 4h2v12.2l4.6-4.6L19 13l-7 7-7-7 1.4-1.4 4.6 4.6z"/></svg>',
};

/* ── Lectura de les notes (format de notes.txt) ──
   «>> Nom» comença una veu nova; «-- Nom» o una línia buida, una part nova;
   les línies que comencen per // s'ignoren. */
function parseNotes(text) {
  const voices = [{ name: "1a veu", parts: [{ name: "", lines: [] }] }];
  const cur = () => voices.at(-1);
  const newPart = (name = "") => { const ps = cur().parts; if (ps.at(-1).lines.length) ps.push({ name, lines: [] }); else ps.at(-1).name ||= name; };
  for (const raw of String(text || "").split(/\r?\n/)) {
    const l = raw.trim();
    if (l.startsWith("//")) continue;
    if (l.startsWith(">>")) {
      const name = l.replace(/^>+\s*/, "") || `${voices.length + 1}a veu`;
      if (voices.length === 1 && !voices[0].parts.some(p => p.lines.length)) voices[0].name = name;
      else voices.push({ name, parts: [{ name: "", lines: [] }] });
    } else if (l.startsWith("--")) newPart(l.replace(/^-+\s*/, ""));
    else if (!l) newPart();
    else cur().parts.at(-1).lines.push(l.replace(/'/g, "’"));
  }
  voices.forEach(v => v.parts = v.parts.filter(p => p.lines.length));
  return voices.filter(v => v.parts.length);
}

const repBadge = n => `<span class="rep" title="Es toca ${n} vegades">× ${n}</span>`;
const REP_ALONE = /^x\s*(\d+)$/i;
function noteLine(l) {
  const r = l.match(/^(.*?)\s+x\s*(\d+)$/i);   // «… x2» al final: només aquesta línia
  const badge = r ? repBadge(r[2]) : "";
  if (r) l = r[1];
  const hi = s => esc(s).replace(/(\S+’)/g, '<span class="hi">$1</span>');
  const v = l.match(/^\((\d)\)\s*(.*)$/);      // (1) (2) = primera i segona volta
  if (v) return `<div class="ln"><span class="v">${v[1]}a volta</span>${hi(v[2])}${badge}</div>`;
  return `<div class="ln">${hi(l)}${badge}</div>`;
}
// «x2» tot sol: es repeteix tot el de damunt fins al principi de la part, l'anterior «x2» o un «[».
function partLines(lines) {
  let out = "", buf = [];
  for (const l of lines) {
    const m = l.match(REP_ALONE);
    if (l === "[") { out += buf.map(noteLine).join(""); buf = []; }
    else if (m) { out += buf.length ? `<div class="repblock">${buf.map(noteLine).join("")}${repBadge(m[1])}</div>` : `<div>${repBadge(m[1])}</div>`; buf = []; }
    else buf.push(l);
  }
  return out + buf.map(noteLine).join("");
}

/* ── Text amb format senzill (qui som, esquemes) ──
   # Títol · - punt de llista · 1. pas numerat · **negreta** · enllaços automàtics */
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
function renderText(text, { step } = {}) {
  const lines = String(text || "").split(/\r?\n/).filter(l => !l.trim().startsWith("//"));
  let html = "", para = [], list = null;
  const flush = () => {
    if (para.length) { html += `<p>${para.map(inline).join("<br>")}</p>`; para = []; }
    if (list) { html += list.type === "steps" ? `<ol class="steps">${list.items.join("")}</ol>` : `<${list.type}>${list.items.join("")}</${list.type}>`; list = null; }
  };
  const push = (type, item) => { if (para.length || (list && list.type !== type)) flush(); (list ||= { type, items: [] }).items.push(item); };
  for (const raw of lines) {
    const l = raw.trim();
    let m;
    if (!l) flush();
    else if ((m = l.match(/^#+\s*(.+)$/))) { flush(); html += `<h2>${inline(m[1])}</h2>`; }
    else if ((m = l.match(/^\d+[.)]\s+(.+)$/))) step ? push("steps", step(m[1])) : push("ol", `<li>${inline(m[1])}</li>`);
    else if ((m = l.match(/^[-*•]\s+(.+)$/))) push("ul", `<li>${inline(m[1])}</li>`);
    else { if (list) flush(); para.push(l); }
  }
  flush();
  return html;
}

/* ── Dades ── */
let SONGS = [], BY_ID = {}, SCHEMES = [], SCHEME_BY_ID = {}, ABOUT = { cos: "", fotos: [] };

function prepare(D) {
  SONGS = (D.cancons || []).map(c => {
    const voices = parseNotes(c.notes);
    return { ...c, voices, hasNotes: voices.length > 0, search: fold([c.titol, ...c.etiquetes].join(" ")) };
  }).sort(byTitle);
  BY_ID = Object.fromEntries(SONGS.map(s => [s.id, s]));
  const findSong = name => {
    const k = slug(name);
    const exact = SONGS.find(s => s.id === k || slug(s.titol) === k);
    if (exact) return exact;
    const partial = SONGS.filter(s => s.id.startsWith(k) || k.startsWith(s.id) || slug(s.titol).startsWith(k));
    return partial.length === 1 ? partial[0] : null;
  };
  SCHEMES = (D.passacarrers || []).map(e => {
    const items = [];
    for (const l of String(e.cos || "").split(/\r?\n/)) {
      const m = l.trim().match(/^\d+[.)]\s+(.+)$/);
      if (!m) continue;
      const [name, ...rest] = m[1].split("|");
      items.push({ name: name.trim(), note: rest.join("|").trim(), song: findSong(name.trim()) });
    }
    return { ...e, items };
  });
  SCHEME_BY_ID = Object.fromEntries(SCHEMES.map(e => [e.id, e]));
  ABOUT = D.quiSom || ABOUT;
}

/* ── Estat ── */
const state = {
  q: "", tag: "", onlyNotes: store.get("onlyNotes", false),
  size: store.get("size", 1.25), voice: store.get("voice", 0),
  scroll: {},
};
document.documentElement.style.setProperty("--notes-size", state.size + "rem");

const main = document.getElementById("contingut");
const topbar = document.getElementById("topbar");

/* ── Peces comunes ── */
const footer = () => `
  <footer class="wrap"><div class="foot">
    <span class="mark mark-lletres-h" role="img" aria-label="Xeremiers del Drac"></span>
    <p>Xeremiers i flabiolers de Sant Jordi</p>
  </div></footer>`;
const pageHead = (num, sec, title, lead = "") => `
  <header class="page-head">
    <div class="eyebrow">${num} · ${esc(sec)}</div>
    <h1 class="page-title">${esc(title)}</h1>
    ${lead ? `<p class="lead">${lead}</p>` : ""}
  </header>`;
const tagsHtml = tags => tags.map(t => `<span class="tag">${esc(t)}</span>`).join("");

/* ── Inici ── */
function renderHome() {
  const n = SONGS.length, nn = SONGS.filter(s => s.hasNotes).length, ne = SCHEMES.length;
  main.innerHTML = `
    <section class="wrap hero" aria-label="Portada">
      <div>
        <h1 class="hero-logo" aria-label="Xeremiers del Drac">
          <span class="mark mark-flabiol" aria-hidden="true"></span>
          <span class="mark mark-lletres" aria-hidden="true"></span>
        </h1>
        <div class="hero-sub">
          <a class="scroll-hint" href="#seccions" data-scroll><span>${ICON.down}</span>Entra</a>
        </div>
      </div>
    </section>
    <section class="wrap sections" id="seccions" aria-label="Seccions">
      <a class="sec-card" href="#/qui-som">
        <span class="arrow">${ICON.arrow}</span><span class="num">01</span>
        <div><h2>Qui som</h2><p>Qui som, quins instruments sonam i on ens podeu sentir.</p></div>
      </a>
      <a class="sec-card green" href="#/repertori">
        <span class="arrow">${ICON.arrow}</span><span class="num">02</span>
        <div><h2>Repertori</h2><p>${n} peces, ${nn} amb les notes a punt per tocar.</p></div>
      </a>
      <a class="sec-card dark" href="#/passacarrers">
        <span class="arrow">${ICON.arrow}</span><span class="num">03</span>
        <div><h2>Passacarrers</h2><p>${ne === 1 ? "1 esquema preparat" : `${ne} esquemes preparats`} per animar el poble.</p></div>
      </a>
    </section>
    ${footer()}`;
  main.querySelector("[data-scroll]").addEventListener("click", e => {
    e.preventDefault();
    document.getElementById("seccions").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}

/* ── Qui som ── */
function renderAbout() {
  const fotos = ABOUT.fotos.length
    ? `<div class="gallery${ABOUT.fotos.length > 2 ? " big" : ""}">${ABOUT.fotos.map((f, i) => `<img src="${f}" alt="Foto ${i + 1} dels Xeremiers del Drac" loading="lazy">`).join("")}</div>`
    : `<div class="gallery">${["Foto del grup", "Foto tocant al carrer", "Foto dels instruments"].map(t => `<div class="ph"><div><span class="mark mark-flabiol" style="margin-inline:auto"></span>${t}<br><small>(aviat)</small></div></div>`).join("")}</div>`;
  main.innerHTML = `
    <div class="wrap">
      ${pageHead("01", "Qui som", "Qui som")}
      <div class="narrow prose">${renderText(ABOUT.cos) || "<p>Aviat hi haurà més informació.</p>"}</div>
      ${fotos}
    </div>
    ${footer()}`;
}

/* ── Repertori ── */
function renderRepertoire() {
  const allTags = [...new Set(SONGS.flatMap(s => s.etiquetes))].sort((a, b) => a.localeCompare(b, "ca"));
  if (!allTags.includes(state.tag)) state.tag = "";
  main.innerHTML = `
    <div class="wrap">
      ${pageHead("02", "Repertori", "Repertori", `${SONGS.length} peces, ${SONGS.filter(s => s.hasNotes).length} amb les notes escrites.`)}
      <div class="callout">${ICON.info}<p>Per consultar partitures, us recomanam la <a href="${PARTITURES_PEP_TONI}" target="_blank" rel="noopener">web d’en Pep Toni Rubio</a>.</p></div>
      <div class="toolbar">
        <label class="search">${ICON.search}<input id="q" type="search" placeholder="Cerca una peça…" aria-label="Cerca una peça" value="${esc(state.q)}" autocomplete="off"></label>
        <div class="chips" role="group" aria-label="Filtres">
          <button class="chip toggle" id="only" aria-pressed="${state.onlyNotes}">Amb notes</button>
          <button class="chip" data-tag="" aria-pressed="${!state.tag}">Totes</button>
          ${allTags.map(t => `<button class="chip" data-tag="${esc(t)}" aria-pressed="${state.tag === t}">${esc(t)}<span class="n">${SONGS.filter(s => s.etiquetes.includes(t)).length}</span></button>`).join("")}
        </div>
      </div>
      <p class="count" id="count" aria-live="polite"></p>
      <ul class="songs" id="songs"></ul>
    </div>
    ${footer()}`;
  const list = () => {
    const q = fold(state.q.trim());
    const items = SONGS.filter(s => (!q || s.search.includes(q)) && (!state.onlyNotes || s.hasNotes) && (!state.tag || s.etiquetes.includes(state.tag)));
    document.getElementById("count").textContent = `${items.length} de ${SONGS.length}`;
    document.getElementById("songs").innerHTML = items.length ? items.map(s => `
      <li><a href="#/repertori/${s.id}">
        <span class="t">${esc(s.titol)}</span>
        ${s.etiquetes.length ? `<span class="tags">${tagsHtml(s.etiquetes)}</span>` : ""}
        <span class="icons">
          ${s.audios.length ? `<span class="ico" title="Té àudio">${ICON.audio}</span>` : ""}
          ${s.partitures.length ? `<span class="ico" title="Té partitura">${ICON.score}</span>` : ""}
          <span class="ico${s.hasNotes ? "" : " off"}" title="${s.hasNotes ? "Té les notes" : "Encara sense notes"}">${ICON.notes}</span>
        </span>
      </a></li>`).join("") : `<li class="empty">Cap peça coincideix amb la cerca.</li>`;
  };
  list();
  document.getElementById("q").addEventListener("input", e => { state.q = e.target.value; list(); });
  document.getElementById("only").addEventListener("click", e => { state.onlyNotes = !state.onlyNotes; store.set("onlyNotes", state.onlyNotes); e.currentTarget.setAttribute("aria-pressed", state.onlyNotes); list(); });
  main.querySelectorAll("[data-tag]").forEach(b => b.addEventListener("click", () => {
    state.tag = b.dataset.tag;
    main.querySelectorAll("[data-tag]").forEach(x => x.setAttribute("aria-pressed", x.dataset.tag === state.tag));
    list();
  }));
}

/* ── Una peça ── (ctx = esquema de passacarrers d'on venim, si n'hi ha) */
function renderSong(song, ctx) {
  const voices = song.voices;
  const vi = Math.max(0, Math.min(state.voice, voices.length - 1));
  const parts = voices[vi]?.parts || [];

  let back, eyebrow, prev, next;
  if (ctx) {
    const idx = ctx.items.findIndex(it => it.song === song);
    const it = ctx.items[idx];
    back = { href: `#/passacarrers/${ctx.id}`, label: ctx.titol };
    eyebrow = `Passacarrers · peça ${idx + 1} de ${ctx.items.length}`;
    const link = j => { const x = ctx.items[j]; return x && { href: x.song ? `#/passacarrers/${ctx.id}/${x.song.id}` : `#/passacarrers/${ctx.id}`, title: x.name }; };
    prev = link(idx - 1); next = link(idx + 1);
    if (it?.note) song = { ...song, comentari: [it.note, song.comentari].filter(Boolean).join(" · ") };
  } else {
    const idx = SONGS.indexOf(song);
    back = { href: "#/repertori", label: "Repertori" };
    eyebrow = "Repertori";
    prev = SONGS[idx - 1] && { href: `#/repertori/${SONGS[idx - 1].id}`, title: SONGS[idx - 1].titol };
    next = SONGS[idx + 1] && { href: `#/repertori/${SONGS[idx + 1].id}`, title: SONGS[idx + 1].titol };
  }

  const scores = song.partitures.map(p => p.tipus === "pdf"
    ? `<a class="file" href="${p.url}" target="_blank" rel="noopener"><span class="ico">${ICON.score}</span><span>Partitura<small>${esc(p.nom)} · PDF</small></span></a>`
    : `<a href="${p.url}" target="_blank" rel="noopener"><img class="score-img" src="${p.url}" alt="Partitura de ${esc(song.titol)}" loading="lazy"></a>`).join("");
  const audios = song.audios.map(a => `<div class="audio"><span>${esc(a.nom.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "))}</span><audio controls preload="none" src="${a.url}"></audio></div>`).join("");
  const links = song.enllacos.map(u => `<a class="file" href="${esc(u)}" target="_blank" rel="noopener"><span class="ico">${ICON.link}</span><span>${esc(u.replace(/^https?:\/\/(www\.)?/, "").slice(0, 60))}</span></a>`).join("");

  main.innerHTML = `
    <div class="wrap narrow">
      <a class="back" href="${back.href}">← ${esc(back.label)}</a>
      <header class="piece-head">
        <div class="eyebrow">${esc(eyebrow)}</div>
        <h1>${esc(song.titol)}</h1>
        ${song.etiquetes.length ? `<div class="tags">${tagsHtml(song.etiquetes)}</div>` : ""}
        ${song.comentari ? `<p class="comment">${inline(song.comentari)}</p>` : ""}
      </header>
      ${parts.length ? `
        <div class="controls">
          ${voices.length > 1 ? `<div class="voices" role="group" aria-label="Tria la veu">${voices.map((v, i) => `<button class="chip" data-voice="${i}" aria-pressed="${i === vi}">${esc(v.name)}</button>`).join("")}</div>` : ""}
          <div class="size" role="group" aria-label="Mida de les notes"><button id="minus" aria-label="Notes més petites">A−</button><button id="plus" aria-label="Notes més grosses">A+</button></div>
        </div>
        <div class="sheet">${parts.map((p, i) => `<div class="part">${p.name || parts.length > 1 ? `<div class="part-label">${esc(p.name || `Part ${String.fromCharCode(65 + i)}`)}</div>` : ""}${partLines(p.lines)}</div>`).join("")}</div>
        <div class="legend"><span><span class="rep">× 2</span>el tros marcat amb la barra es toca dues vegades</span><span><span class="ln" style="font-size:1rem;display:inline"><span class="hi">DO’</span></span> octava de dalt</span></div>`
      : `<div class="nonotes">Aquesta peça encara no té les notes escrites a la web.</div>`}
      ${audios ? `<section class="block"><h2>Escolta-la</h2><div class="files">${audios}</div></section>` : ""}
      ${scores ? `<section class="block"><h2>Partitura</h2><div class="files">${scores}</div></section>` : ""}
      ${links ? `<section class="block"><h2>Enllaços</h2><div class="files">${links}</div></section>` : ""}
      <nav class="pager" aria-label="Peces">
        ${prev ? `<a href="${prev.href}"><small>← Anterior</small><strong>${esc(prev.title)}</strong></a>` : ""}
        ${next ? `<a class="next${ctx ? " primary" : ""}" href="${next.href}"><small>Següent →</small><strong>${esc(next.title)}</strong></a>` : ""}
      </nav>
    </div>`;

  const resize = d => { state.size = Math.min(2.6, Math.max(0.85, +(state.size + d).toFixed(2))); store.set("size", state.size); document.documentElement.style.setProperty("--notes-size", state.size + "rem"); };
  document.getElementById("minus")?.addEventListener("click", () => resize(-0.15));
  document.getElementById("plus")?.addEventListener("click", () => resize(0.15));
  main.querySelectorAll("[data-voice]").forEach(b => b.addEventListener("click", () => {
    state.voice = +b.dataset.voice; store.set("voice", state.voice);
    const y = scrollY; renderSong(BY_ID[song.id], ctx); scrollTo(0, y);
  }));
  keepAwake();
}

/* ── Passacarrers ── */
function renderSchemes() {
  main.innerHTML = `
    <div class="wrap">
      ${pageHead("03", "Passacarrers", "Passacarrers", "L’ordre de les peces que tocam quan sortim al carrer. Toca un esquema per veure’l i obrir les notes de cada peça.")}
      ${SCHEMES.length ? `<div class="schemes">${SCHEMES.map((e, i) => `
        <a class="scheme" href="#/passacarrers/${e.id}">
          <div><span class="num">${String(i + 1).padStart(2, "0")} · ${e.items.length} ${e.items.length === 1 ? "peça" : "peces"}</span>
          <h2>${esc(e.titol)}</h2>${e.descripcio ? `<p>${esc(e.descripcio)}</p>` : ""}</div>
          ${e.items.length ? `<div class="seq">${e.items.map(it => `<span>${esc(it.name)}</span>`).join("")}</div>` : ""}
        </a>`).join("")}</div>`
      : `<p class="empty">Encara no hi ha cap esquema.</p>`}
    </div>
    ${footer()}`;
}

function renderScheme(e) {
  const first = e.items.find(it => it.song);
  const step = text => {
    const [name, ...rest] = text.split("|");
    const it = e.items.find(x => x.name === name.trim());
    const note = rest.join("|").trim();
    const body = `<span><strong>${esc(name.trim())}</strong>${note ? `<small>${inline(note)}</small>` : ""}</span>`;
    return it?.song
      ? `<li><a class="step" href="#/passacarrers/${e.id}/${it.song.id}">${body}<span class="go">Notes →</span></a></li>`
      : `<li><span class="step"><span><strong>${esc(name.trim())}</strong><small>${note ? inline(note) + " · " : ""}encara no és al repertori</small></span></span></li>`;
  };
  const files = e.fitxers.map(f => `<a class="file" href="${f.url}" target="_blank" rel="noopener"><span class="ico">${ICON.score}</span><span>${esc(f.nom)}</span></a>`).join("")
    + e.enllacos.map(u => `<a class="file" href="${esc(u)}" target="_blank" rel="noopener"><span class="ico">${ICON.link}</span><span>${esc(u.replace(/^https?:\/\/(www\.)?/, ""))}</span></a>`).join("");
  main.innerHTML = `
    <div class="wrap narrow">
      <a class="back" href="#/passacarrers">← Passacarrers</a>
      <header class="piece-head">
        <div class="eyebrow">Esquema de passacarrers</div>
        <h1>${esc(e.titol)}</h1>
        ${e.descripcio ? `<p class="comment">${esc(e.descripcio)}</p>` : ""}
      </header>
      ${first ? `<a class="start" href="#/passacarrers/${e.id}/${first.song.id}">Comença per la primera peça ${ICON.arrow}</a>` : ""}
      <div class="prose">${renderText(e.cos, { step })}</div>
      ${files ? `<section class="block"><h2>Fitxers</h2><div class="files">${files}</div></section>` : ""}
    </div>
    ${footer()}`;
}

/* ── Pantalla sempre encesa mentre es miren les notes ── */
let wakeLock = null;
async function keepAwake() {
  try { if (!wakeLock && navigator.wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => wakeLock = null); } } catch {}
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && /^#\/(repertori|passacarrers)\/.+/.test(location.hash) && main.querySelector(".sheet")) keepAwake(); });

/* ── Rutes: #/  #/qui-som  #/repertori  #/repertori/<cançó>  #/passacarrers  #/passacarrers/<esquema>[/<cançó>] ── */
let lastKey = "";
function route() {
  const raw = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
  // Enllaços de la web antiga (#nom-de-la-canco)
  if (raw && !raw.includes("/") && BY_ID[raw]) { location.replace(`#/repertori/${raw}`); return; }
  const [sec = "", a, b] = raw.split("/").filter(Boolean);
  state.scroll[lastKey] = scrollY;
  const key = raw;
  let section = sec || "inici", title = "";
  if (!sec) renderHome();
  else if (sec === "qui-som") { renderAbout(); title = "Qui som"; }
  else if (sec === "repertori" && !a) { renderRepertoire(); title = "Repertori"; }
  else if (sec === "repertori" && BY_ID[a]) { renderSong(BY_ID[a]); title = BY_ID[a].titol; }
  else if (sec === "passacarrers" && !a) { renderSchemes(); title = "Passacarrers"; }
  else if (sec === "passacarrers" && SCHEME_BY_ID[a] && !b) { renderScheme(SCHEME_BY_ID[a]); title = SCHEME_BY_ID[a].titol; }
  else if (sec === "passacarrers" && SCHEME_BY_ID[a] && BY_ID[b]) { renderSong(BY_ID[b], SCHEME_BY_ID[a]); title = BY_ID[b].titol; }
  else { location.replace("#/"); return; }
  document.title = title ? `${title} · Xeremiers del Drac` : "Xeremiers del Drac";
  document.body.classList.toggle("is-home", !sec);
  document.querySelectorAll("[data-sec]").forEach(l => l.dataset.sec === section ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
  // Les llistes recorden on eres; les pàgines noves comencen a dalt
  const isList = key === "repertori" || key === "passacarrers" || (sec === "passacarrers" && a && !b);
  scrollTo(0, isList && state.scroll[key] ? state.scroll[key] : 0);
  lastKey = key;
  onScroll();
}

const onScroll = () => topbar.classList.toggle("scrolled", scrollY > (document.body.classList.contains("is-home") ? innerHeight * 0.55 : 4));
addEventListener("scroll", onScroll, { passive: true });
addEventListener("hashchange", route);

/* ── Arrencada: carrega dades.js (sempre la darrera versió) ── */
(function start() {
  const s = document.createElement("script");
  s.src = `dades.js?v=${Date.now()}`;
  s.onload = () => { prepare(window.DADES || {}); route(); };
  s.onerror = () => {
    main.innerHTML = `<div class="error"><h2>No s’han pogut carregar les dades</h2>
      <p>Falta el fitxer <code>dades.js</code>. Per generar-lo a l’ordinador, obre el Terminal dins la carpeta de la web i executa <code>python3 eines/generar.py</code>. A GitHub es genera tot sol.</p></div>`;
  };
  document.head.appendChild(s);
})();

/* ── Botó de mode clar / fosc ── */
(function themeToggle() {
  const root = document.documentElement, btn = document.getElementById("theme-btn");
  const apply = t => {
    root.dataset.theme = t;
    document.getElementById("theme-color").content = t === "dark" ? "#161412" : "#f6efe2";
    btn.setAttribute("aria-label", t === "dark" ? "Canvia a mode clar" : "Canvia a mode fosc");
  };
  apply(root.dataset.theme === "dark" ? "dark" : "light");
  btn.addEventListener("click", () => {
    const t = root.dataset.theme === "dark" ? "light" : "dark";
    apply(t);
    try { localStorage.setItem("tema", t); } catch {}
  });
  // Si mai s'ha tocat el botó, segueix el mode del mòbil quan canvia
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", e => {
    let saved = null; try { saved = localStorage.getItem("tema"); } catch {}
    if (!saved) apply(e.matches ? "dark" : "light");
  });
})();

/* Web «instal·lable» i consultable sense cobertura */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}
