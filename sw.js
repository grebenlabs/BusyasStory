const files=["./","feedback.html", "play/", "icon.png", "game.webmanifest", "play/dog.png", "play/chapters.js", "play/start.jpg", "play/music-data.js", "play/bag.png", "play/line.png", "play/leo.png", "play/keys.png", "play/leoUp.png", "play/finish.jpg", "play/bunny.png", "play/dispenser.png", "play/index.html", "play/leo.js", "play/mischief.js", "play/intro.mp4", "play/sofa.png", "play/ripped.png", "play/slipper.png", "play/room7.webp", "play/room6.webp", "play/plaid.png", "play/cabinet.png", "play/room8.webp", "play/duck.png", "play/nest.png", "play/room4.webp", "play/trash.png", "play/board.png", "play/watching.png", "play/leash.png", "play/intro.webm", "play/game.js", "play/blink.png", "play/mascot.png", "play/room1.webp", "play/hedgehog.png", "play/tin.png", "play/ball.png", "play/chair.png", "play/menu.webp", "play/adventures.js", "play/drawer.png", "play/stride.png", "play/accordion.png", "play/reading.png", "play/room0.webp", "play/idle.png", "play/train.png", "play/playful.js", "play/room2.webp", "play/basket.png", "play/table.png", "play/glance.png", "play/room5.webp", "play/wagon.png", "play/fitness.js", "play/duo.js", "play/online.js"];
const name='busya-0.8.4-start2';
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('busya-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||u.pathname.endsWith('/version.json')||u.pathname.endsWith('.apk'))return;
 e.respondWith((async()=>{
 const c=await caches.open(name),hit=await c.match(req,{ignoreSearch:true});
 if(!hit)return fetch(req);
 const range=req.headers.get('range'),m=range&&range.match(/^bytes=(\d+)-(\d*)$/);
 if(!m)return hit;
 const b=await hit.arrayBuffer(),a=Number(m[1]),end=Math.min(b.byteLength-1,m[2]?Number(m[2]):b.byteLength-1);
 if(a>end)return new Response(null,{status:416});
 return new Response(b.slice(a,end+1),{status:206,headers:{'Content-Range':'bytes '+a+'-'+end+'/'+b.byteLength,'Content-Length':String(end-a+1),'Content-Type':hit.headers.get('Content-Type'),'Accept-Ranges':'bytes'}})
 })())
})



