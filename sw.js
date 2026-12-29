import { version, files } from './offline-files.js?v=0944efca5c18933c61db254318d9356527335806';

const scope = self.registration.scope;
const base = new URL(scope).pathname;
const prefix = 'slop-beat:' + scope + ':';
const name = prefix + (version || 'local');
const suffix = version ? '?v=' + version : '';
const address = path => new URL(path + suffix, scope).href;
const entry = address('index.html');

// The release manifest is an allowlist, not a download queue. Only the shell
// and images already referenced by index.html are needed before taking control.
function inShell(path) {
  return !path.startsWith('assets/') || path.startsWith('assets/fonts/') ||
    path === 'assets/weapons/hammer.webp' ||
    /^assets\/art\/(logo|portrait|skyline|banana|banana-hit|fish|octo)\.webp$/.test(path);
}

async function reuseMedia(cache, previous) {
  // A matching digest lets a cached song survive e.g. a translation update.
  const old = await caches.open(previous);
  for (const request of await old.keys()) {
    const path = new URL(request.url).pathname.slice(base.length);
    if (inShell(path) || !files[path]) continue;
    const response = await old.match(request);
    if (!response) continue;
    const digest = await crypto.subtle.digest('SHA-256', await response.clone().arrayBuffer());
    if ('sha256-' + btoa(String.fromCharCode(...new Uint8Array(digest))) === files[path]) {
      await cache.put(address(path), response);
    }
  }
}

async function install() {
  const previous = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name).at(-1);
  const cache = await caches.open(name);
  const requests = Object.keys(files).filter(inShell).map(path =>
    new Request(address(path), { integrity: files[path], cache: version ? 'default' : 'reload' }));
  try {
    await cache.addAll(requests);
    if (version && previous) await reuseMedia(cache, previous);
  } catch (error) {
    if (version || !await cache.match(entry)) await caches.delete(name);
    throw error;
  }
  await self.skipWaiting();
}

async function activate() {
  // An existing tab may still need assets from the previous release.
  const older = (await caches.keys()).filter(key => key.startsWith(prefix) && key !== name);
  await Promise.all(older.slice(0, -1).map(key => caches.delete(key)));
  await self.clients.claim();
}

self.addEventListener('install', event => event.waitUntil(install()));
self.addEventListener('activate', event => event.waitUntil(activate()));

async function serve(request, key, cacheName, path) {
  // A direct local server should still show edits on refresh.
  const local = !version && self.navigator.onLine;
  const stored = await caches.match(key, { cacheName });
  if (stored && !local) return stored;
  if (cacheName !== name) return fetch(request);
  try {
    // Image requests can be no-cors. Fetch the allowlisted same-origin URL
    // explicitly so the browser can verify the published integrity value.
    const response = await fetch(key, { integrity: files[path] });
    if (response.ok) {
      try {
        const cache = await caches.open(name);
        await cache.put(key, response.clone());
      } catch { /* Storage failure must not block online play. */ }
    }
    return response;
  } catch (error) {
    if (stored) return stored;
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const path = url.pathname.slice(base.length);
  if (request.mode === 'navigate' && (!path || path === 'index.html')) {
    event.respondWith(serve(request, entry, name, 'index.html'));
  } else if (Object.hasOwn(files, path) && request.url === address(path)) {
    event.respondWith(serve(request, request.url, name, path));
  } else if (version && /^[a-f0-9]{40}$/.test(url.searchParams.get('v')) && Object.hasOwn(files, path)) {
    event.respondWith(serve(request, request.url, prefix + url.searchParams.get('v'), path));
  }
});

self.addEventListener('message', event => {
  if (event.data === 'offline-status') event.source.postMessage({ type: 'offline-status', version });
});
