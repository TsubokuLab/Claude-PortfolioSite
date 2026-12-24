import { isImagePath, isYouTubeId } from './validation.js';
import { getAssetPath } from './paths.js';
export const getYouTubeIds = work => {
  const value = work?.youtube;
  return [...new Set((Array.isArray(value) ? value : [value]).filter(isYouTubeId))];
};
export const youTubeThumbUrl = id => isYouTubeId(id) ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
export function resolveThumbnailPath(work, manifest = {}) {
  if (isImagePath(work.thumbnail)) return work.thumbnail;
  const files = (Array.isArray(manifest[work.id]) ? manifest[work.id] : []).filter(isImagePath);
  return files.find(file => /thumbnail\.(jpe?g|png|webp|gif|avif)$/i.test(file)) || files[0] || null;
}
export function resolveThumbUrl(work, manifest = {}) {
  const path = resolveThumbnailPath(work, manifest);
  return path ? getAssetPath(path) : youTubeThumbUrl(getYouTubeIds(work)[0]);
}
export function resolveGalleryImages(work, manifest = {}) {
  const thumb = resolveThumbnailPath(work, manifest);
  const explicit = Array.isArray(work.images) && work.images.length ? work.images : (Array.isArray(manifest[work.id]) ? manifest[work.id] : []);
  return [...new Set([thumb, ...explicit].filter(isImagePath))];
}
