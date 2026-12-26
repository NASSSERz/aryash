try{const m=localStorage.getItem('ar.mode')||(['night','slate'].includes(localStorage.getItem('ar.skin'))?'dark':'auto');document.documentElement.style.colorScheme=m==='auto'?'light dark':m;document.documentElement.dataset.mode=m}catch(e){}
/* الانتقال لـ Firebase Hosting: نسخة GitHub Pages تودّي للرابط الجديد أول ما يشتغل */
try{if(/\.github\.io$/.test(location.hostname)){const N='https://aryash-d0587.web.app/';fetch(N+'version.json?check='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.APP_V)location.replace(N+location.hash)}).catch(()=>{})}}catch(e){}
