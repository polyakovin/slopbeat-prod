const current = document.documentElement.dataset.release;
const address = new URL(location.href);
if (current && address.searchParams.get('v') === current) {
  address.searchParams.delete('v');
  history.replaceState(history.state, '', address);
  // The versioned navigation does not replace the cached document at '/'.
  // Refresh that entry as well, including for visits predating this launcher.
  fetch(address, { cache: 'reload' }).catch(() => {});
}

let checking = false;
async function refresh(allowed) {
  if (!current || checking || !allowed()) return false;
  checking = true;
  try {
    // Even a cached HTML page checks a fresh, small file before loading the game.
    const response = await fetch('./release.json?t=' + Date.now(), {
      cache: 'no-store', signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return false;
    const { version } = await response.json();
    if (!/^[a-f0-9]{40}$/.test(version) || version === current || !allowed()) return false;
    const next = new URL(location.href);
    if (next.searchParams.get('v') === version) return false;
    next.searchParams.set('v', version);
    location.replace(next);
    return true;
  } catch {
    // A temporary network failure must not prevent a cached game from starting.
    return false;
  } finally {
    checking = false;
  }
}

if (!await refresh(() => true)) {
  const { canRefresh } = await import('./app.js?v=795968bf26122be930afdd3b81cba0e2d778ee10');
  if (current) {
    const checkMenu = () => refresh(() => !document.hidden && canRefresh());
    document.addEventListener('visibilitychange', checkMenu);
    window.addEventListener('pageshow', event => { if (event.persisted) checkMenu(); });
    document.querySelector('#popup').addEventListener('close', checkMenu);
    setInterval(checkMenu, 60_000);
  }
}
