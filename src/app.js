'use strict';
const { items, concepts, resources, about, guides } = window.LLD_INDEX;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('lld-' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('lld-' + k, JSON.stringify(v)); } catch { /* storage blocked */ } },
};
const done = new Set(store.get('done', []));
const byId = Object.fromEntries(items.map(i => [i.id, i]));
const ofKind = k => items.filter(i => i.kind === k);
const grouped = list => list.reduce((m, i) => ((m[i.group] ||= []).push(i), m), {});

const SECTIONS = {
  problems: { kind: 'problem', title: 'Design problems', lead: 'Interview-style systems, each with requirements, a class diagram and working code.' },
  patterns: { kind: 'pattern', title: 'Design patterns', lead: 'The classic creational, structural and behavioral patterns, shown in code.' },
  oop: { kind: 'oop', title: 'OOP fundamentals', lead: 'The building blocks every design rests on.' },
};
const sectionOf = kind => Object.keys(SECTIONS).find(k => SECTIONS[k].kind === kind);

const url = id => (id === 'home' ? 'index.html' : id + '.html');

// ---- Page data loads on demand through <script>, so file:// works too ----
const pages = {}, waiting = {};
window.LLD = { page(p) { pages[p.id] = p; waiting[p.id]?.(p); } };
function load(id) {
  if (pages[id]) return Promise.resolve(pages[id]);
  return new Promise((resolve, reject) => {
    waiting[id] = resolve;
    const s = document.createElement('script');
    s.src = `data/${id}.js`;
    s.onerror = () => { s.remove(); reject(new Error('Could not load ' + id)); };
    document.head.append(s);
  });
}

// ---- Sidebar ----
function sidebar(active) {
  const open = byId[active]?.kind || SECTIONS[active]?.kind || 'problem';
  $('#side').innerHTML = Object.entries(SECTIONS).map(([key, s]) => `
    <details ${s.kind === open ? 'open' : ''}>
      <summary>${s.title}</summary>
      ${Object.entries(grouped(ofKind(s.kind))).map(([g, list]) => `
        <h4>${g}</h4>
        ${list.map(i => `<a href="${url(i.id)}" class="${i.id === active ? 'on' : ''}">${esc(i.title)}${done.has(i.id) ? '<span class="tick">✓</span>' : ''}</a>`).join('')}`).join('')}
    </details>`).join('');
  $('#side a.on')?.scrollIntoView({ block: 'nearest' });
}

const LEVEL = { Easy: 1, Medium: 2, Hard: 3 };
const meter = g => LEVEL[g] ? `<span class="meter l${LEVEL[g]}"><i></i><i></i><i></i></span>` : '';
const row = (i, n) => `
  <a class="row" href="${url(i.id)}" data-group="${i.group}" data-title="${esc(i.title.toLowerCase())}">
    <span class="no">${String(n + 1).padStart(2, '0')}</span>
    <span class="name">${esc(i.title)}${done.has(i.id) ? '<b class="tick">done</b>' : ''}</span>
    <span class="tags">${i.langs.map(esc).join(' / ')}</span>
    <span class="grade">${meter(i.group)}${i.group}</span>
  </a>`;
// Numbering runs on across groups, so each entry keeps one number.
const table = list => Object.entries(grouped(list)).map(([g, rows]) => `
  <section class="group">
    <h2>${g}<sup>${rows.length}</sup></h2>
    <div class="rows">${rows.map(i => row(i, list.indexOf(i))).join('')}</div>
  </section>`).join('');

// ---- Views ----
function home() {
  const total = items.length, n = items.filter(i => done.has(i.id)).length;
  const next = items.find(i => !done.has(i.id));
  const first = ofKind('problem')[0];
  const go = n && next ? next : first;
  const box = (href, stereo, name, members) => `
    <a class="uml ${href}" href="${url(href)}">
      <span class="head"><small>«${stereo}»</small>${name}</span>
      <span class="body">${members.map(m => `<span>+ ${m}</span>`).join('')}</span>
    </a>`;
  return `
  <section class="hero">
    <div>
      <h1>Draw the classes <mark>before</mark> you write them.</h1>
      <p class="lead">A working handbook for low-level design: ${ofKind('problem').length} problems, ${ofKind('pattern').length} patterns and ${ofKind('oop').length} OOP topics, with code in multiple languages.</p>
      <div class="actions">
        <a class="btn primary" href="${url(go.id)}">${n && next ? 'Continue: ' + esc(go.title) : 'Open the first problem'} →</a>
        <a class="btn" href="oop.html">Start from OOP</a>
      </div>
      <div class="progress"><div class="bar"><i style="width:${(n / total) * 100}%"></i></div><span>${n}/${total} done</span></div>
      <div class="backup">
        <button class="chip" id="export">Export progress</button>
        <label class="chip">Import progress<input type="file" id="import" accept=".json,application/json"></label>
        <span id="backupmsg" role="status"></span>
      </div>
    </div>
    <div class="sheet" aria-label="Study path">
      ${box('oop', 'fundamentals', 'OOP', ['encapsulate()', 'inherit()', 'compose()'])}
      <i class="wire w1"></i>
      ${box('patterns', 'vocabulary', 'Patterns', ['creational: 5', 'structural: 7', 'behavioral: 10'])}
      <i class="wire w2"></i>
      ${box('problems', 'practice', 'Problems', ['easy()', 'medium()', 'hard()'])}
    </div>
  </section>
  <article class="prose about">${about}</article>
  <div class="strip"><h2>The problem set</h2><a href="problems.html">Filter by name →</a></div>
  ${table(ofKind('problem'))}`;
}

function listing(key) {
  const s = SECTIONS[key], list = ofKind(s.kind);
  return `
    <header class="pagehead"><h1>${s.title}</h1><p class="lead">${s.lead}</p></header>
    <div class="filters">
      <input id="filter" placeholder="Filter by name" aria-label="Filter by name">
      ${['All', ...Object.keys(grouped(list))].map((g, i) => `<button class="chip ${i ? '' : 'on'}" data-g="${g}">${g}</button>`).join('')}
    </div>
    ${table(list)}
    <p class="empty" id="empty" hidden>Nothing matches that filter.</p>
    <article class="prose about">${window.LLD_INDEX.intros[key]}</article>`;
}

function links(title, lead, sections) {
  return `<h1>${title}</h1><p class="lead">${lead}</p>
    ${sections.map(s => `<h2>${esc(s.title)}</h2><div class="linkgrid">
      ${s.groups.map(g => `<div class="card linkcard">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}<ul>
        ${g.links.map(l => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)} <span>↗</span></a></li>`).join('')}
      </ul></div>`).join('')}
    </div>`).join('')}`;
}

function confetti(from) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const { left, top, width } = from.getBoundingClientRect();
  const colors = ['#ff9ecb', '#ffe14d', '#8df0c4', '#9fd4ff', '#5b35f5'];
  for (let i = 0; i < 40; i++) {
    const bit = document.createElement('i');
    bit.className = 'confetti';
    bit.style.cssText = `left:${left + width / 2}px;top:${top}px;background:${colors[i % colors.length]}`;
    document.body.append(bit);
    const x = (Math.random() - 0.5) * 420, y = -60 - Math.random() * 160;
    bit.animate([
      { transform: 'translate(0, 0)' },
      { transform: `translate(${x * 0.7}px, ${y}px) rotate(${x}deg)`, offset: 0.4 },
      { transform: `translate(${x}px, ${y + 320}px) rotate(${x * 3}deg)`, opacity: 0 },
    ], { duration: 900 + Math.random() * 600, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}

function conceptsPage() {
  return `<header class="pagehead"><h1>Concepts</h1><p class="lead">Short guides to the ideas behind every design, followed by further reading.</p></header>
    <nav class="filters" aria-label="Guides">${guides.toc.filter(h => h.depth === 2).map(h => `<button class="chip" data-jump="${h.id}">${h.text}</button>`).join('')}</nav>
    <article class="prose guides">${guides.html}</article>
    ${links('Further reading', 'These open on their original sites.', concepts)}`;
}

// ---- Article ----
function article(item, page) {
  const siblings = ofKind(item.kind), at = siblings.indexOf(item);
  const prev = siblings[at - 1], next = siblings[at + 1];
  const tabs = [];
  if (page.overview) tabs.push(['overview', 'Overview']);
  if (page.diagram) tabs.push(['diagram', 'Class diagram']);
  if (page.langs.some(l => l.guide)) tabs.push(['guide', 'Guide']);
  if (page.langs.some(l => l.files.length)) tabs.push(['code', 'Code']);

  $('#main').innerHTML = `
    <div class="crumbs"><a href="${url(sectionOf(item.kind))}">${SECTIONS[sectionOf(item.kind)].title}</a> / ${item.group}</div>
    <div class="titlerow">
      <h1>${esc(item.title)}</h1>
      <button class="btn" id="mark"></button>
    </div>
    <div class="toolbar">
      <div class="seg" role="tablist">${tabs.map(([k, l]) => `<button role="tab" data-tab="${k}">${l}</button>`).join('')}</div>
      <div class="langs">${page.langs.map(l => `<button class="chip" data-lang="${l.id}">${l.label}</button>`).join('')}</div>
    </div>
    <div id="body"></div>
    <nav class="pager">
      ${prev ? `<a class="card" href="${url(prev.id)}"><small>← Previous</small>${esc(prev.title)}</a>` : '<span></span>'}
      ${next ? `<a class="card" href="${url(next.id)}"><small>Next →</small>${esc(next.title)}</a>` : '<span></span>'}
    </nav>
    ${footer()}`;

  let tab = tabs[0]?.[0], file = 0;
  const lang = () => page.langs.find(l => l.id === store.get('lang', 'java')) || page.langs[0];

  const mark = $('#mark');
  const paintMark = () => {
    mark.textContent = done.has(item.id) ? '✓ Completed' : 'Mark as done';
    mark.classList.toggle('primary', done.has(item.id));
  };
  mark.onclick = () => {
    done.has(item.id) ? done.delete(item.id) : done.add(item.id);
    store.set('done', [...done]);
    paintMark(); sidebar(item.id);
    if (done.has(item.id)) confetti(mark);
  };

  function paint() {
    const l = lang(), body = $('#body');
    $$('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
    $$('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === l.id));
    $('.langs').hidden = !(tab === 'code' || tab === 'guide');

    if (tab === 'overview' || tab === 'guide') {
      const doc = tab === 'overview' ? page.overview : l.guide;
      body.innerHTML = doc
        ? `<div class="doc"><article class="prose">${doc.html}</article>
           ${doc.toc.length > 2 ? `<aside class="toc"><b>On this page</b>${doc.toc.map(h => `<button class="d${h.depth}" data-jump="${h.id}">${h.text}</button>`).join('')}</aside>` : ''}</div>`
        : `<p class="empty">No ${l.label} guide for this topic. See the Code tab.</p>`;
    } else if (tab === 'diagram') {
      body.innerHTML = `<button class="diagram" title="Click to zoom"><img src="${page.diagram}" alt="${esc(item.title)} class diagram"></button><p class="hint">Click the diagram to zoom.</p>`;
    } else if (tab === 'code') {
      if (!l.files.length) { body.innerHTML = `<p class="empty">No separate ${l.label} source files. See the Guide tab.</p>`; return; }
      file = Math.min(file, l.files.length - 1);
      const f = l.files[file];
      let dir = '';
      body.innerHTML = `
        <div class="explorer">
          <div class="files">${l.files.map((x, i) => {
            const cut = x.path.lastIndexOf('/'), d = x.path.slice(0, Math.max(cut, 0));
            const head = d !== dir ? `<h5>${esc(d || '/')}</h5>` : '';
            dir = d;
            return `${head}<button data-file="${i}" class="${i === file ? 'on' : ''}">${esc(x.path.slice(cut + 1))}</button>`;
          }).join('')}</div>
          <div class="codeblock viewer">
            <div class="codebar"><span>${esc(f.path)} · ${f.lines} lines</span><button class="copy">Copy</button></div>
            <pre><code class="hljs">${f.html}</code></pre>
          </div>
        </div>`;
      const on = $('.files .on');
      on.parentElement.scrollTop = on.offsetTop - on.parentElement.clientHeight / 2;
    } else body.innerHTML = '<p class="empty">No content available.</p>';
  }

  $('.toolbar').onclick = e => {
    const t = e.target.closest('[data-tab]'), l = e.target.closest('[data-lang]');
    if (t) tab = t.dataset.tab;
    else if (l) { store.set('lang', l.dataset.lang); file = 0; }
    else return;
    paint();
  };
  $('#body').onclick = e => {
    const f = e.target.closest('[data-file]'), j = e.target.closest('[data-jump]');
    if (f) { file = +f.dataset.file; const y = $('.files').scrollTop; paint(); $('.files').scrollTop = y; }
    else if (j) document.getElementById(j.dataset.jump)?.scrollIntoView({ behavior: 'smooth' });
    else if (e.target.closest('.diagram')) { $('#zoom img').src = page.diagram; $('#zoom img').classList.remove('full'); $('#zoom').showModal(); }
  };
  paintMark(); paint();
}

const footer = () => `
  <footer>Code, diagrams and language guides from <a href="https://github.com/ashishps1/awesome-low-level-design" target="_blank" rel="noopener">ashishps1/awesome-low-level-design</a>
  (commit 965c735, 5 Dec 2026), used under <a href="LICENSE.txt">GPL-3.0</a>. <a href="${esc(window.SITE.sourceUrl)}">Source of this site</a>.
  Overviews are written for this site, based on that repository. This is an unofficial project, not affiliated with or endorsed by the original author. Articles marked ↗ open on their original sites.
  Visits are counted with <a href="https://www.goatcounter.com" target="_blank" rel="noopener">GoatCounter</a>, without cookies.</footer>`;

// ---- Router ----
async function route() {
  const id = document.body.dataset.page;
  document.body.classList.remove('navopen');
  sidebar(id);
  document.body.classList.toggle('wide', !byId[id]);
  const section = byId[id] ? sectionOf(byId[id].kind) : id;
  $$('#topnav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === url(section)));
  document.body.dataset.section = section;
  const main = $('#main');
  if (byId[id]) {
    try {
      // PRELOAD is set only while the build pre-renders, which must stay synchronous.
      if (window.PRELOAD) article(byId[id], window.PRELOAD);
      else article(byId[id], await load(id));
    } catch (err) { main.innerHTML = `<p class="empty">${esc(err.message)}</p>`; }
  } else if (SECTIONS[id]) main.innerHTML = listing(id) + footer();
  else if (id === 'concepts') main.innerHTML = conceptsPage() + footer();
  else if (id === 'resources') main.innerHTML = links('Resources', 'More places to learn and practise.', resources).replace('<h2>', () => `<article class="prose about">${window.LLD_INDEX.intros.resources}</article><h2>`) + footer();
  else main.innerHTML = home() + footer();
}
// Links shared before pages had their own address used #id.
const old = location.hash.slice(1);
if (byId[old] || SECTIONS[old]) location.replace(url(old));

// ---- Listing filters and copy buttons ----
function applyFilter() {
  const q = $('#filter').value.trim().toLowerCase(), g = $('.chip.on[data-g]').dataset.g;
  let shown = 0;
  $$('#main .row').forEach(c => {
    c.hidden = !(c.dataset.title.includes(q) && (g === 'All' || c.dataset.group === g));
    if (!c.hidden) shown++;
  });
  $$('.group').forEach(s => (s.hidden = !$('.row:not([hidden])', s)));
  $('#empty').hidden = shown > 0;
}
$('#main').addEventListener('input', e => { if (e.target.id === 'filter') applyFilter(); });
$('#main').addEventListener('click', e => {
  const jump = !byId[document.body.dataset.page] && e.target.closest('[data-jump]');
  if (jump) document.getElementById(jump.dataset.jump)?.scrollIntoView({ behavior: 'smooth' });
  const chip = e.target.closest('[data-g]'), copy = e.target.closest('.copy');
  if (chip) { $$('[data-g]').forEach(c => c.classList.toggle('on', c === chip)); applyFilter(); }
  if (copy) {
    const text = $('code', copy.closest('.codeblock')).textContent;
    const say = t => { copy.textContent = t; setTimeout(() => (copy.textContent = 'Copy'), 1500); };
    navigator.clipboard?.writeText(text).then(() => say('Copied'), () => say('Failed'));
  }
});

// ---- Progress backup ----
$('#main').addEventListener('click', e => {
  if (e.target.id !== 'export') return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ done: [...done] }, null, 2)], { type: 'application/json' }));
  a.download = 'lld-progress.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
// Importing merges, so it never removes progress already in this browser.
$('#main').addEventListener('change', async e => {
  if (e.target.id !== 'import' || !e.target.files[0]) return;
  let message;
  try {
    const ids = JSON.parse(await e.target.files[0].text()).done.filter(id => byId[id]);
    const before = done.size;
    ids.forEach(id => done.add(id));
    store.set('done', [...done]);
    message = `Imported. ${done.size - before} new item(s) marked done.`;
    route();
  } catch {
    message = 'That file is not a progress export.';
    e.target.value = '';
  }
  $('#backupmsg').textContent = message;
});

// ---- Search ----
const entries = [
  ...items.map(i => ({ title: i.title, where: `${SECTIONS[sectionOf(i.kind)].title} · ${i.group}`, url: url(i.id) })),
  ...[...concepts, ...resources].flatMap(s => s.groups.flatMap(g => g.links.map(l => ({ title: l.title, where: s.title + ' ↗', url: l.url, ext: true })))),
];
let sel = 0, hits = [];
function search() {
  const words = $('#q').value.toLowerCase().split(/\s+/).filter(Boolean);
  hits = entries.filter(e => words.every(w => (e.title + ' ' + e.where).toLowerCase().includes(w))).slice(0, 30);
  sel = 0;
  $('#results').innerHTML = hits.map((h, i) => `<li><a href="${esc(h.url)}" data-i="${i}" ${h.ext ? 'target="_blank" rel="noopener"' : ''}><span>${esc(h.title)}</span><small>${esc(h.where)}</small></a></li>`).join('') || '<li class="empty">No results</li>';
  select(0);
}
function select(i) {
  if (!hits.length) return;
  sel = (i + hits.length) % hits.length;
  $$('#results a').forEach((a, n) => a.classList.toggle('on', n === sel));
  $('#results a.on').scrollIntoView({ block: 'nearest' });
}
function openSearch() { $('#q').value = ''; search(); $('#search').showModal(); }
$('#searchbtn').onclick = openSearch;
$('#q').oninput = search;
$('#q').onkeydown = e => {
  if (e.key === 'ArrowDown') { e.preventDefault(); select(sel + 1); }
  if (e.key === 'ArrowUp') { e.preventDefault(); select(sel - 1); }
  if (e.key === 'Enter') { e.preventDefault(); $('#results a.on')?.click(); }
};
$('#results').onclick = e => { if (e.target.closest('a')) $('#search').close(); };
$('#search').onclick = e => { if (e.target === e.currentTarget) e.currentTarget.close(); };
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#search').open ? $('#search').close() : openSearch(); }
});

$('#zoom').onclick = e => {
  if (e.target.tagName === 'IMG') e.target.classList.toggle('full');
  else if (e.target.closest('button') || e.target === e.currentTarget) e.currentTarget.close();
};
$('#menu').onclick = () => document.body.classList.toggle('navopen');
$('#theme').onclick = () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = t;
  try { localStorage.setItem('lld-theme', t); } catch { /* storage blocked */ }
};
route();
