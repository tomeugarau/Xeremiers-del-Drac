// Service worker: primer prova la xarxa (sempre la darrera versió) i, si no
// hi ha cobertura, serveix la còpia guardada. Així la web es pot consultar
// enmig d'un passacarrers encara que no hi hagi internet.
const CACHE = "xd-v3";
const BASE = ["./", "index.html", "estil.css", "app.js", "dades.js", "img/flabiol.svg", "img/lletres.svg", "img/lletres_horitzontal.svg", "fonts/lletra_xeremia.ttf"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Els àudios no es guarden (pesen massa i el navegador demana trossos)
  if (/\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i.test(url.pathname) || req.headers.has("range")) return;
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  // dades.js es demana amb ?v=…: es guarda sense el paràmetre
  const key = sameOrigin && url.pathname.endsWith("/dades.js") ? new Request(url.origin + url.pathname) : req;
  e.respondWith(
    // cache: "no-cache" = pregunta sempre al servidor si hi ha versió nova (no fa servir la còpia de 10 minuts del navegador)
    fetch(req, sameOrigin ? { cache: "no-cache" } : undefined).then(res => {
      if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
      return res;
    }).catch(() => caches.match(key, { ignoreSearch: sameOrigin }).then(r => r || caches.match("index.html")))
  );
});
