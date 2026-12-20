/* أرياش — نسخة محفوظة في الجوال: التطبيق يفتح حتى لو GitHub فيه عطل أو النت ضعيف.
   كل نسخة (الأساسية أو التجريبية beta/) لها مخزنها الخاص، وما تلمس صفحات الثانية. */
const SCOPE=new URL(self.registration.scope).pathname; /* مثل /aryash/ أو /aryash/beta/ */
const ROOT=!/\/beta\/$/.test(SCOPE);
const P='aryash:'+SCOPE+':',C=P+'v6';
const SHELL=['./','./index.html','./manifest.json','./logo.png','./logo-mark.png','./logo-head.png','./mark-gold.png','./mark-line.png','./mark-olive.png','./icon-180.png','./icon-192.png','./icon-512.png','./farm-hero.svg','./farm-mark.svg','./farm-hero-night.svg'];
const LIBS=/^https:\/\/(www\.gstatic\.com\/firebasejs\/|cdnjs\.cloudflare\.com\/ajax\/libs\/|fonts\.(googleapis|gstatic)\.com\/)/;
const mine=path=>path.startsWith(SCOPE)&&!(ROOT&&path.startsWith(SCOPE+'beta/'));
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith(P)&&k!==C)||(ROOT&&/^aryash-v\d+$/.test(k))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const ok=r=>r&&(r.ok||r.type==='opaque');
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.search.includes('check='))return; /* فحص التحديث يروح للنت دايماً */
 const same=u.origin===location.origin;
 if(same&&!mine(u.pathname))return; /* صفحات النسخة الثانية ما نتدخل فيها */
 const home=SCOPE+'index.html';
 if(same&&(q.mode==='navigate'||u.pathname===SCOPE||u.pathname===home)){
  /* الصفحة: من النت أول (عشان التحديثات)، وإذا فشل أو تأخر نفتح المحفوظة */
  e.respondWith((async()=>{const c=await caches.open(C);
   const net=fetch(q,{cache:'no-store'}).then(r=>{if(r.ok&&r.headers.get('content-type')?.includes('text/html'))c.put(home,r.clone());return r});
   const saved=await c.match(home);
   if(!saved)return net.catch(()=>new Response('تعذّر الاتصال',{status:503,headers:{'content-type':'text/plain;charset=utf-8'}}));
   const t=new Promise(res=>setTimeout(()=>res(null),3500));
   e.waitUntil(net.catch(()=>{}));
   try{const r=await Promise.race([net,t]);if(r&&r.ok&&r.headers.get('content-type')?.includes('text/html'))return r}catch(_){}
   return saved})());return}
 if(same||LIBS.test(q.url)){
  /* الملفات والمكتبات: من المحفوظ فوراً، ونحدّثها بالخلفية */
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(q);
   const net=fetch(q).then(r=>{if(ok(r))c.put(q,r.clone());return r}).catch(()=>null);
   return hit||(await net)||new Response('',{status:504})}))}
});
