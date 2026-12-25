const requests = new Map();

async function fetchData(file) {
  const path = `${import.meta.env.BASE_URL}data/${file}`;
  if (requests.has(path)) return requests.get(path);
  const promise = fetch(path, { cache: import.meta.env.DEV ? 'no-store' : 'default' }).then(response => {
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.json();
  });
  requests.set(path, promise);
  try { return await promise; }
  finally { requests.delete(path); }
}
export async function fetchTags() {
  const data = await fetchData('tags.json');
  if (!Array.isArray(data?.worksTags) || !Array.isArray(data?.activityTags)) throw new Error('Invalid tags data');
  return data;
}
export async function fetchWorks({ sort = true } = {}) {
  const data = await fetchData('works.json');
  if (!Array.isArray(data)) throw new Error('Invalid works data');
  return sort ? [...data].sort((a, b) => b.year - a.year) : [...data];
}
export async function fetchTimeline() {
  const data = await fetchData('timeline.json');
  if (!Array.isArray(data) || data.some(item => !Array.isArray(item.events))) throw new Error('Invalid timeline data');
  return data;
}
export async function fetchActivities() {
  const data = await fetchTimeline();
  return data.flatMap(year => year.events.map((event, index) => ({
    ...event,
    id: event.id || `${year.year}-${index}`,
    type: event.type || 'exhibition', description: event.description || '',
    venue: event.venue || '', venue_url: event.venue_url || '', url: event.url || '',
    works: Array.isArray(event.works) ? event.works : [],
  }))).sort((a, b) => new Date(b.date) - new Date(a.date));
}
export async function fetchImageManifest() {
  const data = await fetchData('image-manifest.json');
  if (!data || Array.isArray(data) || typeof data !== 'object') throw new Error('Invalid image manifest');
  return data;
}
export async function fetchSkills() {
  const data = await fetchData('skills.json');
  if (!Array.isArray(data)) throw new Error('Invalid skills data');
  return data;
}
