import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isImagePath, validateActivity, validateTag, validateWorks } from '../src/utils/validation.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function readData(name) { return JSON.parse(fs.readFileSync(path.join(root, 'public/data', name + '.json'), 'utf8')); }
function imageExists(value) {
  if (!isImagePath(value)) return false;
  let dir = path.join(root, 'public');
  for (const part of value.replace(/^\.?\//, '').split('/')) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory() || !fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return fs.statSync(dir).isFile();
}
export function validateData() {
  const tags = readData('tags'), works = readData('works'), timeline = readData('timeline'), hero = readData('heroImages');
  for (const list of [tags.worksTags, tags.activityTags]) {
    if (!Array.isArray(list)) throw new Error('Invalid tag list');
    const ids = new Set();
    for (const tag of list) {
      validateTag(tag);
      if (ids.has(tag.id)) throw new Error('Duplicate tag: ' + tag.id);
      ids.add(tag.id);
    }
  }
  validateWorks(works, tags.worksTags);
  for (const work of works) {
    for (const image of [work.thumbnail, ...(work.images || [])].filter(Boolean)) {
      if (!imageExists(image)) throw new Error('Missing image for ' + work.id + ': ' + image);
    }
  }
  const eventIds = new Set();
  for (const group of timeline) {
    for (const event of group.events) {
      validateActivity(event, tags.activityTags);
      for (const id of event.works || []) if (!works.some(work => work.id === id)) throw new Error('Unknown work ID in activity ' + event.title + ': ' + id);
      if (Number(event.date.slice(0,4)) !== group.year) throw new Error('Activity year mismatch: ' + event.title);
      if (event.id) {
        if (eventIds.has(event.id)) throw new Error('Duplicate activity ID: ' + event.id);
        eventIds.add(event.id);
      }
    }
  }
  const heroIds = new Set();
  for (const image of hero.images) {
    if (!imageExists(image.path)) throw new Error('Missing hero image: ' + image.path);
    if (heroIds.has(image.id)) throw new Error('Duplicate hero ID: ' + image.id);
    heroIds.add(image.id);
  }
  return { works: works.length, activities: timeline.reduce((n,y) => n + y.events.length, 0), hero: hero.images.length };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log('Data validation OK:', validateData());
}
