// 离线缓存：页面联网时优先取最新版（3.5 秒取不到就用缓存），其余文件用缓存；新版本发布后自动换上
const V="huanle-5510825e53",CORE=["./icons/apple-touch-icon.png", "./icons/favicon-32.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png", "./icons/icon.svg", "./index.html", "./manifest.webmanifest", "./voice/aoj.mp3", "./voice/foxi.mp3", "./voice/hao.mp3", "./voice/hua.mp3", "./voice/jiao.mp3", "./voice/keai.mp3", "./voice/leng.mp3", "./voice/rexue.mp3"];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("huanle-")&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  if(r.mode==='navigate'){
    e.respondWith(caches.open(V).then(async c=>{
      const net=fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok)c.put('./index.html',res.clone());return res;});
      const slow=new Promise(ok=>setTimeout(ok,3500)).then(()=>c.match('./index.html'));
      try{return await Promise.race([net,slow.then(x=>x||net)]);}catch(err){return (await c.match('./index.html'))||Response.error();}
    }));return;
  }
  e.respondWith(caches.open(V).then(async c=>{
    const hit=await c.match(r);if(hit)return hit;
    const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;
  }));
});
