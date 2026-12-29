// During local development the module URL has no release query.
const version = new URL(import.meta.url).search;
export const asset = file => './assets/' + file + version;

export const creatureFiles = id => ['art/' + id + '.webp', 'art/' + id + '-hit.webp'];
export const weaponFiles = id => ['weapons/' + id + '.webp', 'audio/weapons/' + id + '.wav'];

const pictures = new Map();
export function picture(file) {
  if (!pictures.has(file)) {
    const image = new Image();
    image.src = asset(file);
    pictures.set(file, image.decode().then(() => image).catch(error => {
      pictures.delete(file);
      throw error;
    }));
  }
  return pictures.get(file);
}

// Only inspect the current release. Other tabs may still use an older cache.
export async function cachedAssets() {
  try {
    const root = new URL('./', location.href).href;
    const name = 'slop-beat:' + root + ':' + (new URLSearchParams(version).get('v') || 'local');
    if (!await caches.has(name)) return new Set();
    const requests = await (await caches.open(name)).keys();
    const prefix = root + 'assets/';
    return new Set(requests.filter(r => r.url.startsWith(prefix))
      .map(r => r.url.slice(prefix.length).split('?')[0]));
  } catch {
    return new Set();
  }
}
