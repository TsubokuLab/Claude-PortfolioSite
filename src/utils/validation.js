export const isId = value => typeof value === 'string' && /^[a-zA-Z0-9_-]+$/.test(value) && !['__proto__','constructor','prototype'].includes(value);
export function safeExternalUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}
export const isYouTubeId = value => typeof value === 'string' && /^[\w-]{11}$/.test(value);
export function isImagePath(value) {
  if (typeof value !== 'string') return false;
  const path = value.replace(/^\.?\//, '');
  return path.startsWith('images/') && /\.(?:jpe?g|png|gif|webp|avif|svg)$/i.test(path) &&
    !/[\\%?#<>\x00-\x1f]/.test(path) && !path.split('/').some(part => part === '' || part === '..' || part === '.');
}
const strings = value => Array.isArray(value) && value.every(item => typeof item === 'string');
export function validateWork(work, categories) {
  if (!work || typeof work !== 'object' || !isId(work.id) || typeof work.title !== 'string' || !work.title.trim()) throw new Error('Work IDとタイトルが必要です。IDは半角英数字・ハイフン・アンダースコアのみ。');
  if (!categories.some(tag => tag.id === work.category)) throw new Error(`未登録カテゴリ: ${work.category}`);
  if (!Number.isInteger(work.year) || work.year < 1900 || work.year > 2100) throw new Error('制作年が不正です。');
  for (const field of ['description','exhibition','duration','materials']) {
    if (work[field] != null && typeof work[field] !== 'string') throw new Error(`${field} は文字列にしてください。`);
  }
  for (const field of ['images','awards','collaborators','technology']) {
    if (work[field] != null && !strings(work[field])) throw new Error(`${field} は文字列の配列にしてください。`);
  }
  if (work.thumbnail && !isImagePath(work.thumbnail)) throw new Error('サムネイルのパスが不正です。');
  if ((work.images || []).some(path => !isImagePath(path))) throw new Error('ギャラリー画像パスが不正です。');
  const videos = work.youtube ? (Array.isArray(work.youtube) ? work.youtube : [work.youtube]) : [];
  if (videos.some(id => !isYouTubeId(id))) throw new Error('YouTube動画IDが不正です。');
  if (work.links != null && (!Array.isArray(work.links) || work.links.some(link => !safeExternalUrl(link?.url) || (link.label != null && typeof link.label !== 'string')))) throw new Error('リンクにはHTTPまたはHTTPSのURLを指定してください。');
  return work;
}
export function validateWorks(works, categories) {
  if (!Array.isArray(works)) throw new Error('作品データは配列である必要があります。');
  const ids = new Set();
  for (const work of works) {
    validateWork(work, categories);
    if (ids.has(work.id)) throw new Error(`作品IDが重複しています: ${work.id}`);
    ids.add(work.id);
  }
  return works;
}
export function validateTag(tag) {
  if (!isId(tag?.id) || tag.id.toLowerCase() === 'all' || typeof tag.label !== 'string' || !tag.label.trim() || !/^#[0-9a-f]{6}$/i.test(tag.color)) throw new Error('タグID、名前、6桁のカラーコードを確認してください。「all」は予約済みです。');
}
export function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}
export function validateActivity(event, tags) {
  if (!event || typeof event.title !== 'string' || !event.title.trim() || !isDate(event.date)) throw new Error('活動タイトル・日付が不正です。');
  const types = Array.isArray(event.type) ? event.type : [event.type];
  if (!types.length || types.some(type => !tags.some(tag => tag.id === type))) throw new Error('活動タグが未登録です。');
  for (const key of ['url','venue_url']) if (event[key] && !safeExternalUrl(event[key])) throw new Error(`${key} はHTTPまたはHTTPSのURLにしてください。`);
  if (event.works != null && (!Array.isArray(event.works) || event.works.some(id => !isId(id)))) throw new Error('works は作品IDの配列にしてください。');
  return event;
}
