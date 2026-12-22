// The page's own script: asks this server about itself and writes the answers into `app`; minim renders them.
// Inlined by scripts/build.mjs after minim at the end of the body. Every fetch carries `x-probe` so the service
// worker lets it through to the network and the headers shown are the server's, not the cache's.
(() => {
  const $ = (id) => document.getElementById(id);
  const probe = { 'x-probe': '1' }, root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)');
  const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));

  // --- the street: every house is a request ------------------------------------------------------------------------
  const words = { 200: 'OK', 301: 'Moved Permanently', 304: 'Not Modified', 400: 'Bad Request', 404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error' };
  const homes = [...document.querySelectorAll('.home')], shown = ['content-type', 'cache-control', 'content-encoding', 'etag'];
  const light = (home, code) => { home.dataset.s = code; home.querySelector('text').textContent = code === '0' ? 'zzz' : code; };
  const dark = (home) => { delete home.dataset.s; };

  /** By day the light comes from the sun: a ray from it to the window. */
  async function ray(home) {
    if (calm.matches) return;
    const box = $('sky').getBoundingClientRect(), s = $('awake').getBoundingClientRect(), w = home.querySelector('.pane').getBoundingClientRect();
    const x = s.x + s.width / 2, y = s.y + s.height / 2, dx = w.x + w.width / 2 - x, dy = w.y + w.height / 2 - y, beam = document.createElement('i');
    beam.className = 'beam'; $('sky').append(beam);
    beam.style.cssText = `left:${x - box.x}px;top:${y - box.y}px;height:${Math.hypot(dx, dy)}px`;
    const turn = `rotate(${Math.atan2(-dx, dy)}rad)`;
    await beam.animate([{ transform: `${turn} scaleY(0)` }, { transform: `${turn} scaleY(1)` }], { duration: 260, easing: 'ease-in' }).finished;
    beam.animate([{ transform: turn, opacity: 1 }, { transform: turn, opacity: 0 }], { duration: 320 }).finished.then(() => beam.remove());
  }

  /** By night: what site/sw.js does when the network is away. A route of the app gets the shell, a file the copy this
   *  device keeps, if it keeps one, and nobody answers for /api/. */
  async function kept(path) {
    if (path.startsWith('/api/') || !self.caches) return null;
    return (await caches.match(/\.\w+$/.test(path) ? path : '/index.html')) || null;
  }

  const here = () => (app.static ? 'This copy of the page sits on a static host, and that is who answered.' : 'Answered by the server this page came from.');
  async function ask(home) {
    const { path, says } = home.dataset, t0 = performance.now();
    app.path = path; app.expect = says; app.busy = true;
    const travel = app.asleep ? null : ray(home);
    let r = null;
    try { r = app.asleep ? await kept(path) : await fetch(path, { headers: { ...probe, Accept: 'text/html,*/*' }, cache: 'no-store', redirect: 'manual' }); await r?.clone().arrayBuffer(); } catch { r = null; }
    const ms = Math.round(performance.now() - t0);
    await travel;
    if (app.path !== path) return;                                             // somebody knocked somewhere else meanwhile
    app.status = r ? String(r.status) : '0'; app.statusText = r ? r.statusText || words[r.status] || '' : '';
    app.ms = r ? String(ms) : '';
    if (!r) { app.status = 'Nobody'; app.statusText = 'home'; }
    for (const h of shown) app.h[h] = r?.headers.get(h) || '…';
    app.differs = !!r && String(r.status) !== says.slice(0, 3);                // a static host has no routes: show who does better
    app.who = app.asleep ? (r ? 'The server is asleep. This device had a copy and answered by itself.' : 'The server is asleep, and nobody keeps a copy of this one.') : r ? here() : 'No answer. The network is away.';
    light(home, r ? String(r.status) : '0');
    app.busy = false;
  }
  for (const home of homes) home.addEventListener('click', () => ask(home));

  // the server goes to sleep, night falls, and the houses this device can answer for keep a light on
  let night = 0;
  $('sleep').addEventListener('click', async () => {
    const turn = ++night; app.asleep = !app.asleep;
    root.classList.toggle('asleep', app.asleep); homes.forEach(dark);
    if (!app.asleep) return ask(homes[0]);
    app.who = 'The server is asleep. Let us see who still has a light on.';
    await wait(900);
    let lit = 0;
    for (const home of homes) {
      const r = await kept(home.dataset.path); if (turn !== night) return;
      light(home, r ? String(r.status) : '0'); if (r) { lit++; await wait(260); }
    }
    const shell = await kept('/'); for (const h of shown) app.h[h] = shell?.headers.get(h) || '…';
    Object.assign(app, { path: homes[0].dataset.path, expect: homes[0].dataset.says, status: String(lit), statusText: lit === 1 ? 'light on' : 'lights on', ms: '' });
    app.who = lit ? `The server is asleep. This device keeps a copy of these ${lit}. Knock on one.` : 'The night shift is still moving in. Wake the server up and try again in a moment.';
  });

  // --- measured in the visitor's browser: this page load, on any host --------------------------------------------
  const kb = (b) => (b / 1024).toFixed(1);
  const protocols = { h3: 'HTTP/3', h2: 'HTTP/2', 'http/1.1': 'HTTP/1.1', 'http/1.0': 'HTTP/1.0' };
  function measure() {
    // the document's own entry, unless a service worker answered the navigation (then its sizes are the decoded
    // body): use the first knock on / instead, which bypasses the worker and went over the network
    const nav = performance.getEntriesByType('navigation')[0];
    let e = nav && nav.workerStart === 0 && nav.encodedBodySize ? nav : null;
    app.viaSw = !e;
    e ||= performance.getEntriesByType('resource').filter((r) => r.initiatorType === 'fetch' && new URL(r.name).pathname === '/' && r.encodedBodySize).pop();
    if (!e) return;
    const raw = e.decodedBodySize, wire = e.encodedBodySize;
    app.kb = kb(wire);
    app.raw = kb(raw);
    app.saved = wire < raw ? `${Math.round((1 - wire / raw) * 100)}%` : 'not a byte';
    // files the page itself pulled in to render: scripts, stylesheets, fonts. The knocks' own fetch() calls don't count,
    // and neither does the service worker, which Safari puts on the same list
    app.assets = String(performance.getEntriesByType('resource').filter((r) => r.initiatorType !== 'fetch' && r.initiatorType !== 'xmlhttprequest')
      .map((r) => new URL(r.name).pathname).filter((f) => f !== '/sw.js' && /\.(m?js|css|woff2?|ttf|otf)$/.test(f)).length);
    app.proto = protocols[(nav || e).nextHopProtocol] || (nav || e).nextHopProtocol || '…';
  }
  // first paint can land after `load` on a page this small: observe it (buffered) instead of reading it once
  try {
    new PerformanceObserver((list, obs) => {
      const fcp = list.getEntriesByName('first-contentful-paint')[0];
      if (fcp) { app.fcp = `${Math.round(fcp.startTime)} ms`; obs.disconnect(); }
    }).observe({ type: 'paint', buffered: true });
  } catch { /* no paint timing: stays … */ }

  // --- the process serving the page, when there is one (solos: /api/health; a static host: none) ----------
  const span = (s) => s < 60 ? `${s}s` : s < 3600 ? `${s / 60 | 0}m ${s % 60}s` : s < 86400 ? `${s / 3600 | 0}h ${(s % 3600) / 60 | 0}m` : `${s / 86400 | 0}d ${(s % 86400) / 3600 | 0}h`;
  let polling = null;
  async function health() {
    try {
      const r = await fetch('/api/health', { headers: probe, cache: 'no-store' });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error(String(r.status));
      const h = await r.json();
      if (h.static) throw new Error('static host');   // the Pages deploy ships a file here that says so
      app.requests = h.requests.toLocaleString();
      app.uptime = span(h.uptime);
      app.node = h.node;
      app.proc = true; app.static = false;
      polling ??= setInterval(() => { if (!document.hidden && !app.asleep) health(); }, 10_000);
    } catch {
      app.proc = false; app.static = true;   // nothing to poll: a static host has no process
    }
  }

  // --- PWA -------------------------------------------------------------------------------------------------------
  const online = () => { app.network = navigator.onLine ? 'online' : 'offline'; };
  addEventListener('online', online); addEventListener('offline', online); online();
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) app.installed = 'yes';
  addEventListener('appinstalled', () => { app.installed = 'yes'; app.canInstall = false; });
  let install = null;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); install = e; app.canInstall = true; });
  $('install').addEventListener('click', async () => { if (!install) return; install.prompt(); await install.userChoice; install = null; app.canInstall = false; });

  let reg = null;
  const version = async () => { const keys = await caches.keys(); app.cache = (keys.find((k) => k.startsWith('solos-')) || '').slice(6) || '…'; };
  const watch = (w) => w && w.addEventListener('statechange', () => {
    const waiting = w.state === 'installed' && navigator.serviceWorker.controller;   // a new version waits behind this page
    app.sw = waiting ? 'update waiting' : w.state === 'activated' ? 'on duty' : w.state;
    if (waiting) app.updateReady = true;
    if (w.state === 'activated') version();
  });
  async function worker() {
    if (!('serviceWorker' in navigator)) { app.sw = 'unsupported'; return; }
    try {
      reg = await navigator.serviceWorker.register('/sw.js');
      app.sw = reg.active ? 'on duty' : reg.installing ? 'moving in' : 'registered';
      watch(reg.installing);
      reg.addEventListener('updatefound', () => watch(reg.installing));
      if (reg.waiting && navigator.serviceWorker.controller) { app.updateReady = true; app.sw = 'update waiting'; }
      if (reg.active) version();
    } catch { app.sw = 'failed'; }
  }
  // reload only when the visitor asked for the new version: the first install also changes the controller (claim)
  let swapping = false;
  navigator.serviceWorker?.addEventListener('controllerchange', () => { if (swapping) location.reload(); });
  $('reload').addEventListener('click', () => { swapping = true; reg?.waiting?.postMessage('skip'); });
  $('update').addEventListener('click', async () => { app.sw = 'checking'; await reg?.update(); app.sw = reg?.waiting ? 'update waiting' : reg?.active ? 'on duty' : app.sw; });

  // after load, when the browser is idle: the first paint owes nothing to this script
  addEventListener('load', () => (self.requestIdleCallback || setTimeout)(async () => { worker(); await health(); await ask(homes[0]); measure(); }));
})();
