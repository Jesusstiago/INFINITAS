const C='infinitas-2f1fb2cc26',F=["./", "banco.json", "familjen-grotesk-latin-400-normal.woff2", "familjen-grotesk-latin-500-normal.woff2", "familjen-grotesk-latin-700-normal.woff2", "familjen-grotesk-latin-ext-400-normal.woff2", "familjen-grotesk-latin-ext-500-normal.woff2", "familjen-grotesk-latin-ext-700-normal.woff2", "icono-180.png", "icono-192.png", "icono-512-m.png", "icono-512.png", "imagenes.json", "instalar.html", "manifest.webmanifest", "mural-g.webp", "mural-m.webp", "niveles.json", "privacidad.html"];
addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('infinitas-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const nav=e.request.mode==='navigate'&&!/\.html$/.test(u.pathname.replace('index.html',''));
  e.respondWith(caches.open(C).then(c=>c.match(nav?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
