import { version, files } from './offline-files.js?v=360f2781f4ba501b13840cdbd02e4e756752ac13';

const scope = self.registration.scope;
const base = new URL(scope).pathname;
const prefix = 'slop-beat:' + scope + ':';
const name = prefix + (version || 'local');
const suffix = version ? '?v=' + version : '';
const entry = new URL('index.html' + suffix, scope).href;
const urls = new Set(Object.keys(files).map(path => new URL(path + suffix, scope).href));

async function install() {
  const cache = await caches.open(name);
  // addAll commits only after every response succeeds. A failed upgrade
  // leaves the active worker and its complete copy intact.
  const requests = Object.entries(files).map(([path, integrity]) =>
    new Request(new URL(path + suffix, scope), { integrity, cache: version ? 'default' : 'reload' }));
  try {
    await cache.addAll(requests);
  } catch (error) {
    if (!await cache.match(entry)) await caches.delete(name);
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

async function serve(request, key, cacheName) {
  // Keep local edits visible on refresh without a build or a cache reset.
  if (!version && self.navigator.onLine) {
    try { return await fetch(request); } catch { /* The server may be offline. */ }
  }
  return await caches.match(key, { cacheName }) || fetch(request);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  const url = new URL(request.url);
  const path = url.pathname.slice(base.length);
  if (request.mode === 'navigate' && (!path || path === 'index.html')) {
    event.respondWith(serve(request, entry, name));
  } else if (urls.has(request.url)) {
    event.respondWith(serve(request, request, name));
  } else if (version && /^[a-f0-9]{40}$/.test(url.searchParams.get('v')) && Object.hasOwn(files, path)) {
    event.respondWith(serve(request, request, prefix + url.searchParams.get('v')));
  }
});

self.addEventListener('message', event => {
  if (event.data === 'offline-status') event.source.postMessage({ type: 'offline-status', version });
});
