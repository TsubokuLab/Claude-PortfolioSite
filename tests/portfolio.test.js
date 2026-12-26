import test from 'node:test';
import assert from 'node:assert/strict';
import { readData, validateData } from '../scripts/validate-data.mjs';
import { validateWork, validateWorks, validateTag, validateActivity, safeExternalUrl, isImagePath } from '../src/utils/validation.js';
import { getPageMeta, fixedPaths } from '../src/utils/seo.js';
import { resolveGalleryImages, getYouTubeIds, resolveThumbnailPath } from '../src/utils/thumbnails.js';
const works=readData('works'), tags=readData('tags'), manifest=readData('image-manifest');
test('All source content passes reference and schema validation', () => {
  assert.equal(validateData().works, works.length);
  assert.equal(validateData().activities, readData('timeline').reduce((n,y)=>n+y.events.length,0));
});
test('Duplicate or reserved work IDs and unknown tags are rejected', () => {
  assert.throws(()=>validateWorks([works[0],works[0]],tags.worksTags));
  assert.throws(()=>validateWork({...works[0],id:'__proto__'},tags.worksTags));
  assert.throws(()=>validateWork({...works[0],category:'missing'},tags.worksTags));
  assert.throws(()=>validateTag({id:'all',label:'Reserved',color:'#ffffff'}));
});
test('Reject untrusted URLs and paths, preserve existing HTTP and HTTPS', () => {
  for (const url of ['javascript:alert(1)','data:text/html,hello','//example.com','https://user:pass@example.com']) assert.equal(safeExternalUrl(url),null);
  assert.equal(safeExternalUrl('https://example.com/path'),'https://example.com/path');
  assert.equal(safeExternalUrl('http://example.com'),'http://example.com/');
  assert.equal(isImagePath('images/a.png'),true);
  for (const p of ['images/../a.png','images/a%2e.png','https://example.com/a.png','images/foo\\a.png','images/a.png?bad']) assert.equal(isImagePath(p),false);
  assert.throws(()=>validateActivity({title:'a',date:'2026-02-30',type:['award']},tags.activityTags));
});
test('Gallery deduplicates thumbnail and invalid videos', () => {
  const work={id:'example',thumbnail:'images/a.png',images:['images/a.png','images/b.png'],youtube:['0BXC4zWWILQ','invalid','0BXC4zWWILQ']};
  assert.deepEqual(resolveGalleryImages(work),['images/a.png','images/b.png']);
  assert.deepEqual(getYouTubeIds(work),['0BXC4zWWILQ']);
  assert.equal(resolveThumbnailPath({id:'constructor'},{}),null);
});
test('Every public route and work has unique canonical URL/title; unknown paths are noindex', () => {
  const paths=[...fixedPaths,...works.map(w=>'/works/'+w.id)];
  const metas=paths.map(path=>getPageMeta(path,works,manifest));
  assert.equal(new Set(metas.map(m=>m.canonical)).size,paths.length);
  assert.equal(new Set(metas.map(m=>m.title)).size,paths.length);
  assert.ok(metas.every(m=>!m.noIndex&&m.image.startsWith('https://')));
  assert.equal(getPageMeta('/works/nonexistent',works,manifest).noIndex,true);
  assert.equal(getPageMeta('/admin',works,manifest).noIndex,true);
  assert.equal(getPageMeta('/works/'+works[0].id+'/',works,manifest).canonical,'https://teruaki-tsubokura.com/works/'+works[0].id);
});

test('Activity works links only accept work ID arrays', () => {
  const base={title:'a',date:'2026-01-01',type:['exhibition']};
  assert.doesNotThrow(()=>validateActivity({...base,works:['tsukumogami']},tags.activityTags));
  assert.throws(()=>validateActivity({...base,works:'tsukumogami'},tags.activityTags));
  assert.throws(()=>validateActivity({...base,works:['__proto__']},tags.activityTags));
});
