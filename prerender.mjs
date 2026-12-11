// Runs the site's own app.js against each page so every URL ships real HTML.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function prerender(out, items) {
  const config = JSON.parse(fs.readFileSync('site.config.json', 'utf8'));
  const siteUrl = config.siteUrl.replace(/\/*$/, config.siteUrl ? '/' : '');
  const template = fs.readFileSync('src/index.html', 'utf8');
  const index = fs.readFileSync(path.join(out, 'data/index.js'), 'utf8');
  const app = fs.readFileSync(path.join(out, 'app.js'), 'utf8');
  const about = { problem: 'requirements, class diagram and code', pattern: 'when to use it, trade-offs and code', oop: 'guide and code examples' };
  const pages = [
    { id: 'home', title: config.name, description: 'Low-level design problems, design patterns and OOP fundamentals, with code.' },
    { id: 'problems', title: 'Design problems', description: 'Low-level design interview problems with class diagrams and code.' },
    { id: 'patterns', title: 'Design patterns', description: 'Creational, structural and behavioral design patterns explained with code.' },
    { id: 'oop', title: 'OOP fundamentals', description: 'Object-oriented programming fundamentals with examples.' },
    { id: 'concepts', title: 'Concepts', description: 'Reading on design principles, UML and concurrency.' },
    { id: 'resources', title: 'Resources', description: 'More places to learn and practise low-level design.' },
    ...items.map(i => ({ id: i.id, title: i.title, description: `${i.title}: ${about[i.kind]}.` })),
  ];
  const file = id => (id === 'home' ? 'index.html' : `${id}.html`);

  const shell = p => {
    const title = p.id === 'home' ? `${p.title}: Low-Level Design, OOP and Design Patterns` : `${p.title} · ${config.name}`;
    const meta = [
      `<meta property="og:type" content="website">`,
      `<meta property="og:site_name" content="${esc(config.name)}">`,
      `<meta property="og:title" content="${esc(title)}">`,
      `<meta property="og:description" content="${esc(p.description)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      // Preview images and canonical links must be absolute, so they need siteUrl.
      siteUrl && `<meta property="og:image" content="${esc(siteUrl)}og.png">`,
      siteUrl && `<meta property="og:url" content="${esc(siteUrl + (p.id === 'home' ? '' : file(p.id)))}">`,
      siteUrl && `<link rel="canonical" href="${esc(siteUrl + (p.id === 'home' ? '' : file(p.id)))}">`,
    ].filter(Boolean).join('\n');
    return template
      .replace(/<title>.*<\/title>/, () => `<title>${esc(title)}</title>`)
      .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${esc(p.description)}">\n${meta}`)
      // Visit counting (GoatCounter, no cookies). Left out when no code is configured.
      .replace('</head>', () => (config.goatcounter ? `<script data-goatcounter="https://${esc(config.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>\n` : '') + '</head>')
      .replace('<body>', () => `<body data-page="${p.id}">`);
  };

  const render = (p, html) => {
    const dom = new JSDOM(html.replace(/<script[\s\S]*?<\/script>/g, ''), { runScripts: 'outside-only', url: 'https://build.invalid/' + file(p.id) });
    const w = dom.window;
    w.scrollTo = () => {};
    w.Element.prototype.scrollIntoView = () => {};
    w.SITE = { sourceUrl: config.repoUrl || 'source.tar.gz' };
    w.eval(index);
    if (p.id.includes('-')) w.eval(`window.PRELOAD = ${fs.readFileSync(path.join(out, 'data', p.id + '.js'), 'utf8').replace(/^LLD\.page\(/, '').replace(/\);\s*$/, '')}`);
    w.eval(app);
    const body = w.document.body.outerHTML;
    w.close();
    return html.replace(/<body[\s\S]*<\/body>/, () =>
      body.replace('</body>', `<script>window.SITE=${JSON.stringify({ sourceUrl: config.repoUrl || 'source.tar.gz' })}</script>\n<script src="data/index.js"></script>\n<script src="app.js"></script>\n</body>`));
  };

  for (const p of pages) fs.writeFileSync(path.join(out, file(p.id)), render(p, shell(p)));

  const base = siteUrl ? `<base href="${esc(siteUrl)}">` : '';
  fs.writeFileSync(path.join(out, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">${base}<meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found</title><link rel="stylesheet" href="style.css"></head><body><main><h1>404: no such class</h1><p class="lead">That page doesn't exist.</p><a class="btn primary" href="index.html">Back home</a></main></body></html>`);

  if (siteUrl) {
    fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `<url><loc>${esc(siteUrl + (p.id === 'home' ? '' : file(p.id)))}</loc></url>`).join('\n')}\n</urlset>\n`);
    fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}sitemap.xml\n`);
  }

  // GPL-3.0: ship the source with the site unless a public repository is configured.
  if (!config.repoUrl) {
    execFileSync('tar', ['-czf', `${out}/source.tar.gz`, 'build.mjs', 'prerender.mjs', 'test.mjs', 'site.config.json', 'package.json', 'package-lock.json', 'README.md', 'LICENSE.txt', 'src', 'notes', 'content']);
  }

  console.log(`Pre-rendered ${pages.length} pages.`);
  if (!siteUrl) console.log('Note: set "siteUrl" in site.config.json to get link-preview images, canonical links and a sitemap.');
}
