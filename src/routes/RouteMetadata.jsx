import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { getPageMeta } from '../utils/seo';
import { fetchWorks, fetchImageManifest } from '../utils/api';

function setMeta(key, value, attr = 'name') {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.setAttribute('content', value);
}
function apply(meta) {
  document.title = meta.title;
  setMeta('description', meta.description);
  setMeta('robots', meta.noIndex ? 'noindex, follow' : 'index, follow');
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.append(canonical); }
  canonical.href = meta.canonical;
  for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, image: meta.image, url: meta.canonical, type: meta.type })) setMeta('og:' + key, value, 'property');
  for (const [key, value] of Object.entries({ title: meta.title, description: meta.description, image: meta.image })) setMeta('twitter:' + key, value);
  document.getElementById('page-structured-data')?.remove();
  if (meta.structuredData) {
    const script = document.createElement('script');
    script.id = 'page-structured-data'; script.type = 'application/ld+json';
    script.textContent = JSON.stringify(meta.structuredData);
    document.head.append(script);
  }
}
export default function RouteMetadata() {
  const { pathname, search } = useLocation();
  const previous = useRef(null);
  useEffect(() => {
    let cancelled = false;
    const finish = meta => {
      if (cancelled) return;
      apply(meta);
      const page = pathname + search;
      if (previous.current !== page && typeof window.gtag === 'function' && !pathname.startsWith('/admin')) {
        window.gtag('event', 'page_view', { page_title: meta.title, page_path: window.location.pathname + search });
      }
      previous.current = page;
    };
    if (/^\/works\/[^/]+\/?$/.test(pathname)) {
      Promise.all([fetchWorks(), fetchImageManifest()]).then(([works, manifest]) => finish(getPageMeta(pathname, works, manifest)))
        .catch(() => finish({ ...getPageMeta(pathname), title: '作品の読み込みに失敗しました | TERUAKI TSUBOKURA' }));
    } else finish(getPageMeta(pathname));
    return () => { cancelled = true; };
  }, [pathname, search]);
  return null;
}
