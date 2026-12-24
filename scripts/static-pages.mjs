import fs from 'node:fs';
import path from 'node:path';
import { fixedPaths, getPageMeta, SITE_URL } from '../src/utils/seo.js';
import { readData, validateData } from './validate-data.mjs';

const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
function tags(meta) {
  const attr = (key, value, attribute = 'name') => `<meta ${attribute}="${esc(key)}" content="${esc(value)}">`;
  const result = [
    `<title>${esc(meta.title)}</title>`,
    attr('description', meta.description), attr('robots', meta.noIndex ? 'noindex, follow' : 'index, follow'),
    `<link rel="canonical" href="${esc(meta.canonical)}">`,
    ...Object.entries({ title: meta.title, description: meta.description, type: meta.type, url: meta.canonical, image: meta.image, site_name: 'TERUAKI TSUBOKURA', locale: 'ja_JP' }).map(([key,value]) => attr('og:' + key, value, 'property')),
    ...Object.entries({ card: 'summary_large_image', site: '@kohack_v', title: meta.title, description: meta.description, image: meta.image }).map(([key,value]) => attr('twitter:' + key, value))
  ];
  if (meta.structuredData) result.push(`<script id="page-structured-data" type="application/ld+json">${JSON.stringify(meta.structuredData).replace(/</g, '\\u003c')}</script>`);
  return result.join('\n    ');
}
function fallback(page, meta, works, base) {
  const work = works.find(item => page === '/works/' + item.id);
  const nav = `<nav><a href="${base}">HOME</a> · <a href="${base}works/">WORKS</a> · <a href="${base}profile/">PROFILE</a> · <a href="${base}activity/">ACTIVITY</a> · <a href="${base}contact/">CONTACT</a></nav>`;
  const list = page === '/' || page === '/works' ? '<ul>' + works.slice(0, page === '/' ? 6 : works.length).map(item => `<li><a href="${base}works/${esc(item.id)}/">${esc(item.title)}（${item.year}）</a></li>`).join('') + '</ul>' : '';
  return `<noscript><main class="container"><h1>${esc(work ? work.title : meta.title)}</h1><p>${esc(work ? work.description : meta.description)}</p>${work?.exhibition ? '<p>' + esc(work.exhibition) + '</p>' : ''}${nav}${list}</main></noscript>`;
}
export function staticPagesPlugin() {
  let config;
  return {
    name: 'portfolio-static-pages',
    apply: 'build',
    configResolved(resolved) { config = resolved; },
    buildStart() { validateData(); },
    writeBundle() {
      const out = path.resolve(config.root, config.build.outDir);
      const file = path.join(out, 'index.html');
      const template = fs.readFileSync(file, 'utf8');
      if (!template.includes('<!-- SEO:START -->') || !template.includes('<!-- SEO:FALLBACK -->')) throw new Error('Missing SEO markers');
      const works = readData('works'), manifest = readData('image-manifest');
      const pages = [...fixedPaths, ...works.map(work => '/works/' + work.id)];
      const base = config.base.endsWith('/') ? config.base : config.base + '/';
      for (const page of pages) {
        const meta = getPageMeta(page, works, manifest);
        const html = template.replace(/<!-- SEO:START -->[\s\S]*?<!-- SEO:END -->/, () => tags(meta)).replace('<!-- SEO:FALLBACK -->', () => fallback(page, meta, works, base));
        const directory = page === '/' ? out : path.join(out, page.slice(1));
        fs.mkdirSync(directory, { recursive: true });
        fs.writeFileSync(path.join(directory, 'index.html'), html);
      }
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages.map(page => `<url><loc>${esc(SITE_URL + page)}</loc></url>`).join('\n') + '\n</urlset>\n';
      fs.writeFileSync(path.join(out, 'sitemap.xml'), xml);
      fs.writeFileSync(path.join(out, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE_URL + '/sitemap.xml\n');
      const errorFile = path.join(out, '404.html');
      fs.writeFileSync(errorFile, fs.readFileSync(errorFile, 'utf8').replaceAll('__SITE_BASE__', base));
      console.log(`Generated ${pages.length} source HTML pages and sitemap.`);
    },
  };
}
