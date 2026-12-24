import { getYouTubeIds, resolveThumbnailPath, youTubeThumbUrl } from './thumbnails.js';
export const SITE_URL = 'https://teruaki-tsubokura.com';
const SITE_NAME = '坪倉輝明 / TERUAKI TSUBOKURA';
const DESCRIPTION = 'メディアアーティスト／クリエイティブテクノロジスト 坪倉輝明。インタラクティブな映像演出、メディアアート、3D・VR、体験型アトラクションの作品と活動。';
const OG_IMAGE = SITE_URL + '/images/ogp.png';
const fixed = {
  '/': { title: SITE_NAME + ' | メディアアーティスト', description: DESCRIPTION },
  '/profile': { title: 'プロフィール | ' + SITE_NAME, description: '坪倉輝明のプロフィール、経歴、受賞歴、スキルとSNS。' },
  '/works': { title: '作品一覧 | ' + SITE_NAME, description: 'メディアアート、VR/AR、ソフトウェア、デバイス、体験型コンテンツなどの作品一覧。' },
  '/activity': { title: '活動履歴 | ' + SITE_NAME, description: '展示、イベント、制作、受賞、メディア掲載などの活動記録。' },
  '/contact': { title: 'お問い合わせ | ' + SITE_NAME, description: '坪倉輝明への制作依頼・お問い合わせ先。' },
};
const person = { '@type': 'Person', '@id': SITE_URL + '/profile#person', name: '坪倉輝明', alternateName: 'Teruaki Tsubokura', url: SITE_URL + '/profile', image: SITE_URL + '/images/profile/teruaki_tsubokura_2025.jpg', jobTitle: 'Media Artist / Creative Technologist', sameAs: ['https://x.com/kohack_v','https://www.instagram.com/kohack_v/','https://github.com/TsubokuLab','https://www.youtube.com/TeruakiTsubokura'] };
function canonicalPath(path) { return path === '/' ? '/' : path.replace(/\/+$/, '') || '/'; }
function trimDescription(value) { return (value || '').replace(/\s+/g, ' ').trim().slice(0, 155) || DESCRIPTION; }

export function getPageMeta(path, works = [], manifest = {}) {
  path = canonicalPath(path);
  const canonical = SITE_URL + path;
  const base = { title: SITE_NAME, description: DESCRIPTION, canonical, image: OG_IMAGE, type: 'website', noIndex: false };
  if (fixed[path]) return { ...base, ...fixed[path], structuredData: path === '/profile' ? { '@context': 'https://schema.org', '@type': 'ProfilePage', url: canonical, mainEntity: person } : path === '/' ? { '@context': 'https://schema.org', ...person } : null };
  if (path.startsWith('/works/')) {
    const work = works.find(item => '/works/' + item.id === path);
    if (work) {
      const thumb = resolveThumbnailPath(work, manifest);
      const image = thumb ? SITE_URL + '/' + thumb.replace(/^\.?\//, '') : youTubeThumbUrl(getYouTubeIds(work)[0]) || OG_IMAGE;
      const description = trimDescription(work.description);
      return { ...base, title: work.title + ' | ' + SITE_NAME, description, image, type: 'article',
        structuredData: { '@context': 'https://schema.org', '@type': 'CreativeWork', name: work.title,
          creator: { '@id': person['@id'] }, dateCreated: String(work.year), image, description, url: canonical } };
    }
  }
  return { ...base, title: 'ページが見つかりません | ' + SITE_NAME, description: 'お探しのページは見つかりませんでした。', noIndex: true };
}
export const fixedPaths = Object.keys(fixed);
