// Guarda o app no aparelho para funcionar sem internet.
const VERSION = 'ingles-v15';
const MEDIA = 'ingles-media-v1'; // áudios, PDFs, pinturas e fontes, guardados quando usados ou com "Baixar tudo"
const KEEP = [VERSION, MEDIA];
const ASSETS = ['./', './index.html', './styles.css', './app.js', './base.js', './speech.js', './data/content.json', './manifest.webmanifest',
  './icons/icon-180.png', './icons/icon-192.png', './icons/icon-512.png',
  './vendor/pdfjs/pdf.min.js', './vendor/pdfjs/pdf.worker.min.js',
  './fonts/garamond-400-normal.woff2', './fonts/garamond-600-normal.woff2', './fonts/garamond-400-italic.woff2'];

// As sete cidades da tela inicial: guardadas já na instalação, para abrir sem internet.
const CIDADES = ['hoje', 'licoes', 'exercicios', 'testes', 'linhas', 'falar', 'ceu'].map((k) => new URL(`img/marca-${k}.jpg`, self.registration.scope).pathname);
self.addEventListener('install', (e) => {
  e.waitUntil(Promise.all([
    caches.open(VERSION).then((c) => c.addAll(ASSETS.map((a) => new Request(a, { cache: 'reload' })))),
    caches.open(MEDIA).then((c) => Promise.all(CIDADES.map((p) => fetch(p).then((r) => (r.ok ? c.put(p, r) : null)).catch(() => null)))),
  ]).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('ingles') && !KEEP.includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request; const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  const media = /\/(audio|pdf|img|fonts)\//.test(url.pathname);
  // Áudio com Range (Safari pede pedaços): serve do cache se tiver o arquivo inteiro, senão vai à rede.
  if (media && req.headers.get('range')) {
    e.respondWith((async () => {
      const hit = await caches.open(MEDIA).then((c) => c.match(url.pathname));
      if (!hit) return fetch(req);
      const buf = await hit.arrayBuffer(); const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get('range'));
      const start = +m[1], end = m[2] ? +m[2] : buf.byteLength - 1;
      return new Response(buf.slice(start, end + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(media ? MEDIA : VERSION);
    const key = media ? url.pathname : req;
    // Conteúdo e páginas: tenta a rede primeiro (para pegar aulas novas), usa o guardado sem internet.
    if (!media) {
      try { const res = await fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }); if (res.ok) cache.put(req, res.clone()); return res; } // no-cache: confere com o site, sem esperar os 10 minutos dele
      catch { return (await cache.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? cache.match('./index.html') : Response.error()); }
    }
    const hit = await cache.match(key);
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok && res.status === 200) cache.put(key, res.clone());
    return res;
  })());
});
