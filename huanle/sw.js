// 离线缓存：首次打开时把整个游戏存下来，之后没网也能从主屏幕打开
const V="huanle-10732656",CORE=["./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/icon.svg", "./index.html", "./manifest.webmanifest", "./voice/aoj.mp3", "./voice/foxi.mp3", "./voice/hao.mp3", "./voice/hua.mp3", "./voice/jiao.mp3", "./voice/keai.mp3", "./voice/leng.mp3", "./voice/rexue.mp3"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("huanle-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  // 页面：先用缓存秒开，同时联网更新；其他文件：有缓存就用缓存
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:r.mode==='navigate'});
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;});
    if(hit){if(r.mode==='navigate')net.catch(()=>{});return hit;}
    return net.catch(()=>c.match('./index.html'));
  }));
});
