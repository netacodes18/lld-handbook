// Turns content/ into a static site in dist/. Run: npm run build
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import hljs from 'highlight.js';
import { prerender } from './prerender.mjs';

const OUT = 'dist';
const C = 'content';
const LANGS = [
  ['java', 'Java'], ['python', 'Python'], ['cpp', 'C++'], ['csharp', 'C#'],
  ['golang', 'Go'], ['typescript', 'TypeScript'], ['javascript', 'JavaScript'], ['rust', 'Rust'],
];
const EXT = { '.java': 'java', '.py': 'python', '.cpp': 'cpp', '.h': 'cpp', '.hpp': 'cpp', '.cc': 'cpp', '.cs': 'csharp', '.go': 'go', '.ts': 'typescript', '.js': 'javascript', '.rs': 'rust' };

const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const read = p => fs.readFileSync(p, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const highlight = (code, lang) =>
  lang && hljs.getLanguage(lang) ? hljs.highlight(code, { language: lang }).value : esc(code);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true })
    .flatMap(e => e.isDirectory()
      ? (['bin', 'obj', 'node_modules', '__pycache__', 'target'].includes(e.name) ? [] : walk(path.join(dir, e.name)))
      : [path.join(dir, e.name)])
    .sort();
}
function dirs(root) {
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter(e => e.isDirectory())
    .flatMap(e => [path.join(root, e.name), ...dirs(path.join(root, e.name))]);
}
function findDir(root, names, needCode = true) {
  const all = dirs(root);
  for (const n of names) {
    // Some upstream folders have a README-only twin; take the one holding code.
    const hit = all.find(d => norm(path.basename(d)) === n && (!needCode || walk(d).some(f => EXT[path.extname(f)] && !f.endsWith('__init__.py'))));
    if (hit) return hit;
  }
}

// ---- Markdown (raw HTML is escaped; only http(s) and in-page links survive) ----
let toc = [];
const md = new Marked({
  renderer: {
    html({ text }) { return /^\s*<!--/.test(text) ? '' : esc(text); },
    code({ text, lang }) {
      const l = (lang || '').split(/\s/)[0].toLowerCase();
      return `<div class="codeblock"><div class="codebar"><span>${esc(l || 'text')}</span><button class="copy">Copy</button></div><pre><code class="hljs">${highlight(text, l)}</code></pre></div>`;
    },
    heading({ tokens, depth, text }) {
      const inner = this.parser.parseInline(tokens);
      const plain = inner.replace(/<[^>]+>/g, '');
      const id = 'h-' + norm(text) + '-' + toc.length;
      toc.push({ id, depth, text: plain });
      return `<h${depth} id="${id}">${inner}</h${depth}>`;
    },
    link({ href, tokens }) {
      const t = this.parser.parseInline(tokens);
      if (/^https?:\/\//.test(href)) return `<a href="${esc(href)}" target="_blank" rel="noopener">${t}</a>`;
      return t;
    },
    image({ href, text }) {
      return /^https?:\/\//.test(href) ? `<img src="${esc(href)}" alt="${esc(text)}" loading="lazy">` : '';
    },
    table(token) {
      const cell = (c, tag) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`;
      return `<div class="tablewrap"><table><thead><tr>${token.header.map(c => cell(c, 'th')).join('')}</tr></thead><tbody>${token.rows.map(r => `<tr>${r.map(c => cell(c, 'td')).join('')}</tr>`).join('')}</tbody></table></div>`;
    },
  },
});
function render(src) {
  toc = [];
  const html = md.parse(src);
  return { html, toc: toc.filter(h => h.depth <= 3) };
}

function codeFiles(dir) {
  return walk(dir).filter(f => EXT[path.extname(f)] && path.basename(f) !== '__init__.py').map(f => {
    const code = read(f);
    return { path: path.relative(dir, f).replace(/\\/g, '/'), html: highlight(code, EXT[path.extname(f)]), lines: code.split('\n').length };
  });
}

// ---- Catalogue ----
const P = (slug, title, extra = []) => ({ slug, title, extra });
const PROBLEMS = {
  Easy: [P('parking-lot', 'Parking Lot'), P('stack-overflow', 'Stack Overflow'), P('vending-machine', 'Vending Machine'), P('logging-framework', 'Logging Framework'), P('traffic-signal', 'Traffic Signal Control', ['trafficsignalsystem', 'trafficsignalcontrolsystem', 'trafficcontrolsystem']), P('coffee-vending-machine', 'Coffee Vending Machine'), P('task-management-system', 'Task Management', ['taskmanagement'])],
  Medium: [P('atm', 'ATM'), P('linkedin', 'LinkedIn'), P('lru-cache', 'LRU Cache'), P('tic-tac-toe', 'Tic Tac Toe Game'), P('pub-sub-system', 'Pub Sub'), P('elevator-system', 'Elevator'), P('car-rental-system', 'Car Rental'), P('online-auction-system', 'Online Auction'), P('hotel-management-system', 'Hotel Management', ['hotelmanagement']), P('digital-wallet-service', 'Digital Wallet'), P('airline-management-system', 'Airline Management'), P('library-management-system', 'Library Management'), P('social-networking-service', 'Social Network'), P('restaurant-management-system', 'Restaurant Management'), P('concert-ticket-booking-system', 'Concert Ticket Booking', ['concertbookingsystem'])],
  Hard: [P('cricinfo', 'CricInfo'), P('splitwise', 'Splitwise'), P('chess-game', 'Chess Game'), P('snake-and-ladder', 'Snake and Ladder', ['snakeandladdergame']), P('ride-sharing-service', 'Ride-Sharing'), P('course-registration-system', 'Course Registration'), P('movie-ticket-booking-system', 'Movie Ticket Booking'), P('online-shopping-service', 'Online Shopping'), P('online-stock-brokerage-system', 'Online Stock Brokerage'), P('music-streaming-service', 'Music Streaming'), P('food-delivery-service', 'Online Food Delivery')],
  Bonus: [P('file-directory', 'File Directory'), P('voting-system', 'Voting')],
};
const jsName = n => norm(n + ' design pattern');
const D = (slug, title, extra = []) => ({ slug, title, extra: [...extra, jsName(title), ...extra.map(jsName)] });
const PATTERNS = {
  Creational: [D('singleton', 'Singleton'), D('factory-method', 'Factory Method', ['factory']), D('abstract-factory', 'Abstract Factory'), D('builder', 'Builder'), D('prototype', 'Prototype')],
  Structural: [D('adapter', 'Adapter'), D('bridge', 'Bridge'), D('composite', 'Composite'), D('decorator', 'Decorator'), D('facade', 'Facade'), D('flyweight', 'Flyweight'), D('proxy', 'Proxy')],
  Behavioral: [D('iterator', 'Iterator'), D('observer', 'Observer'), D('strategy', 'Strategy'), D('command', 'Command'), D('state', 'State'), D('template-method', 'Template Method', ['template']), D('visitor', 'Visitor'), D('mediator', 'Mediator'), D('memento', 'Memento'), D('chain-of-responsibility', 'Chain of Responsibility', ['chainofresponsibilites'])],
};
const O = (slug, title) => ({ slug, title, extra: [] });
const OOP = {
  Fundamentals: [O('classes-and-objects', 'Classes and Objects'), O('interfaces', 'Interfaces'), O('encapsulation', 'Encapsulation'), O('abstraction', 'Abstraction'), O('inheritance', 'Inheritance'), O('polymorphism', 'Polymorphism')],
  Relationships: [O('association', 'Association'), O('aggregation', 'Aggregation'), O('composition', 'Composition'), O('aggregation-vs-composition', 'Aggregation vs Composition')],
};

const langRoot = (base, id) => {
  if (!fs.existsSync(base)) return null;
  const hit = fs.readdirSync(base).find(n => n.toLowerCase() === id);
  return hit && path.join(base, hit);
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'data'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'diagrams'), { recursive: true });

const index = [];
const warnings = [];

function emit(item, page) {
  index.push(item);
  page.id = item.id;
  fs.writeFileSync(path.join(OUT, 'data', item.id + '.js'), `LLD.page(${JSON.stringify(page)});\n`);
}

function build(kind, prefix, groups) {
  for (const [group, items] of Object.entries(groups)) {
    for (const { slug, title, extra } of items) {
      const names = [norm(slug), norm(title), ...extra];
      const page = { overview: null, diagram: null, langs: [] };

      for (const [id, label] of LANGS) {
        let base;
        if (kind === 'problem') {
          base = langRoot(path.join(C, 'solutions'), id);
          if (base && (id === 'java' || id === 'typescript')) base = path.join(base, 'src');
        } else base = langRoot(path.join(C, kind === 'pattern' ? 'design-patterns' : 'oop'), id);
        const dir = base && findDir(base, names, kind !== 'oop');
        if (!dir) continue;
        const readme = walk(dir).find(f => /readme\.md$/i.test(f));
        const guide = kind === 'oop' && readme ? render(read(readme)) : null;
        const files = codeFiles(dir);
        if (guide || files.length) page.langs.push({ id, label, guide, files });
      }

      if (notes[kind][slug]) page.overview = render(notes[kind][slug].replace(/\n(?=\*\*(Reach|Watch))/g, '\n\n'));
      else warnings.push(`no note: ${prefix}-${slug}`);

      if (kind === 'problem') {
        const png = [...names, ...names.map(n => n.replace(/(system|service)$/, ''))]
          .flatMap(n => [n, n + 'system', n + 'service', n + 'game'])
          .map(n => n + '-class-diagram.png')
          .find(f => fs.existsSync(path.join(C, 'class-diagrams', f)));
        if (png) {
          fs.copyFileSync(path.join(C, 'class-diagrams', png), path.join(OUT, 'diagrams', png));
          page.diagram = 'diagrams/' + png;
        }
      }

      if (!page.overview && !page.langs.length) warnings.push(`no content: ${prefix}-${slug}`);
      emit({ id: `${prefix}-${slug}`, kind, group, title, langs: page.langs.map(l => l.label) }, page);
    }
  }
}

const readNotes = file => Object.fromEntries(read(file).split(/^## /m).slice(1)
  .map(n => [n.slice(0, n.indexOf('\n')).trim(), n.slice(n.indexOf('\n') + 1)]));
const notes = { problem: readNotes('notes/problems.md'), pattern: readNotes('notes/patterns.md'), oop: readNotes('notes/oop.md') };

// Each problem's walkthrough sits between its brief and the questions.
for (const [slug, text] of Object.entries(readNotes('notes/walkthroughs.md'))) {
  if (!notes.problem[slug]?.includes('### Ask first')) throw new Error('walkthrough without a write-up: ' + slug);
  const walk = text.trim()
    .replace(/^(\*\*Think of it like:\*\*.*)$/m, '$1\n\n### How to approach it')
    .replace(/^\*\*A typical run(.*?):\*\*/m, (_, extra) => `\n### A typical run${extra}\n`);
  notes.problem[slug] = notes.problem[slug].replace('### Ask first', () => walk + '\n\n### Ask first');
}

// Longer explanations from notes/deep/. For problems, classes and the tricky part go
// before the questions, and the answered follow-ups replace the short list.
const deep = (kind, ...files) => {
  for (const file of files) for (const [slug, text] of Object.entries(readNotes('notes/deep/' + file))) {
    const note = notes[kind][slug];
    if (!note) throw new Error('detail without a write-up: ' + slug);
    // Keep each label or question on its own line.
    const more = text.trim().replace(/\n(?=\*\*)/g, '\n\n');
    if (kind !== 'problem') { notes[kind][slug] = note.trimEnd() + '\n\n' + more + '\n'; continue; }
    const cut = more.indexOf('### Common mistakes');
    const ask = note.indexOf('### Ask first');
    const follow = note.indexOf('### Follow-ups');
    if (cut < 0 || ask < 0 || follow < 0) throw new Error('missing section: ' + slug);
    notes[kind][slug] = note.slice(0, ask) + more.slice(0, cut) + note.slice(ask, follow) + more.slice(cut) + '\n';
  }
};
deep('problem', 'problems-1.md', 'problems-2.md');
deep('pattern', 'patterns.md');
deep('oop', 'oop.md');

// Full lessons in notes/full/ replace the short write-ups. A file is either one page,
// named <page id>.md, or several, each starting with "=== <page id>".
const full = {};
for (const file of fs.readdirSync('notes/full')) {
  const text = read('notes/full/' + file);
  if (!text.startsWith('=== ')) { full[file.replace(/\.md$/, '')] = text; continue; }
  for (const part of text.split(/^=== /m).slice(1))
    full[part.slice(0, part.indexOf('\n')).trim()] = part.slice(part.indexOf('\n') + 1);
}
for (const [kind, prefix] of [['problem', 'p'], ['pattern', 'dp'], ['oop', 'oop']])
  for (const slug of Object.keys(notes[kind])) {
    const id = prefix + '-' + slug;
    if (full[id]) { notes[kind][slug] = full[id]; delete full[id]; }
  }
if (Object.keys(full).length) throw new Error('lesson for unknown page: ' + Object.keys(full));

// Each pattern gets an analogy box after its opening line.
for (const [slug, box] of Object.entries(readNotes('notes/analogies.md'))) {
  const note = notes.pattern[slug];
  const top = note?.indexOf('\n###') ?? -1;
  if (top < 0) throw new Error('cannot place the analogy: ' + slug);
  notes.pattern[slug] = note.slice(0, top) + '\n\n' + box.trim() + '\n' + note.slice(top);
}

// OOP pages also get an analogy box near the top and a beginner walk-through.
for (const [slug, text] of Object.entries(readNotes('notes/oop-simple.md'))) {
  const note = notes.oop[slug];
  const cut = text.indexOf('### ');
  const top = note?.indexOf('\n###') ?? -1;
  let end = note?.indexOf('### Common mistakes') ?? -1;
  if (end < 0) end = note?.indexOf('### Interview questions') ?? -1;
  if (top < 0 || end < 0) throw new Error('cannot place the simple explanation: ' + slug);
  notes.oop[slug] = note.slice(0, top) + '\n\n' + text.slice(0, cut) + note.slice(top, end) + text.slice(cut).trim() + '\n\n' + note.slice(end);
}

build('problem', 'p', PROBLEMS);
build('pattern', 'dp', PATTERNS);
build('oop', 'oop', OOP);

// ---- Concepts and resources come from the repository README ----
const sections = read(path.join(C, 'README.md')).split(/^## /m).slice(1).map(s => {
  const [head, ...rest] = s.split('\n');
  const title = head.replace(/^[^\p{L}\p{N}]+/u, '').trim();
  const groups = [];
  let cur = { title: '', links: [] };
  for (const line of rest) {
    const h = line.match(/^### (.*)/);
    if (h) { if (cur.links.length) groups.push(cur); cur = { title: h[1].trim(), links: [] }; continue; }
    if (!/^\s*[-*\d]/.test(line)) continue;
    for (const m of line.matchAll(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g)) cur.links.push({ title: m[1], url: m[2] });
  }
  if (cur.links.length) groups.push(cur);
  return { title, groups };
}).filter(s => s.groups.length);

const CONCEPTS = /principle|uml|concurrency|relationship/i;
const SKIP = /oop|design patterns|interview (problems|questions)/i;
const concepts = sections.filter(s => CONCEPTS.test(s.title) && !SKIP.test(s.title));
const resources = sections.filter(s => !CONCEPTS.test(s.title) && !SKIP.test(s.title));

fs.writeFileSync(path.join(OUT, 'data', 'index.js'), `window.LLD_INDEX=${JSON.stringify({ items: index, concepts, resources, about: render(read('notes/home.md')).html, guides: render(read('notes/guides.md')), intros: Object.fromEntries(Object.entries(readNotes('notes/intros.md')).map(([k, v]) => [k, render(v).html])) })};\n`);
for (const f of fs.readdirSync('src')) fs.copyFileSync(path.join('src', f), path.join(OUT, f));
// Fonts are bundled so the site makes no external requests.
fs.mkdirSync(path.join(OUT, 'fonts'));
const font = (pkg, file) => fs.copyFileSync(path.join('node_modules', pkg, 'files', file), path.join(OUT, 'fonts', file));
font('@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2');
for (const w of [400, 600]) font('@fontsource/ibm-plex-sans', `ibm-plex-sans-latin-${w}-normal.woff2`);
for (const w of [400, 600]) font('@fontsource/ibm-plex-mono', `ibm-plex-mono-latin-${w}-normal.woff2`);
fs.copyFileSync('LICENSE.txt', path.join(OUT, 'LICENSE.txt'));
for (const [pkg, name] of [['@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque'], ['@fontsource/ibm-plex-sans', 'ibm-plex-sans'], ['@fontsource/ibm-plex-mono', 'ibm-plex-mono']])
  fs.copyFileSync(path.join('node_modules', pkg, 'LICENSE'), path.join(OUT, 'fonts', `LICENSE-${name}.txt`));
prerender(OUT, index);

const count = k => index.filter(i => i.kind === k).length;
console.log(`Built ${count('problem')} problems, ${count('pattern')} patterns, ${count('oop')} OOP topics, ${concepts.length} concept and ${resources.length} resource sections.`);
for (const i of index) console.log(i.id.padEnd(36), i.langs.join(' '));
if (warnings.length) console.log(warnings.join('\n'));
