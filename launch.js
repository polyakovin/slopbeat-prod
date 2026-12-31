const current = document.documentElement.dataset.release || '';
const address = new URL(location.href);
if (current && address.searchParams.get('v') === current) {
  address.searchParams.delete('v');
  history.replaceState(history.state, '', address);
  // Refresh the browser's ordinary homepage entry for visits without a worker.
  fetch(address, { cache: 'reload' }).catch(() => {});
}

let workers;
try { workers = navigator.serviceWorker; } catch { /* Storage can be disabled. */ }
let installed, checking = false;
async function refresh(allowed) {
  if (!current || !navigator.onLine || checking || !allowed()) return false;
  checking = true;
  try {
    const response = await fetch('./release.json?t=' + Date.now(), {
      cache: 'no-store', signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return false;
    const { version } = await response.json();
    if (!/^[a-f0-9]{40}$/.test(version) || version === current || !allowed()) return false;
    // A controlled tab must wait for a complete update. The new controller
    // checks the menu again when it takes over, even if installation was slow.
    if (workers?.controller && installed !== version) {
      const registration = await workers.getRegistration();
      if (registration && !registration.installing) await registration.update();
      return false;
    }
    const next = new URL(location.href);
    if (next.searchParams.get('v') === version) return false;
    next.searchParams.set('v', version);
    location.replace(next);
    return true;
  } catch {
    return false;
  } finally {
    checking = false;
  }
}

function prepareOffline(show, prepareAssets, checkMenu) {
  // Let the worker intercept media on the first visit. A slow or blocked
  // registration must never prevent an online round.
  const timeout = setTimeout(() => prepareAssets(false), 3500);
  const report = controlled => {
    clearTimeout(timeout);
    prepareAssets(controlled);
  };
  const unavailable = () => report(false);
  if (!workers) return unavailable();
  const inspect = () => workers.controller?.postMessage('offline-status');
  workers.addEventListener('controllerchange', inspect);
  workers.addEventListener('message', event => {
    if (event.source !== workers.controller || event.data?.type !== 'offline-status') return;
    installed = event.data.version;
    report(true);
    if (installed !== current) checkMenu();
  });

  async function prepare() {
    if (workers.controller) return inspect();
    show('preparing');
    try {
      const registration = await workers.register('sw.js', { type: 'module', updateViaCache: 'none' });
      const pending = registration.installing;
      if (pending) pending.addEventListener('statechange', () => {
        if (pending.state === 'redundant' && !workers.controller) unavailable();
      });
      if (!pending && !registration.active && !registration.waiting) unavailable();
    } catch {
      if (!workers.controller) unavailable();
    }
  }
  window.addEventListener('offline', () => {
    report(installed !== undefined);
  });
  window.addEventListener('online', prepare);
  prepare();
}

// A saved game opens immediately, including on a slow or missing connection.
if (workers?.controller || !await refresh(() => true)) {
  const { canRefresh, setOfflineStatus, prepareAssets } = await import('./app.js?v=940f8ded763a2a064afaffc5fb541fcbefec504f');
  const checkMenu = () => refresh(() => !document.hidden && canRefresh());
  prepareOffline(setOfflineStatus, prepareAssets, checkMenu);
  if (current) {
    if (workers?.controller) checkMenu();
    window.addEventListener('online', checkMenu);
    document.addEventListener('visibilitychange', checkMenu);
    window.addEventListener('pageshow', event => { if (event.persisted) checkMenu(); });
    document.querySelector('#popup').addEventListener('close', checkMenu);
    setInterval(checkMenu, 60_000);
  }
}
