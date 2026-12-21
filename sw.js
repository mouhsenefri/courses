const CORE='mlstudio-core-v1.0-ann4',RUNTIME='mlstudio-assets-v1.0-ann4';
const KEEP=[CORE,RUNTIME];
const SHELL=[...Array.from({length:20},(_,i)=>'assets/ann/slide-'+(i+1)+'.webp'),"manifest.webmanifest?v=1.0-mlstudio","icons/apple-touch-icon.png","icons/favicon-32.png","assets/video/tour87.jpg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "assets/video/linreg.jpg", "assets/video/logistic.jpg", "assets/video/gd.jpg", "assets/video/pipeline.jpg", "assets/video/flotation.jpg", "assets/video/kmeans.jpg", "assets/video/nn.jpg", "assets/figures/12.png", "assets/figures/13.png", "assets/figures/14.png", "assets/figures/15.png", "assets/figures/22.png", "assets/figures/34.png", "assets/figures/47.png", "assets/figures/48.gif", "assets/figures/49.png", "assets/figures/50.png", "assets/figures/51.png", "assets/figures/53.png", "assets/figures/55.png", "assets/figures/56.png", "assets/figures/60.png", "assets/figures/79.png", "assets/figures/80.png", "assets/figures/81.png", "assets/figures/83.png"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CORE).then(async c=>{
    const response=await fetch('index.html',{cache:'reload'});
    if(!response.ok||!(await response.clone().text()).includes('id="package"'))throw Error('Course unavailable');
    await c.put('index.html',response);
    await Promise.all(SHELL.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>null)))
  }).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('mlstudio-')&&!KEEP.includes(k)).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(!u.href.startsWith(self.registration.scope))return;
  if(/\.(mp4|pdf)$/i.test(u.pathname)||r.headers.has('range'))return;
  const isPage=/\/(index\.html)?$/.test(u.pathname);
  if(isPage){
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{
      if(res.ok&&!res.redirected&&/text\/html/i.test(res.headers.get('content-type')||'')){
        const copy=res.clone();
        caches.open(CORE).then(c=>c.put('index.html',copy)).catch(()=>{});
      }
      return res;
    }).catch(async()=>{
      const c=await caches.open(CORE);
      return await c.match('index.html')||await c.match('./')||Response.error();
    }));
    return;
  }
  e.respondWith(caches.open(CORE).then(c=>c.match(r,{ignoreSearch:true})).then(hit=>hit||caches.open(RUNTIME).then(c=>c.match(r))).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok&&/\.(gif|webp|png|jpg|jpeg|json|webmanifest|svg)$/i.test(u.pathname)){
      const copy=res.clone();caches.open(RUNTIME).then(c=>c.put(r,copy));
    }
    return res;
  })));
});
