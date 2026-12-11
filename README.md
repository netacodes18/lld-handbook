# LLD Handbook

A static website for studying low-level design.

```
npm ci
npm run build   # writes dist/
npm test        # browser tests; needs Microsoft Edge or Chrome
```

## Publish
1. In `site.config.json`, set `siteUrl` to the public address and, if the source is in a public repository, `repoUrl`.
2. Run `npm run build`.
3. Upload the contents of `dist/` to any static host.

## Licence and credit
GPL-3.0 (see LICENSE.txt). Problems, code and diagrams come from
[ashishps1/awesome-low-level-design](https://github.com/ashishps1/awesome-low-level-design), commit 965c735.
The overviews in `notes/` (based on that repository) and the site design were added for this project.
This is an unofficial project, not endorsed by the original author.
