import { FIREBASE_CONFIG } from './config.js';
import { APP_V, APP_VER } from './version.js';
import qrcode from 'qrcode-generator';
const SEED=[33,33,33,33,30,30,30,30,30,30,30,30,30,32,42,42,42,42,42,20];
const DEF_PENS=Array.from({length:20},(_,i)=>'A'+(i+1));
let PENS=DEF_PENS.slice();
const penKey=p=>{const m=/^([A-Z]+)(\d+)(?:-(\d+))?$/.exec(p);return m?[m[1],+m[2],+(m[3]||0)]:[p,0,0]};
const isKid=p=>p.includes('-'),parentOf=p=>p.split('-')[0];
const TOP=()=>PENS.filter(p=>!isKid(p)),kidsOf=p=>PENS.filter(c=>isKid(c)&&parentOf(c)===p);
const leaves=()=>TOP().flatMap(p=>{const k=kidsOf(p);return k.length?k:[p]});
const PEN_RE=/^[A-Z]{1,3}\d{1,3}(-\d{1,3})?$/;
const penCmp=(a,b)=>{const x=penKey(a),y=penKey(b);return x[0]<y[0]?-1:x[0]>y[0]?1:(x[1]-y[1])||(x[2]-y[2])};
const penGroup=p=>penKey(p)[0];
let KINDS={},INFO={}; /* INFO: وصف كل عشة/محكر {A2:{breed:'هوملي',desc:'...'}} محفوظ في settings/pens.info */
const isCage=p=>isKid(p)||KINDS[penGroup(p)]==='cage';
const hasCages=()=>PENS.some(isCage);
/* نظام الحظيرة: عشش بس، محاكر بس، أو الاثنين — يخفي الخيارات اللي ما تخصك */
const SYS=()=>['pen','cage','both'].includes(cfg.sys)?cfg.sys:'both';
const unitN=p=>isCage(p)?'محكر':'عشة';
const arN=(n,one,two,few,many)=>n===1?one:n===2?two:fmt(n)+' '+(n>2&&n<11?few:many);
function groupsOf(list){const g={};for(const p of list){const k=penGroup(p);(g[k]=g[k]||[]).push(p)}return Object.keys(g).sort().map(k=>({k,pens:g[k].sort(penCmp)}))}
const I={
 pull:'<path d="M12 14V3.5M8 7.5l4-4 4 4"/><path d="M3.5 13.5c0 3.6 3.8 6.5 8.5 6.5s8.5-2.9 8.5-6.5"/>',
 pair:'<path d="M8 13a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm8 0a4 4 0 1 1 0-8 4 4 0 0 1 0 8ZM3 20c.8-3 2.7-4.5 5-4.5s4.2 1.5 5 4.5m-2-4.3c.9-.5 1.9-.7 3-.7 2.3 0 4.2 1.5 5 4.5"/>',
 egg:'<path d="M12 3c3.5 0 6.5 5.4 6.5 10.2A6.5 6.5 0 0 1 5.5 13.2C5.5 8.4 8.5 3 12 3Z"/>',
 hatch:'<path d="M5.5 13.2C5.5 8.4 8.5 3 12 3s6.5 5.4 6.5 10.2"/><path d="M5.6 12.5 8 14.5l2-2.5 2 2.5 2-2.5 2 2.5 2.4-2"/><path d="M5.8 15a6.5 6.5 0 0 0 12.4 0"/>',
 add:'<path d="M12 5v14M5 12h14"/>',
 death:'<path d="M12 4v16M8 8h8"/>',
 sale:'<path d="M4 12.5 12 4.5h7.5V12l-8 8z"/><circle cx="15.5" cy="8.5" r="1.2"/>',
 vaccine:'<path d="m14 4 6 6M17 7l-9 9-3 1 1-3 9-9M11 9l4 4M4 20l2-2"/>',
 expense:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/>',
 inv:'<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>'
};
const ico=k=>`<svg class="ico" viewBox="0 0 24 24">${I[k]}</svg>`;
const SI={qr:'<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',vac:'<path d="m14 4 6 6M17 7l-9 9-3 1 1-3 9-9M11 9l4 4M4 20l2-2"/>',doc:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',egg:'<path d="M12 3.5c3.6 0 6 5.4 6 9.4a6 6 0 0 1-12 0c0-4 2.4-9.4 6-9.4z"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/>',out:'<path d="M12 3.5v11M7.5 10 12 14.5 16.5 10"/><path d="M4.5 15.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>',db:'<ellipse cx="12" cy="6" rx="7" ry="2.8"/><path d="M5 6v12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V6M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8"/>',tag:'<path d="M12 3.5 20.5 8v8L12 20.5 3.5 16V8z"/><path d="M12 12V20M3.8 8.2 12 12l8.2-3.8"/>',seed:'<path d="M12 20.5V11"/><path d="M12 11c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 14c0-3-2.4-5-5.5-5 0 3 2.4 5 5.5 5z"/>',user:'<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',team:'<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 5.2a3.5 3.5 0 0 1 0 6.6M17.5 14.2a6.5 6.5 0 0 1 4 5.8"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'};
const sico=k=>`<span class="sicon"><svg viewBox="0 0 24 24">${SI[k]}</svg></span>`;
const T={
 egg:{n:'بيض',f:[['count','عدد البيض','number']]},
 hatch:{n:'فقس',f:[['count','عدد الفروخ','number'],['bad','بيض ما فقس (خربان) · اختياري','number']]},
 pull:{n:'سحب',f:[['count','عدد الفروخ المسحوبة','number'],['dest','الوجهة','select',['بيع','تربية']],['price','سعر الحبة (ر.س)','number']]},
 death:{n:'نفوق',f:[['count','العدد','number'],['who','من','select',['كبار','فروخ']],['reason','السبب','text']]},
 sale:{n:'بيع',f:[['count','العدد','number'],['who','من','select',['كبار','فروخ']],['amount','المبلغ (ر.س)','number']]},
 vaccine:{n:'تطعيم',f:[['med','الدواء / التطعيم','text'],['next','الموعد القادم','date']]},
 expense:{n:'مصروف',f:[['cat','البند','select',['علف','علاج','معدات','عمالة','أخرى']],['amount','المبلغ (ر.س)','number']]},
 pair:{n:'إضافة أزواج',f:[['count','العدد','number'],['unit','أزواج أو طيور','select',['أزواج','طيور']],['src','المصدر','select',['شراء','من إنتاجي']],['amount','المبلغ الإجمالي (ر.س)','number'],['male','حلقة الذكر','text'],['female','حلقة الأنثى','text']]},
 add:{n:'شراء طيور',f:[['count','عدد الطيور','number'],['amount','سعر الشراء (ر.س)','number']]},
 adj:{n:'نقل',f:[]}
};
let ROLE='owner',TEAM=[],FARM=null,FNAME='';const FARM_RE=/^[A-Za-z0-9_-]{4,40}$/;const FP=()=>FARM?'farms/'+FARM+'/':'';const OWN_T=['add','sale','expense'];const ISW=()=>ROLE==='worker';
const SKINS=[['ariash','أرياش','#00924a','#f6c445','#f3f5f1'],['night','ليلي','#0f1a14','#f2b51c','#2fbf72'],['sand','رملي','#8a5a1f','#00824a','#f6f0e4'],['sky','أزرق','#173f6e','#d08a00','#eef3f8'],['slate','رمادي داكن','#181d24','#4fb3a0','#e7b54a']];
const $=s=>document.querySelector(s);
const lastPen=()=>{try{return localStorage.getItem('ar.lastPen')||''}catch(_){return ''}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
let AT='';/* تاريخ نحسب الحالة عنده (جرد بتاريخ قديم)؛ فاضي = اليوم */
const today=()=>AT||iso(new Date());
const atDo=(d,f)=>{AT=d&&d<iso(new Date())?d:'';try{return f()}finally{AT=''}};
const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return iso(d)};
const daysTo=s=>Math.round((parse(s)-parse(today()))/864e5);
const fmt=n=>'\u2066'+Number(n||0).toLocaleString('en-US')+'\u2069';
const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const fd=s=>{if(!s)return '—';const d=parse(s);return d.getDate()+' '+MN[d.getMonth()]};
const rel=s=>{const n=daysTo(s);return n===0?'اليوم':n===1?'بكرة':n===-1?'أمس':n>0?'بعد '+n+' يوم':'قبل '+(-n)+' يوم'};
const digits=v=>String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const toNum=v=>{const t=digits(v).trim().replace(/٫/g,'.').replace(/[,،٬\s]/g,'');return t===''?0:Number(t)};
const why=e=>e&&e.code==='permission-denied'?'ما انحفظ: حسابك ما له صلاحية لهذا':'تعذّر الحفظ، حاول مرة ثانية';
const store={get(k){try{return localStorage.getItem(k)}catch(_){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(_){}}};

const CFG0=JSON.stringify({hatchDays:18,pullAge:25,pullDays:[1,4],sheetCols:{},recurring:[],stock:[],vax:[]});
function farmReset(){cfg=JSON.parse(CFG0);PENS=[];INFO={};KINDS={};TEAM=[];pensDoc=false;pensSeen=null;FFRESH=false;recDone.clear()}
let FFRESH=false,pensSeen=null,penTools=false,pensDoc=false,recsLoaded=false,userEmail='',recs=[],db=null,cfg={hatchDays:18,pullAge:25,pullDays:[1,4],sheetCols:{},recurring:[],stock:[],vax:[]},view='home',penSort=store.get('ar.sort')||'code',penMode=store.get('ar.mode')||'list',penQ='',penGrp='',logType='',logPen='',moneyMonth=today().slice(0,7);

let _byPen=null,_byPenSrc=null,_byPenLen=-1;
function recsOf(p){if(_byPenSrc!==recs||_byPenLen!==recs.length){_byPen=new Map();for(const x of recs){const a=_byPen.get(x.pen);a?a.push(x):_byPen.set(x.pen,[x])}_byPenSrc=recs;_byPenLen=recs.length}const a=_byPen.get(p)||[];return AT?a.filter(x=>x.date<=AT):a}
function rawInfo(p){
 const r=recsOf(p).slice();let birds=0,pairs=0,vac=null,dead=0;
 for(const x of r){const c=+x.count||0;
  if(x.type==='pair'){const k=c||1;pairs+=k;birds+=2*k}
  if(x.type==='add')birds+=c;
  if(x.type==='adj'&&+x.pairs){pairs+=+x.pairs;birds+=2*x.pairs}
  if(x.type==='death'){if(!x.lost)dead+=c;if(x.who!=='فروخ')birds-=c}
  if(x.type==='sale'&&x.who!=='فروخ')birds-=c; /* السحب ما ينقص الكبار: ينقص من الفروخ المفقسة فقط (تحت) */
  if(x.type==='vaccine'&&x.next&&(!vac||x.next>vac)&&!(cfg.vax||[]).some(v=>v.name===(x.med||'').trim()))vac=x.next}
 if(vac&&r.some(x=>x.type==='vaccine'&&x.date>=vac&&!x.next))vac=null; /* تطعيم بعد الموعد بدون موعد جاي = انطعمت */
  /* ترتيب زمني: الفقس يُخصم من أقدم بيض، والسحب يُخصم من أقدم فروخ */
 const ev=r.filter(x=>(x.type==='adj'&&(+x.eggs||+x.chicks))||x.type==='egg'||x.type==='hatch'||x.type==='pull'||((x.type==='death'||x.type==='sale')&&x.who==='فروخ')).sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:({adj:0,egg:0,hatch:1,pull:2,death:2,sale:2}[a.type]-{adj:0,egg:0,hatch:1,pull:2,death:2,sale:2}[b.type]));
 const eq=[],hq=[],EGG_GRACE=7,SQ_KEEP=30;
 const take=(q,n,alive)=>{for(const it of q){if(n<=0)break;if(!it.left||!alive(it))continue;const k=Math.min(it.left,n);it.left-=k;n-=k}};
 for(const x of ev){const c=+x.count||0;
  if(x.type==='adj'){const e=+x.eggs||0,h=+x.chicks||0,ed=x.edate||x.date,cd=x.cdate||x.date;if(e>0)eq.push({date:ed,due:addDays(ed,cfg.hatchDays),left:e});else if(e<0)take(eq,-e,()=>true);if(h>0)hq.push({date:cd,left:h});else if(h<0)take(hq,-h,()=>true)}
  else if(x.type==='egg')eq.push({date:x.date,due:addDays(x.date,cfg.hatchDays),left:c});
  else if(x.type==='hatch'){const inw=e=>e.date<=x.date&&x.date<=addDays(e.due,EGG_GRACE);take(eq,c,inw);if(+x.bad>0)take(eq,+x.bad,inw);if(c)hq.push({date:x.date,left:c})}
  else take(hq,c,x.type==='pull'?h=>h.date<=x.date&&x.date<=addDays(h.date,cfg.pullAge+SQ_KEEP):h=>h.date<=x.date)}
 const eggs=eq.filter(e=>e.left>0&&daysTo(e.due)>=-EGG_GRACE).map(e=>({pen:p,due:e.due,count:e.left,late:daysTo(e.due)<0}));
 eggs.sort((a,b)=>a.due<b.due?-1:1);
 const isLive=h=>-daysTo(h.date)<=cfg.pullAge+SQ_KEEP;
 const chicks=hq.filter(isLive).reduce((a,h)=>a+h.left,0); /* الفروخ اللي فقست وما انسحبت — منفصلة عن الكبار */
 birds+=hq.filter(h=>!isLive(h)).reduce((a,h)=>a+h.left,0); /* فروخ ما انسحبت وكبرت: تنحسب مع الكبار */
 birds=Math.max(0,birds);pairs=Math.max(0,Math.min(pairs,Math.floor(birds/2))); /* النفوق والبيع من الكبار يكسر الأزواج */
 const lastPull=r.filter(x=>x.type==='pull').reduce((m,x)=>x.date>m?x.date:m,'');
 const live=hq.filter(h=>h.left>0&&-daysTo(h.date)<=cfg.pullAge+SQ_KEEP);
 const ready=live.filter(h=>-daysTo(h.date)>=cfg.pullAge).reduce((a,h)=>a+h.left,0);
 const soon=live.filter(h=>-daysTo(h.date)<cfg.pullAge).reduce((a,h)=>a+h.left,0);
 return {p,birds,chicks,pairs,eggs,vac,dead,r,ready,soon,lastPull,eggN:eggs.reduce((a,e)=>a+e.count,0),bat:live.filter(h=>-daysTo(h.date)<cfg.pullAge).map(h=>({rd:addDays(h.date,cfg.pullAge),n:h.left}))}
}
function penInfo(p){const o=rawInfo(p);if(isKid(p))return o;const ks=kidsOf(p);if(!ks.length)return o;
 const kis=ks.map(rawInfo),sum=k=>o[k]+kis.reduce((a,i)=>a+i[k],0),mx=a=>a.filter(Boolean).sort().pop()||(a.includes('')?'':null);
 return {...o,pairs:sum('pairs'),birds:sum('birds'),chicks:sum('chicks'),dead:sum('dead'),ready:sum('ready'),soon:sum('soon'),eggN:sum('eggN'),
  eggs:[...o.eggs,...kis.flatMap(i=>i.eggs)].sort((a,b)=>a.due<b.due?-1:1),vac:kis.map(i=>[i.vac,o.vac].filter(Boolean).sort().pop()||null).filter(Boolean).sort()[0]||null,lastPull:mx([o.lastPull,...kis.map(i=>i.lastPull)])||'',
  r:[...o.r,...kis.flatMap(i=>i.r)],bat:[...o.bat,...kis.flatMap(i=>i.bat)],kids:ks,kidInfo:kis}}
const all=()=>TOP().map(penInfo);
function penStatus(i){
 const lateV=i.vac&&daysTo(i.vac)<0,lateE=i.eggs.some(e=>e.late);
 if(lateE||lateV)return {n:lateE?'بيض متأخر':'تطعيم متأخر',c:'var(--bad)',bg:'color-mix(in srgb,var(--bad) 9%,var(--card))'};
 if(i.ready)return {n:'جاهز للسحب',c:'var(--warn)',bg:'color-mix(in srgb,var(--warn) 12%,var(--card))'};
 if(i.soon)return {n:'فروخ',c:'var(--chk)',bg:'color-mix(in srgb,var(--chk) 10%,var(--card))'};
 if(i.eggs.length)return {n:'بيض',c:'var(--vio)',bg:'color-mix(in srgb,var(--vio) 10%,var(--card))'};
 if(!i.pairs)return {n:'فاضي',c:'var(--mute)',bg:'var(--card2)'};
 return {n:'',c:'var(--line)',bg:''}}
function cageTag(i){const st=cageStatus(i),late=i.eggs.some(e=>e.late);return {st,t:i.ready?fmt(i.ready)+' جاهز':i.chicks?fmt(i.chicks)+' فرخ':late?'بيض متأخر':i.eggN?fmt(i.eggN)+' بيض':!i.pairs?'فاضي':st.k==='idle'?'متوقف':'زوج'}}
function cageCell(c,label){const i=penInfo(c),{st,t}=cageTag(i),hot=st.k&&st.k!=='pair',more=(i.chicks||i.ready)&&i.eggN?fmt(i.eggN)+' بيض':'';
 return `<button class="cage pen-go${hot?' hot':''}" data-p="${c}" style="--sc:${st.k==='pair'?'var(--mute)':st.c}"><b dir="ltr">${esc(label)}</b><span><i></i>${more?`${i.ready?fmt(i.ready)+'ج':fmt(i.chicks)+'ف'} · <em style="color:var(--vio);font-style:normal">${fmt(i.eggN)}ب</em>`:esc(t)}</span></button>`}
function cageStatus(i){
 if(i.ready)return {k:'ready',n:'جاهز للسحب',c:'var(--warn)',bg:'color-mix(in srgb,var(--warn) 16%,var(--card))'};
 if(i.soon){const h=i.r.filter(x=>x.type==='hatch').reduce((m,x)=>x.date>m?x.date:m,'');return {k:'chicks',n:'فروخ'+(h?' · '+(-daysTo(h))+' يوم':''),c:'var(--chk)',bg:'color-mix(in srgb,var(--chk) 14%,var(--card))'}}
 if(i.eggs.length){const late=i.eggs.some(e=>e.late);return {k:'eggs',n:late?'بيض متأخر':'بيض · باقي '+Math.max(0,daysTo(i.eggs[0].due))+' يوم',c:late?'var(--bad)':'var(--vio)',bg:'color-mix(in srgb,'+(late?'var(--bad)':'var(--vio)')+' 14%,var(--card))'}}
 if(!i.pairs)return {k:'empty',n:'فاضي',c:'var(--mute)',bg:'var(--card2)'};
 const last=i.r.filter(x=>['egg','hatch','pull','pair'].includes(x.type)).reduce((m,x)=>x.date>m?x.date:m,'');const d=last?-daysTo(last):0;
 if(d>45)return {k:'idle',n:'متوقف '+d+' يوم',c:'var(--mute)',bg:'var(--card)'};
 return {k:'pair',n:'زوج',c:'var(--ink)',bg:'var(--card)'}}
function penTags(i){const t=[];
 if(i.kids&&i.kids.length)t.push(`<span class="chip">${fmt(i.kids.length)} محكر</span>`);
 if(i.ready)t.push(`<span class="chip warn">جاهز للسحب ${fmt(i.ready)}</span>`);
 if(i.eggs.some(e=>e.late))t.push('<span class="chip bad">بيض متأخر</span>');
 if(i.eggs.some(e=>!e.late))t.push(`<span class="chip egg">فقس ${esc(fd(i.eggs.find(e=>!e.late).due))}</span>`);
 if(i.vac){const n=daysTo(i.vac);if(n<0)t.push('<span class="chip bad">تطعيم متأخر</span>');else if(n<=7)t.push(`<span class="chip warn">تطعيم ${esc(rel(i.vac))}</span>`)}
 return t.join('')}
function money(month){
 let sales=0,cost=0;const cats={};
 for(const x of recs){if(month&&!(x.date||'').startsWith(month))continue;const a=+x.amount||0;
  if(x.type==='sale'||(x.type==='pull'&&a))sales+=a;
  if((x.type==='add'||x.type==='pair')&&a){cost+=a;cats['شراء طيور']=(cats['شراء طيور']||0)+a}
  if(x.type==='expense'){cost+=a;const c=x.cat||'أخرى';cats[c]=(cats[c]||0)+a}}
 return {sales,cost,cats}
}
function desc(x){const p=[];
 if(x.type==='adj'){const m=(v,a)=>v?(v>0?'+':'−')+fmt(Math.abs(v))+' '+a:'';[m(+x.eggs,'بيض'),m(+x.chicks,'فروخ'),m(+x.pairs,'زوج')].filter(Boolean).forEach(t=>p.push(t));if(x.note)p.push(x.note);return p.join(' · ')}
 if(x.count)p.push(fmt(x.count)+' '+({egg:'بيضة',hatch:'فرخ',pull:'فرخ',pair:'زوج'}[x.type]||'طير'));
 if(x.male||x.female)p.push((x.male||'—')+' × '+(x.female||'—'));
 if(+x.bad>0)p.push(fmt(x.bad)+' بيضة خربانة');
 if(+x.stq>0){const sk=(cfg.stock||[]).find(s=>s.id===x.stk);p.push(fmt(x.stq)+' '+(sk?sk.unit+' للمخزون':'للمخزون'))}if(x.med)p.push(x.med);if(x.next)p.push('القادم '+fd(x.next));if(x.cat)p.push(x.cat);if(x.dest)p.push(x.dest);if(x.who==='فروخ')p.push('فروخ');if(x.price)p.push('الحبة '+fmt(x.price)+' ر.س');if(x.reason)p.push(x.reason);if(x.src)p.push(x.src);
 if(x.type==='egg')p.push('فقس متوقع '+fd(addDays(x.date,cfg.hatchDays)));
 if(x.note)p.push(x.note);return p.join(' · ')}
/* العملية اللي توها انحفظت تنوّر شوي في القائمة */
const FLASH=new Map();let flashGo=false;
function markSaved(ids){const u=Date.now()+4000;ids.forEach(i=>FLASH.set(i,u));flashGo=true;haptic(12)}
const isFlash=id=>{const u=FLASH.get(id);if(!u)return false;if(u<Date.now()){FLASH.delete(id);return false}return true};
function flashShow(){if(!flashGo)return;requestAnimationFrame(()=>{const el=document.querySelector(bg.classList.contains('on')?'#sheet .row.flash':'main section:not([hidden]) .row.flash');if(!el)return;flashGo=false;el.scrollIntoView({block:'nearest',behavior:'smooth'})})}
function recRow(x,showPen){
 return `<div class="row${isFlash(x.id)?' flash':''}"><span class="pill" style="min-width:40px;background:var(--card2);color:var(--pri)">${ico(x.type)}</span>
 <button class="grow rbtn" data-edit="${esc(x.id)}" title="تعديل السجل"><span class="t" style="display:block">${esc(T[x.type]?.n||x.type)}${showPen?` <span class="chip" dir="ltr">${esc(x.pen)}</span>`:''}</span><span class="s" style="display:block">${esc(ISW()?desc(x).split(' · ').filter(t=>!/ر\.س|ريال/.test(t)).join(' · '):desc(x))}${x.editedAt?' · معدّل':''}</span></button>
 ${x.amount?`<div class="num own" style="font-weight:700;color:${x.type==='sale'||x.type==='pull'?'var(--pri)':'var(--ink)'}">${x.type==='sale'||x.type==='pull'?'+':'−'}${esc(fmt(x.amount))}</div>`:''}
 <button class="del more own" data-more="${esc(x.id)}" aria-label="خيارات" aria-haspopup="menu"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.6" fill="currentColor" stroke="none"/></svg></button></div>`}
const sorted=rs=>[...rs].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:(b.ts||0)-(a.ts||0));
const FOLD={};
let logQ='',logRange='',logInit=false,logFO=false;
const TU={egg:'بيض',hatch:'فرخ',pull:'فرخ',death:'',sale:'',pair:'زوج',add:'طير',vaccine:'',expense:''};
function daySum(r){const by={};let inc=0,out=0;for(const x of r){const o=by[x.type]=by[x.type]||{n:0,c:0};o.n++;o.c+=+x.count||0;const a=+x.amount||0;if(x.type==='sale'||x.type==='pull')inc+=a;else if(a)out+=a}
 const ord=['pull','egg','hatch','death','sale','pair','add','vaccine','expense'],p=[];for(const k of ord){const o=by[k];if(!o)continue;p.push((T[k]?.n||k)+' '+fmt(o.c&&k!=='vaccine'&&k!=='expense'?o.c:o.n))}
 let t=p.slice(0,3).join(' · ')+(p.length>3?' …':'');if(!ISW()){if(inc)t+=' · +'+fmt(inc);if(out)t+=' · −'+fmt(out)}return t||arN(r.length,'عملية','عمليتين','عمليات','عملية')}
function dayRows(r,showPen){const by={},ord=[];for(const x of r){if(!by[x.type]){by[x.type]=[];ord.push(x.type)}by[x.type].push(x)}
 return ord.map(k=>{const g=by[k];if(g.length<3)return g.map(x=>recRow(x,showPen)).join('');const c=g.reduce((a,x)=>a+(+x.count||0),0),a=g.reduce((s2,x)=>s2+(+x.amount||0),0),u=new Set(g.map(x=>x.pen)).size;
  return `<button class="tgrp" data-tgrp aria-expanded="false"><span class="pill" style="min-width:40px;background:var(--card2);color:var(--pri)">${ico(k)}</span><span class="grow"><span class="t">${esc(T[k]?.n||k)} <span class="chip">${fmt(g.length)}</span></span><span class="s">${fmt(u)} ${u===1?'وحدة':'وحدات'}${c&&TU[k]?' · '+fmt(c)+' '+TU[k]:c?' · '+fmt(c):''}${a&&!ISW()?' · '+fmt(a)+' ر.س':''}</span></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></button><div class="tgb" hidden>${g.map(x=>recRow(x,showPen)).join('')}</div>`}).join('')}
function grouped(rs,showPen,fold){
 if(!rs.length)return '<div class="card empty">لا توجد سجلات</div>';
 if(fold){const S=sorted(rs),days=[];S.forEach(x=>{const l=days[days.length-1];if(l&&l.d===x.date)l.r.push(x);else days.push({d:x.date,r:[x]})});
  const ctx=fold===true?'log':String(fold),fk=ctx==='log'?(logType||'')+'|'+(logPen||''):'|';let F=FOLD[ctx];if(!F||F.k!==fk)F=FOLD[ctx]={k:fk,o:new Set(),c:new Set()};
  const rec=days.filter(g=>daysTo(g.d)>=-6),old=days.filter(g=>daysTo(g.d)<-6),M=[];old.forEach(g=>{const k='M:'+g.d.slice(0,7),l=M[M.length-1];if(l&&l.d===k){l.r.push(...g.r);l.n++;l.sub.push(g)}else M.push({d:k,r:[...g.r],n:1,sub:[g],m:true})});
  days.length=0;days.push(...rec,...M);
  const dflt=d=>fk!=='|'||days.findIndex(x=>x.d===d)<3&&!d.startsWith('M:');
  const ch='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg>';
  return days.map(g=>{const on=F.o.has(g.d)||(dflt(g.d)&&!F.c.has(g.d));if(g.m){const[y,mo]=g.d.slice(2).split('-');return `<button class="dayb mon${on?' on':''}" data-day="${g.d}" data-ctx="${esc(ctx)}" aria-expanded="${on}"><span class="t">${MN[+mo-1]} ${y}</span><span class="c">${arN(g.n,'يوم','يومين','أيام','يوم')} · ${arN(g.r.length,'عملية','عمليتين','عمليات','عملية')}</span>${ch}</button><div class="card rows daybody"${on?'':' hidden'}>${g.sub.map(s2=>`<div class="dsub">${esc(fd(s2.d))} · ${esc(daySum(s2.r))}</div>`+dayRows(s2.r,showPen)).join('')}</div>`}const lb=rel(g.d)==='اليوم'||rel(g.d)==='أمس'?rel(g.d)+' · '+fd(g.d):fd(g.d)+' '+parse(g.d).getFullYear();
   return `<button class="dayb${on?' on':''}" data-day="${g.d}" data-ctx="${esc(ctx)}" aria-expanded="${on}"><span class="t">${esc(lb)}</span><span class="c">${esc(daySum(g.r))}</span>${ch}</button><div class="card rows daybody"${on?'':' hidden'}>${dayRows(g.r,showPen)}</div>`}).join('')}
 let out='',cur='';
 for(const x of sorted(rs)){if(x.date!==cur){if(cur)out+='</div>';cur=x.date;out+=`<div class="day">${esc(rel(x.date)==='اليوم'||rel(x.date)==='أمس'?rel(x.date)+' · '+fd(x.date):fd(x.date)+' '+parse(x.date).getFullYear())}</div><div class="card rows">`}out+=recRow(x,showPen)}
 return out+'</div>'}

function nextPull(){const d=parse(today());for(let k=0;k<8;k++){if(cfg.pullDays.includes(d.getDay()))return {k,date:iso(d)};d.setDate(d.getDate()+1)}return null}
function weekSum(a,b){const o={egg:0,hatch:0,pull:0};for(const x of recs){if(x.date<a||x.date>b||!(x.type in o)||x.open)continue;o[x.type]+=+x.count||0}return o}
function lazyUnits(){const cut=addDays(today(),-30),out=[];for(const p of leaves()){const x=penInfo(p);if(!x.pairs||x.eggN||x.chicks)continue;const r=recsOf(p);if(!r.length)continue;const first=r.reduce((m,y)=>y.date<m?y.date:m,'9');if(first>cut)continue;const le=r.filter(y=>y.type==='egg').reduce((m,y)=>y.date>m?y.date:m,'');if(le&&le>cut)continue;out.push({p,le})}return out}
function vHome(){
 const A=all(),mo=today().slice(0,7),m=money(mo),net=m.sales-m.cost,t0=today();
 const pairs=A.reduce((s,i)=>s+i.pairs,0),birds=A.reduce((s,i)=>s+i.birds,0),chicks=A.reduce((s,i)=>s+i.chicks,0),eggs=A.reduce((s,i)=>s+i.eggN,0);
 const up=A.flatMap(i=>i.eggs).filter(e=>daysTo(e.due)<=14).sort((a,b)=>a.due<b.due?-1:1);
 const vac=A.filter(i=>i.vac&&daysTo(i.vac)<=7).sort((a,b)=>a.vac<b.vac?-1:1);
 const np=nextPull(),readyT=A.reduce((s,i)=>s+i.ready,0),readyP=A.filter(i=>i.ready).sort((a,b)=>b.ready-a.ready);
 const pulls=recs.filter(x=>x.type==='pull'),lastD=pulls.reduce((m,x)=>x.date>m?x.date:m,''),lastN=pulls.filter(x=>x.date===lastD).reduce((s,x)=>s+(+x.count||0),0);
 const dn=np?DAYS3[parse(np.date).getDay()][0]:'',dayTxt=!np?'':np.k===0?'اليوم':np.k===1?'بكرة':'يوم '+dn;
 const hr=new Date().getHours(),greet=hr<12?'صباح الخير':hr<18?'مساك الله بالخير':'مساء الخير';
 /* مهام اليوم */
 const T_=[];
 if(readyT)T_.push(`<button class="task warn" id="bulkPull2"><span class="ti">${ico('pull')}</span><span class="tt"><b>سحب · ${fmt(readyT)} فرخ جاهز</b><small>${np&&np.k===0?'اليوم يوم سحب':'السحب الجاي '+esc(dayTxt)} · ${fmt(readyP.length)} عشة</small></span><i>›</i></button>`);
 const dueEg=up.filter(e=>daysTo(e.due)<=0),byP={};dueEg.forEach(e=>{const k=isKid(e.pen)?parentOf(e.pen):e.pen;const o=byP[k]=byP[k]||{n:0,late:false};o.n+=e.count;o.late=o.late||e.late});
 Object.entries(byP).slice(0,4).forEach(([p,o])=>T_.push(`<button class="task ${o.late?'bad':'egg'} pen-go" data-p="${esc(p)}"><span class="ti">${ico('hatch')}</span><span class="tt"><b>${o.late?'بيض متأخر':'فقس متوقع اليوم'} · <span dir="ltr">${esc(p)}</span></b><small>${fmt(o.n)} بيضة${o.late?' · تأكد منها':''}</small></span><i>›</i></button>`));
 vac.filter(i=>daysTo(i.vac)<=0).slice(0,3).forEach(i=>T_.push(`<button class="task bad pen-go" data-p="${i.p}"><span class="ti">${ico('vaccine')}</span><span class="tt"><b>تطعيم · <span dir="ltr">${i.p}</span></b><small>${daysTo(i.vac)<0?'متأخر '+esc(rel(i.vac)):'اليوم'}</small></span><i>›</i></button>`));
 if(!ISW())(cfg.stock||[]).forEach(x=>{const L=stockLeft(x);if(L.days!=null&&L.days<=7)T_.push(`<button class="task ${L.days<=2?'bad':'warn'}" data-stock="${esc(x.id)}"><span class="ti">${ico('expense')}</span><span class="tt"><b>${esc(x.name)} ${L.left?'قرب يخلص':'خلص'}</b><small>${L.left?'باقي '+fmt(L.left)+' '+esc(x.unit)+' · '+(L.days?'يكفي '+arN(L.days,'يوم','يومين','أيام','يوم'):'يخلص اليوم'):'زِد المخزون إذا اشتريت'}</small></span><i>›</i></button>`)});
 const VX=(cfg.vax||[]).map(v=>({v,...vaxDue(v)}));
 VX.filter(x=>!x.done&&daysTo(x.due)<=0).forEach(x=>T_.push(`<button class="task bad" data-vaxgo="${esc(x.v.name)}"><span class="ti">${ico('vaccine')}</span><span class="tt"><b>تطعيم ${esc(x.v.name)}</b><small>${!x.last?'ما تسجّل قبل · سجّله اليوم':daysTo(x.due)<0?'متأخر '+esc(rel(x.due).replace('قبل ','')):'موعده اليوم'}</small></span><i>›</i></button>`));
 if((cfg.invDays||[3,6]).includes(new Date().getDay())&&!recs.some(x=>x.inv&&x.date===t0))T_.unshift(`<button class="task egg" id="invGo2"><span class="ti">${ico('inv')}</span><span class="tt"><b>جرد اليوم</b><small>اكتب البيض والفروخ الموجودة والبيض التالف</small></span><i>›</i></button>`);
 /* توقع السحب */
 const bat=A.flatMap(i=>i.bat||[]),nextN=np?bat.filter(b=>b.rd<=np.date).reduce((a,b)=>a+b.n,0):0,soonB=bat.slice().sort((a,b)=>a.rd<b.rd?-1:1)[0];
 /* إنتاج الأسبوع */
 const w1=weekSum(addDays(t0,-6),t0),w0=weekSum(addDays(t0,-13),addDays(t0,-7));
 const wk=(k,l)=>{const c=w1[k],p=w0[k],d=c-p;return `<div><b class="num">${fmt(c)}</b><span>${l}</span>${p||c?`<em class="${d>0?'up':d<0?'dn':''}">${d>0?'↑ '+fmt(d):d<0?'↓ '+fmt(-d):'='}</em>`:''}</div>`};
 const lazy=lazyUnits(),lzT={};lazy.forEach(x=>{const k=isKid(x.p)?parentOf(x.p):x.p;lzT[k]=(lzT[k]||0)+1});
 $('#v-home').innerHTML=`
 <div class="card tasks"><div class="th"><div><div class="g">${greet}</div><div class="s">${T_.length?'عندك '+fmt(T_.length)+' '+(T_.length===1?'شي':'أشياء')+' اليوم':'ما عندك شي اليوم 👌'}</div></div><img src="mark-gold.png" alt=""></div>${T_.join('')}</div>
 <div class="card hstat"><a href="#pens"><b class="num">${fmt(pairs)}</b><span>زوج</span></a><a href="#pens"><b class="num">${fmt(birds)}</b><span>طير${chicks?` · <i class="num" style="color:var(--chk)">${fmt(chicks)}</i> فرخ`:''}</span></a><a href="#pens"><b class="num" style="color:var(--vio)">${fmt(eggs)}</b><span>بيض</span></a><a href="#money" class="own"><b class="num" style="color:${net<0?'var(--bad)':'var(--pri)'}">${fmt(Math.abs(net))}</b><span>${net<0?'خسارة':'صافي'} ${MN[new Date().getMonth()]}</span></a></div>
 <div class="hlinks">${ISW()?'':`<button type="button" data-stockpage><span class="ti">${ico('expense')}</span><span><b>المخزون</b><small>${(()=>{const L=(cfg.stock||[]).filter(x=>{const d=stockLeft(x).days;return d!=null&&d<=7}).length;return L?fmt(L)+' قرب يخلص':fmt((cfg.stock||[]).length)+' صنف'})()}</small></span></button>`}<button type="button" data-vaxpage><span class="ti">${ico('vaccine')}</span><span><b>التطعيم</b><small>${(()=>{const n=VX.filter(x=>!x.done&&daysTo(x.due)<=0).length+vac.filter(i=>daysTo(i.vac)<=0).length;return n?fmt(n)+' موعده الحين':'التقويم والمواعيد'})()}</small></span></button></div>
 <div class="sec"><div class="sh"><h2>السحب</h2><span class="chip ${np&&np.k===0?'warn':''}">${!np?'حدّد أيام السحب من الإعدادات':np.k===0?'اليوم يوم سحب':np.k===1?'بكرة ('+dn+')':'القادم: '+dn}</span></div>
 <div class="card" style="padding:0 0 14px">
  ${readyT?`<div class="pullc"><span class="ic">${ico('pull')}</span><div style="display:flex;align-items:baseline;gap:8px"><span class="num" style="font-size:32px;font-weight:700;color:var(--warn);line-height:1">${fmt(readyT)}</span><span style="font-weight:600">فرخ جاهز للسحب</span></div><span class="s" style="color:var(--mute);font-size:13px">${lastD?'آخر سحب '+fmt(lastN)+' · '+esc(fd(lastD)):'ما فيه سحب مسجّل'}</span></div>`
  :`<div class="pullc fc"><span class="ic">${ico('pull')}</span><div><div style="font-weight:700;font-size:16px">${np&&nextN?`${esc(dayTxt==='اليوم'?'اليوم':'السحب الجاي '+dayTxt)} يصير <span class="num" style="color:var(--warn)">${fmt(nextN)}</span> فرخ جاهز`:soonB?`أقرب <span class="num" style="color:var(--warn)">${fmt(bat.filter(b=>b.rd===soonB.rd).reduce((a,b)=>a+b.n,0))}</span> فرخ يجهزون ${esc(rel(soonB.rd))}`:'ما فيه فروخ ماشية الحين'}</div><span class="s" style="color:var(--mute);font-size:13px">ما فيه جاهز الحين${lastD?' · آخر سحب '+fmt(lastN)+' · '+esc(fd(lastD)):''}</span></div></div>`}
  <div style="padding:0 16px">${readyP.length?'<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">'+readyP.map(i=>`<button class="chip warn pen-go" data-p="${i.p}" style="cursor:pointer;min-height:30px" dir="ltr">${i.p} · ${fmt(i.ready)}</button>`).join('')+'</div>':''}
  <button class="btn ${readyT?'':'ghost'}" id="bulkPull" style="margin-top:12px">إدخال ورقة السحب</button></div></div></div>
 <div class="sec"><div class="sh"><h2>إنتاج الأسبوع</h2></div><div class="card wkp">${wk('egg','بيض')}${wk('hatch','فقس')}${wk('pull','سحب')}</div><button class="btn ghost" id="invGo" style="margin-top:10px">${ico('inv')} إدخال ورقة الجرد</button></div>
 ${rankCard()}
 ${lazy.length?`<div class="sec"><div class="sh"><h2>عشش ما باضت</h2><span class="chip bad">من ٣٠ يوم أو أكثر</span></div><div class="card lazy"><p>${fmt(lazy.length)} ${hasCages()?'وحدة':'عشة'} فيها أزواج وما سجّلت فيها بيض من شهر. يمكن تحتاج تغيّر الأزواج أو تتأكد منها.</p><div class="lzc">${Object.entries(lzT).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,n])=>`<button class="chip pen-go" data-p="${esc(k)}" dir="ltr">${esc(k)}${n>1?' · '+fmt(n):''}</button>`).join('')}${Object.keys(lzT).length>10?`<span class="chip">+${fmt(Object.keys(lzT).length-10)}</span>`:''}</div></div></div>`:''}
 <div class="sec"><div class="sh"><h2>القادم</h2></div>
 <div class="card rows">${(()=>{const todo=[...VX.filter(x=>!x.done&&(x.last||x.v.date||x.v.start)&&daysTo(x.due)>0&&daysTo(x.due)<=14).map(x=>({k:x.due,html:`<button class="row" data-vaxgo="${esc(x.v.name)}" style="width:100%;border:0;background:none;text-align:start;cursor:pointer"><span class="pill">${ico('vaccine')}</span><div class="grow"><div class="t">تطعيم ${esc(x.v.name)}</div><div class="s">${esc(fd(x.due))} · للكل</div></div><span class="chip warn">${esc(rel(x.due))}</span></button>`})),...vac.filter(i=>daysTo(i.vac)>0).map(i=>({k:i.vac,html:`<button class="row pen-go" data-p="${i.p}" style="width:100%;border:0;background:none;text-align:start;cursor:pointer"><span class="pill">${i.p}</span><div class="grow"><div class="t">تطعيم</div><div class="s">${esc(fd(i.vac))}</div></div><span class="chip warn">${esc(rel(i.vac))}</span></button>`})),
  ...up.filter(e=>daysTo(e.due)>0).map(e=>({k:e.due,html:`<button class="row pen-go" data-p="${esc(e.pen)}" style="width:100%;border:0;background:none;text-align:start;cursor:pointer"><span class="pill">${esc(e.pen)}</span><div class="grow"><div class="t">فقس · ${fmt(e.count)} بيضة</div><div class="s">${esc(fd(e.due))}</div></div><span class="chip egg">${esc(rel(e.due))}</span></button>`}))].sort((a,b)=>a.k<b.k?-1:1);return todo.length?todo.slice(0,10).map(x=>x.html).join(''):'<div class="empty">ما فيه شي جاي 👌</div>'})()}</div></div>`;
}
let penOpen='',kidF='',penView=(()=>{try{return localStorage.getItem('ar.penView')||'g2'}catch(_){return 'g2'}})();
/* بالمربعات: المحاكر تنفتح تحت الصف كامل، والعشش تبقى بمكانها */
function placeOpen(H){if(penView==='list')return H.join('');const oi=H.findIndex(h=>h.startsWith('<div class="popen">'));if(oi<0)return H.join('');
 const h=H[oi].slice('<div class="popen">'.length,-'</div>'.length),m=h.match(/^<button class="ptile[\s\S]*?<\/button>/);if(!m)return H.join('');const p=(m[0].match(/data-p="([^"]+)"/)||[])[1]||'';
 const out=H.slice();out[oi]=m[0];const at=Math.min(oi|1,out.length-1);out[at]+='<div class="popen pfull '+(oi%2?'al':'ar')+'" data-card="'+p+'">'+h.slice(m[0].length)+'</div>';return out.join('')}
/* العشة تكبر: المربع يتمدد لعرض الشاشة والمحاكر تطلع داخله، والباقي ينزاح بنعومة */
function tileKey(c){if(c.dataset.card!=null)return 'card:'+c.dataset.card;const d=c.dataset.p?c:c.querySelector('[data-p]');return d&&d.dataset.p}
function penFlip(fn){const g=()=>document.querySelector('#v-pens .pgrid'),old=new Map();const g0=g();if(g0)for(const c of g0.children){const k=tileKey(c);if(k)old.set(k,c.getBoundingClientRect())}
 fn();const g1=g();if(!g1||RM()||!old.size)return;
 for(const c of g1.children){const k=tileKey(c),o=old.get(k);if(!o){if(c.dataset.card!=null)c.animate([{opacity:0,transform:'translateY(-10px) scaleY(.85)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.2,1)'});continue}const n=c.getBoundingClientRect();
  if(c.classList.contains('pfull')&&!(o.width>n.width-4)){const dy=o.top-n.top,l=o.left-n.left,r=n.right-o.right,b=Math.max(0,n.height-o.height);
   c.animate([{transform:`translateY(${dy}px)`,clipPath:`inset(0px ${r}px ${b}px ${l}px round 20px)`},{transform:'none',clipPath:'inset(0px 0px 0px 0px round 22px)'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'});
   const k2=c.querySelector('.pkids');if(k2)k2.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],{duration:320,delay:120,easing:'ease-out',fill:'backwards'})}
  else if(o.width>n.width+4){c.animate([{transform:'scale(.9)',opacity:0},{transform:'none',opacity:1}],{duration:320,easing:'cubic-bezier(.2,.8,.2,1)'})}
  else{const dx=o.left-n.left,dy=o.top-n.top;if(Math.abs(dx)+Math.abs(dy)>1)c.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'})}}}
function prow(i,st,k,op){const x=[],q=prodOf(i);if(q){x.push([q.pct>=50?'var(--chk)':q.pct>=20?'var(--warn)':'var(--bad)','إنتاج '+fmt(q.pct)+'٪'])}if(i.ready)x.push(['var(--warn)',fmt(i.ready)+' جاهز']);if(i.eggs.some(e=>e.late))x.push(['var(--bad)','متأخر']);if(i.chicks)x.push(['var(--chk)',fmt(i.chicks)+' فرخ']);if(i.eggN)x.push(['var(--vio)',fmt(i.eggN)+' بيض']);
 return `<button class="prow ${k?'pen-x':'pen-go'}${op?' open':''}" data-p="${i.p}" style="--stc:${st.n?st.c:'transparent'}"><span class="rc"><b dir="ltr">${i.p}</b>${k?`<small aria-label="${fmt(k)} محكر">${fmt(k)}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></small>`:''}</span><span class="rb"><span class="rv"><b class="num">${fmt(i.pairs)}</b> زوج · ${fmt(i.birds)} طير</span>${x.length?`<span class="rp">${x.slice(0,3).map(([c,t])=>`<em style="--c:${c}">${t}</em>`).join('')}</span>`:''}</span></button>`}
const KC={ready:'var(--warn)',late:'var(--bad)',chicks:'var(--chk)',eggs:'var(--vio)',pair:'var(--ink)',empty:'var(--mute)'};
function kidKind(x){const st=cageStatus(x);return st.k==='ready'?'ready':st.k==='eggs'&&x.eggs.some(e=>e.late)?'late':st.k==='ready'?'ready':st.k==='chicks'?'chicks':st.k==='eggs'?'eggs':st.k==='empty'?'empty':'pair'}
let penBreed='',penHas='';
const brOf=p=>(INFO[p]&&INFO[p].breed)||'';
function prodOf(i){if(!i.pairs)return null;const cut=addDays(today(),-29);const e=(i.r||[]).filter(x=>x.type==='egg'&&x.date>=cut&&!x.open).reduce((a,x)=>a+(+x.count||0),0);
 const ks=i.kids||[],idle=ks.length?ks.filter((c,n)=>{const k=i.kidInfo[n];if(!k.pairs||k.eggN||k.chicks)return false;return !k.r.some(x=>x.type==='egg'&&x.date>=cut)}).length:0,empty=ks.length?i.kidInfo.filter(k=>!k.pairs).length:0;
 return {e,pct:Math.min(100,Math.round(e/(i.pairs*2)*100)),idle,empty}}
function vPens(){
 let A=all();const q=penQ.trim().toUpperCase();
 const GR=groupsOf(TOP());if(penGrp&&!GR.some(g=>g.k===penGrp))penGrp='';
 if(penGrp)A=A.filter(i=>penGroup(i.p)===penGrp);
 const BR=[...new Set(TOP().map(brOf).filter(Boolean))];if(penBreed&&!BR.includes(penBreed))penBreed='';if(penBreed)A=A.filter(i=>brOf(i.p)===penBreed);if(penHas==='chicks')A=A.filter(i=>i.chicks>0);if(penHas==='eggs')A=A.filter(i=>i.eggN>0);
 const PR={};A.forEach(i=>PR[i.p]=prodOf(i));
 if(q){const km=A.find(i=>i.kids&&i.kids.some(c=>c.includes(q))&&!i.p.includes(q));const qb=penQ.trim();A=A.filter(i=>i.p.includes(q)||(i.kids&&i.kids.some(c=>c.includes(q)))||(INFO[i.p]&&INFO[i.p].breed&&INFO[i.p].breed.includes(qb)));if(km&&q.includes('-'))penOpen=km.p}
 const S={code:(a,b)=>penCmp(a.p,b.p),pairs:(a,b)=>b.pairs-a.pairs,birds:(a,b)=>b.birds-a.birds,hatch:(a,b)=>(a.eggs[0]?.due||'9')<(b.eggs[0]?.due||'9')?-1:1,ready:(a,b)=>b.ready-a.ready,prod:(a,b)=>(PR[b.p]?.pct??-1)-(PR[a.p]?.pct??-1),prodlow:(a,b)=>(PR[a.p]?.pct??999)-(PR[b.p]?.pct??999)};
 A.sort(S[penSort]);const AP=A.filter(i=>!isCage(i.p)),AC=A.filter(i=>isCage(i.p));
 const tp=A.reduce((s,i)=>s+i.pairs,0),tb=A.reduce((s,i)=>s+i.birds,0),tc=A.reduce((s,i)=>s+i.chicks,0),mx=Math.max(1,...A.map(i=>i.pairs));
 const chev='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 6-6 6 6 6"/></svg>';
 $('#v-pens').innerHTML=`<div class="sh"><h2>${hasCages()?'العشش والمحاكر':'العشش'}</h2><div style="display:flex;gap:8px;align-items:center"><button class="ibtn" data-pv="${penView==='list'?'g2':'list'}" aria-label="${penView==='list'?'عرض مربعات':'عرض صفوف'}">${penView==='list'?'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>':'<svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'}</button><button class="ibtn${penTools||penQ?' on':''}" data-ptools aria-label="بحث وترتيب"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg></button><button class="ibtn add own" id="addPens" aria-label="إضافة عشش"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div></div>
 <div class="tools"${penTools||penQ?'':' hidden'}><input class="search" id="penQ" placeholder="ابحث بالرمز أو النوع" value="${esc(penQ)}" inputmode="search">
 <select class="sel" id="penSort" aria-label="ترتيب"><option value="code">الترتيب: الرمز</option><option value="pairs">الأكثر أزواجاً</option><option value="birds">الأكثر طيوراً</option><option value="hatch">الفقس الأقرب</option><option value="ready">الجاهز للسحب</option><option value="prod">الأكثر إنتاج</option><option value="prodlow">الأقل إنتاج</option></select>
</div>
  ${GR.length>1?`<div class="frow"><button data-grp="" class="${penGrp?'':'on'}">الكل</button>${GR.map(g=>`<button data-grp="${g.k}" class="${penGrp===g.k?'on':''}" dir="ltr">${g.k} · ${g.pens.length}</button>`).join('')}</div>`:''}
 ${BR.length?`<div class="brf">${BR.map(b=>`<button data-pbreed="${esc(b)}" class="${penBreed===b?'on':''}">${esc(b)}</button>`).join('')}</div>`:''}
 ${penHas?`<div class="brf"><button data-phas="" class="on">${penHas==='chicks'?'اللي فيها فروخ':'اللي فيها بيض'} ✕</button></div>`:''}
 <div class="sum penb">${AP.length?`<span><b class="num">${fmt(AP.length)}</b> عشة${tc?`<em data-phas="chicks" role="button">${fmt(tc)} فرخ</em>`:''}</span>`:''}${AC.length+A.reduce((a,i)=>a+(i.kids?i.kids.length:0),0)?`<span><b class="num">${fmt(AC.length+A.reduce((a,i)=>a+(i.kids?i.kids.length:0),0))}</b> محكر</span>`:''}<span><b class="num">${fmt(tp)}</b> زوج</span><span><b class="num">${fmt(tb)}</b> طير</span>${tc&&!AP.length?`<span><b class="num" style="color:var(--pri)">${fmt(tc)}</b> فرخ</span>`:''}</div>
 ${AP.length?`<div class="${penView==='list'?'plist':'pgrid g2'}">${placeOpen(AP.map((i,ix)=>{const st=penStatus(i),k=i.kids?i.kids.length:0,sub=[i.chicks?fmt(i.chicks)+' فرخ':'',i.eggN?fmt(i.eggN)+' بيضة':''].filter(Boolean).join(' · ')||fmt(i.birds)+' طير';
  const op=k&&penOpen===i.p;
  const GH=penView==='list'&&GR.length>1&&!penGrp&&penSort==='code'&&(ix===0||penGroup(AP[ix-1].p)!==penGroup(i.p))?`<div class="gh">عشش <span dir="ltr">${penGroup(i.p)}</span></div>`:'';
  const R=`${op?'<div class="popen">':''}<button class="ptile ${k?'pen-x':'pen-go'}${op?' open':''}" data-p="${i.p}" style="--stc:${st.n?st.c:'transparent'}"><span class="h"><b dir="ltr">${i.p}</b>${k?`<small class="k" aria-label="${fmt(k)} محكر"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></small>`:''}</span>${INFO[i.p]&&INFO[i.p].breed?`<span class="brd">${esc(INFO[i.p].breed)}</span>`:''}<span class="v num">${fmt(i.pairs)}<small>زوج</small></span><span class="s sl"><em style="${st.n?'color:'+st.c:''}">${st.n==='جاهز للسحب'?fmt(i.ready)+' جاهز':st.n==='فروخ'?fmt(i.chicks)+' فرخ':st.n==='بيض'?fmt(i.eggN)+' بيض':st.n==='بيض متأخر'?'متأخر':st.n?esc(st.n):''}</em>${(()=>{const x=[];if(i.chicks&&st.n!=='فروخ'&&st.n!=='جاهز للسحب')x.push(`<em style="color:var(--chk)">${fmt(i.chicks)} فرخ</em>`);if(i.eggN&&st.n!=='بيض')x.push(`<em style="color:var(--vio)">${fmt(i.eggN)} بيض</em>`);return x.join('')})()}</span>${(()=>{const q=PR[i.p];if(!q)return '';const c=q.pct>=50?'var(--chk)':q.pct>=20?'var(--warn)':'var(--mute)';return `<span class="prd" style="--pc:${c}" title="إنتاج ${q.pct}٪"><span class="pb"><i style="width:${q.pct>0?Math.max(4,q.pct):0}%"></i></span></span>`})()}</button>${op?`<div class="pkids"><div class="pkt"><span>${fmt(k)} محكر${PR[i.p]&&PR[i.p].empty?' · '+fmt(PR[i.p].empty)+' فاضي':''}</span><button class="gpill pen-go" data-p="${i.p}">فتح العشة<svg viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg></button></div>${(()=>{const KF=[['ready','جاهز'],['late','متأخر'],['chicks','فروخ'],['eggs','بيض'],['pair','زوج'],['empty','فاضي']],cnt={};i.kidInfo.forEach(x=>{const k=kidKind(x);cnt[k]=(cnt[k]||0)+1});const ks=KF.filter(([k])=>cnt[k]);return ks.length>1?`<div class="kf">${ks.map(([k,n])=>`<button data-kf="${k}" class="${kidF===k?'on':''}" style="--sc:${KC[k]}"><i></i>${fmt(cnt[k])} ${n}</button>`).join('')}</div>`:''})()}<div class="cgrid">${i.kids.map((c,n)=>kidF&&kidKind(i.kidInfo[n])!==kidF?'':cageCell(c,(c.slice(i.p.length+1)))).join('')}</div></div>`:''}${op?'</div>':''}`;return GH+(penView==='list'?R.replace(/<button class="ptile[\s\S]*?<\/button>/,()=>prow(i,st,k,op)):R)}))}</div>`:''}
 ${groupsOf(AC.map(i=>i.p)).map(g=>{const its=AC.filter(i=>penGroup(i.p)===g.k).sort((a,b)=>penCmp(a.p,b.p));return `<div class="sh" style="margin-top:16px"><h3>محاكر ${g.k} <span class="chip">${fmt(its.length)}</span></h3></div><div class="cgrid">${its.map(i=>{const st=cageStatus(i);return `${cageCell(i.p,(i.p))}`}).join('')}</div>`}).join('')}
 ${!A.length?`<div class="card empty">${PENS.length?'ما فيه نتائج':'ما عندك عشش للحين<br><small>اضغط + فوق وأضف أول عشة</small>'}</div>`:''}
 ${A.length&&!penOpen?`<div class="legend plg"><span><i style="background:var(--mute)"></i>فاضي / متوقف</span><span><i style="background:var(--vio)"></i>بيض</span><span><i style="background:var(--chk)"></i>فروخ</span><span><i style="background:var(--warn)"></i>جاهز</span><span><i style="background:var(--bad)"></i>متأخر</span></div>`:''}`;
 $('#penSort').value=penSort;
}
const LOGF=[['','الكل'],['pull','سحب'],['egg','بيض'],['hatch','فقس'],['death','نفوق'],['vaccine','تطعيم'],['money','المالية'],['pair','أزواج'],['add','إضافة']];
const isInit=x=>x.type==='pair'&&x.note==='العدد الأولي';
function logRecs(){const mt=t=>t==='sale'||t==='expense',q=logQ.trim().toUpperCase(),t0=today(),d7=addDays(t0,-6),mo=t0.slice(0,7);
 const base=recs.filter(x=>(logType==='money'?(mt(x.type)||((x.type==='add'||x.type==='pull'||x.type==='pair')&&x.amount)):!logType||x.type===logType)&&(!logPen||x.pen===logPen||parentOf(x.pen)===logPen)&&!(ISW()&&(mt(x.type)||logType==='money'))
  &&(!q||(x.pen||'').toUpperCase().includes(q))&&(!logRange||(logRange==='today'?x.date===t0:logRange==='week'?x.date>=d7:x.date.startsWith(mo))));
 const ini=base.filter(isInit).length;return {rs:logInit?base:base.filter(x=>!isInit(x)),ini}}
const RNG=[['','الكل'],['today','اليوم'],['week','الأسبوع'],['month','الشهر']];
function vLog(){
 const act=[logType&&['t',(LOGF.find(f=>f[0]===logType)||['',logType])[1]],logPen&&['p',logPen],logRange&&['r',(RNG.find(r=>r[0]===logRange)||['',''])[1]],logInit&&['i','العدد الأولي']].filter(Boolean),nAct=act.length;
 const {rs,ini}=logRecs(),a=document.activeElement,keep=a&&a.id==='logQ'?[a.selectionStart,a.selectionEnd]:null;
 $('#v-log').innerHTML=`<div class="sh"><h2>السجل</h2><div style="display:flex;gap:10px;align-items:center"><button class="ibtn own" data-logexp aria-label="تصدير"><svg viewBox="0 0 24 24"><path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 14v4.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V14"/></svg></button></div></div>
 <div class="lbar"><div class="lrow"><input class="search" id="logQ" type="search" dir="auto" placeholder="ابحث بالعشة أو المحكر" value="${esc(logQ)}" autocomplete="off"><button class="fbtn${nAct?' on':''}" data-lfilt aria-label="فلتر" aria-expanded="${logFO}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M7 12h10M10 18h4"/></svg>${nAct?`<b class="num">${fmt(nAct)}</b>`:''}</button></div>
 ${!logFO&&nAct?`<div class="lact">${act.map(([k,n])=>`<button class="chip on" data-lclr="${k}" aria-label="شيل ${esc(n)}">${esc(n)} <span aria-hidden="true">×</span></button>`).join('')}</div>`:''}
 <div class="lfilt"${logFO?'':' hidden'}><div class="chips" role="group" aria-label="النوع">${LOGF.filter(([k])=>!ISW()||k!=='money').map(([k,n])=>`<button class="chip${logType===k?' on':''}" data-logt="${k}" aria-pressed="${logType===k}">${n}</button>`).join('')}</div>
 <div class="tools"><select class="sel" id="logPen" aria-label="العشة" style="flex:1"><option value="">كل العشش</option>${TOP().map(p=>`<option>${p}</option>`).join('')}<option>عام</option></select></div>
 <div class="seg lrng" role="group" aria-label="الفترة">${RNG.map(([k,n])=>`<button class="${logRange===k?'on':''}" data-lrng="${k}">${n}</button>`).join('')}</div>
 ${ini||logInit?`<label class="lini"><span>إظهار العدد الأولي<small>التسجيلات اللي انحفظت أول ما أضفت العشش (${fmt(ini)})</small></span><input type="checkbox" switch data-loginit${logInit?' checked':''}></label>`:''}</div></div>
 <div class="sum"><span><b class="num">${fmt(rs.length)}</b> ${rs.length>2&&rs.length<11?'عمليات':'عملية'}</span></div>${grouped(rs,true,true)}`;
 $('#logPen').value=logPen;if(keep){const q=$('#logQ');q.focus();try{q.setSelectionRange(keep[0],keep[1])}catch(_){}}
}
async function makeLogReport(){const {rs}=logRecs(),S=sorted(rs);if(!S.length){toast('ما فيه عمليات تطلع بالتقرير');return}
 const by={};let inc=0,out=0;for(const x of S){const o=by[x.type]=by[x.type]||{n:0,c:0};o.n++;o.c+=+x.count||0;const a=+x.amount||0;if(x.type==='sale'||x.type==='pull')inc+=a;else if(a)out+=a}
 const per=RNG.find(r=>r[0]===logRange)[1],flt=[logType?(LOGF.find(f=>f[0]===logType)||['',''])[1]:'',logPen,logQ.trim()].filter(Boolean).join(' · ');
 const rows=S.map(x=>[esc(fd(x.date)),esc(T[x.type]?.n||x.type),'<b dir="ltr">'+esc(x.pen||'')+'</b>',esc(ISW()?desc(x).split(' · ').filter(t=>!/ر\.س|ريال/.test(t)).join(' · '):desc(x)),x.amount&&!ISW()?((x.type==='sale'||x.type==='pull')?'+':'−')+fmt(x.amount):'']);
 const PER=30,pages=[];for(let k=0;k<rows.length;k+=PER)pages.push(rows.slice(k,k+PER));if(pages.length>40){toast('العمليات كثيرة، اختر فترة أقصر');return}
 const head=n=>`<div style="display:flex;align-items:center;gap:14px;padding-bottom:12px;border-bottom:2px solid #b38a45"><img src="logo-mark.png" style="width:52px;height:52px"><div style="font-family:'Reem Kufi',Tajawal;font-size:26px;font-weight:700;color:#3d4a2a">أرياش</div><div style="margin-inline-start:auto;text-align:end"><div style="font-size:22px;font-weight:800;color:#2c371d">تقرير السجل</div><div style="font-size:13px;color:#7b7864;font-weight:700">${esc(per)}${flt?' · '+esc(flt):''}${pages.length>1?' · صفحة '+(n+1)+' من '+pages.length:''}</div></div></div>`;
 const sumBox=`<div style="display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px">${Object.entries(by).map(([k,o])=>`<div style="border:1.5px solid #e2d9c3;border-radius:12px;padding:8px 12px;background:#fbf8f0;font-size:13px"><b style="color:#2c371d">${esc(T[k]?.n||k)}</b> · ${fmt(o.n)} عملية${o.c&&TU[k]?' · '+fmt(o.c)+' '+TU[k]:''}</div>`).join('')}${!ISW()&&(inc||out)?`<div style="border:1.5px solid #b38a45;border-radius:12px;padding:8px 12px;background:#f3e7c9;font-size:13px;font-weight:700">دخل ${fmt(inc)} · صرف ${fmt(out)} ر.س</div>`:''}</div>`;
 const html=pages.map((pr,n)=>`<div style="position:relative;width:794px;height:1123px;box-sizing:border-box;padding:40px 40px;font-family:Tajawal,sans-serif;background:#fff;color:#272e1d">${head(n)}${n?'':sumBox}<table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:12px"><thead><tr>${['التاريخ','النوع','العشة','التفاصيل','المبلغ'].map(h=>`<th style="text-align:start;background:#efe6d2;color:#2c371d;padding:7px 8px;border-bottom:1.5px solid #3d4a2a">${h}</th>`).join('')}</tr></thead><tbody>${pr.map(r=>`<tr>${r.map((c,ci)=>`<td style="padding:6px 8px;border-bottom:1px solid #e2d9c3;${ci===3?'font-size:11.5px;color:#5c5a48':''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table><div style="position:absolute;bottom:26px;left:40px;right:40px;font-size:10.5px;color:#9a957f;text-align:center">طُبع من تطبيق أرياش · ${esc(fd(today()))}</div></div>`);
 await pdfPages(html,'Aryash-log-'+(logRange||'all')+'.pdf','تقرير السجل',S.length+' عملية')}
async function pdfPages(pages,fname,title,note){openSheet(`<div class="shd"><h2>${title}</h2>${X}</div><div id="pdfBox" class="card empty" style="padding:40px 14px">جاري تجهيز الملف…</div>`);const hosts=[];
 try{await libs();if(document.fonts){await Promise.all(['800 14px Tajawal','700 14px Tajawal','700 20px "Reem Kufi"'].map(f=>document.fonts.load(f,'أبجد'))).catch(()=>{});await document.fonts.ready}
  const {jsPDF}=window.jspdf,doc=new jsPDF({orientation:'p',unit:'mm',format:'a4',compress:true});let first='';
  for(let n=0;n<pages.length;n++){const b0=$('#pdfBox');if(b0&&pages.length>1)b0.textContent='جاري تجهيز الصفحة '+(n+1)+' من '+pages.length+'…';
   const host=document.createElement('div');host.dir='rtl';host.style.cssText='position:fixed;top:0;left:-20000px;width:794px;height:1123px;background:#fff;z-index:-1';host.innerHTML=pages[n];document.body.appendChild(host);hosts.push(host);
   const cv=await html2canvas(host.firstElementChild,{scale:pages.length>6?1.8:2.2,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1123,windowWidth:794});if(n)doc.addPage('a4','p');doc.addImage(cv.toDataURL('image/jpeg',.88),'JPEG',0,0,210,297);if(!n)first=cv.toDataURL('image/jpeg',.6);host.remove()}
  const blob=doc.output('blob');pdfFile=new File([blob],fname,{type:'application/pdf'});if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl=URL.createObjectURL(blob);
  const canShare=navigator.canShare&&navigator.canShare({files:[pdfFile]}),b=$('#pdfBox');if(!b)return;b.className='';b.style.padding='0';
  b.innerHTML=`<div class="card" style="padding:10px;margin-bottom:12px;background:#fff"><img src="${first}" alt="" style="width:100%;display:block;border-radius:8px"></div><div class="sum" style="justify-content:center">${pages.length>1?'الملف فيه <b class="num">'+fmt(pages.length)+'</b> صفحات · ':''}${esc(note||'')}</div><div style="display:grid;gap:8px">${canShare?'<button class="btn" id="pdfShare">مشاركة</button>':''}<a class="btn ${canShare?'ghost':''}" href="${pdfUrl}" download="${fname}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none">فتح PDF</a></div>`}
 catch(e){const b=$('#pdfBox');if(b)b.textContent='تعذّر تجهيز الملف، تأكد من الاتصال وحاول مرة ثانية'}finally{hosts.forEach(h=>h.remove())}}
function prevMon(k){const d=new Date(+k.slice(0,4),+k.slice(5)-2,1);return d.getFullYear()+'-'+pad(d.getMonth()+1)}
function monLbl(k){return MN[+k.slice(5)-1]+' '+k.slice(0,4)}
function moneyX(month){const m=money(month);let soldN=0;const byPen={};
 for(const x of recs){if(month&&!(x.date||'').startsWith(month))continue;const a=+x.amount||0;if(!(x.type==='sale'||(x.type==='pull'&&a)))continue;soldN+=+x.count||0;const k=isKid(x.pen)?parentOf(x.pen):x.pen;if(!k||k==='عام')continue;const o=byPen[k]=byPen[k]||{a:0,n:0};o.a+=a;o.n+=+x.count||0}
 return {...m,soldN,byPen}}
function dlt(cur,prv,good){if(!prv&&!cur)return '';if(!prv)return '';const p=Math.round((cur-prv)/Math.abs(prv)*100);if(!p)return '<div class="dl">مثل الشهر اللي فات</div>';const up=p>0,ok=good?up:!up;return `<div class="dl ${ok?'up':'dn'}">${up?'↑':'↓'} ${fmt(Math.abs(p))}٪ عن ${MN[+prevMon(moneyMonth).slice(5)-1]}</div>`}
function vMoney(){
 const mm=moneyMonth,m=moneyX(mm),tot=money(''),pv=mm?moneyX(prevMon(mm)):null,pairs=all().reduce((a,i)=>a+i.pairs,0),net=m.sales-m.cost;
 let months=[];{const d=new Date();d.setDate(1);for(let k=5;k>=0;k--){const x=new Date(d.getFullYear(),d.getMonth()-k,1);months.push(x.getFullYear()+'-'+pad(x.getMonth()+1))}}
 let ms=months.map(k=>({k,...money(k)}));while(ms.length>3&&!ms[0].sales&&!ms[0].cost)ms.shift();const mx=Math.max(1,...ms.flatMap(x=>[x.sales,x.cost]));
 const cm=Math.max(1,...Object.values(m.cats)),tp=Object.entries(m.byPen).sort((a,b)=>b[1].a-a[1].a).slice(0,5),tpm=Math.max(1,...tp.map(x=>x[1].a));
 const opts=[...new Set([today().slice(0,7),...recs.map(x=>(x.date||'').slice(0,7)).filter(Boolean)])].sort().reverse(),per=mm?'بالشهر':'للفترة كلها';
 const RC=cfg.recurring||[],cats=T.expense.f[0][3];
 $('#v-money').innerHTML=`<div class="sh"><h2>المالية</h2><div style="display:flex;gap:8px;align-items:center"><select class="sel gsel" id="mm" aria-label="الشهر"><option value="">كل الفترات</option>${opts.map(k=>`<option value="${k}">${monLbl(k)}</option>`).join('')}</select><button class="ibtn add own" data-addexp aria-label="مصروف جديد"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button></div></div>
 <div class="sec kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))">
 <div class="card kpi"><div class="l">المبيعات</div><div class="v num" style="color:var(--pri)">${fmt(m.sales)}</div><div class="d">ريال</div>${pv?dlt(m.sales,pv.sales,true):''}</div>
 <div class="card kpi"><div class="l">المصاريف</div><div class="v num">${fmt(m.cost)}</div><div class="d">ريال</div>${pv?dlt(m.cost,pv.cost,false):''}</div>
 <div class="card kpi hero${net<0?' loss':''}"><div class="l">${net<0?'الخسارة':'الصافي'}</div><div class="v num">${fmt(Math.abs(net))}</div><div class="d">ريال</div>${pv?dlt(net,pv.sales-pv.cost,true):''}</div></div>
 <div class="sec"><div class="sh"><h2>أرقام الشغل</h2></div><div class="mx3">
  <div class="card"><span>سعر الفرخ</span><b class="num">${m.soldN?fmt(Math.round(m.sales/m.soldN*10)/10):'—'}</b><small>${m.soldN?'ريال · '+fmt(m.soldN)+' فرخ مبيوع':'ما فيه بيع'}</small></div>
  <div class="card"><span>تكلفة الزوج</span><b class="num">${pairs?fmt(Math.round(m.cost/pairs*10)/10):'—'}</b><small>ريال ${per}</small></div>
  <div class="card"><span>${net<0?'خسارة الزوج':'ربح الزوج'}</span><b class="num" style="color:${net<0?'var(--bad)':'var(--pri)'}">${pairs?fmt(Math.abs(Math.round(net/pairs*10)/10)):'—'}</b><small>ريال ${per}</small></div></div></div>
 <div class="two">
 <div class="sec"><div class="sh"><h2>آخر الأشهر</h2></div><div class="card"><div class="months">${ms.map(x=>`<div class="m"><div class="pair"><i style="height:${x.sales/mx*100}%;background:var(--pri)${x.sales?'':';visibility:hidden'}" title="مبيعات ${fmt(x.sales)}"></i><i style="height:${x.cost/mx*100}%;background:var(--acc)${x.cost?'':';visibility:hidden'}" title="مصاريف ${fmt(x.cost)}"></i></div>${MN[+x.k.slice(5)-1]}<b class="mn num" style="color:${x.sales-x.cost<0?'var(--bad)':'var(--mute)'}">${x.sales||x.cost?fmt(Math.abs(x.sales-x.cost)):''}</b></div>`).join('')}</div><div class="legend"><span><i style="background:var(--pri)"></i>مبيعات</span><span><i style="background:var(--acc)"></i>مصاريف</span><span style="margin-inline-start:auto">الصافي تحت كل شهر</span></div></div></div>
 <div class="sec"><div class="sh"><h2>المصاريف حسب البند</h2></div><div class="card bars" style="padding-block:8px">${Object.keys(m.cats).length?Object.entries(m.cats).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="br"><span>${esc(k)}</span><div class="tr"><i style="width:${v/cm*100}%"></i></div><b class="num">${fmt(v)}</b></div>`).join(''):'<div class="empty">لا مصاريف في هذه الفترة</div>'}</div></div></div>
 <div class="sec"><div class="sh"><h2>أربح العشش</h2><span class="chip">من بيع الفروخ</span></div><div class="card bars" style="padding-block:8px">${tp.length?tp.map(([k,v],n)=>`<button class="br pen-go" data-p="${esc(k)}" style="width:100%;border:0;background:none;font:inherit;color:inherit;cursor:pointer"><span dir="ltr"><b>${n+1}</b> · ${esc(k)}</span><div class="tr"><i style="width:${v.a/tpm*100}%;background:var(--pri)"></i></div><b class="num">${fmt(v.a)}</b></button>`).join(''):'<div class="empty">ما فيه بيع مسجّل على عشش في هذه الفترة</div>'}</div></div>
 <div class="sec own"><div class="sh"><h2>مصاريف ثابتة</h2><span class="chip">تنضاف كل شهر لحالها</span></div><div class="card rows">
  ${RC.map(r=>`<div class="row"><div class="grow"><div class="t">${esc(r.cat)}${r.note?' · '+esc(r.note):''}</div><div class="s">يوم ${fmt(r.day)} من كل شهر</div></div><b class="num">${fmt(r.amount)}</b><button class="link" data-rcdel="${esc(r.id)}" style="color:var(--bad);padding:0 6px">حذف</button></div>`).join('')}
  ${RC.length?'':'<p class="rchint">مصروف يتكرر كل شهر بنفس المبلغ، مثل العلف أو راتب العامل. تضيفه مرة، والتطبيق يسجّله لحاله كل شهر باليوم اللي تختاره.</p>'}
  <div class="rcadd"><label><span>البند</span><select id="rcCat">${cats.map(c=>`<option>${c}</option>`).join('')}</select></label><label><span>المبلغ (ر.س)</span><input id="rcAmt" inputmode="decimal" placeholder="0"></label><label><span>يوم كم بالشهر</span><input id="rcDay" inputmode="numeric" value="1"></label><button class="btn" data-rcadd>إضافة</button></div>
  <div class="err" id="rcErr" style="padding:0 14px"></div></div></div>
 <button class="btn" data-report style="margin-bottom:10px">تقرير ${mm?monLbl(mm):'كل الفترات'} · PDF</button>
 <button class="btn ghost" data-golog style="margin-bottom:22px">عرض كل الحركات المالية في السجل</button>`;
 $('#mm').value=moneyMonth;
}
async function saveRecurring(list){cfg.recurring=list;if(db){const w=db.doc(FP()+'settings/main').set({recurring:list},{merge:true});if(navigator.onLine===false)w.catch(err=>toast(why(err)));else{try{await w}catch(err){toast(why(err));return false}}}vMoney();applyRecurring();return true}
const recDone=new Set();
function recSkip(id,on){cfg.recSkip=on?[...new Set([...(cfg.recSkip||[]),id])]:(cfg.recSkip||[]).filter(x=>x!==id);if(db)db.doc(FP()+'settings/main').set({recSkip:on?firebase.firestore.FieldValue.arrayUnion(id):firebase.firestore.FieldValue.arrayRemove(id)},{merge:true}).catch(()=>{})}
function applyRecurring(){if(ISW()||!(cfg.recurring||[]).length||(db&&!recsLoaded))return;const mo=today().slice(0,7),d0=+today().slice(8);const ids=new Set(recs.map(x=>x.id));
 const todo=cfg.recurring.filter(r=>d0>=r.day).map(r=>({id:'rc_'+r.id+'_'+mo.replace('-',''),o:{type:'expense',pen:'عام',cat:r.cat,amount:+r.amount,note:(r.note?r.note+' · ':'')+'مصروف ثابت',date:mo+'-'+pad(r.day),ts:Date.now(),rec:r.id}})).filter(x=>!ids.has(x.id)&&!recDone.has(x.id)&&!(cfg.recSkip||[]).includes(x.id));
 if(!todo.length)return;todo.forEach(x=>recDone.add(x.id));
 if(db){const b=db.batch();todo.forEach(x=>b.set(db.doc(FP()+'records/'+x.id),x.o));b.commit().catch(()=>todo.forEach(x=>recDone.delete(x.id)))}else{todo.forEach(x=>recs.push({id:x.id,...x.o}));render()}}
async function makeReport(mo){const m=moneyX(mo),pv=mo?moneyX(prevMon(mo)):{sales:0,cost:0},pairs=all().reduce((a,i)=>a+i.pairs,0),net=m.sales-m.cost,pnet=pv.sales-pv.cost;
 const pct=(c,p)=>!mo?'':p?((c-p)>=0?'+':'')+Math.round((c-p)/Math.abs(p)*100)+'٪':'—',cmp=(c,p)=>mo&&p?' · '+pct(c,p)+' عن الشهر اللي فات':'';
 const tp=Object.entries(m.byPen).sort((a,b)=>b[1].a-a[1].a).slice(0,8),cats=Object.entries(m.cats).sort((a,b)=>b[1]-a[1]);
 const box=(l,v,d,c)=>`<div style="flex:1;border:1.5px solid #e2d9c3;border-radius:16px;padding:14px 16px;background:${c||'#fbf8f0'}"><div style="font-size:13px;color:#7b7864;font-weight:700">${l}</div><div style="font-size:30px;font-weight:800;color:#2c371d;margin-top:4px">${v}</div><div style="font-size:12px;color:#7b7864;margin-top:2px">${d}</div></div>`;
 const tbl=(h,rows)=>`<table style="width:100%;border-collapse:collapse;font-size:14px;margin-top:8px"><thead><tr>${h.map(x=>`<th style="text-align:start;background:#efe6d2;color:#2c371d;padding:8px 10px;border-bottom:1.5px solid #3d4a2a">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td style="padding:7px 10px;border-bottom:1px solid #e2d9c3;color:#272e1d">${x}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" style="padding:10px;color:#7b7864">ما فيه شي</td></tr>`}</tbody></table>`;
 const html=`<div style="width:794px;height:1123px;box-sizing:border-box;padding:44px 44px;font-family:Tajawal,sans-serif;background:#fff;color:#272e1d">
 <div style="display:flex;align-items:center;gap:14px;padding-bottom:14px;border-bottom:2px solid #b38a45"><img src="logo-mark.png" style="width:60px;height:60px"><div><div style="font-family:'Reem Kufi',Tajawal;font-size:30px;font-weight:700;color:#3d4a2a;line-height:1">أرياش</div></div><div style="margin-inline-start:auto;text-align:end"><div style="font-size:24px;font-weight:800;color:#2c371d">التقرير المالي</div><div style="font-size:15px;color:#7b7864;font-weight:700">${mo?monLbl(mo):'كل الفترات'}</div></div></div>
 <div style="display:flex;gap:10px;margin-top:20px">${box('المبيعات',fmt(m.sales),'ريال'+cmp(m.sales,pv.sales))}${box('المصاريف',fmt(m.cost),'ريال'+cmp(m.cost,pv.cost))}${box(net<0?'الخسارة':'الصافي',fmt(Math.abs(net)),'ريال'+cmp(net,pnet),net<0?'#f6e0d8':'#f3e7c9')}</div>
 <div style="display:flex;gap:10px;margin-top:10px">${box('فروخ مبيوعة',fmt(m.soldN),'فرخ')}${box('سعر الفرخ',m.soldN?fmt(Math.round(m.sales/m.soldN*10)/10):'—','ريال')}${box(net<0?'خسارة الزوج':'ربح الزوج',pairs?fmt(Math.abs(Math.round(net/pairs*10)/10)):'—','ريال · '+fmt(pairs)+' زوج')}</div>
 <div style="display:flex;gap:18px;margin-top:22px"><div style="flex:1"><div style="font-size:17px;font-weight:800;color:#2c371d">المصاريف حسب البند</div>${tbl(['البند','المبلغ'],cats.map(([k,v])=>[esc(k),fmt(v)+' ر.س']))}</div>
 <div style="flex:1"><div style="font-size:17px;font-weight:800;color:#2c371d">أربح العشش</div>${tbl(['العشة','فروخ','المبلغ'],tp.map(([k,v])=>['<b dir="ltr">'+esc(k)+'</b>',fmt(v.n),fmt(v.a)+' ر.س']))}</div></div>
 <div style="position:absolute;bottom:30px;left:44px;right:44px;font-size:11px;color:#9a957f;text-align:center">طُبع من تطبيق أرياش · ${esc(fd(today()))}</div></div>`;
 openSheet(`<div class="shd"><h2>التقرير المالي</h2>${X}</div><div id="pdfBox" class="card empty" style="padding:40px 14px">جاري تجهيز الملف…</div>`);
 const host=document.createElement('div');host.dir='rtl';host.style.cssText='position:fixed;top:0;left:-20000px;width:794px;height:1123px;background:#fff;z-index:-1';
 try{await libs();if(document.fonts){await Promise.all(['800 14px Tajawal','700 14px Tajawal','700 20px "Reem Kufi"'].map(f=>document.fonts.load(f,'أبجد'))).catch(()=>{});await document.fonts.ready}
  host.innerHTML=html.replace('<div style="width:794px;','<div style="position:relative;width:794px;');document.body.appendChild(host);
  const cv=await html2canvas(host.firstElementChild,{scale:2.5,backgroundColor:'#ffffff',useCORS:true,logging:false,width:794,height:1123,windowWidth:794});
  const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:'p',unit:'mm',format:'a4',compress:true});doc.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',0,0,210,297);
  const blob=doc.output('blob'),fname='Aryash-report-'+(mo||'all')+'.pdf';pdfFile=new File([blob],fname,{type:'application/pdf'});if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl=URL.createObjectURL(blob);
  const canShare=navigator.canShare&&navigator.canShare({files:[pdfFile]}),b=$('#pdfBox');if(!b)return;b.className='';b.style.padding='0';
  b.innerHTML=`<div class="card" style="padding:10px;margin-bottom:12px;background:#fff"><img src="${cv.toDataURL('image/jpeg',.6)}" alt="" style="width:100%;display:block;border-radius:8px"></div><div style="display:grid;gap:8px">${canShare?'<button class="btn" id="pdfShare">مشاركة</button>':''}<a class="btn ${canShare?'ghost':''}" href="${pdfUrl}" download="${fname}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none">فتح PDF</a></div><p style="color:var(--mute);font-size:13px;margin:10px 4px 0">من «مشاركة» ترسله بالواتساب لشريكك أو تحفظه.</p>`}
 catch(e){const b=$('#pdfBox');if(b)b.textContent='تعذّر تجهيز الملف، تأكد من الاتصال وحاول مرة ثانية'}finally{host.remove()}}
async function rmWorker(m){if(ISW()||!await ask('إزالة '+m+' من العمال؟\nما يقدر يدخل بعدها'))return;
 if(db){try{if(FARM)await db.doc('members/'+m).delete();await db.doc(FP()+'settings/team').set({workers:firebase.firestore.FieldValue.arrayRemove(m)},{merge:true});toast('تمت الإزالة')}catch(er){toast(why(er))}}else{TEAM=TEAM.filter(x=>x!==m);vSettings()}}
async function addWorker(e){e.preventDefault();if(ISW())return;const em=($('#wEmail').value||'').trim().toLowerCase(),pw=$('#wPass').value||'',err=m=>{$('#wErr').textContent=m};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))return err('الإيميل غير صحيح');if(em===(userEmail||'').toLowerCase())return err('هذا إيميلك أنت');
 if(TEAM.includes(em))return err('مضاف من قبل');if(pw.length<6)return err('كلمة المرور ٦ خانات أو أكثر');
 $('#wBtn').disabled=true;err('');
 try{if(db){let sec=firebase.apps.find(a=>a.name==='team')||firebase.initializeApp(FIREBASE_CONFIG,'team');
   try{await sec.auth().createUserWithEmailAndPassword(em,pw);await sec.auth().signOut()}
   catch(x){if(x.code!=='auth/email-already-in-use'){$('#wBtn').disabled=false;return err(x.code==='auth/weak-password'?'كلمة المرور ضعيفة':x.code==='auth/invalid-email'?'الإيميل غير صحيح':'تعذّر إنشاء الحساب، تأكد من الاتصال')}
    toast('الإيميل له حساب من قبل، يدخل بكلمة مروره القديمة')}
   if(FARM)await db.doc('members/'+em).set({farm:FARM,role:'worker'});
   await db.doc(FP()+'settings/team').set({workers:firebase.firestore.FieldValue.arrayUnion(em)},{merge:true})}
  else{TEAM=[...TEAM,em];vSettings()}
  toast('تمت إضافة '+em);closeSheet()}catch(x){err(why(x))}
 $('#wBtn').disabled=false}
/* ===== 3.40: ترتيب الإنتاج، ملصقات QR، المخزون، جدول التطعيم ===== */
async function saveCfg(o){Object.assign(cfg,o);if(db){const w=db.doc(FP()+'settings/main').set(o,{merge:true});if(navigator.onLine===false)w.catch(err=>toast(why(err)));else{try{await w}catch(err){toast(why(err));return false}}}render();return true}
// نافذة تأكيد بستايل التطبيق بدل await ask(): أول سطر عنوان والباقي شرح، وترجع Promise<boolean>
function ask(msg,o={}){return new Promise(res=>{const m=String(msg),i=m.indexOf('\n'),t=i<0?m:m.slice(0,i),b=i<0?'':m.slice(i).trim(),dv=(t.match(/^(حذف|إزالة)/)||[])[1],q=/تبي أسجّل/.test(m)?'إيه سجّل':/؟$/.test(t)?'إيه':'كمّل',ok=o.ok||dv||q,no=o.no||(dv||q==='كمّل'?'إلغاء':'لا');
 const el=document.createElement('div');el.className='askbg';el.innerHTML=`<div class="ask" role="alertdialog" aria-modal="true"><h3>${esc(t)}</h3>${b?`<p>${esc(b)}</p>`:''}<div class="ask-b"><button type="button" class="btn${dv?' bad':''}" data-ok>${esc(ok)}</button><button type="button" class="btn ghost" data-no>${esc(no)}</button></div></div>`;
 const kd=e=>{if(e.key==='Escape'){e.stopPropagation();done(false)}},done=v=>{document.removeEventListener('keydown',kd,true);el.classList.remove('on');setTimeout(()=>el.remove(),250);res(v)};
 el.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-ok]'))done(true);else if(e.target===el||e.target.closest('[data-no]'))done(false)});
 document.addEventListener('keydown',kd,true);document.body.appendChild(el);requestAnimationFrame(()=>el.classList.add('on'));if(navigator.vibrate)navigator.vibrate(8)})}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* المخزون: الموجود ناقص الصرف اليومي من آخر تحديث */
function stockLeft(s){const d=Math.max(0,-daysTo(s.at||today())),left=Math.max(0,Math.round(((+s.qty||0)-(+s.daily||0)*d)*10)/10);return {left,days:+s.daily>0?Math.floor(left/+s.daily):null}}
const STU=['كيس','كيلو','كرتون','علبة','حبة','لتر'];
function stockSheet(id){const s=(cfg.stock||[]).find(x=>x.id===id),L=s?stockLeft(s):null;
 openSheet(`<div class="shd"><h2>${s?esc(s.name):'صنف جديد'}</h2>${X}</div><form id="stForm" class="wform" novalidate data-id="${s?esc(s.id):''}">
 ${s?`<div class="stk-now"><b class="num">${fmt(L.left)}</b><span>${esc(s.unit)} باقي${L.days!=null?' · تكفي '+arN(L.days,'يوم','يومين','أيام','يوم'):''}</span></div>
 <div class="f"><label for="stAdd">اشتريت؟ زِد على المخزون</label><div class="stk-add"><input id="stAdd" inputmode="decimal" placeholder="الكمية"><button type="button" class="btn" data-stadd>إضافة</button></div></div>`:''}
 <div class="f"><label for="stName">الصنف</label><input id="stName" value="${s?esc(s.name):''}" placeholder="مثل: علف، ذرة، فيتامين"></div>
 <div class="g2"><div class="f"><label for="stQty">الموجود الحين</label><input id="stQty" inputmode="decimal" value="${s?fmt(L.left).replace(/[\u2066\u2069,]/g,''):''}" placeholder="0"></div>
 <div class="f"><label for="stUnit">الوحدة</label><select id="stUnit">${STU.map(u=>`<option${s&&s.unit===u?' selected':''}>${u}</option>`).join('')}</select></div></div>
 <div class="f"><label for="stDaily">كم تصرف باليوم؟</label><input id="stDaily" inputmode="decimal" value="${s?esc(String(s.daily||'')):''}" placeholder="مثل: 0.5"></div>
 <div class="err" id="stErr"></div>
 ${s?'<button type="button" class="link" data-stdel style="color:var(--bad);margin:4px 2px 0">حذف الصنف</button>':''}
 <div class="ffoot"><button class="btn" type="submit">حفظ</button></div></form>`,true)}
async function saveStock(e){e.preventDefault();const id=e.target.dataset.id,name=$('#stName').value.trim(),qty=toNum(digits($('#stQty').value)),daily=toNum(digits($('#stDaily').value||'0'));
 if(!name){$('#stErr').textContent='اكتب اسم الصنف';return}if(!(qty>=0)){$('#stErr').textContent='اكتب الموجود';return}if(!(daily>=0)){$('#stErr').textContent='الصرف رقم غير صحيح';return}
 const sb=e.target.querySelector('[type=submit]');if(sb&&sb.disabled)return;if(sb)sb.disabled=true;
 const o={id:id||uid(),name,unit:$('#stUnit').value,qty,daily,at:today()},L=(cfg.stock||[]).filter(x=>x.id!==o.id);L.push(o);if(await saveCfg({stock:L})){backOr();toast('انحفظ المخزون')}else if(sb)sb.disabled=false}
/* جدول التطعيم: آخر تطعيم بنفس الاسم + كل كم يوم */
function vaxDue(v){const R=recs.filter(x=>x.type==='vaccine'&&(x.med||'').trim()===v.name);if(v.date){const last=R.filter(x=>x.date>=addDays(v.date,-7)).reduce((m,x)=>x.date>m?x.date:m,'');return {last,due:v.date,done:!!last}}
 const last=R.reduce((m,x)=>x.date>m?x.date:m,'');return {last,due:last?addDays(last,+v.every):(v.start||today()),done:false}}
function vaxSheet(id){const v=(cfg.vax||[]).find(x=>x.id===id),D=v?vaxDue(v):null;
 openSheet(`<div class="shd"><h2>${v?esc(v.name):'تطعيم دوري'}</h2>${X}</div><form id="vxForm" class="wform" novalidate data-id="${v?esc(v.id):''}">
 ${v?`<div class="stk-now"><b>${esc(D.last?fd(D.due):'اليوم')}</b><span>${D.last?'الجاي · آخر مرة '+esc(fd(D.last)):'ما تسجّل قبل'}</span></div>`:''}
 <div class="f"><label for="vxName">اسم التطعيم أو الدواء</label><input id="vxName" value="${v?esc(v.name):''}" placeholder="مثل: نيوكاسل"></div>
 <div class="f"><label>نوعه</label><div class="seg" role="group"><button type="button" data-vxk="every" class="${!v||!v.date?'on':''}">يتكرر</button><button type="button" data-vxk="date" class="${v&&v.date?'on':''}">مرة بتاريخ</button></div></div>
 <div id="vxEv" ${v&&v.date?'hidden':''}><div class="g2"><div class="f"><label for="vxEvery">كل كم يوم؟</label><input id="vxEvery" inputmode="numeric" value="${v&&v.every?esc(String(v.every)):'30'}"></div><div class="f"><label for="vxStart">أول موعد · اختياري</label><input id="vxStart" type="date" value="${v&&v.start?esc(v.start):''}"></div></div></div>
 <div id="vxDt" ${v&&v.date?'':'hidden'}><div class="f"><label for="vxDate">التاريخ</label><input id="vxDate" type="date" value="${v&&v.date?esc(v.date):today()}"></div></div>
 <p class="s" style="color:var(--mute);font-size:13px;margin:0 2px 10px">إذا سجّلت تطعيم بنفس الاسم، الموعد الجاي ينحسب لحاله ويطلع لك بالرئيسية.</p>
 <div class="err" id="vxErr"></div>
 ${v?'<button type="button" class="link" data-vxdel style="color:var(--bad);margin:4px 2px 0">حذف</button>':''}
 <div class="ffoot"><button class="btn" type="submit">حفظ</button></div></form>`,true)}
async function saveVax(e){e.preventDefault();const id=e.target.dataset.id,name=$('#vxName').value.trim(),dated=!$('#vxDt').hidden,every=Math.round(toNum(digits($('#vxEvery').value))),date=$('#vxDate').value,start=$('#vxStart').value;
 if(!name){$('#vxErr').textContent='اكتب الاسم';return}if(dated&&!date){$('#vxErr').textContent='اختر التاريخ';return}if(!dated&&!(every>=1&&every<=365)){$('#vxErr').textContent='من يوم إلى 365 يوم';return}
 const o=dated?{id:id||uid(),name,date}:Object.assign({id:id||uid(),name,every},start?{start}:{}),L=(cfg.vax||[]).filter(x=>x.id!==o.id);L.push(o);const sb=e.target.querySelector('[type=submit]');if(sb&&sb.disabled)return;if(sb)sb.disabled=true;if(await saveCfg({vax:L})){backOr();toast('انحفظ')}else if(sb)sb.disabled=false}
function vaxForm(name){formSheet(null,'vaccine');setTimeout(()=>{const s=$('#fPen');if(s&&[...s.options].some(o=>o.value==='*')){s.value='*';s.dispatchEvent(new Event('change',{bubbles:true}))}const m=$('#x_med');if(m)m.value=name},50)}
/* صفحات المخزون والتطعيم (من الرئيسية) */
let subBack=null;const backOr=()=>{if(subBack){const f=subBack;f()}else closeSheet()};
const plusI='<span class="sicon"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>',chevI='<svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>';
function stockRows(){return (cfg.stock||[]).map(x=>{const L=stockLeft(x),pct=+x.qty>0?Math.min(100,Math.round(L.left/Math.max(+x.qty,L.left)*100)):0;return `<button class="row srow" data-stock="${esc(x.id)}">${sico('box')}<div class="grow"><div class="t">${esc(x.name)}</div><div class="s">باقي <b class="num">${fmt(L.left)}</b> ${esc(x.unit)}${L.days!=null?' · يكفي '+arN(L.days,'يوم','يومين','أيام','يوم'):''}</div><div class="stbar"><i style="width:${pct}%" class="${L.days!=null&&L.days<=2?'bad':L.days!=null&&L.days<=7?'warn':''}"></i></div></div>${L.days!=null&&L.days<=7?`<span class="chip ${L.days<=2?'bad':'warn'}">${L.left?'قرب يخلص':'خلص'}</span>`:''}${chevI}</button>`}).join('')}
function stockPage(){if(ISW())return;subBack=stockPage;sheetPen=null;
 openSheet(`<div class="shd"><h2>المخزون</h2>${X}</div><div class="card rows">${stockRows()||'<div class="row"><div class="grow"><div class="s">ما فيه أصناف للحين</div></div></div>'}
 <button class="row srow addw" data-stock="">${plusI}<div class="grow"><div class="t">إضافة صنف</div></div>${chevI}</button></div>
 <p class="foot">تكتب الموجود وكم تصرف باليوم، والتطبيق ينقصه كل يوم وينبهك قبل لا يخلص. ولما تسجّل مصروف بنفس الصنف، تنزيد الكمية لحالها.</p>`)}
let vxMon='';
function vaxPage(){subBack=vaxPage;sheetPen=null;const t0=today(),VX=(cfg.vax||[]).map(v=>({v,...vaxDue(v)}));
 const penV=TOP().map(p=>({p,v:penInfo(p).vac})).filter(x=>x.v);
 const due=[...VX.filter(x=>!x.done&&daysTo(x.due)<=0).map(x=>({d:x.due,name:x.v.name,go:x.v.name,s:!x.last&&!x.v.date&&!x.v.start?'ما تسجّل قبل':daysTo(x.due)<0?'متأخر '+arN(-daysTo(x.due),'يوم','يومين','أيام','يوم'):'اليوم'})),...penV.filter(x=>daysTo(x.v)<=0).map(x=>({d:x.v,name:'تطعيم',pen:x.p,s:daysTo(x.v)<0?'متأخر '+arN(-daysTo(x.v),'يوم','يومين','أيام','يوم'):'اليوم'}))].sort((a,b)=>a.d<b.d?-1:1);
 const up=[...VX.filter(x=>!x.done&&daysTo(x.due)>0).map(x=>({d:x.due,name:x.v.name,id:x.v.id})),...penV.filter(x=>daysTo(x.v)>0).map(x=>({d:x.v,name:'تطعيم',pen:x.p}))].sort((a,b)=>a.d<b.d?-1:1);
 const done=recs.filter(x=>x.type==='vaccine').sort((a,b)=>a.date<b.date?1:-1);
 const mo=vxMon||t0.slice(0,7),[Y,M]=mo.split('-').map(Number),first=new Date(Y,M-1,1),nd=new Date(Y,M,0).getDate(),off=first.getDay(),dayK=d=>mo+'-'+String(d).padStart(2,'0');
 const mark={};done.forEach(x=>{(mark[x.date]=mark[x.date]||{}).ok=1});[...due,...up].forEach(x=>{(mark[x.d]=mark[x.d]||{}).due=1});
 const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
 const cal=`<div class="card vcal"><div class="vch"><button type="button" class="ibtn" data-vxm="-1" aria-label="الشهر اللي قبل">›</button><b>${MN[M-1]} ${Y}</b><button type="button" class="ibtn" data-vxm="1" aria-label="الشهر الجاي">‹</button></div>
 <div class="vgrid">${['ح','ن','ث','ر','خ','ج','س'].map(d=>`<span class="vdn">${d}</span>`).join('')}${Array.from({length:off},()=>'<span></span>').join('')}${Array.from({length:nd},(_,i)=>{const k=dayK(i+1),m=mark[k]||{};return `<span class="vcd${k===t0?' td':''}${m.due?(k<t0&&!m.ok?' late':' due'):''}${m.ok?' ok':''}">${i+1}</span>`}).join('')}</div>
 <div class="vleg"><span><i class="ok"></i>انعطى</span><span><i class="due"></i>موعد</span><span><i class="late"></i>متأخر</span></div></div>`;
 const row=x=>`<button class="row" ${x.pen?`data-vxpen="${esc(x.pen)}"`:x.go?`data-vaxgo="${esc(x.go)}"`:x.id?`data-vax="${esc(x.id)}"`:''} style="width:100%;border:0;background:none;text-align:start;cursor:pointer">${sico('vac')}<div class="grow"><div class="t">${esc(x.name)}${x.pen?` · <span dir="ltr">${esc(x.pen)}</span>`:''}</div><div class="s">${x.s||esc(fd(x.d))+' · بعد '+arN(daysTo(x.d),'يوم','يومين','أيام','يوم')}</div></div>${x.s?'<span class="chip bad">موعده</span>':''}${chevI}</button>`;
 openSheet(`<div class="shd"><h2>التطعيم</h2>${X}</div>
 <div class="g2" style="margin-bottom:12px"><button class="btn" type="button" data-vaxgo="">${ico('vaccine')} سجّل تطعيم</button>${ISW()?'':`<button class="btn ghost" type="button" data-vax="">+ موعد أو جدول</button>`}</div>
 ${cal}
 ${due.length?`<div class="sec"><h2>موعده الحين</h2><div class="card rows">${due.map(row).join('')}</div></div>`:''}
 <div class="sec"><h2>القادم</h2><div class="card rows">${up.map(row).join('')||'<div class="row"><div class="grow"><div class="s">ما فيه مواعيد قادمة</div></div></div>'}</div></div>
 ${ISW()?'':`<div class="sec"><h2>الجدول</h2><div class="card rows">${(cfg.vax||[]).map(v=>{const D=vaxDue(v);return `<button class="row srow" data-vax="${esc(v.id)}">${sico('vac')}<div class="grow"><div class="t">${esc(v.name)}</div><div class="s">${v.date?'مرة · '+esc(fd(v.date))+(D.done?' · انعطى':''):'كل '+arN(+v.every,'يوم','يومين','أيام','يوم')+' · '+(D.last||v.start?'الجاي '+esc(fd(D.due)):'ما تسجّل قبل')}</div></div>${chevI}</button>`}).join('')}
 <button class="row srow addw" data-vax="">${plusI}<div class="grow"><div class="t">إضافة تطعيم</div><div class="s">يتكرر كل كم يوم، أو مرة بتاريخ</div></div>${chevI}</button></div></div>`}
 <div class="sec"><h2>اللي انعطى</h2><div class="card rows">${done.slice(0,15).map(x=>`<div class="row">${sico('vac')}<div class="grow"><div class="t">${esc(x.med||'تطعيم')} · <span dir="ltr">${esc(x.pen==='*'?'الكل':x.pen)}</span></div><div class="s">${esc(fd(x.date))}${x.next?' · القادم '+esc(fd(x.next)):''}</div></div></div>`).join('')||'<div class="row"><div class="grow"><div class="s">ما تسجّل تطعيم للحين</div></div></div>'}</div></div>`)}
/* ترتيب الأزواج بالإنتاج */
let rankDays=90;
function rankUnits(days){const from=addDays(today(),-days),by={};recs.forEach(x=>{if(x.date<from||!['egg','hatch'].includes(x.type))return;const o=by[x.pen]=by[x.pen]||{e:0,h:0};o[x.type==='egg'?'e':'h']+=+x.count||0});
 return leaves().map(p=>{const i=rawInfo(p);if(!i.pairs)return null;const o=by[p]||{e:0,h:0},P0=recs.filter(x=>x.pen===p&&(x.type==='pair'||x.type==='add')),first=P0.reduce((m,x)=>!m||x.date<m.date?x:m,null),age=first&&!isInit(first)?-daysTo(first.date):null;
  return {p,pairs:i.pairs,e:o.e,h:o.h,score:(o.h*2+o.e)/i.pairs,fresh:age!=null&&age<30,age}}).filter(Boolean).sort((a,b)=>b.score-a.score||b.h-a.h||penCmp(a.p,b.p))}
const rankRow=(x,n)=>`<button class="row rkr pen-go" data-p="${esc(x.p)}"><span class="rkn num">${fmt(n)}</span><span class="pill" dir="ltr">${esc(x.p)}</span><div class="grow"><div class="t">${x.h?fmt(x.h)+' فرخ':'ما فقست'}${x.e?' · '+fmt(x.e)+' بيض':''}</div><div class="s">${x.pairs>1?fmt(x.pairs)+' زوج':'زوج واحد'}${x.fresh?' · انضاف '+(x.age?'قبل '+arN(x.age,'يوم','يومين','أيام','يوم'):'اليوم'):''}</div></div>${!x.e&&!x.h&&!x.fresh?'<span class="chip bad">بدّلها؟</span>':''}</button>`;
function rankSheet(){const R=rankUnits(rankDays);
 openSheet(`<div class="shd"><h2>ترتيب الإنتاج</h2>${X}</div>
 <div class="seg rkd" role="group" aria-label="المدة">${[[30,'شهر'],[90,'٣ شهور'],[180,'٦ شهور']].map(([d,l])=>`<button data-rankd="${d}" class="${rankDays===d?'on':''}">${l}</button>`).join('')}</div>
 <p class="s" style="color:var(--mute);font-size:13px;margin:10px 2px">الترتيب بالفروخ اللي فقست والبيض لكل زوج${rankDays?' بآخر '+(rankDays===30?'شهر':rankDays===90?'٣ شهور':'٦ شهور'):''}. اللي تحت ما جابت شي، تستاهل تبدّلها أو تبيعها.</p>
 <div class="card rows">${R.length?R.map((x,n)=>rankRow(x,n+1)).join(''):'<div class="empty">ما فيه أزواج</div>'}</div>`)}
function rankCard(){const R=rankUnits(90);if(R.length<4)return '';const top=R.slice(0,3),low=R.filter(x=>!x.fresh).slice(-3).reverse();
 return `<div class="sec"><div class="sh"><h2>ترتيب الإنتاج</h2><span class="chip">آخر ٣ شهور</span></div><div class="card rkc">
 <div class="rkg"><div class="rkl">الأفضل</div>${top.map(x=>`<button class="chip pen-go good" data-p="${esc(x.p)}" dir="ltr">${esc(x.p)} · ${fmt(x.h)}</button>`).join('')}</div>
 <div class="rkg"><div class="rkl">الأضعف</div>${low.map(x=>`<button class="chip pen-go" data-p="${esc(x.p)}" dir="ltr">${esc(x.p)} · ${fmt(x.h)}</button>`).join('')}</div>
 <button class="btn ghost" data-rank>عرض الترتيب كامل</button></div></div>`}
/* ملصقات QR: كل عشة ومحكر لها ملصق، تصوّره بكاميرا الجوال وتنفتح صفحتها */
const qrUrl=p=>location.origin+location.pathname.replace(/index\.html$/,'')+'#p='+encodeURIComponent(p);
function qrSvg(t){const q=qrcode(0,'M');q.addData(t);q.make();return `<img src="${q.createDataURL(8,0)}" alt="" style="width:100%;height:100%;image-rendering:pixelated">`}
function qrSheet(){const T0=TOP();openSheet(`<div class="shd"><h2>ملصقات QR</h2>${X}</div><div class="wform">
 <p class="s" style="color:var(--mute);font-size:13.5px;margin:0 2px 12px">اطبعها والصق كل واحد على عشته أو محكره. العامل يصوّره بكاميرا الجوال وتنفتح صفحته على طول ويسجّل.</p>
 <div class="f"><label for="qrScope">أي عشش؟</label><select id="qrScope"><option value="">الكل (${fmt(PENS.length)} ملصق)</option>${T0.map(p=>{const n=1+kidsOf(p).length;return `<option value="${esc(p)}">${esc(p)} (${fmt(n)} ملصق)</option>`}).join('')}</select></div>
 <div class="ffoot"><button class="btn" data-qrgo>تجهيز الملف</button></div></div>`,true)}
async function makeQR(scope){const list=(scope?[scope,...kidsOf(scope)]:TOP().flatMap(p=>[p,...kidsOf(p)])),per=24,pages=[];
 for(let i=0;i<list.length;i+=per){const L=list.slice(i,i+per);
  pages.push(`<div style="width:794px;height:1123px;box-sizing:border-box;padding:34px 30px;font-family:Tajawal,sans-serif;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:170px;gap:10px">${L.map(p=>`<div style="border:1.5px dashed #c9bf9f;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px"><div style="width:104px;height:104px">${qrSvg(qrUrl(p))}</div><div dir="ltr" style="font-size:22px;font-weight:800;color:#2c371d;line-height:1">${esc(p)}</div><div style="font-size:11px;color:#9a957f;font-weight:700">أرياش</div></div>`).join('')}</div>`)}
 await pdfPages(pages,'Aryash-QR'+(scope?'-'+scope:'')+'.pdf','ملصقات QR',arN(list.length,'ملصق','ملصقين','ملصقات','ملصق'))}
/* يزيد أو ينقص صنف من المخزون (المصروف يزيده، وحذف المصروف يرجّعه) */
function stockAdj(id,q){const it=(cfg.stock||[]).find(x=>x.id===id);if(!it||!q)return;const L=stockLeft(it);return saveCfg({stock:cfg.stock.map(x=>x.id===id?{...x,qty:Math.max(0,Math.round((L.left+q)*10)/10),at:today()}:x)})}
function stockFor(cat){const c=(cat||'').trim();if(!c)return null;const L=cfg.stock||[];return L.find(x=>x.name===c)||L.find(x=>x.name.includes(c)||c.includes(x.name))||null}
function stkUI(){const b=$('#stkBox');if(!b)return;const it=stockFor(($('#x_cat')||{}).value);b.hidden=!it;if(it)$('#stkL').textContent='كم '+it.unit+' '+it.name+' اشتريت؟ (يزيد المخزون)'}
let qrOpen='';function qrCheck(){if(!qrOpen||!PENS.includes(qrOpen))return;const p=qrOpen;qrOpen='';setTimeout(()=>penSheet(p),60)}
function vSettings(){
 const chev='<svg class="chev" viewBox="0 0 24 24"><path d="m15 6-6 6 6 6"/></svg>';
 const step=(id,v,mn,mx)=>`<div class="stp"><button type="button" data-stp="${id}" data-d="1" aria-label="زيادة">+</button><input id="${id}" type="number" inputmode="numeric" min="${mn}" max="${mx}" value="${v}"><button type="button" data-stp="${id}" data-d="-1" aria-label="نقص">−</button></div>`;
 const DL=['ح','ن','ث','ر','خ','ج','س'];
 const doc=(f,t,d)=>{const n=sheetCols(f).filter(c=>c.on).length;return `<button class="row srow" data-docs="${f}">${sico('doc')}<div class="grow"><div class="t">${t}</div><div class="s">${d} · ${fmt(n)} ${n>10?'عمود':'أعمدة'}</div></div>${chev}</button>`};
 const pd=cfg.pullDays.length?[...cfg.pullDays].sort((a,b)=>a-b).map(d=>DAYS3[d][0]).join('، '):'';
 $('#v-settings').innerHTML=`<div class="sec"><h2>المزرعة</h2><div class="card rows">
 <div class="row own" style="flex-wrap:wrap">${sico('box')}<div class="grow"><div class="t">نظام الحظيرة</div><div class="s">يخفي الخيارات اللي ما تخصك</div></div><div class="seg sysg" role="group" aria-label="نظام الحظيرة">${[['pen','عشش'],['cage','محاكر'],['both','الاثنين']].map(([k,l])=>`<button type="button" data-sys="${k}" class="${SYS()===k?'on':''}" aria-pressed="${SYS()===k}">${l}</button>`).join('')}</div></div>
 <div class="row own">${sico('egg')}<div class="grow"><div class="t">مدة الحضانة</div><div class="s">يوم من البيض للفقس</div></div>${step('hd',cfg.hatchDays,10,30)}</div>
 <div class="row own">${sico('clock')}<div class="grow"><div class="t">عمر السحب</div><div class="s">يوم من الفقس لين يجهز</div></div>${step('pa',cfg.pullAge,14,45)}</div>
 <div class="row pdrow own">${sico('cal')}<div class="grow"><div class="t">أيام السحب</div><div class="s">${pd||'ما فيه أيام'}</div></div></div>
 <div class="dsel own">${[0,1,2,3,4,5,6].map(d=>`<button class="${cfg.pullDays.includes(d)?'pdon':''}" data-pday="${d}" aria-pressed="${cfg.pullDays.includes(d)}" aria-label="${DAYS3[d][0]}" title="${DAYS3[d][0]}">${DL[d]}</button>`).join('')}</div></div></div>
 <div class="sec"><h2>أوراق العمال</h2><div class="card rows">${doc('daily','ورقة المتابعة الأسبوعية','A4 عرضي')}${doc('pull','ورقة السحب','A4 طولي'+(pd?' · '+pd:''))}
 <button class="row srow" data-qr>${sico('qr')}<div class="grow"><div class="t">ملصقات QR</div><div class="s">ملصق لكل عشة ومحكر يفتح صفحتها</div></div>${chev}</button></div></div>
 ${ISW()?'':`<div class="sec"><h2>العمال</h2><div class="card rows">
 ${TEAM.map(m=>`<div class="row"><span class="avatar">${esc(m[0])}</span><div class="grow"><div class="t" dir="ltr" style="text-align:right">${esc(m)}</div></div><button class="link" data-rmw="${esc(m)}" style="color:var(--bad)">إزالة</button></div>`).join('')}
 <button class="row srow addw" data-addw><span class="sicon"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><div class="grow"><div class="t">إضافة عامل</div></div>${chev}</button></div><p class="foot">العامل يسجّل العشش بس، ما يحذف ولا يشوف المالية</p></div>`}
 <div class="sec"><h2>المظهر</h2><div class="seg mode">${[['auto','تلقائي'],['light','فاتح'],['dark','داكن']].map(([k,n])=>`<button data-mode="${k}" class="${(document.documentElement.dataset.mode||'auto')===k?'on':''}">${n}</button>`).join('')}</div></div>
 <div class="sec"><h2>البيانات والحساب</h2><div class="card rows">
 ${ISW()?'':`<button class="row srow" id="csv2">${sico('out')}<div class="grow"><div class="t">نسخ البيانات لإكسل</div><div class="s">كل السجلات بصيغة CSV</div></div>${chev}</button>`}
 ${ISW()||recs.length||!DEF_PENS.every(p=>PENS.includes(p))?'':'<div class="row">'+sico('seed')+'<div class="grow"><div class="t">الأعداد الأولية</div><div class="s">إضافة أزواج العشش A1–A20 (664 زوج)</div></div><button class="link" id="seed">إضافة</button></div>'}
 <div class="row acc"><span class="avatar">${esc((userEmail||'?')[0].toUpperCase())}</span><div class="grow"><div class="t" dir="ltr">${esc(userEmail)}</div><div class="s">${ISW()?'عامل':'المالك'}${FNAME?' · '+esc(FNAME):''}</div></div><button class="link" id="logout">خروج</button></div></div></div>
 <p class="vfoot">أرياش · نسخة <span dir="ltr">${APP_VER}</span> · ${fmt(recs.length)} سجل</p>`;
}
function workerSheet(){
 openSheet(`<div class="sh"><h3>إضافة عامل</h3></div><form id="wForm" class="wform" novalidate><p class="foot">اكتب إيميله وكلمة مرور يدخل فيها (٦ خانات أو أكثر)، وعطه رابط التطبيق</p>
 <input id="wEmail" type="email" dir="ltr" placeholder="worker@gmail.com" autocomplete="off">
 <input id="wPass" type="text" dir="ltr" placeholder="كلمة المرور" autocomplete="off">
 <div id="wErr"></div><button class="btn" id="wBtn">إضافة</button></form>`,true);setTimeout(()=>{const i=$('#wEmail');i&&i.focus()},350)}
const V={home:vHome,pens:vPens,log:vLog,money:vMoney,settings:vSettings};
function render(){setTimeout(applyRecurring,0);qrCheck();V[view]();if(!render.did&&typeof motion==='function'){render.did=1;motion($('#v-'+view))}if(sheetPen)penSheet(sheetPen,true);flashShow()}
/* تحديثات مباشرة: لا نعيد الرسم والمستخدم يكتب في الصفحة، نأجلها لين يخلص */
let renderLater=false;
function liveRender(){const a=document.activeElement;if(a&&a.matches&&a.matches('input,textarea,select')&&a.closest('#v-'+view)){renderLater=true;if(sheetPen)penSheet(sheetPen,true);return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(!renderLater)return;const a=document.activeElement;if(a&&a.matches&&a.matches('input,textarea,select')&&a.closest('#v-'+view))return;renderLater=false;render()},0));
/* كل تبويب يتذكر مكان النزول فيه مثل التطبيقات، ويدخل بحركة خفيفة */
const tabY={};
function go(v){if(v&&v.startsWith('p=')){qrOpen=decodeURIComponent(v.slice(2));try{history.replaceState(history.state,'','#pens')}catch(_){}v='pens'}closeMenu();if(!V[v]||(v==='money'&&ISW()))v='home';const prev=view;if(prev!==v)tabY[prev]=scrollY;view=v;document.body.dataset.view=v;
 for(const k in V)$('#v-'+k).hidden=k!==v;
 document.querySelectorAll('.nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
 V[v]();window.scrollTo(0,prev!==v?tabY[v]||0:0);document.body.classList.remove('fabhide');
 if(prev!==v||!motion.once){motion.once=1;motion($('#v-'+v));}navInd(0,prev!==v);if(typeof titles==='function')titles();if(qrOpen)qrCheck()}
/* حركة الصفحات: الأقسام تطلع وحدة ورا الثانية، الأرقام تعدّ، الأشرطة تكبر، واللي تحت يظهر مع النزول */
const RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
let revIO=null;
function motion(el){if(!el)return;clearTimeout(motion.t);document.querySelectorAll('section.vin').forEach(x=>x.classList.remove('vin'));void el.offsetWidth;if(RM())return;el.classList.add('vin');motion.t=setTimeout(()=>el.classList.remove('vin'),1400);
 const H=innerHeight;let i=0;for(const c of el.children){if(c.getBoundingClientRect().top<H)c.style.setProperty('--si',Math.min(i++,7))}
 el.querySelectorAll('.pgrid,.daybody').forEach(g=>{let j=0;for(const c of g.children){const t=c.getBoundingClientRect().top;if(t<H)c.style.setProperty('--si',Math.min(2+j++,9))}});
 countUp(el);reveal(el)}
function countUp(root,inSheet){const H=innerHeight;root.querySelectorAll('.num').forEach(e=>{if(e.closest('#bulk')||!inSheet&&e.closest('.sheet'))return;const t=e.textContent,raw=t.replace(/[\u2066\u2069,]/g,'').trim();if(!/^\d+(\.\d+)?$/.test(raw))return;const v=+raw;if(v<3)return;const r=e.getBoundingClientRect();if(!r.width||r.top>H)return;
 const dec=(raw.split('.')[1]||'').length,iso=t.includes('\u2066'),t0=performance.now(),D=Math.min(900,450+v.toString().length*60);
 const f=n=>{const s=n.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});return iso?'\u2066'+s+'\u2069':s};
 e.style.minWidth=r.width+'px';e.style.display=getComputedStyle(e).display==='inline'?'inline-block':'';
 const step=now=>{if(!e.isConnected)return;const k=Math.min(1,(now-t0)/D),q=1-Math.pow(1-k,3);if(k<1){e.textContent=f(v*q);requestAnimationFrame(step)}else{e.textContent=t;e.style.minWidth='';e.style.display=''}};
 e.textContent=f(0);requestAnimationFrame(step)})}
function reveal(root){if(!('IntersectionObserver' in window))return;if(revIO)revIO.disconnect();document.querySelectorAll('.sr').forEach(e=>e.classList.remove('sr'));
 revIO=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('srin');x.target.classList.remove('sr');revIO.unobserve(x.target)}}),{rootMargin:'0px 0px -6% 0px'});
 const H=innerHeight;root.querySelectorAll(':scope>.sec,:scope>.card,:scope>.dayb,:scope>.daybody,.pgrid>*,.sec>.card').forEach(e=>{if(e.getBoundingClientRect().top>H){e.classList.add('sr');revIO.observe(e)}})}
/* شريط التنقل: علامة التبويب المختار تنزلق بين الأزرار */
const navEl=$('#nav'),navI=document.createElement('i');navI.className='nav-ind';navI.setAttribute('aria-hidden','true');navEl.prepend(navI);
/* اهتزاز خفيف: أندرويد بـ vibrate، وآيفون (سفاري 18+) بمفتاح switch مخفي يطلق اهتزاز النظام — داخل لمسة المستخدم فقط */
const HAP=(()=>{try{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.append(i);l.setAttribute('aria-hidden','true');l.style.cssText='position:fixed;left:-99px;top:0;width:1px;height:1px;opacity:0;pointer-events:none';document.body.append(l);return l}catch(_){return null}})();
function haptic(ms){try{if(navigator.vibrate&&navigator.vibrate(ms||8))return}catch(_){}try{HAP&&HAP.click()}catch(_){}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('#nav a');if(a&&!a.classList.contains('on'))haptic(8)},true)
/* العدسة: أي أيقونة تمر تحت الفقاعة وهي تنتقل تكبر وتتلون، مثل زجاج أبل */
function navLens(){const its=[...navEl.querySelectorAll('a')],t0=performance.now();const st=()=>{const r=navI.getBoundingClientRect(),end=performance.now()-t0>460;its.forEach(a=>{const q=a.getBoundingClientRect(),c=q.left+q.width/2;a.classList.toggle('lz',!end&&!a.classList.contains('on')&&c>r.left+10&&c<r.right-10)});if(!end)requestAnimationFrame(st)};requestAnimationFrame(st)}
function fabPos(){const h=navEl.querySelector('a[data-v=home]');if(!h||!h.offsetWidth)return;const r=h.getBoundingClientRect();document.body.style.setProperty('--fabx',(r.left+r.width/2)+'px')}
function navInd(still,moved){fabPos();const a=navEl.querySelector('a.on');if(!a||!a.offsetWidth){navI.style.opacity='0';return}
 if(still)navI.classList.add('still');navI.style.opacity='';const W=Math.min(84,a.offsetWidth+20),H=a.offsetHeight,x=Math.max(3,Math.min(navEl.clientWidth-W-3,a.offsetLeft-(W-a.offsetWidth)/2));navI.style.width=W+'px';navI.style.height=H+'px';navI.style.transform=`translate(${x}px,${a.offsetTop}px)`;
 if(still){void navI.offsetWidth;navI.classList.remove('still')}
 else if(moved&&navI.animate&&!RM()){const dk=matchMedia('(prefers-color-scheme:dark)').matches&&document.documentElement.dataset.mode!=='light'||document.documentElement.dataset.mode==='dark',g=dk?'radial-gradient(120% 90% at 50% 15%,#ffffff40,#ffffff14 60%,#ffffff26)':'radial-gradient(120% 90% at 50% 15%,#fffffff2,#ffffffb8 60%,#f3eee4e6)',bs=dk?'0 10px 26px -6px #000d,inset 0 0 0 1.5px #ffffff55,inset 0 2px 3px #ffffff40,inset 0 -3px 8px #00000040':'0 12px 28px -8px #2c371d66,inset 0 0 0 1.5px #fff,inset 0 -3px 8px #b9ae9466,inset 0 2px 2px #fff';navI.animate([{scale:'1 1'},{scale:'1.14 1.18',background:g,boxShadow:bs,offset:.25},{scale:'1.1 1.14',background:g,boxShadow:bs,offset:.6},{scale:'1 1'}],{duration:420,easing:'cubic-bezier(.3,.7,.4,1)'});navLens()}}
if(window.ResizeObserver){const ro=new ResizeObserver(()=>navInd(true));ro.observe(navEl);navEl.querySelectorAll('a').forEach(a=>ro.observe(a))}addEventListener('resize',()=>navInd(true));if(document.fonts)document.fonts.ready.then(()=>navInd(true));
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
/* التبويبات ما تنحسب خطوات رجوع (مثل التطبيقات): السحب للرجوع والزر يسكّرون الصفحات الداخلية بس */
function tab(v){if(location.hash!=='#'+v)try{history.replaceState(history.state,'','#'+v)}catch(_){}go(v)}
/* زر الإضافة يختفي مع النزول ويرجع مع الطلوع أو عند آخر الصفحة */
{let lastY=0;addEventListener('scroll',()=>{const y=scrollY,end=innerHeight+y>=document.documentElement.scrollHeight-4,b=document.body.classList;if(y<60||y<lastY-6||end)b.remove('fabhide');else if(y>lastY+6)b.add('fabhide');lastY=y},{passive:true})}


/* sheets */
const bg=$('#sheetBg'),sh=$('#sheet');let sheetPen=null,formType='egg',lastFocus=null;
const X='<button class="x" data-close aria-label="إغلاق"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
let lockY=null;
/* آيفون: في وضع التطبيق (من الشاشة الرئيسية) أحياناً تطلع مساحة فاضية تحت الشريط — نعوّضها */
function fixGap(){const sa=matchMedia('(display-mode: standalone)').matches||navigator.standalone;let g=0;
 if(sa){const H=Math.max(screen.height,screen.width)===Math.max(innerHeight,innerWidth)?0:(innerWidth<innerHeight?screen.height:screen.width)-innerHeight;if(g=Math.max(0,Math.min(140,H)),g<4)g=0}
 const d=document.documentElement.style;d.setProperty('--vgap','0px');d.setProperty('--vpad','14px')} /* القياس غير موثوق على آيفون، الشريط العائم يكفي */
fixGap();addEventListener('resize',fixGap);addEventListener('orientationchange',()=>setTimeout(fixGap,300));addEventListener('pageshow',fixGap);document.addEventListener('visibilitychange',()=>setTimeout(fixGap,100));addEventListener('scroll',()=>{clearTimeout(fixGap.t);fixGap.t=setTimeout(fixGap,120)},{passive:true});
const PAGED=()=>matchMedia('(max-width:699px)').matches;
function lockScroll(fixed){if(lockY!==null)return;lockY=window.scrollY;
 if(PAGED()&&!fixed){document.body.classList.add('paged');window.scrollTo(0,0);return}
 const b=document.body.style;b.position='fixed';b.top=(-lockY)+'px';b.left='0';b.right='0';b.width='100%';b.overflow='hidden'}
function unlockScroll(){if(lockY===null)return;const y=lockY;lockY=null;
 if(document.body.classList.contains('paged')){document.body.classList.remove('paged');window.scrollTo(0,y);return}
 const b=document.body.style;b.position=b.top=b.left=b.right=b.width=b.overflow='';window.scrollTo(0,y)}
addEventListener('resize',()=>{if(lockY===null||bg.classList.contains('half'))return;const want=PAGED(),is=document.body.classList.contains('paged');if(want===is)return;const y=lockY,b=document.body.style;
 if(is){document.body.classList.remove('paged');b.position='fixed';b.top=(-y)+'px';b.left='0';b.right='0';b.width='100%';b.overflow='hidden'}
 else{b.position=b.top=b.left=b.right=b.width=b.overflow='';document.body.classList.add('paged');scrollTo(0,0)}});
const SBAR='<div class="sbar"><button class="back" data-close aria-label="رجوع"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>رجوع</button><span class="sb-t"></span><span class="sb-logo">أرياش</span></div><div class="grab"></div>';
/* كل صفحة تنفتح تاخذ خطوة في سجل المتصفح، عشان السحب من الطرف أو زر الرجوع يسكّرها بدل ما يغيّر الصفحة اللي تحتها */
let pendBack=null,ignorePop=false;const hasSheetState=()=>!!(history.state&&history.state.sheet);
/* على الجوال: الصفحات تنفتح صفحة كاملة، والتسجيل (half) يطلع ورقة من تحت فوق الصفحة اللي أنت فيها */
const under=$('#under');
function clearUnder(){if(!under||under.hidden)return false;under.hidden=true;under.innerHTML='';return true}
function sbarTitle(){const h=sh.querySelector('.shd h2'),t=sh.querySelector('.sb-t');if(t)t.textContent=h?h.textContent.trim():'';bg.classList.remove('titled')}
function openSheet(html,half){const was=bg.classList.contains('on'),wasHalf=bg.classList.contains('half'),paged=()=>document.body.classList.contains('paged');if(!was)lastFocus=document.activeElement;
 if(pendBack){clearTimeout(pendBack);pendBack=null}else if(!was&&!hasSheetState()){try{history.pushState({sheet:1},'')}catch(_){}}
 sh.style.transform=sh.style.transition='';
 if(half&&PAGED()){
  if(was&&!wasHalf&&paged()&&under){under.innerHTML=sh.innerHTML;under.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));under.classList.toggle('titled',bg.classList.contains('titled'));under.hidden=false}
  sh.classList.remove('noanim');sh.style.maxHeight=sh.style.minHeight='';bg.classList.remove('big');sh.innerHTML=SBAR+html;sh.scrollTop=0;bg.classList.add('on','half');if(!was)lockScroll(true);return}
 const wy=scrollY,back=wasHalf&&clearUnder();bg.classList.remove('half');
 if(wasHalf&&was&&!paged()&&PAGED()){unlockScroll();lockScroll()}
 sh.classList.toggle('noanim',back);sh.innerHTML=SBAR+html;sh.scrollTop=0;sh.scrollLeft=0;bg.classList.add('on');lockScroll();sbarTitle();if(paged())scrollTo(0,back?wy:0)}
let backLP=false;{let lt=null;const clr=()=>{clearTimeout(lt);lt=null};
 sh.addEventListener('pointerdown',e=>{const bk=e.target.closest('.sbar .back');if(!bk)return;clr();lt=setTimeout(()=>{lt=null;backLP=true;haptic(10);bk.classList.add('pop');setTimeout(()=>bk.classList.remove('pop'),220);
  const on=document.querySelector('#nav a.on'),nm=on?on.textContent.trim():'الرئيسية',m=document.createElement('div');m.className='bmenu';m.innerHTML='<button type="button">'+nm+'</button>';bk.parentNode.appendChild(m)},450)});
 ['pointerup','pointercancel','pointerleave'].forEach(k=>sh.addEventListener(k,clr));sh.addEventListener('contextmenu',e=>{if(e.target.closest('.sbar .back'))e.preventDefault()})}
function sheetDismiss(){const c=sh.querySelector('[data-close]');if(c)c.click()}
/* اللمس مثل التطبيقات: الورقة تنسحب لتحت وتتسكّر، والصفحة تنسحب من طرف الشاشة (اليمين) وترجع */
let drag=null;
const glide=(el,tf,ms,done)=>{el.style.transition=`transform ${ms}ms cubic-bezier(.2,.8,.2,1)`;el.style.transform=tf;setTimeout(()=>{el.style.transition='';if(done)done();else el.style.transform=''},ms)};
document.addEventListener('touchstart',e=>{drag=null;if(!bg.classList.contains('on')||e.touches.length>1)return;const t=e.touches[0];
 if(bg.classList.contains('half')){if(!sh.contains(e.target)||(sh.scrollTop>0&&!e.target.closest('.grab,.shd')))return;drag={k:'v',x:t.clientX,y:t.clientY,t:Date.now(),d:0,on:false};return}
 if(document.body.classList.contains('paged')&&innerWidth-t.clientX<26)drag={k:'h',x:t.clientX,y:t.clientY,t:Date.now(),d:0,on:false}},{passive:true});
document.addEventListener('touchmove',e=>{if(!drag)return;const t=e.touches[0],dx=drag.x-t.clientX,dy=t.clientY-drag.y,d=drag.k==='v'?dy:dx,o=drag.k==='v'?Math.abs(dx):Math.abs(dy);
 if(!drag.on){if(o>Math.abs(d)&&o>6){drag=null;return}
  if(d<-4){if(drag.k!=='v'||bg.classList.contains('big')||sh.scrollHeight<=sh.clientHeight+4){drag=null;return}drag.up=true;drag.h0=sh.offsetHeight}else if(d<8)return;
  drag.on=true;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}
 if(e.cancelable)e.preventDefault();
 if(drag.up){drag.d=Math.max(0,-d);sh.style.transition='none';sh.style.maxHeight=Math.min(innerHeight,drag.h0+drag.d)+'px';return}
 drag.d=Math.max(0,d);sh.style.transition='none';sh.style.transform=drag.k==='v'?`translateY(${drag.d}px)`:`translateX(${-drag.d}px)`},{passive:false});
function dragEnd(cancel){if(!drag)return;const g=drag;drag=null;if(!g.on)return;const v=g.d/Math.max(1,Date.now()-g.t),far=g.k==='v'?sh.offsetHeight:innerWidth;
 if(g.up){sh.style.transition='';if(!cancel&&(g.d>50||v>.4))bg.classList.add('big');requestAnimationFrame(()=>{sh.style.maxHeight=''});return}
 if(g.k==='v'&&bg.classList.contains('big')&&!cancel&&g.d<far*.55&&(g.d>far*.15||v>.5)){bg.classList.remove('big');glide(sh,'',260);return}
 if(!cancel&&(g.d>far*.3||v>.55&&g.d>30))glide(sh,g.k==='v'?`translateY(${far}px)`:`translateX(${-far}px)`,180,()=>{sh.style.transform='';sheetDismiss()});else glide(sh,'',200)}
document.addEventListener('touchend',()=>dragEnd(false));document.addEventListener('touchcancel',()=>dragEnd(true));
bg.addEventListener('touchmove',e=>{if(bg.classList.contains('half')&&!sh.contains(e.target)&&e.cancelable)e.preventDefault()},{passive:false});
/* العنوان الكبير يصغر ويدخل الشريط مع النزول */
const topBar=$('.top');
function titles(){if(bg.classList.contains('on')){if(bg.classList.contains('half'))return;const h=sh.querySelector('.shd h2'),b=sh.querySelector('.sbar');if(h&&b)bg.classList.toggle('titled',h.getBoundingClientRect().bottom<b.getBoundingClientRect().bottom+2);return}
 const h=view==='home'?null:$('#v-'+view+' h2'),on=!!h&&h.getBoundingClientRect().bottom<topBar.getBoundingClientRect().bottom+2;
 if(on){const a=$('.nav a[data-v='+view+']');$('#tt').textContent=a?a.textContent.trim():h.textContent.trim()}document.body.classList.toggle('ttl',on)}
addEventListener('scroll',titles,{passive:true});sh.addEventListener('scroll',titles,{passive:true});
sh.addEventListener('scroll',()=>{if(bg.classList.contains('half')&&!bg.classList.contains('big')&&sh.scrollTop>6&&!drag)bg.classList.add('big')},{passive:true});
const topH=()=>document.documentElement.style.setProperty('--toph',topBar.offsetHeight+'px');topH();addEventListener('resize',topH);
function hideSheet(){formParent=null;clearUnder();bg.classList.remove('half','titled','big');sh.style.maxHeight=sh.style.minHeight='';sh.classList.remove('noanim');sh.style.transform=sh.style.transition='';if(bg.classList.contains('on')&&document.body.classList.contains('paged')){const a=$('main');if(a){a.classList.remove('pop');void a.offsetWidth;a.classList.add('pop')}}bg.classList.remove('on');sheetPen=null;unlockScroll();lastFocus&&lastFocus.focus&&lastFocus.focus()}
function closeSheet(){subBack=null;hideSheet();if(hasSheetState()&&!pendBack)pendBack=setTimeout(()=>{pendBack=null;if(!bg.classList.contains('on')&&hasSheetState()){ignorePop=true;history.back()}},0)}
addEventListener('popstate',()=>{closeMenu();if(ignorePop){ignorePop=false;return}if(bg.classList.contains('on')&&formParent&&$('#form')){const p=formParent;formParent=null;try{history.pushState({sheet:1},'')}catch(_){}penSheet(p);return}if(bg.classList.contains('on')){if(pendBack){clearTimeout(pendBack);pendBack=null}closeMenu&&closeMenu();hideSheet()}})
function penSheet(p,keep){sheetPen=p;const i=penInfo(p);
 const html=`<div class="shd"><h2>${unitN(p)} <span dir="ltr">${p}</span></h2><div style="display:flex;align-items:center;gap:8px"><button class="ibtn own pedit" data-editpen="${p}" aria-label="تعديل العشة"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg></button>${X}</div></div>
 ${(()=>{const f=INFO[p],pr=isKid(p)?INFO[parentOf(p)]:null,b=f&&f.breed||pr&&pr.breed||'',d=f&&f.desc||'';return b||d?`<div class="pdesc">${b?`<span class="brd big">${esc(b)}</span>`:''}${d?`<span class="dsc">${esc(d)}</span>`:''}</div>`:ISW()||isKid(p)?'':`<button class="pdesc add own" data-editpen="${p}"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>النوع والوصف</button>`})()}
 <div class="sum penb psum"><span><b class="num">${fmt(i.pairs)}</b> زوج</span><span><b class="num">${fmt(i.birds)}</b> طير</span><span><b class="num" style="color:var(--chk)">${fmt(i.chicks)}</b> فرخ</span><span><b class="num" style="color:var(--vio)">${fmt(i.eggN)}</b> بيض</span></div>
 ${(()=>{const x=[];if(i.ready)x.push(['var(--warn)',fmt(i.ready)+' جاهز للسحب']);if(i.eggs[0]){const late=i.eggs.some(e=>e.late);x.push(late?['var(--bad)','بيض متأخر']:['var(--vio)','الفقس '+rel(i.eggs[0].due)+' · '+fd(i.eggs[0].due)])}if(i.vac)x.push([daysTo(i.vac)<0?'var(--bad)':'var(--chk)','التطعيم '+rel(i.vac)]);return x.length?`<div class="pinfo">${x.map(([c,t])=>`<span style="--sc:${c}"><i></i>${esc(t)}</span>`).join('')}</div>`:''})()}
 <div class="qp" role="group" aria-label="تسجيل"><button data-inv="${p}" style="--tc:var(--olive)">${ico('inv')}<span>جرد</span></button>${['egg','hatch','pull','death','sale','vaccine','pair'].filter(t=>!ISW()||!OWN_T.includes(t)).map(t=>`<button data-quick="${t}" style="--tc:${TC[t]}">${ico(t)}<span>${T[t].n}</span></button>`).join('')}</div>
 ${i.kids?`<div class="sh"><h3>المحاكر <span class="chip">${fmt(i.kids.length)}</span></h3></div><div class="cgrid k5" style="margin-bottom:14px">${i.kids.map((c,k)=>{const st=cageStatus(i.kidInfo[k]);return `${cageCell(c,(c.slice(p.length+1)))}`}).join('')}</div>`:''}
 <h3 style="margin:0 4px 4px">السجل</h3>${grouped(i.r,!!i.kids,'pen:'+p)}`;
 if(keep&&bg.classList.contains('on')&&sh.querySelector('.qp')){const st=sh.scrollTop,wy=scrollY;sh.innerHTML=SBAR+html;sbarTitle();sh.scrollTop=st;if(document.body.classList.contains('paged'))scrollTo(0,wy)}else{openSheet(html);sheetMotion()}flashShow()}
const TC={egg:'var(--vio)',hatch:'var(--chk)',pull:'var(--warn)',death:'var(--bad)',sale:'var(--gold)',vaccine:'var(--pri)',pair:'var(--olive)',expense:'var(--mute)',add:'var(--olive)'};
/* حركة داخل صفحة العشة: الأقسام والمحاكر تطلع ورا بعض، والأرقام تعدّ */
function sheetMotion(){if(RM())return;const s=sh;s.classList.remove('smo');void s.offsetWidth;s.classList.add('smo');let i=0;for(const c of s.children){if(!c.classList.contains('sbar'))c.style.setProperty('--si',Math.min(i++,8))}
 s.querySelectorAll('.cgrid').forEach(g=>{[...g.children].forEach((c,j)=>c.style.setProperty('--ci',Math.min(j,24)))});countUp(s,true);setTimeout(()=>s.classList.remove('smo'),1400)}
let editRec=null;
const BULK_T=['vaccine','expense'];
function penOpts(){const sel=$('#fPen');if(!sel)return;const cur=sel.value,bulk=BULK_T.includes(formType)&&!editRec;
 const G=groupsOf(TOP()),U=hasCages()?'وحدة':'عشة';
 const ownOpen=p=>{const o=rawInfo(p);return o.eggs.length>0||o.chicks>0},extra=editRec&&editRec.pen!=='عام'&&!PENS.includes(editRec.pen)?`<option>${esc(editRec.pen)}</option>`:'';
 sel.innerHTML=(bulk?`<optgroup label="تسجيل للجميع"><option value="*">الكل (${fmt(TOP().length)} ${U})</option>${G.length>1?G.map(g=>`<option value="*:${g.k}">كل ${KINDS[g.k]==='cage'?'محاكر':'عشش'} ${g.k} (${fmt(g.pens.length)})</option>`).join(''):''}</optgroup><optgroup label="وحدة">`:'')+TOP().map(p=>{const k=kidsOf(p);return k.length?`${BULK_T.includes(formType)||ownOpen(p)||(editRec&&editRec.pen===p)?`<option>${p}</option>`:''}</optgroup><optgroup label="محاكر ${p}">${k.map(c=>`<option>${c}</option>`).join('')}</optgroup><optgroup label="${bulk?'وحدة':'—'}">`:`<option>${p}</option>`}).join('')+'<option value="عام">عام</option>'+extra+(bulk?'</optgroup>':'');
 const has=v=>[...sel.options].some(o=>o.value===v),fb=formPen&&has(formPen)?formPen:formPen&&kidsOf(formPen).length?kidsOf(formPen)[0]:(formType==='expense'?'عام':(PENS.includes(lastPen())||leaves().includes(lastPen())?lastPen():leaves()[0]));
 if(editRec&&has(editRec.pen))sel.value=editRec.pen;else if(has(cur))sel.value=cur;else sel.value=fb;syncPick();bulkHint()}
const bulkTargets=v=>{const all=v==='*'?TOP():TOP().filter(p=>penGroup(p)===v.slice(2));const occ=all.filter(p=>penInfo(p).pairs>0);return {all,occ,tg:occ.length?occ:all}};
function bestKid(p){const ks=kidsOf(p).filter(c=>[...$('#fPen').options].some(o=>o.value===c));if(!ks.length)return p;
 const self=[...$('#fPen').options].some(o=>o.value===p),own=rawInfo(p);if(self&&((formType==='pull'&&own.chicks>0)||(formType==='hatch'&&own.eggs.length)))return p;
 if(formType==='pull')return ks.find(c=>penInfo(c).ready>0)||ks.find(c=>penInfo(c).chicks>0)||ks[0];
 if(formType==='hatch')return ks.find(c=>penInfo(c).eggs.length)||ks[0];
 if(formType==='egg')return ks.find(c=>penInfo(c).pairs>0&&!penInfo(c).eggs.length&&!penInfo(c).chicks)||ks[0];
 return ks[0]}
let kidMulti=[];const MULTI_T=['egg','hatch','pull','death','vaccine'];
function syncPick(){const sel=$('#fPen'),top=$('#fTop'),kp=$('#kidPick');if(!sel||!top)return;
 const has=v=>[...sel.options].some(o=>o.value===v),opts=[];
 [...sel.options].forEach(o=>{const v=o.value;if(isKid(v)){const pr=parentOf(v);if(!opts.some(x=>x.v===pr))opts.push({v:pr,t:pr+' · محاكر'})}else if(!opts.some(x=>x.v===v))opts.push({v,t:o.text+(kidsOf(v).length?' · محاكر':'')})});
 top.innerHTML=opts.map(x=>`<option value="${esc(x.v)}">${esc(x.t)}</option>`).join('');
 const v=sel.value,tv=isKid(v)?parentOf(v):v;top.value=tv;
 const ks=kidsOf(tv).filter(has);
 kidMulti=kidMulti.filter(c=>ks.includes(c));if(kidMulti.length<2)kidMulti=[];
 if(!ks.length){kp.innerHTML='';return}
 if(!MULTI_T.includes(formType))kidMulti=[];
 const S=new Set(kidMulti.length?kidMulti:[v]),multi=!editRec&&MULTI_T.includes(formType),ready=ks.filter(c=>penInfo(c).ready>0);
 kp.innerHTML=`<div class="f"><div class="klh"><label>${multi?'المحاكر':'المحكر'}</label>${multi?`${formType==='pull'&&ready.length?`<button type="button" class="link" data-kready="${tv}">الجاهزة (${fmt(ready.length)})</button>`:''}${S.size>1?`<button type="button" class="link" data-knone="${ks[0]}" style="color:var(--mute)">مسح</button>`:`<button type="button" class="link" data-kall="${tv}">الكل</button>`}`:''}</div>
 <div class="kgrid">${has(tv)?`<button type="button" class="kp all${S.has(tv)?' on':''}" data-kp="${tv}"><b>${BULK_T.includes(formType)?'الكل':'العشة'}</b><span>${BULK_T.includes(formType)?'العشة كاملة':'نفسها'}</span></button>`:''}${ks.map(c=>{const i=penInfo(c),st=cageStatus(i),late=i.eggs.some(e=>e.late),tag=(i.chicks||i.ready)&&i.eggN?fmt(i.ready||i.chicks)+(i.ready?'ج':'ف')+' · '+fmt(i.eggN)+'ب':(i.ready?fmt(i.ready)+' جاهز':i.chicks?fmt(i.chicks)+' فرخ':late?'متأخر':i.eggN?fmt(i.eggN)+' بيض':!i.pairs?'فاضي':st.k==='idle'?'متوقف':'زوج');
  const dim=formType==='egg'?i.eggN>0||!i.pairs:formType==='hatch'?!i.eggN:formType==='pull'?!(i.ready||i.chicks):false,due=formType==='hatch'&&i.eggs.some(e=>daysTo(e.due)<=0)||formType==='pull'&&i.ready>0;
  const sc=st.k==='pair'||!st.k?'var(--mute)':st.c;return `<button type="button" class="kp${S.has(c)?' on':''}${dim?' dim':''}${due?' due':''}${sc!=='var(--mute)'?' hot':''}" style="--sc:${sc}" data-kp="${c}"><b dir="ltr">${c.slice(tv.length+1)}</b><span><i style="background:${st.k==='pair'||!st.k?'var(--mute)':st.c}"></i>${esc(tag||'—')}</span></button>`}).join('')}</div>
 </div>`;fSum()}
function bulkHint(){fSum();const sel=$('#fPen'),h=$('#bulkHint');if(!sel||!h)return;const v=sel.value;
 if(!v.startsWith('*')){h.style.display='none';return}
 const b=bulkTargets(v),n=b.tg.length,skip=b.all.length-n;h.style.display='';
 h.textContent=(formType==='expense'?'المبلغ بيتقسم بالتساوي على '+fmt(n)+' وحدة فيها أزواج، وكل وحدة يصير لها سجل بحصتها.':'بينسجل التطعيم لـ '+fmt(n)+' وحدة فيها أزواج، كل وحدة في سجلها.')+(skip?' (الفاضية '+fmt(skip)+' ما تنحسب)':'')}
let formPen=null;
let formParent=null;
function formSheet(pen,type,rec){if(ISW()&&rec)return;const focus=!rec&&!!type&&!!pen&&bg.classList.contains('on')&&!!sheetPen;kidMulti=[];formParent=bg.classList.contains('on')&&sheetPen?sheetPen:null;sheetPen=null;formPen=pen||null;editRec=rec||null;formType=(rec&&rec.type)||type||formType;if(ISW()&&OWN_T.includes(formType))formType='egg';
 openSheet(`<div class="shd"><h2>${rec?'تعديل السجل':focus?'تسجيل '+T[formType].n:'تسجيل جديد'}</h2>${X}</div><form id="form" novalidate${focus?' class="focus"':''}>
 ${focus?`<div class="fhd" style="--tc:${TC[formType]}"><span class="fic">${ico(formType)}</span><span class="fwh"><b>${T[formType].n}</b><small>${unitN(pen)} <span dir="ltr">${esc(pen)}</span></small></span><button type="button" class="link" data-unfocus>تغيير</button></div>`:''}
 <div class="f ftypes"><label>النوع</label><div class="types t4 tpill">${Object.entries(T).filter(([k])=>(!ISW()||!OWN_T.includes(k))&&(k!=='add'||formType==='add')&&k!=='adj').map(([k,v])=>`<button type="button" data-type="${k}" class="${k===formType?'on':''}" style="--tc:${TC[k]||'var(--pri)'}">${ico(k)}<span>${v.n}</span></button>`).join('')}${editRec?'':`<button type="button" data-invform style="--tc:var(--olive)">${ico('inv')}<span>جرد</span></button>`}</div></div>
 <div class="g2 ftop"><div class="f fpen"><label for="fTop">العشة</label><select id="fTop"></select><select id="fPen" hidden aria-hidden="true">${PENS.map(p=>`<option>${p}</option>`).join('')}<option value="عام">عام</option>${rec&&rec.pen!=='عام'&&!PENS.includes(rec.pen)?`<option>${esc(rec.pen)}</option>`:''}</select></div>
 <div class="f"><label for="fDate">التاريخ</label><input id="fDate" type="date" value="${rec?esc(rec.date||today()):today()}" max="${today()}"></div></div>
 <div class="dq"><button type="button" data-dq="0">اليوم</button><button type="button" data-dq="1">أمس</button></div>
 <div id="kidPick"></div>
 <p id="bulkHint" style="display:none;color:var(--pri);font-size:13px;font-weight:600;margin:-4px 4px 12px"></p>
 <div id="fields"></div>
 <div class="f"><label for="fNote">ملاحظة</label><input id="fNote" placeholder="اختياري"></div>
 <div class="ffoot"><div class="fwarn" id="fWarn" hidden></div><div class="fsum" id="fSum"></div><div class="err" id="err"></div><button class="btn" type="submit">${rec?'حفظ التعديل':'حفظ'}</button></div></form>`,true);
 penOpts();{const want=rec?rec.pen:pen&&(PENS.includes(pen)||pen==='عام')?pen:(formType==='expense'?'عام':(PENS.includes(lastPen())||leaves().includes(lastPen())?lastPen():leaves()[0])),sel=$('#fPen');if([...sel.options].some(o=>o.value===want))sel.value=want;else if(!rec&&kidsOf(want).length)sel.value=bestKid(want)}syncPick();bulkHint();drawFields();if(rec)fillRec(rec);dqSync();fSum();if(focus&&isKid(pen)){const f=$('#form');if(f)f.classList.add('one')}
}
const FU={egg:'بيض',hatch:'فرخ',pull:'فرخ',death:'طير',sale:'طير',pair:'زوج',add:'طير'};
const invd=p=>{if(!p)return false;const top=isKid(p)?parentOf(p):p;return [top,...kidsOf(top)].some(u=>recsOf(u).some(x=>x.inv))};
function fWarn(){const w=$('#fWarn');if(!w)return;const p=($('#fPen')||{}).value||'',on=!editRec&&(formType==='egg'||formType==='hatch')&&invd(p);w.hidden=!on;if(on)w.innerHTML=`<b>${unitN(isKid(p)?parentOf(p):p)} <span dir="ltr">${esc(isKid(p)?parentOf(p):p)}</span> تنجرد</b> الجرد يحسب ${formType==='egg'?'البيض':'الفقس'} لحاله. سجّل هنا للتصحيح بس، لا تكرر اللي بينكتب بالجرد.`}
function fSum(){fWarn();const o=$('#fSum');if(!o)return;const c=$('#x_count'),n=c?toNum(c.value):0,k=kidMulti.length>1?kidMulti.length:1,u=FU[formType];
 if(!c||!u||!(n>0)){o.textContent=kidMulti.length>1?fmt(kidMulti.length)+' محكر مختار':'';return}
 o.innerHTML=k>1?`<b class="num">${fmt(n)}</b> ${u} × <b class="num">${fmt(k)}</b> محكر = <b class="num">${fmt(n*k)}</b> ${u}`:`<b class="num">${fmt(n)}</b> ${u} · <span dir="ltr">${esc(($('#fPen')||{}).value||'')}</span>`}
function cqSync(){const c=$('#x_count');if(!c)return;const v=c.value.trim(),q=['1','2','3','4'].includes(v),o=$('#x_cnto');sh.querySelectorAll('[data-cq]').forEach(b=>b.classList.toggle('on',b.dataset.cq===v));if(o&&document.activeElement!==o)o.value=q?'':v;if(o)o.classList.toggle('on',!!v&&!q)}
function dqSync(){const d=$('#fDate');if(!d)return;sh.querySelectorAll('[data-dq]').forEach(b=>b.classList.toggle('on',d.value===addDays(today(),-b.dataset.dq)))}
function setCount(v){const c=$('#x_count');if(!c)return;c.value=v>0?String(v):'';c.dispatchEvent(new Event('input',{bubbles:true}));cqSync();fSum()}
function fillRec(rec){for(const [k,,t] of T[formType].f){const el=$('#x_'+k);if(!el)continue;const v=rec[k];
  if(t==='select'){if(v==null||v===''){el.insertAdjacentHTML('afterbegin','<option value="">—</option>');el.value=''}else{if(![...el.options].some(o=>o.value===String(v)))el.insertAdjacentHTML('beforeend',`<option>${esc(v)}</option>`);el.value=String(v)}}
  else if(v!=null&&v!=='')el.value=v}
 const n=$('#fNote');if(n&&rec.note)n.value=rec.note;if(formType==='pull')pullUI();cqSync();fSum()}
function drawFields(){const f=T[formType].f;let h='',row=[];
 for(const [k,l,t,o] of f){if(k==='count'){row.push(`<div class="f fcnt" data-k="count"><label for="x_count">${l}</label><div class="cq">${[1,2,3,4].map(n=>`<button type="button" data-cq="${n}">${n}</button>`).join('')}<input id="x_cnto" type="text" inputmode="numeric" placeholder="غيره" aria-label="${l}"><input id="x_count" type="hidden"></div></div>`);continue}const oo=k==='cat'&&formType==='expense'?[...o.filter(v=>v!=='أخرى'),...(cfg.stock||[]).map(x=>x.name).filter(n=>n&&!o.includes(n)),'أخرى']:o,inp=t==='select'?`<select id="x_${k}">${oo.map(v=>`<option>${esc(v)}</option>`).join('')}</select>`:`<input id="x_${k}" type="${t==='number'?'text':t}" ${t==='number'?'inputmode="decimal"':''}>`;row.push(`<div class="f" data-k="${k}"><label for="x_${k}">${l}</label>${inp}</div>`)}
 for(let j=0;j<row.length;j+=2){if(/data-k="count"/.test(row[j])||row[j+1]&&/data-k="count"/.test(row[j+1])){h+=row[j];if(row[j+1])h+=row[j+1];continue}h+=row[j+1]?`<div class="g2">${row[j]}${row[j+1]}</div>`:row[j]}
 if(formType==='pull')h+='<div class="sum" id="pAmt" style="justify-content:center;font-size:15px;margin:-2px 0 12px"></div><p id="pHint" style="color:var(--mute);font-size:13px;margin:-4px 4px 12px">إذا كتبت السعر، السحب ينحسب بيع ويدخل المالية، فلا تسجّل «بيع» منفصل له.</p>';
 if(formType==='expense'&&!ISW())h+='<div class="f" id="stkBox" hidden><label for="x_stq" id="stkL"></label><input id="x_stq" inputmode="decimal" placeholder="اختياري"></div>';
 if(formType==='pair')h+='<div id="pNewBox" style="display:none"><label class="pnew"><input type="checkbox" id="pNew" checked><span>حطها بمحاكر جديدة <small>(كل زوج بمحكر)</small></span></label><p id="pNewHint" class="pnh"></p></div>';
 $('#fields').innerHTML=h;if(!editRec&&formType==='egg'&&$('#x_count'))$('#x_count').value='2';if(formType==='pull')pullUI();if(formType==='pair')pairUI();if(formType==='expense')stkUI();cqSync();fSum()}
function pairUI(){if(formType!=='pair')return;const g=k=>$('#fields [data-k='+k+']'),v=k=>{const e=$('#x_'+k);return e?e.value:''};
 const birds=v('unit')==='طيور',buy=v('src')==='شراء'&&!ISW(),n=toNum(v('count'))||0;
 const show=(k,on)=>{const e=g(k);if(e)e.style.display=on?'':'none'};
 show('src',!ISW());show('unit',!ISW());show('amount',buy);show('male',!birds&&n<=1);show('female',!birds&&n<=1);
 const top=$('#fTop'),par=top?top.value:'',ks=par?kidsOf(par):[],box=$('#pNewBox'),kp=$('#kidPick');
 const can=!editRec&&!birds&&ks.length>0;if(box)box.style.display=can?'':'none';
 const on=can&&$('#pNew')&&$('#pNew').checked;if(kp)kp.style.display=on?'none':'';
 if(can){const mx=Math.max(0,...ks.map(c=>+c.slice(par.length+1)||0)),k=Math.max(1,Math.min(50,Math.floor(n)||1));$('#pNewHint').textContent=on?'بيضيف '+(k>1?'المحاكر من '+(mx+1)+' إلى '+(mx+k):'المحكر '+(mx+1))+' في '+par+'، وبكل واحد زوج':'تختار المحكر من فوق'}}
function pullUI(){const d=$('#x_dest'),pf=$('#fields [data-k=price]'),out=$('#pAmt');if(!d||!pf)return;const sale=d.value==='بيع'&&!ISW();
 pf.style.display=sale?'':'none';const ht=$('#pHint');if(ht)ht.style.display=sale?'':'none';const c=toNum($('#x_count').value),pr=toNum($('#x_price').value);
 out.style.display=sale&&c>0&&pr>0?'':'none';if(sale&&c>0&&pr>0)out.innerHTML=`${fmt(c)} × ${fmt(pr)} = <b class="num">${fmt(Math.round(c*pr*100)/100)}</b> ر.س`}
async function save(e){e.preventDefault();
 const r={pen:$('#fPen').value,type:formType,date:$('#fDate').value||today(),ts:Date.now()};if(!r.pen){$('#err').textContent='اختر العشة';return}const note=$('#fNote').value.trim();if(note)r.note=note;
 for(const [k,,t] of T[formType].f){if(formType==='pull'&&k==='price'&&($('#x_dest').value!=='بيع'||ISW()))continue;const v=digits($('#x_'+k).value).trim();if(v==='')continue;
  if(t==='number'){const n=toNum(v);if(!isFinite(n)||n<0){$('#err').textContent='رقم غير صحيح';return}r[k]=n}else r[k]=v}
 if(['egg','hatch','add','pair','death','sale','pull'].includes(formType)&&!r.count&&!(formType==='hatch'&&r.bad>0)){$('#err').textContent='اكتب العدد';return}
 if(['count','bad'].some(k=>r[k]!==undefined&&!Number.isInteger(r[k]))){$('#err').textContent='العدد لازم يكون رقم صحيح';return}
 if(r.date>today()){$('#err').textContent='التاريخ بعد اليوم، صحّحه';return}
 if((formType==='sale'||formType==='expense')&&!r.amount){$('#err').textContent='اكتب المبلغ';return}
 if(formType==='expense'&&!editRec&&!ISW()){const it=stockFor(r.cat),q=it?toNum(digits(($('#x_stq')||{}).value||'')):0;if(it&&q>0){r.stk=it.id;r.stq=q}}
 if(formType==='pull'){if(r.dest!=='بيع'||!r.price)delete r.price;else r.amount=Math.round(r.count*r.price*100)/100}
 if(formType==='pair'){if(ISW()){delete r.src;delete r.amount;r.unit='أزواج'}if(r.src!=='شراء')delete r.amount;if(r.unit==='طيور'){r.type='add';delete r.male;delete r.female}else if(r.count>1){delete r.male;delete r.female}delete r.unit;
  const par=$('#fTop')?$('#fTop').value:'',ks=kidsOf(par);
  if(!editRec&&r.type==='pair'&&ks.length&&$('#pNew')&&$('#pNew').checked){const k=Math.floor(r.count);if(k<1||k>50||k!==r.count){$('#err').textContent='العدد لازم يكون رقم صحيح من 1 إلى 50';return}
   const btn0=e.target.querySelector('[type=submit]');if(btn0.disabled)return;btn0.disabled=true;
   const mx=Math.max(0,...ks.map(c=>+c.slice(par.length+1)||0)),nk=Array.from({length:k},(_,j)=>par+'-'+(mx+1+j));
   if(!await savePens(nk,null,'تمت إضافة '+fmt(k)+' محكر لـ '+par)){btn0.disabled=false;return}
   const now=Date.now(),cents=Math.round((r.amount||0)*100),base=Math.floor(cents/k);
   const docs=nk.map((c,j)=>{const o={...r,pen:c,count:1,ts:now};if(r.amount)o.amount=(base+(j<cents-base*k?1:0))/100;return {id:'p'+now.toString(36)+j.toString(36)+Math.random().toString(36).slice(2,5),o}});
   if(db){const b=db.batch();docs.forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.o));b.commit().catch(err=>toast(why(err)))}else{docs.forEach(d=>recs.push({id:d.id,...d.o}));render()}
   kidMulti=[];markSaved(docs.map(d=>d.id));toast('تمت إضافة '+fmt(k)+' زوج بمحاكر جديدة');afterSave(par);return}}
 const btn=e.target.querySelector('[type=submit]');if(btn.disabled)return;btn.disabled=true;
 const ed=editRec;
 if(!ed&&kidMulti.length>1&&MULTI_T.includes(formType)&&kidMulti.includes(r.pen)){const tg=kidMulti.slice(),now=Date.now(),docs=[];
  const LPm=formType==='pull'?lostPlan(tg.map(c=>({pen:c,c:+r.count||0,date:r.date}))):null;
  if(formType==='pull'){const short=tg.map(c=>({c,m:r.count-penInfo(c).chicks-(LPm.used[c]||0)})).filter(x=>x.m>0);
   if(short.length&&await ask('فيه '+fmt(short.length)+' محكر فروخها المسجّلة أقل من '+r.count+'.\n\nتبي أسجّل لها فقس تلقائي قبل '+cfg.pullAge+' يوم عشان تنضبط الأرقام؟'))short.forEach((x,k)=>docs.push({id:'h'+now.toString(36)+'m'+k,o:{pen:x.c,type:'hatch',count:x.m,date:addDays(r.date,-cfg.pullAge),note:'فقس تلقائي مع السحب',ts:now-1}}))}
  tg.forEach((c,k)=>docs.push({id:'m'+now.toString(36)+k.toString(36)+Math.random().toString(36).slice(2,5),o:Object.assign({...r,pen:c,ts:now},LPm?{lf:LPm.fix[k]}:{})}));
  if(db){for(let j=0;j<docs.length;j+=400){const b=db.batch();docs.slice(j,j+400).forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.o));b.commit().catch(err=>toast(why(err)))}}
  else{docs.forEach(d=>recs.push({id:d.id,...d.o}));render()}
  if(LPm)lostApply(LPm);kidMulti=[];markSaved(docs.map(d=>d.id));const mb=formParent;afterSave(mb);toast('تم التسجيل لـ '+fmt(tg.length)+' محكر');return}
 if(ed){const known=new Set(['id','pen','type','date','ts','note','amount','price','editedAt']);Object.values(T).forEach(t=>t.f.forEach(f=>known.add(f[0])));
  for(const k in ed)if(!known.has(k))r[k]=ed[k];r.ts=ed.ts||r.ts;r.editedAt=Date.now()}
 if(!ed&&r.pen.startsWith('*')){
  if(!BULK_T.includes(formType)){btn.disabled=false;$('#err').textContent='اختر عشة وحدة';return}
  const tg=bulkTargets(r.pen).tg;if(!tg.length){btn.disabled=false;$('#err').textContent='ما فيه وحدات في هالاختيار';return}
  const now=Date.now(),cents=Math.round((r.amount||0)*100),base=Math.floor(cents/tg.length);
  if(formType==='expense'&&Math.round((r.amount||0)*100)<tg.length){btn.disabled=false;$('#err').textContent='المبلغ أقل من إنه يتقسّم على '+fmt(tg.length)+' عشة، سجّله على «عام»';return}
  const docs=tg.map((p,k)=>{const o={...r,pen:p,ts:now,bulk:tg.length};if(formType==='expense')o.amount=(base+(k<cents-base*tg.length?1:0))/100;if(k>0){delete o.stk;delete o.stq}return {id:'b'+now.toString(36)+k.toString(36)+Math.random().toString(36).slice(2,5),o}});
  if(r.stk)stockAdj(r.stk,r.stq);
  if(db){for(let j=0;j<docs.length;j+=400){const b=db.batch();docs.slice(j,j+400).forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.o));b.commit().catch(err=>toast(why(err)))}}
  else{docs.forEach(d=>recs.push({id:d.id,...d.o}));render()}
  markSaved(docs.map(d=>d.id));closeSheet();toast('تم التسجيل لـ '+fmt(tg.length)+' '+(hasCages()?'وحدة':'عشة'));return}
 const LP1=!ed&&r.type==='pull'&&r.pen!=='عام'?lostPlan([{pen:r.pen,c:+r.count||0,date:r.date}]):null;if(LP1)r.lf=LP1.fix[0];
 /* تعديل سحب: نرجّع اللي شاله من المفقود ونحسبه من جديد (السحوبات القديمة بدون lf ما نلمسها) */
 const LPe=ed&&(ed.type==='pull'||r.type==='pull')&&!(ed.type==='pull'&&!Array.isArray(ed.lf))?lostPlan(r.type==='pull'?[{pen:r.pen,c:+r.count||0,date:r.date}]:[],ed.type==='pull'?ed.lf:[]):null;
 if(LPe){if(r.type==='pull')r.lf=LPe.fix[0];else delete r.lf}
 if(!ed&&formType==='pull'&&r.pen!=='عام'){const av=penInfo(r.pen).chicks+(LP1?LP1.used[r.pen]||0:0),miss=r.count-av;
  if(miss>0&&await ask('مسجّل في \u2066'+r.pen+'\u2069 '+fmt(av)+' فرخ، وأنت ساحب '+fmt(r.count)+'.\n\nتبي أسجّل فقس '+miss+' فرخ قبل '+cfg.pullAge+' يوم تلقائياً عشان تنضبط الأرقام؟')){
   const h={pen:r.pen,type:'hatch',count:miss,date:addDays(r.date,-cfg.pullAge),note:'فقس تلقائي مع السحب',ts:Date.now()-1},hid='h'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
   if(db)db.doc(FP()+'records/'+hid).set(h).catch(err=>toast(why(err)));else recs.push({id:hid,...h})}}
 const id=ed?ed.id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 /* لا ننتظر تأكيد السيرفر: مع ضعف الشبكة ينحفظ محلياً ويرفع لما يرجع الاتصال */
 if(r.stk&&!ed)stockAdj(r.stk,r.stq);
 if(db){db.doc(FP()+'records/'+id).set(r).catch(err=>toast(why(err)))}else{if(ed)recs=recs.filter(x=>x.id!==id);recs.push({id,...r});render()}editRec=null;if(LP1)lostApply(LP1);if(LPe)lostApply(LPe);
 markSaved([id]);const back=formParent||(r.pen!=='عام'&&view==='pens'?r.pen:null);toast(ed?'تم حفظ التعديل':"تم الحفظ");afterSave(back)}
/* بعد الحفظ: نرجع للعشة اللي تحت الورقة مباشرة (بدون ما نسكّر الصفحة ونفتحها من جديد) */
function afterSave(p){if(p&&bg.classList.contains('on')){formParent=null;penSheet(p)}else{closeSheet();if(p)penSheet(p)}}
function nextLetter(){const used=new Set(groupsOf(PENS).map(g=>g.k));for(let c=65;c<=90;c++){const L=String.fromCharCode(c);if(!used.has(L))return L}return ''}
let pKind='pen';
function addPensSheet(){sheetPen=null;const L=nextLetter();pKind='pen';
 openSheet(`<div class="shd"><h2>إضافة</h2>${X}</div><form id="penForm" novalidate>
 ${(()=>{const K={pen:'<button type="button" data-pkind="pen">عشش<br><span style="font-size:11px;font-weight:500">أزواج كثيرة مع بعض</span></button>',nest:'<button type="button" data-pkind="nest">عشش فيها محاكر<br><span style="font-size:11px;font-weight:500">كل عشة مقسومة محاكر</span></button>',cage:'<button type="button" data-pkind="cage">محاكر لحالها<br><span style="font-size:11px;font-weight:500">زوج واحد في كل محكر</span></button>'},ks=SYS()==='pen'?['pen']:SYS()==='cage'?['cage']:['pen','nest','cage'];return `<div class="f"${ks.length<2?' style="display:none"':''}><label>النوع</label><div class="pk">${ks.map((k,j)=>j?K[k]:K[k].replace('data-pkind','class="on" data-pkind')).join('')}</div></div>`})()}
 <div class="f"><label for="pPre">حرف المجموعة</label><input id="pPre" maxlength="3" dir="ltr" autocapitalize="characters" autocomplete="off" value="${L}" placeholder="B" style="text-transform:uppercase;font-weight:700;text-align:center"></div>
 <div class="g2"><div class="f"><label for="pFrom">من رقم</label><input id="pFrom" inputmode="numeric" value="1" style="text-align:center"></div>
 <div class="f"><label for="pTo">إلى رقم</label><input id="pTo" inputmode="numeric" value="20" placeholder="اتركه فاضي لعشة وحدة" style="text-align:center"></div></div>
 <label id="pNestF" hidden style="display:none;align-items:center;gap:10px;margin:0 4px 12px;font-weight:600"><input type="checkbox" id="pNest" style="width:22px;height:22px;accent-color:var(--pri)">داخلها محاكر</label>
 <div class="g2" id="pNestBox" style="display:none"><div class="f"><label for="pKids">عدد المحاكر في كل عشة</label><input id="pKids" inputmode="numeric" value="10" style="text-align:center"></div>
 <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;padding-top:24px"><input type="checkbox" id="pKFull" checked style="width:22px;height:22px;accent-color:var(--pri)">فيها أزواج الحين</label></div>
 <div class="f" id="pPairsF"><label for="pPairs">عدد الأزواج في كل عشة (اختياري)</label><input id="pPairs" inputmode="numeric" placeholder="0" style="text-align:center"></div>
 <label id="pFullF" style="display:none;align-items:center;gap:10px;margin:0 4px 12px;font-weight:600"><input type="checkbox" id="pFull" checked style="width:22px;height:22px;accent-color:var(--pri)">فيها أزواج الحين (زوج في كل محكر)</label>
 <p class="s" id="pTip" style="color:var(--mute);font-size:13px;margin:0 4px 12px">لعشة وحدة (مثل B7): اكتب 7 في «من» وامسح «إلى».</p>
 <div class="card" id="pPrev" style="padding:14px;margin-bottom:12px;text-align:center;font-weight:600"></div>
 <div class="err" id="pErr"></div><button class="btn" type="submit" id="pBtn">إضافة</button></form>`);penPreview();if(SYS()==='cage'){const b=sh.querySelector('[data-pkind=cage]');if(b)b.click()}}
function penRange(){const pre=($('#pPre').value||'').trim().toUpperCase(),a=toNum($('#pFrom').value),b=($('#pTo').value||'').trim()===''?a:toNum($('#pTo').value),cage=pKind==='cage',pp=cage?($('#pFull').checked?1:0):toNum($('#pPairs')?$('#pPairs').value:''),N=cage?'محكر':'عشة';
 const gk=usedPre(pre)?(KINDS[pre]||'pen'):null;if(gk&&gk!==pKind)return {err:'المجموعة '+pre+' موجودة وهي '+(gk==='cage'?'محاكر':'عشش')+'، اختر حرف ثاني'};
 if(!/^[A-Z]{1,3}$/.test(pre))return {err:'الحرف لازم يكون إنجليزي (مثل B)'};
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<1||b<1||a>999||b>999)return {err:'الأرقام من 1 إلى 999'};
 if(b<a)return {err:'«إلى رقم» لازم يكون أكبر من «من رقم»'};
 if(b-a+1>(cage?500:200))return {err:'الحد الأقصى '+(cage?500:200)+' '+N+' في المرة'};
 if(!Number.isInteger(pp)||pp<0||pp>100000)return {err:'عدد الأزواج غير صحيح'};
 const list=[];for(let k=a;k<=b;k++)list.push(pre+k);const have=new Set(PENS),fresh=list.filter(p=>!have.has(p));
 const nest=!cage&&$('#pNest')&&$('#pNest').checked,nk=nest?toNum($('#pKids').value):0,kfull=nest&&$('#pKFull').checked;
 if(nest&&(!Number.isInteger(nk)||nk<1||nk>200))return {err:'عدد المحاكر من 1 إلى 200'};
 if(nest&&fresh.length*nk>3000)return {err:'كثير مرة واحدة (الحد 3000 محكر)، قسّمها'};
 const kids=nest?fresh.flatMap(p=>Array.from({length:nk},(_,j)=>p+'-'+(j+1))):[];
 return {pre,list,fresh,pp:nest?0:pp,cage,N,nest,nk,kids,kfull,dup:list.length-fresh.length}}
function penPreview(){const r=penRange(),box=$('#pPrev');if(!box)return;$('#pErr').textContent='';
 if(r.err){box.textContent=r.err;box.style.color='var(--bad)';$('#pBtn').disabled=true;return}
 box.style.color='';$('#pBtn').disabled=!r.fresh.length;
 box.innerHTML=r.fresh.length?`بتنضاف <b class="num">${fmt(r.fresh.length)}</b> ${r.N}${r.nest?` · في كل وحدة <b class="num">${fmt(r.nk)}</b> محكر (المجموع ${fmt(r.kids.length)})`:''}<div class="s" dir="ltr" style="margin-top:4px;color:var(--mute)">${esc(r.fresh[0])} – ${esc(r.fresh[r.fresh.length-1])}</div>${r.pp?`<div class="s" style="margin-top:4px">${fmt(r.pp)} زوج لكل ${r.N} · المجموع ${fmt(r.pp*r.fresh.length)} زوج</div>`:''}${r.dup?`<div class="s" style="color:var(--warn);margin-top:4px">${fmt(r.dup)} موجودة من قبل وما راح تتكرر</div>`:''}`:'كل هذي العشش موجودة من قبل'}
const FV=()=>window.firebase&&firebase.firestore&&firebase.firestore.FieldValue;
async function setKind(pre,kind){const want=kind==='cage'?'cage':undefined;if(KINDS[pre]===want)return true;
 const k={...KINDS};if(want)k[pre]=want;else delete k[pre];KINDS=k;
 if(db){const F=FV();try{await db.doc(FP()+'settings/pens').set({kinds:{[pre]:want||(F?F.delete():null)}},{merge:true})}catch(err){toast(why(err));return false}}return true}
async function setInfo(p,v,from){const n={...INFO};if(from)delete n[from];if(v&&(v.breed||v.desc))n[p]=v;else delete n[p];INFO=n;
 if(db){const F=FV(),del=F?F.delete():null,o={[p]:v&&(v.breed||v.desc)?v:del};if(from&&from!==p)o[from]=del;try{await db.doc(FP()+'settings/pens').set({info:o},{merge:true})}catch(err){toast(why(err));return false}}return true}
async function dropInfo(list){const g=list.filter(p=>INFO[p]&&!PENS.includes(p));if(!g.length)return;const n={...INFO};g.forEach(p=>delete n[p]);INFO=n;
 if(db){const F=FV();if(!F)return;try{await db.doc(FP()+'settings/pens').set({info:Object.fromEntries(g.map(p=>[p,F.delete()]))},{merge:true})}catch(_){}}}
const breeds=()=>[...new Set(Object.values(INFO).map(v=>v.breed).filter(Boolean))].sort();
const usedPre=pre=>PENS.some(p=>penGroup(p)===pre);
async function cleanKinds(){for(const k of Object.keys(KINDS))if(!usedPre(k))await setKind(k,'pen')}
async function savePens(add,remove,msg){
 const cur=new Set(PENS);(add||[]).forEach(p=>cur.add(p));(remove||[]).forEach(p=>cur.delete(p));
 const base=PENS.slice();PENS=[...cur].sort(penCmp);render();
 if(db){const ref=db.doc(FP()+'settings/pens'),F=FV();
  try{
   if(F){const seed=pensDoc?[]:base,more=[...seed,...(add||[])];if(more.length)await ref.set({list:F.arrayUnion(...more)},{merge:true});if(remove&&remove.length)await ref.update({list:F.arrayRemove(...remove)});pensDoc=true}
   else await ref.set({list:PENS},{merge:true});
  }catch(err){toast(why(err));return false}}
 toast(msg);if(remove&&remove.length){cleanKinds();dropInfo(remove)}return true}
async function addPens(e){e.preventDefault();const r=penRange();if(r.err||!r.fresh.length)return;
 $('#pBtn').disabled=true;closeSheet();
 if(!usedPre(r.pre)&&!await setKind(r.pre,r.cage?'cage':'pen'))return;
 const ok=await savePens([...r.fresh,...r.kids],null,'تمت إضافة '+fmt(r.fresh.length)+' '+r.N+(r.nest?' و'+fmt(r.kids.length)+' محكر':''));
 if(ok&&r.pp)await addPairRecs(r.fresh.map(p=>[p,r.pp]),'العدد الأولي');
 if(ok&&r.nest&&r.kfull)await addPairRecs(r.kids.map(p=>[p,1]),'العدد الأولي')}
async function addBirds(pen,n){const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),r={pen,type:'add',count:n,date:today(),note:'تعديل عدد الأزواج',ts:Date.now()};
 if(db){db.doc(FP()+'records/'+id).set(r).catch(er=>toast(why(er)))}else{recs.push({id,...r})}return true}
async function setPairs(pen,target){
 const prs=recs.filter(x=>x.pen===pen&&x.type==='pair').sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.ts||0)-(b.ts||0));
 const sum=prs.reduce((a,x)=>a+((+x.count)||1),0),birdsAfter=rawInfo(pen).birds+2*(target-sum),short=Math.max(0,2*target-birdsAfter);
 if(short>0&&!await addBirds(pen,short))return false; /* بعد نفوق أو بيع: نكمّل الطيور عشان يطلع العدد اللي كتبته بالضبط */
 if(!prs.length)return addPairRecs([[pen,target]],'تعديل عدد الأزواج');
 const keep=target>0?prs[0]:null,drop=prs.filter(x=>x!==keep);
 if(db){try{const b=db.batch();if(keep)b.update(db.doc(FP()+'records/'+keep.id),{count:target});drop.forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}catch(er){toast(why(er));return false}}
 else{if(keep)keep.count=target;recs=recs.filter(x=>!drop.includes(x));render()}
 return true}
async function addPairRecs(items,note){const now=Date.now(),docs=items.filter(x=>x[1]).map((x,k)=>({id:'p'+now.toString(36)+Math.random().toString(36).slice(2,5)+k,data:{pen:x[0],type:'pair',count:x[1],date:today(),note,ts:now}}));
 if(!docs.length)return true;
 if(db){try{for(let k=0;k<docs.length;k+=400){const b=db.batch();docs.slice(k,k+400).forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.data));await b.commit()}}catch(err){toast(why(err));return false}}
 else{docs.forEach(d=>recs.push({id:d.id,...d.data}));render()}
 return true}
let editingPen=null;
function editPenSheet(p){sheetPen=null;editingPen=p;const i=penInfo(p),n=i.r.length;
 openSheet(`<div class="shd"><h2>تعديل ${isCage(p)?'المحكر':'العشة'} <span dir="ltr">${esc(p)}</span></h2>${X}</div><form id="editForm" novalidate>
 <div class="f"><label for="eCode">رمز ${isCage(p)?'المحكر':'العشة'}</label><input id="eCode" maxlength="9" dir="ltr" autocapitalize="characters" autocomplete="off" value="${esc(p)}" style="text-transform:uppercase;font-weight:700;text-align:center"></div>
 <div class="f"><label for="eBreed">النوع / السلالة</label><input id="eBreed" maxlength="40" list="breedList" autocomplete="off" placeholder="مثلاً: هوملي، باكستاني، قلاب…" value="${esc((INFO[p]||{}).breed||'')}"><datalist id="breedList">${breeds().map(b=>`<option value="${esc(b)}">`).join('')}</datalist></div>
 <div class="f"><label for="eDesc">وصف · اختياري</label><input id="eDesc" maxlength="200" autocomplete="off" placeholder="أي ملاحظة عن طيور ${isCage(p)?'المحكر':'العشة'}" value="${esc((INFO[p]||{}).desc||'')}"></div>
 ${i.kids?`<input type="hidden" id="ePairs" value="${i.pairs}"><p class="s" style="font-size:13px;margin:0 4px 12px">الأزواج تنحسب من محاكرها (${fmt(i.pairs)} زوج).</p>`:`<div class="f"><label for="ePairs">عدد الأزواج</label><input id="ePairs" inputmode="numeric" value="${i.pairs}" style="text-align:center"></div>`}
 ${!isCage(p)?`<div class="card" style="padding:14px;margin-bottom:12px"><div class="g2" style="align-items:end"><div class="f" style="margin:0"><label for="eKids">عدد المحاكر داخلها</label><input id="eKids" inputmode="numeric" value="${kidsOf(p).length}" data-cur="${kidsOf(p).length}" style="text-align:center;font-weight:700"></div><label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;height:50px"><input type="checkbox" id="eKFull" checked style="width:22px;height:22px;accent-color:var(--pri)">الجديدة فيها أزواج</label></div><p class="s" style="color:var(--mute);font-size:12.5px;margin:8px 2px 0">${kidsOf(p).length?'زِد الرقم عشان تضيف محاكر، أو نقّصه عشان تنحذف من آخرها. اكتب 0 عشان تندمج كلها في العشة وتصير عشة كاملة (السجلات ما تنحذف).':'اكتب عدد المحاكر لو تبي تقسّم العشة لمحاكر.'}</p></div>`:''}
 <p class="s" style="color:var(--mute);font-size:13px;margin:0 4px 12px">تغيير الرمز يغيّر اسم ${isCage(p)?'المحكر':'العشة'} في كل سجلاتها (${fmt(n)} سجل).${i.kids?'':' والأزواج اللي تكتبها هي العدد الكامل، وتحل مكان العدد القديم.'}</p>
 <div class="err" id="eErr"></div><button class="btn" type="submit" id="eBtn">حفظ</button>
 ${!isCage(p)&&!isKid(p)&&kidsOf(p).length?`<button class="btn ghost" type="button" data-mergek="${esc(p)}" style="margin-top:10px">دمج المحاكر في العشة</button>`:''}
 <button class="btn ghost" type="button" id="delPen" style="margin-top:10px;color:var(--bad)">حذف ${isCage(p)?'المحكر':'العشة'}</button></form>`)}
async function editPen(e){e.preventDefault();const old=editingPen;if(!old)return;
 const code=($('#eCode').value||'').trim().toUpperCase().replace(/\s/g,''),pairs=toNum($('#ePairs').value),err=m=>{$('#eErr').textContent=m};
 if(!PEN_RE.test(code))return err('الرمز حرف إنجليزي ثم رقم، مثل B7 (ومحكر داخل عشة مثل B7-3)');
 if(isKid(old)!==isKid(code))return err(isKid(old)?'رمز المحكر لازم يكون مثل '+parentOf(old)+'-3':'رمز العشة ما فيه شرطة');
 if(isKid(code)&&(!PENS.includes(parentOf(code))||isCage(parentOf(code))))return err('العشة '+parentOf(code)+' مو موجودة');
 const kIn=$('#eKids'),kT=kIn?toNum(kIn.value||'0'):0,kC=kIn?+kIn.dataset.cur:0;if(kIn&&(!Number.isInteger(kT)||kT<0||kT>999))return err('عدد المحاكر غير صحيح');
 const addK=kIn?Math.max(0,kT-kC):0;if(addK>500)return err('تقدر تضيف 500 محكر بالمرة كحد أقصى');
 if(!Number.isInteger(pairs)||pairs<0||pairs>100000)return err('عدد الأزواج غير صحيح');
 const renamed=code!==old;
 if(renamed&&PENS.includes(code))return err('الرمز '+code+' موجود من قبل');
 const npre=penGroup(code),okind=isCage(old)?'cage':'pen';
 if(renamed&&usedPre(npre)&&(KINDS[npre]||'pen')!==okind)return err('المجموعة '+npre+' '+((KINDS[npre]||'pen')==='cage'?'محاكر':'عشش')+'، وهذا '+(okind==='cage'?'محكر':'عشة'));
 if(db&&!recsLoaded)return err('انتظر لين تتحمّل البيانات كاملة');
 if(addK){const st0=kidsOf(old).reduce((m,c)=>Math.max(m,penKey(c)[2]),0);if(st0+addK>999)return err('أقصى رقم محكر 999، تقدر تضيف '+fmt(Math.max(0,999-st0))+' بس');
  const own=rawInfo(old);if(!kidsOf(old).length&&own.pairs>0&&!await ask('العشة '+old+' فيها '+fmt(own.pairs)+' زوج.\n\nبعد إضافة المحاكر، الأزواج تنحسب من المحاكر بس، وأزواج العشة القديمة تنشال.'+(own.eggs.length||own.chicks?'\nوالبيض والفروخ اللي فيها الحين تتوزع على المحاكر لحالها أول ما تسوي جرد بكل محكر.':'')+'\n\nأكمل؟'))return}
 const nInfo={breed:($('#eBreed').value||'').trim().slice(0,40),desc:($('#eDesc').value||'').trim().slice(0,200)},oInfo=INFO[old]||{breed:'',desc:''},infoCh=renamed||nInfo.breed!==(oInfo.breed||'')||nInfo.desc!==(oInfo.desc||'');
 const delK=kIn?Math.max(0,kC-kT):0;
 if(delK){const ks=kidsOf(old).sort(penCmp);
  if(renamed)return err('غيّر الرمز لحاله، وبعدها عدّل عدد المحاكر');
  if(delK===ks.length){closeSheet();if(infoCh)await setInfo(old,nInfo);return delKids(old)}
  const gone=ks.slice(-delK),set=new Set(gone),mine=recs.filter(x=>set.has(x.pen)),other=mine.filter(x=>!isInit(x)).length;
  if(!await ask('حذف آخر '+fmt(delK)+' محكر من '+old+' ('+gone[0]+' إلى '+gone[gone.length-1]+')؟'+(other?'\n\nتنبيه: بينحذف معها '+fmt(other)+' سجل (بيض، فقس، سحب…) وما ينرجع.':'')))return;
  closeSheet();if(infoCh)await setInfo(old,nInfo);
  if(mine.length){if(db){try{for(let j=0;j<mine.length;j+=400){const b=db.batch();mine.slice(j,j+400).forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}}catch(er){toast(why(er));return}}else recs=recs.filter(x=>!set.has(x.pen))}
  await savePens(null,gone,'تم حذف '+fmt(delK)+' محكر من '+old);penSheet(old);return}
 const cur=penInfo(old).pairs,diff=pairs-cur;
 if(!renamed&&!diff&&!addK){closeSheet();if(infoCh){if(await setInfo(old,nInfo))toast('تم حفظ الوصف');penSheet(old)}return}
 if(infoCh&&!await setInfo(renamed?code:old,nInfo,renamed?old:null))return;
 $('#eBtn').disabled=true;closeSheet();const t0=Date.now(),reopen=c=>{if(!bg.classList.contains('on')&&Date.now()-t0<4000)penSheet(c)};
 const ownPairs=addK?recs.filter(x=>x.pen===old&&x.type==='pair'):[];
 if(renamed){
  const kids=isKid(old)?[]:kidsOf(old),map={[old]:code};kids.forEach(c=>map[c]=code+c.slice(old.length));
  const mine=recs.filter(x=>map[x.pen]);
  if(db){try{for(let k=0;k<mine.length;k+=400){const b=db.batch();mine.slice(k,k+400).forEach(x=>b.update(db.doc(FP()+'records/'+x.id),{pen:map[x.pen]}));await b.commit()}}catch(er){toast(why(er));return}}
  else mine.forEach(x=>x.pen=map[x.pen]);
  if(!usedPre(npre)&&!await setKind(npre,okind))return;
  if(!await savePens(Object.values(map),Object.keys(map),'تم تغيير الرمز إلى '+code))return}
 if(addK){const start=kidsOf(code).reduce((m,c)=>Math.max(m,penKey(c)[2]),0),nk=Array.from({length:addK},(_,j)=>code+'-'+(start+j+1)),full=$('#eKFull').checked;
  if(!await savePens(nk,null,'تمت إضافة '+fmt(addK)+' محكر لـ '+code))return;
  if(full)await addPairRecs(nk.map(c=>[c,1]),'العدد الأولي');
  if(ownPairs.length){ /* أزواج العشة صارت في محاكرها */
   if(db){try{const b=db.batch();ownPairs.forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}catch(er){toast(why(er))}}else{recs=recs.filter(x=>!ownPairs.includes(x));render()}}
  reopen(code);return}
 if(diff&&!kidsOf(code).length&&!await setPairs(code,pairs))return;
 if(!renamed)toast('تم تعديل عدد الأزواج');
 reopen(code)}
async function delPen(){const p=editingPen;if(!p)return;
 if(PENS.length<=1){toast('لازم تبقى عشة وحدة على الأقل');return}
 if(db&&!recsLoaded){toast('انتظر لين تتحمّل البيانات كاملة');return}
 const kids=isKid(p)?[]:kidsOf(p),set=new Set([p,...kids]),mine=recs.filter(x=>set.has(x.pen)),n=mine.length;
 if(set.size>=PENS.length){toast('لازم تبقى عشة وحدة على الأقل');return}
 const U0=isCage(p)?'المحكر':'العشة',U=U0+' '+p+(kids.length?' ومحاكرها ('+kids.length+')':'');if(!await ask(n?'حذف '+U+' نهائياً؟\nبينحذف معها '+fmt(n)+' سجل وما ينرجع':'حذف '+U+'؟'))return;
 closeSheet();
 if(n){if(db){try{for(let k=0;k<mine.length;k+=400){const b=db.batch();mine.slice(k,k+400).forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}}catch(er){toast(why(er));return}}
  else{recs=recs.filter(x=>!set.has(x.pen))}}
 await savePens(null,[...set],'تم حذف '+U)}
/* حذف كل محاكر عشة (لو انضافت بالغلط): تنحذف المحاكر وسجلاتها، والعشة ترجع عشة عادية بنفس عدد الأزواج */
async function delKids(p){if(ISW())return;const kids=kidsOf(p);if(!kids.length)return;
 if(db&&!recsLoaded){toast('انتظر لين تتحمّل البيانات كاملة');return}
 const set=new Set(kids),mine=recs.filter(x=>set.has(x.pen)),i=penInfo(p);
 if(!await ask('دمج محاكر '+p+' ('+fmt(kids.length)+' محكر) في العشة؟\n\nتصير '+p+' عشة كاملة فيها '+fmt(i.pairs)+' زوج و'+fmt(i.eggN)+' بيضة و'+fmt(i.chicks)+' فرخ.\nسجلات المحاكر ما تنحذف: تنتقل للعشة ('+fmt(mine.length)+' سجل).'))return;
 closeSheet();
 if(mine.length){if(db){try{for(let j=0;j<mine.length;j+=400){const b=db.batch();mine.slice(j,j+400).forEach(x=>b.update(db.doc(FP()+'records/'+x.id),{pen:p,cage:x.pen}));await b.commit()}}catch(er){toast(why(er));return}}
  else mine.forEach(x=>{x.cage=x.pen;x.pen=p})}
 if(penOpen===p)penOpen='';
 if(!await savePens(null,kids,'تم دمج محاكر '+p+' وصارت عشة كاملة'))return;
 render()}
async function delGroup(k){const pens=PENS.filter(p=>penGroup(p)===k),set=new Set(pens);
 if(pens.length===PENS.length){toast('لازم تبقى عشة وحدة على الأقل');return}
 if(db&&!recsLoaded){toast('انتظر لين تتحمّل البيانات كاملة');return}
 const mine=recs.filter(x=>set.has(x.pen)),init=mine.filter(isInit).length,other=mine.length-init,U=KINDS[k]==='cage'?'محكر':'عشة';
 if(!await ask('حذف المجموعة '+k+' ('+fmt(pens.length)+' '+U+')؟'+(other?'\n\nتنبيه: بينحذف معها '+fmt(other)+' سجل (بيض، فقس، سحب…) وما ينرجع.':'')))return;
 if(mine.length){if(db){try{for(let j=0;j<mine.length;j+=400){const b=db.batch();mine.slice(j,j+400).forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}}catch(er){toast(why(er));return}}
  else recs=recs.filter(x=>!set.has(x.pen))}
 await savePens(null,pens,'تم حذف المجموعة '+k)}
function bulkSheet(){sheetPen=null;
 const ch=c=>{const x=rawInfo(c);return x.chicks>0||x.ready>0},any=leaves().some(ch),hid=c=>any&&!ch(c)?' bx':'';
 const cell=(c,lbl)=>{const x=rawInfo(c),mx=x.ready;return `<button type="button" class="btap${hid(c)}${x.ready?' bh br':x.chicks?' bh':' b0'}" style="--sc:${x.ready?'var(--warn)':x.chicks?'var(--chk)':'var(--mute)'}" data-bt="${c}" data-mx="${mx}"><b dir="ltr">${lbl}</b><small>${x.ready?'جاهز '+fmt(x.ready):x.chicks?fmt(x.chicks)+' فرخ':'—'}</small><i class="bv"></i><input type="hidden" data-bp="${c}" value=""></button>`};
 const solo=TOP().filter(p=>!kidsOf(p).length),nest=TOP().filter(p=>kidsOf(p).length);
 const G=[...(solo.length?[{k:'__solo',l:nest.length?'العشش':'الكل',cells:solo.map(c=>[c,c])}]:[]),...nest.map(pn=>({k:pn,l:pn,cells:(rawInfo(pn).chicks>0?[[pn,'العشة']]:[]).concat(kidsOf(pn).map(c=>[c,c.slice(pn.length+1)]))}))];
 G.forEach(g=>{g.hot=g.cells.filter(([c])=>ch(c)).length;g.rd=g.cells.reduce((a,[c])=>a+rawInfo(c).ready,0);g.hx=any&&!g.hot});
 const act=(G.find(g=>g.hot)||G[0]||{}).k,nh=leaves().filter(c=>any&&!ch(c)).length;
 openSheet(`<div class="shd"><h2>إدخال ورقة السحب</h2>${X}</div><form id="bulk" novalidate>
 <button type="button" class="bset" id="bSetT"><svg class="bci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg><span id="bSetS"></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="m6 9 6 6 6-6"/></svg></button>
 <div id="bSet" class="bsetb" hidden><div class="g2"><div class="f"><label for="bDate">التاريخ</label><input id="bDate" type="date" value="${today()}" max="${today()}"></div>
 <div class="f"><label for="bDest">الوجهة</label><select id="bDest"><option>بيع</option><option>تربية</option></select></div></div>
 <div class="f" id="bPriceF"><label for="bPrice">سعر الحبة (ر.س) · اختياري</label><input id="bPrice" inputmode="decimal" placeholder="0" style="text-align:center"><span style="color:var(--mute);font-size:12.5px">إذا كتبت السعر ينحسب بيع ويدخل المالية.</span></div></div>
 ${G.length>1?`<div class="bpk">${G.map(g=>`<button type="button" class="${g.k===act?'on':''}${g.hx?' bx':''}" data-bpick="${g.k}"><b dir="ltr">${g.l}</b><small>${g.rd?fmt(g.rd)+' جاهز':g.hot?fmt(g.hot)+' فيها فروخ':fmt(g.cells.length)+' '+(g.k==='__solo'?'عشة':'محكر')}</small></button>`).join('')}</div>`:''}
 ${G.map(g=>`<div class="bsec${g.k===act?'':' bhide'}" data-bsec="${g.k}"><div class="bhd"><b dir="ltr">${g.l}</b>${g.rd?`<button type="button" class="ball" data-ball>اسحب كل الجاهز (${fmt(g.rd)})</button>`:''}<em class="bs"></em></div><div class="btg">${g.cells.map(([c,l])=>cell(c,l)).join('')}</div>${G.length>1?'<button type="button" class="bnext" data-bnext>العشة اللي بعدها ‹</button>':''}</div>`).join('')}
 ${nh?`<button type="button" class="bmore" id="bAll">عرض المحاكر الفاضية (${fmt(nh)})</button>`:''}
 <div class="bpop" id="bpop" hidden><div class="bpw" id="bpopW"></div><div class="bpr"><button type="button" data-bstep="1" aria-label="زيادة">+</button><b class="num" id="bpopN">1</b><button type="button" data-bstep="-1" aria-label="نقص">−</button></div><div class="bpa"><button type="button" class="bpx" data-bpopx>شيل</button><button type="button" class="bpok" data-bpopok>تم</button></div></div>
 <div class="bfoot"><span hidden><b id="bTot">0</b><span id="bAmt"></span></span><div class="err" id="bErr"></div><button class="btn" type="submit" id="bSave" disabled>اختر المحاكر اللي سحبت منها</button><p class="btip">اضغط المحكر يسحب الجاهز فيه · ضغطة طويلة تختار العدد</p></div></form>`);bSetSum()}
/* زر الحفظ يقول كم بتسحب */
function bFoot(){const b=$('#bSave');if(!b)return;const ns=[...sh.querySelectorAll('[data-bp]')].map(n=>num(n.value)||0),t=ns.reduce((a,x)=>a+x,0),k=ns.filter(x=>x>0).length,pr=toNum(($('#bPrice')||{}).value),sale=($('#bDest')||{}).value==='بيع'&&!ISW();
 b.disabled=!t;b.closest('.bfoot').classList.toggle('has',!!t);b.textContent=t?`حفظ السحب · ${fmt(t)} فرخ`+(k>1?` من ${fmt(k)} ${hasCages()?'محاكر':'عشش'}`:'')+(sale&&pr>0?` · ${fmt(Math.round(t*pr*100)/100)} ر.س`:''):'اختر المحاكر اللي سحبت منها'}
/* مربع العدد (− و +) فوق المحكر بدل نافذة الكتابة */
let bPopB=null,bPopN=0;
function bWarn(c){const x=penInfo(c);if(x.ready)return '';if(!x.chicks)return 'ما فيه فروخ مسجّلة هنا';const d=Math.min(...(x.bat||[]).map(b=>daysTo(b.rd)));return isFinite(d)&&d>0?`الفروخ ما جهزت · تجهز بعد ${fmt(d)} يوم`:''}
function bPopShow(btn,n,warn){const p=$('#bpop');if(!p)return;bPopB=btn;bPopN=Math.max(0,n);$('#bpopN').textContent=fmt(bPopN);const w=$('#bpopW');w.textContent=warn||'';w.hidden=!warn;
 p.querySelector('[data-bpopx]').hidden=!(num(btn.querySelector('[data-bp]').value)>0);p.hidden=false;p.classList.remove('in');void p.offsetWidth;p.classList.add('in');
 const r=btn.getBoundingClientRect(),W=p.offsetWidth,H=p.offsetHeight;let x=r.left+r.width/2-W/2;x=Math.max(10,Math.min(innerWidth-W-10,x));let y=r.top-H-10;if(y<70)y=r.bottom+10;p.style.left=x+'px';p.style.top=y+'px';btn.classList.add('pk')}
function bPopHide(){const p=$('#bpop');if(p)p.hidden=true;if(bPopB)bPopB.classList.remove('pk');bPopB=null}
function bSetSum(){const s=$('#bSetS');if(!s)return;const d=$('#bDate').value,ds=$('#bDest').value,pr=toNum($('#bPrice').value);s.innerHTML=`<b>${esc(d===today()?'اليوم':fd(d))}</b> · ${esc(ds)}${ds==='بيع'&&pr>0?' · '+fmt(pr)+' ر.س للحبة':''}`}
function bSetVal(btn,v){const inp=btn.querySelector('[data-bp]');inp.value=v>0?String(v):'';btn.classList.toggle('on',v>0);btn.querySelector('.bv').textContent=v>0?fmt(v):'';inp.dispatchEvent(new Event('input',{bubbles:true}))}
{let lpT=0,lpDone=false;
 document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#bulk .btap');if(!b)return;lpDone=false;clearTimeout(lpT);lpT=setTimeout(()=>{lpDone=true;haptic(10);const cur=num(b.querySelector('[data-bp]').value)||0;bPopShow(b,cur||+b.dataset.mx||penInfo(b.dataset.bt).chicks||1,cur?'':bWarn(b.dataset.bt))},500)});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>clearTimeout(lpT)));
 document.addEventListener('click',e=>{const t=e.target.closest?e.target:null;if(!t)return;const pop=t.closest('#bpop');
  if(pop){e.preventDefault();e.stopPropagation();const st=t.closest('[data-bstep]');if(st){bPopN=Math.max(0,bPopN+(+st.dataset.bstep));$('#bpopN').textContent=fmt(bPopN);return}
   if(t.closest('[data-bpopok]')){if(bPopB)bSetVal(bPopB,bPopN);bPopHide();return}if(t.closest('[data-bpopx]')){if(bPopB)bSetVal(bPopB,0);bPopHide();return}return}
  const b=t.closest('#bulk .btap');if(bPopB&&!lpDone){const was=bPopB;bPopHide();if(!b||b===was){if(b){e.preventDefault();e.stopPropagation()}return}}if(!b)return;e.preventDefault();e.stopPropagation();if(lpDone){lpDone=false;return}
  const cur=num(b.querySelector('[data-bp]').value)||0,rd=penInfo(b.dataset.bt).ready;if(cur>0){bSetVal(b,0);return}if(rd>0){bSetVal(b,rd);return}const ch=penInfo(b.dataset.bt).chicks;bPopShow(b,ch||1,bWarn(b.dataset.bt))},true);
 addEventListener('scroll',()=>{if(bPopB)bPopHide()},{passive:true});
 document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#bulk .btap'))e.preventDefault()})}
const num=toNum;
function bPick(bk){const f=bk.closest('#bulk');f.querySelectorAll('[data-bpick]').forEach(b=>b.classList.toggle('on',b===bk));f.querySelectorAll('[data-bsec]').forEach(x=>x.classList.toggle('bhide',x.dataset.bsec!==bk.dataset.bpick));
 try{bk.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})}catch(_){}const sec=f.querySelector('[data-bsec="'+bk.dataset.bpick+'"]');if(sec){const r=sec.getBoundingClientRect();if(r.top>innerHeight*.6||r.top<0)f.querySelector('.bpk').scrollIntoView({block:'start',behavior:'smooth'})}
 const nx=sec&&sec.querySelector('[data-bnext]');if(nx){const cs=[...f.querySelectorAll('[data-bpick]')].filter(b=>b.offsetParent);nx.style.display=cs.indexOf(bk)<cs.length-1?'':'none'}}
function bulkAmt(){bFoot();document.querySelectorAll('#bulk [data-bsec]').forEach(sec=>{const t=[...sec.querySelectorAll('[data-bp]')].reduce((a,n)=>a+(num(n.value)||0),0),e=sec.querySelector('.bs'),pk=document.querySelector('#bulk [data-bpick="'+sec.dataset.bsec+'"]');if(e)e.textContent=t?fmt(t)+' فرخ':'';if(pk){pk.classList.toggle('has',t>0);const sm=pk.querySelector('.bt');if(t){if(sm)sm.textContent=fmt(t);else pk.insertAdjacentHTML('beforeend','<i class="bt">'+fmt(t)+'</i>')}else if(sm)sm.remove()}});const sale=$('#bDest')&&$('#bDest').value==='بيع'&&!ISW();const f=$('#bPriceF');if(!f)return;f.style.display=sale?'':'none';
 const pr=toNum($('#bPrice').value),tot=[...sh.querySelectorAll('[data-bp]')].reduce((a,n)=>a+(num(n.value)||0),0),o=$('#bAmt');
 o.innerHTML=sale&&pr>0&&tot>0?` · <b class="num">${fmt(Math.round(tot*pr*100)/100)}</b> ر.س`:''}
/* ورقة سحب دخلت بعد جرد قال «مفقودة»: الفروخ كانت منسحبة — السحب يشيلها من المفقود عشان ما تنحسب مرتين */
const topOf=p=>isKid(p)?parentOf(p):p;
/* back = اللي شاله سحب قديم (lf) ونبي نرجّعه (حذف أو تعديل السحب) */
function lostPlan(items,back){const add={},ghost={};(back||[]).forEach(f=>{if(!f||!f.id||!(+f.n>0))return;if(recs.some(x=>x.id===f.id))add[f.id]=(add[f.id]||0)+(+f.n);else if(f.x){ghost[f.id]=ghost[f.id]||{x:{...f.x,id:f.id},n:0};ghost[f.id].n+=+f.n}});
 const pool=recs.filter(x=>x.type==='death'&&x.lost&&(+x.count>0||add[x.id])).map(x=>({x,base:+x.count||0,left:(+x.count||0)+(add[x.id]||0)})).concat(Object.values(ghost).map(g=>({x:g.x,base:0,left:g.n,ghost:1})));
 const used={},fix=items.map(()=>[]);
 items.forEach((it,i)=>{let n=it.c;for(const o of pool.filter(o=>topOf(o.x.pen)===topOf(it.pen)&&o.x.date>=it.date&&o.x.date<=addDays(it.date,10)).sort((a,b)=>a.x.date<b.x.date?-1:1)){if(n<=0)break;const k=Math.min(n,o.left);if(k>0){o.left-=k;n-=k;used[it.pen]=(used[it.pen]||0)+k;const {id,...d}=o.x;fix[i].push({id,n:k,x:d})}}});
 const upd=[];pool.forEach(o=>{if(o.left!==o.base){const {id,...d}=o.x;upd.push({id,left:o.left,x:d,ghost:!!o.ghost})}});return {used,upd,fix}}
async function lostApply(P){if(!P||!P.upd.length)return;if(db){const b=db.batch();P.upd.forEach(u=>{const ref=db.doc(FP()+'records/'+u.id);if(u.left>0){if(u.ghost)b.set(ref,{...u.x,count:u.left});else b.update(ref,{count:u.left})}else if(!u.ghost)b.delete(ref)});try{await b.commit()}catch(err){toast(why(err))}}
 else{P.upd.forEach(u=>{if(u.left>0){const r=recs.find(x=>x.id===u.id);if(r)r.count=u.left;else recs.push({id:u.id,...u.x,count:u.left})}else recs=recs.filter(x=>x.id!==u.id)});render()}}
async function saveBulk(e){e.preventDefault();const date=$('#bDate').value||today(),dest=$('#bDest').value,price=dest==='بيع'&&!ISW()?toNum($('#bPrice').value):0;
 if(!isFinite(price)||price<0){$('#bErr').textContent='سعر الحبة غير صحيح';return}
 if(date>today()){$('#bErr').textContent='تاريخ السحب بعد اليوم، صحّحه';return}
 const all_=[...sh.querySelectorAll('[data-bp]')].map(n=>({pen:n.dataset.bp,c:num(n.value)}));
 const bad=all_.filter(x=>!Number.isInteger(x.c)||x.c<0);
 if(bad.length){$('#bErr').textContent='رقم غير صحيح في: '+bad.map(x=>x.pen).join('، ');return}
 const items=all_.filter(x=>x.c>0);
 if(!items.length){$('#bErr').textContent='اكتب عدد الفروخ لعشة وحدة على الأقل';return}
 const btn=e.target.querySelector('[type=submit]');if(btn.disabled)return;btn.disabled=true;
 if(date<addDays(today(),-10)&&!await ask('تاريخ الورقة '+fd(date)+'، أقدم من 10 أيام. الأفضل تدخل ورقة السحب خلال 10 أيام عشان تنضبط مع الجرد.\n\nتحفظها بهالتاريخ؟')){btn.disabled=false;return}
 const dup=items.filter(x=>recs.some(r=>r.type==='pull'&&r.date===date&&r.pen===x.pen));
 if(dup.length&&!await ask('فيه سحب مسجّل من قبل بنفس التاريخ ('+fd(date)+') لـ '+fmt(dup.length)+' '+(hasCages()?'وحدة':'عشة')+': '+dup.slice(0,6).map(x=>x.pen).join('، ')+(dup.length>6?'…':'')+'.\n\nإذا هي نفس الورقة لا تحفظها مرة ثانية. تحفظها؟')){btn.disabled=false;return}
 const now=Date.now();const LP=lostPlan(items.map(x=>({pen:x.pen,c:x.c,date})));
 const docs=items.map((x,k)=>({id:'p'+now.toString(36)+k,data:Object.assign({pen:x.pen,type:'pull',count:x.c,dest,date,ts:now,lf:LP.fix[k]},price>0?{price,amount:Math.round(x.c*price*100)/100}:{})}));
 const short=items.map(x=>({pen:x.pen,m:x.c-rawInfo(x.pen).chicks-(LP.used[x.pen]||0)})).filter(x=>x.m>0);
 if(short.length&&await ask(fmt(short.length)+' '+(hasCages()?'وحدة':'عشة')+' سحبها أكثر من الفروخ المسجّلة فيها (الفرق '+short.reduce((a,x)=>a+x.m,0)+' فرخ).\n\nتبي أسجّل فقس تلقائي قبل '+cfg.pullAge+' يوم بالفرق عشان تنضبط الأرقام؟'))
  short.forEach((x,k)=>docs.unshift({id:'h'+now.toString(36)+k,data:{pen:x.pen,type:'hatch',count:x.m,date:addDays(date,-cfg.pullAge),note:'فقس تلقائي مع السحب',ts:now-1}}));
 if(db){for(let j=0;j<docs.length;j+=400){const b=db.batch();docs.slice(j,j+400).forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.data));b.commit().catch(err=>toast(why(err)))}}
 else{docs.forEach(d=>recs.push({id:d.id,...d.data}));render()}
 lostApply(LP);
 closeSheet();toast('تم حفظ سحب '+fmt(items.reduce((a,x)=>a+x.c,0))+' فرخ')}
/* الجرد: العامل يكتب الموجود (بيض، فروخ) والتالف، والتطبيق يقارن بآخر حالة ويحسب الجديد بدون تكرار */
/* الفقس = الفروخ الحية + الميتة اللي لقاها − اللي كانت؛ والناقص بدون سبب ينحسب نفوق فروخ */
function invCalc(E,C,e,c,t,dc=0){const h=Math.max(0,c+dc-C),l=Math.max(0,C-c-dc),x=e-E+h+t;return {h,l,dc,n:Math.max(0,x),bad:t+Math.max(0,-x)}}
let invMode=store.get('ar.invMode')||'cage';
const invPM=p=>SYS()==='pen'?'pen':SYS()==='cage'?'cage':((cfg.invModes||{})[p]||invMode);
function invUnits(only){if(SYS()==='pen'||!hasCages()){const tp=only?(isKid(only)?parentOf(only):only):null;return [{k:'__all',l:'العشش',u:(tp?[tp]:TOP()).map(p=>[p,p])}]}const G=[];const solo=TOP().filter(p=>!kidsOf(p).length),nest=TOP().filter(p=>kidsOf(p).length);
 if(solo.length)G.push({k:'__solo',l:nest.length?'العشش':'الكل',u:solo.map(p=>[p,p])});nest.forEach(p=>G.push({k:p,l:p,nest:1,u:invPM(p)==='pen'?[[p,p]]:kidsOf(p).map(c=>[c,c.slice(p.length+1)])}));
 if(!only)return G;if(isKid(only))return [{k:only,l:only,u:[[only,only]]}];const g=G.find(g=>g.k===only);if(g&&g.k==='__solo')return [{k:only,l:only,u:[[only,only]]}];return g?[g]:[{k:only,l:only,u:[[only,only]]}]}
function invRow(c,lbl,g,tile){const i=penInfo(c),E=i.eggN,C=i.chicks,NM={e:'بيض موجود',c:'فروخ موجودة',t:'بيض تالف',x:'فروخ ميتة',d:'نفوق كبار'},st=(k,v,cls)=>`<input class="ivi ${cls}" type="number" min="0" step="1" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" data-iv="${c}" data-k="${k}" value="${k==='e'||k==='c'?v:(v||'')}" placeholder="0" aria-label="${NM[k]} ${c}">`;
 const first=![c,...(isKid(c)?[parentOf(c)]:kidsOf(c))].some(u=>recsOf(u).some(x=>x.inv||x.type==='egg'||x.type==='hatch'));const np=true;/* النقص بالجرد دايم يسأل: ماتت ولا مفقودة (ورقة سحب ما دخلت بعد) */
 if(tile)return `<div class="ivr ivt" role="button" tabindex="0" data-g="${esc(g)}" data-first="${first?1:0}" data-np="${np?1:0}" data-ivr="${c}" data-e0="${E}" data-c0="${C}" aria-label="محكر ${esc(lbl)}"><b class="ivl" dir="ltr">${esc(lbl)}</b><span class="ivs2"></span><span class="ivlb"></span><span class="ivk"></span>${['e','c','t','x','d'].map(k=>`<input type="hidden" data-iv="${c}" data-k="${k}" value="${k==='e'?E:k==='c'?C:''}">`).join('')}<small class="ivd"></small><div class="ivq" hidden><span></span><button type="button" data-ivq="dead">ماتت</button><button type="button" data-ivq="lost">مفقودة</button></div></div>`;
 return `<div class="ivr" data-g="${esc(g)}" data-first="${first?1:0}" data-np="${np?1:0}" data-ivr="${c}" data-e0="${E}" data-c0="${C}"><b class="ivl" dir="ltr">${esc(lbl)}</b>${st('e',E,'ve')}${st('c',C,'vc')}${st('t',0,'vt')}${st('x',0,'vx')}${st('d',0,'vd')}<small class="ivd"></small><div class="ivq" hidden><span></span><button type="button" data-ivq="dead">ماتت</button><button type="button" data-ivq="lost">مفقودة</button></div></div>`}
/* جرد العشة كاملة: الفرق ينقسم على محاكرها (الفقس والتالف من أقدم بيض، النقص من اللي فيها فروخ، والنفوق من أكثرها طيور) */
function invSplit(x){const P=x.pen,U=[P,...kidsOf(P)].map(u=>({u,i:rawInfo(u)})),out=[];const egg0=o=>o.i.eggs.length?o.i.eggs[0].due:'9';
 const hat={},bad={},put=(m,u,k)=>{m[u]=(m[u]||0)+k};
 let h=x.h,b=x.bad;const left={};U.forEach(o=>left[o.u]=o.i.eggN);
 for(const o of U.slice().sort((a,c)=>egg0(a)<egg0(c)?-1:1)){if(h<=0)break;const k=Math.min(h,left[o.u]);if(k>0){put(hat,o.u,k);left[o.u]-=k;h-=k}}
 if(h>0)put(hat,(U.find(o=>o.i.pairs)||U[0]).u,h);
 for(const o of U.slice().sort((a,c)=>egg0(a)<egg0(c)?-1:1)){if(b<=0)break;const k=Math.min(b,left[o.u]);if(k>0){put(bad,o.u,k);left[o.u]-=k;b-=k}}
 if(b>0)put(bad,U[0].u,b);
 Object.keys({...hat,...bad}).forEach(u=>out.push(Object.assign({pen:u,type:'hatch',count:hat[u]||0},bad[u]?{bad:bad[u]}:{})));
 if(x.n)out.push(Object.assign({pen:P,type:'egg',count:x.n},x.first?{open:1,note:'جرد · رصيد أول'}:{}));
 const av={};U.forEach(o=>av[o.u]=o.i.chicks+(hat[o.u]||0));const kill=(n,why)=>{for(const o of U.slice().sort((a,c)=>av[c.u]-av[a.u])){if(n<=0)break;const k=Math.min(n,av[o.u]);if(k>0){out.push({pen:o.u,type:'death',count:k,who:'فروخ',reason:why});av[o.u]-=k;n-=k}}if(n>0)out.push({pen:P,type:'death',count:n,who:'فروخ',reason:why})};
 kill(x.dc||0,'لقاه العامل بالجرد');kill(x.l,x.q==='lost'?'مفقود بالجرد':'نقص بالجرد');if(x.q==='lost')out.forEach(o=>{if(o.reason==='مفقود بالجرد')o.lost=1});
 let d=x.dd;for(const o of U.slice().sort((a,c)=>c.i.birds-a.i.birds)){if(d<=0)break;const k=Math.min(d,o.i.birds)||d;out.push({pen:o.u,type:'death',count:k,who:'كبار',reason:'لقاه العامل بالجرد'});d-=k}
 return out}
/* جرد كل محكر وعلى العشة نفسها بيض أو فروخ ما توزعت (بعد تقسيمها لمحاكر): اللي يلقاه العامل بالمحاكر ينحسب منها أول، ما ينحسب جديد */
function invMove(ch){const out=[],P={};
 ch.filter(x=>isKid(x.pen)&&!x.first).forEach(x=>{const p=parentOf(x.pen);if(!P[p]){const o=rawInfo(p);P[p]={e:o.eggs.map(b=>({d:addDays(b.due,-cfg.hatchDays),n:b.count})),c:[...o.bat.map(b=>({d:addDays(b.rd,-cfg.pullAge),n:b.n})),...(o.ready?[{d:addDays(today(),-cfg.pullAge),n:o.ready}]:[])].sort((a,b)=>a.d<b.d?-1:1),E:0,C:0}}
  const q=P[p],pull=(arr,n)=>{let d='',got=0;for(const b of arr){if(got>=n)break;const k=Math.min(b.n,n-got);if(k>0){if(!d)d=b.d;b.n-=k;got+=k}}return [got,d]};
  const [k,cd]=pull(q.c,x.h);let C2=x.C+k,y=invCalc(x.E,C2,x.e,x.c,x.t,x.dc);const [j,ed]=pull(q.e,y.n);const E2=x.E+j;y=invCalc(E2,C2,x.e,x.c,x.t,x.dc);
  if(j||k){Object.assign(x,y);q.E+=j;q.C+=k;out.push(Object.assign({pen:x.pen,type:'adj',note:'من العشة '+p+' بالجرد'},j?{eggs:j,edate:ed}:{},k?{chicks:k,cdate:cd}:{}))}});
 Object.entries(P).forEach(([p,q])=>{if(q.E||q.C)out.push(Object.assign({pen:p,type:'adj',note:'توزعت على المحاكر بالجرد'},q.E?{eggs:-q.E}:{},q.C?{chicks:-q.C}:{}))});return out}
/* جرد المحاكر بالضغط: كل ضغطة تنقل المحكر للحالة اللي بعدها */
const IVS=[[0,0],[1,0],[2,0],[0,1],[0,2],[1,1]];
const ivName=(e,c)=>!e&&!c?'فاضي':!c?(e===1?'بيضة':e===2?'بيضتين':e+' بيض'):!e?(c===1?'فرخ':c===2?'فرخين':c+' فروخ'):(e===1&&c===1?'بيضة وفرخ':e+' بيض و'+c+' فرخ');
const ivIco=(n,s)=>n<=0?'':n<=2?s.repeat(n):s+'×'+n;
function ivTile(r){const v=k=>num(r.querySelector(`[data-k="${k}"]`).value||'0')||0,e=v('e'),c=v('c'),t=v('t'),x=v('x'),d=v('d'),E=+r.dataset.e0,C=+r.dataset.c0,ch=e!==E||c!==C;
 r.querySelector('.ivs2').textContent=(ivIco(e,'🥚')+ivIco(c,'🐣'))||'·';r.querySelector('.ivlb').textContent=ch?ivName(E,C)+' ← '+ivName(e,c):ivName(e,c);
 r.querySelector('.ivk').textContent=[t?t+' تالف':'',x?x+' ميت':'',d?d+' نفوق':''].filter(Boolean).join(' · ');r.classList.toggle('ivx',!!(t||x||d))}
function ivTap(r){const v=k=>num(r.querySelector(`[data-k="${k}"]`).value||'0')||0,e=v('e'),c=v('c'),k=IVS.findIndex(([a,b])=>a===e&&b===c),[ne,nc]=IVS[(k+1)%IVS.length];
 r.querySelector('[data-k="e"]').value=ne;r.querySelector('[data-k="c"]').value=nc;haptic(5);invSync()}
let ivPopR=null,ivPopAt=0;
function ivPop(r){ivPopR=r;ivPopAt=Date.now();const v=k=>num(r.querySelector(`[data-k="${k}"]`).value||'0')||0,L=[['e','بيض موجود'],['c','فروخ موجودة'],['t','بيض تالف'],['x','فرخ ميت'],['d','نفوق كبير']];
 const el=document.createElement('div');el.className='askbg ivpopbg on';el.innerHTML=`<div class="ask ivpop" role="dialog" aria-modal="true"><h3>محكر <span dir="ltr">${esc(r.dataset.ivr)}</span></h3>${L.map(([k,l])=>`<div class="ivpr"><span>${l}</span><div class="ivst"><button type="button" data-ivpk="${k}|-1" aria-label="نقص">−</button><i data-ivpv="${k}">${v(k)}</i><button type="button" data-ivpk="${k}|1" aria-label="زيادة">+</button></div></div>`).join('')}
 <div class="ivpq" ${r.classList.contains('ivask')||r.dataset.q?'':'hidden'}><span>الفروخ الناقصة:</span><button type="button" data-ivpq="dead" class="${r.dataset.q==='dead'?'on':''}">ماتت</button><button type="button" data-ivpq="lost" class="${r.dataset.q==='lost'?'on':''}">مفقودة</button></div>
 <div class="ask-b"><button type="button" class="btn" data-ivpok>تم</button></div></div>`;document.body.appendChild(el)}
function ivPopClose(){const el=$('.ivpopbg');if(el)el.remove();if(ivPopR){invSync();ivPopR=null}}
document.addEventListener('click',e=>{const t=e.target.closest?e.target:null;if(!t||!ivPopR)return;
 const b=t.closest('[data-ivpk]');if(b){const [k,d]=b.dataset.ivpk.split('|'),inp=ivPopR.querySelector(`[data-k="${k}"]`),n=Math.max(0,(num(inp.value||'0')||0)+(+d));inp.value=n;$(`[data-ivpv="${k}"]`).textContent=n;invSync();const q=$('.ivpq');if(q)q.hidden=!ivPopR.classList.contains('ivask')&&!ivPopR.dataset.q;return}
 const q=t.closest('[data-ivpq]');if(q){ivPopR.dataset.q=q.dataset.ivpq;document.querySelectorAll('[data-ivpq]').forEach(x=>x.classList.toggle('on',x===q));invSync();return}
 if(Date.now()-ivPopAt<500){e.stopPropagation();return}if(t.closest('[data-ivpok]')||t.classList.contains('ivpopbg')){e.stopPropagation();ivPopClose()}},true);
let ivLp=null,ivLong=false;
document.addEventListener('pointerdown',e=>{const r=e.target.closest&&e.target.closest('.ivt');if(!r)return;ivLong=false;clearTimeout(ivLp);ivLp=setTimeout(()=>{ivLong=true;haptic(15);ivPop(r)},450)});
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,()=>clearTimeout(ivLp)));
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('.ivt'))e.preventDefault()});
let invOnly=null;
function invSheet(only){sheetPen=null;invOnly=only||null;const G=invUnits(invOnly),act=G[0]&&G[0].k;
 openSheet(`<div class="shd"><h2>جرد${invOnly?' <span dir="ltr">'+esc(invOnly)+'</span>':''}</h2>${X}</div><form id="invF" novalidate>
 <p class="ivtip">اكتب الموجود قدامك الحين، والتطبيق يحسب الجديد لحاله. البيض المكسور أو الخربان أو اللي انشال اكتبه بـ«تالف»، والفروخ الميتة بـ«فروخ ميتة»، والطيور الكبيرة الميتة بـ«نفوق كبار». «فروخ موجودة» = الحية بس.</p>
 
 <div class="f"><label for="ivDate">التاريخ</label><input id="ivDate" type="date" value="${today()}" max="${today()}"></div>
 ${G.length>1?`<div class="bpk">${G.map(g=>`<button type="button" class="${g.k===act?'on':''}" data-ivpick="${esc(g.k)}"><b dir="ltr">${esc(g.l)}</b><small>${fmt(g.u.length)} ${g.k==='__solo'?'عشة':'محكر'}</small></button>`).join('')}</div>`:''}
 <div class="ivh"${G.some(g=>g.u.some(([c])=>!(isKid(c)||isCage(c))))?'':' hidden'}><span></span><span style="color:var(--vio)">بيض موجود</span><span style="color:var(--chk)">فروخ موجودة</span><span style="color:var(--bad)">بيض تالف</span><span style="color:var(--bad)">فروخ ميتة</span><span style="color:var(--mute)">نفوق كبار</span></div>
 ${G.map(g=>`<div class="ivs${g.k===act?'':' bhide'}" data-ivsec="${esc(g.k)}">${g.nest&&SYS()==='both'?`<div class="seg ivm" role="group" aria-label="جرد ${esc(g.k)} حسب"><button type="button" data-ivmode="pen" data-ivp="${esc(g.k)}" class="${invPM(g.k)==='pen'?'on':''}">${esc(g.k)} كاملة</button><button type="button" data-ivmode="cage" data-ivp="${esc(g.k)}" class="${invPM(g.k)!=='pen'?'on':''}">كل محكر</button></div>`:''}${(()=>{const cg=([c])=>isKid(c)||isCage(c),R=g.u.filter(u=>!cg(u)),Q=g.u.filter(cg);return R.map(([c,l])=>invRow(c,l,g.k)).join('')+(Q.length?`<p class="ivgt">اضغط المحكر عشان تغيّر حالته، واللي ما تلمسه يبقى مثل آخر جرد. ضغطة طويلة = أرقام، تالف، ميت، نفوق.</p><div class="ivg">${Q.map(([c,l])=>invRow(c,l,g.k,1)).join('')}</div>`:'')})()}</div>`).join('')}
 <div class="bfoot"><span class="ivsum" id="ivSum"></span><div class="err" id="ivErr"></div><button class="btn" type="submit" id="ivSave" disabled>ما فيه تغيير</button></div></form>`);invSync()}
function invPick(k){sh.querySelectorAll('[data-ivpick]').forEach(b=>b.classList.toggle('on',b.dataset.ivpick===k));sh.querySelectorAll('[data-ivsec]').forEach(x=>x.classList.toggle('bhide',x.dataset.ivsec!==k))}
function invStep(b){const [c,k,d]=b.dataset.ivs.split('|'),inp=sh.querySelector(`[data-iv="${c}"][data-k="${k}"]`);if(!inp)return;inp.value=String(Math.max(0,(num(inp.value)||0)+(+d)));haptic(5);invSync()}
function invRead(){return [...sh.querySelectorAll('[data-ivr]')].map(r=>{const g=k=>r.querySelector(`[data-k="${k}"]`).value,E=+r.dataset.e0,C=+r.dataset.c0,e=num(g('e')),c=num(g('c')),t=num(g('t')||'0'),dc=num(g('x')||'0'),dd=num(g('d')||'0');
 const ok=[e,c,t,dc,dd].every(v=>Number.isInteger(v)&&v>=0);return {r,pen:r.dataset.ivr,first:r.dataset.first==='1',np:r.dataset.np==='1',q:r.dataset.q||'',E,C,e,c,t,dd,ok,...(ok?(r.dataset.first==='1'?{h:0,l:0,n:0,bad:t,dc,oe:Math.max(0,e-E),oc:Math.max(0,c-C)}:invCalc(E,C,e,c,t,dc)):{})}})}
function invTxt(x){const a=[];if(x.oe||x.oc)a.push('رصيد أول: '+[x.oe?fmt(x.oe)+' بيض':'',x.oc?fmt(x.oc)+' فرخ':''].filter(Boolean).join(' و'));if(x.n)a.push('+'+fmt(x.n)+' بيض جديد');if(x.h)a.push(fmt(x.h)+' فقس');if(x.bad)a.push(fmt(x.bad)+' تالف');if(x.dc)a.push(fmt(x.dc)+' فرخ ميت');if(x.l)a.push(fmt(x.l)+(x.q==='lost'?' فرخ مفقود':x.q==='dead'?' فرخ مات':' فرخ ناقص'));if(x.dd)a.push(fmt(x.dd)+' نفوق');return a.join(' · ')}
function invSync(){sh.querySelectorAll('.ivt').forEach(ivTile);const L=invRead();let N=0,H=0,B=0,D=0,M=0,Q=0,OE=0,OC=0,k=0;L.forEach(x=>{const d=x.r.querySelector('.ivd');if(!x.ok){d.textContent='رقم غير صحيح';x.r.classList.add('bad');return}x.r.classList.remove('bad');const t=invTxt(x);d.textContent=t;{const qq=x.r.querySelector('.ivq'),need=x.l>0&&x.np;qq.hidden=!need;if(need){qq.firstChild.textContent=fmt(x.l)+' فرخ ناقص:';qq.querySelectorAll('[data-ivq]').forEach(b=>b.classList.toggle('on',b.dataset.ivq===x.q))}if(need&&!x.q)x.r.classList.add('ivask')}x.r.classList.toggle('ivask',x.l>0&&x.np&&!x.q);x.r.classList.toggle('ch',!!t);
  x.r.querySelectorAll('[data-k]').forEach(i=>i.classList.toggle('ch',(i.dataset.k==='e'&&x.e!==x.E)||(i.dataset.k==='c'&&x.c!==x.C)||(i.dataset.k==='t'&&x.t>0)||(i.dataset.k==='d'&&x.dd>0)||(i.dataset.k==='x'&&x.dc>0)));if(t){k++;N+=x.n;H+=x.h;B+=x.bad;D+=x.l;M+=x.dd;Q+=x.dc;OE+=x.oe||0;OC+=x.oc||0}});
 sh.querySelectorAll('[data-ivpick]').forEach(b=>{const n=L.filter(x=>x.ok&&invTxt(x)&&x.r.dataset.g===b.dataset.ivpick).length;b.classList.toggle('has',n>0);const sm=b.querySelector('.bt');if(n){if(sm)sm.textContent=fmt(n);else b.insertAdjacentHTML('beforeend','<i class="bt">'+fmt(n)+'</i>')}else if(sm)sm.remove()});
 const s=$('#ivSum'),b=$('#ivSave');if(!b)return;const bad=L.some(x=>!x.ok),qn=L.filter(x=>x.ok&&x.l>0&&x.np&&!x.q).length;s.textContent=invTxt({n:N,h:H,bad:B,l:D,dd:M,dc:Q,oe:OE,oc:OC});b.disabled=!k||bad||qn>0;b.closest('.bfoot').classList.toggle('has',!!k);b.textContent=bad?'صحّح الأرقام':qn?`حدّد الفروخ الناقصة (${fmt(qn)}): ماتت ولا مفقودة`:k?`حفظ الجرد · ${fmt(k)} ${hasCages()?'وحدة':'عشة'}`:'ما فيه تغيير'}
async function saveInv(e){e.preventDefault();const date=$('#ivDate').value||today(),L=invRead();if(L.some(x=>!x.ok)){$('#ivErr').textContent='فيه رقم غير صحيح';return}if(L.some(x=>x.ok&&x.l>0&&x.np&&!x.q)){$('#ivErr').textContent='حدّد الفروخ الناقصة: ماتت ولا مفقودة';return}
 const ch=L.filter(x=>invTxt(x));if(!ch.length)return;const mv=atDo(date,()=>invMove(ch));const btn=$('#ivSave');if(btn.disabled)return;btn.disabled=true;
 const now=Date.now(),docs=[];let k=0;const add=o=>docs.push({id:'v'+now.toString(36)+(k++),data:{note:'جرد',...o,date,ts:now,inv:1}});
 mv.forEach(add);ch.forEach(x=>{if(x.first){if(x.oe||x.oc||x.t||x.dc)add(Object.assign({pen:x.pen,type:'adj',note:'جرد · رصيد أول'},x.oe+x.t?{eggs:x.oe+x.t}:{},x.oc+x.dc?{chicks:x.oc+x.dc}:{}));if(x.t)add({pen:x.pen,type:'hatch',count:0,bad:x.t});if(x.dc)add({pen:x.pen,type:'death',count:x.dc,who:'فروخ',reason:'لقاه العامل بالجرد'});if(x.dd)add({pen:x.pen,type:'death',count:x.dd,who:'كبار',reason:'لقاه العامل بالجرد'});return}if(!isKid(x.pen)&&kidsOf(x.pen).length){atDo(date,()=>invSplit(x)).forEach(add);return}if(x.n)add(Object.assign({pen:x.pen,type:'egg',count:x.n},x.first?{open:1,note:'جرد · رصيد أول'}:{}));if(x.h||x.bad)add(Object.assign({pen:x.pen,type:'hatch',count:x.h},x.bad?{bad:x.bad}:{}));if(x.dc)add({pen:x.pen,type:'death',count:x.dc,who:'فروخ',reason:'لقاه العامل بالجرد'});if(x.l)add(Object.assign({pen:x.pen,type:'death',count:x.l,who:'فروخ',reason:x.q==='lost'?'مفقود بالجرد':'نقص بالجرد'},x.q==='lost'?{lost:1}:{}));if(x.dd)add({pen:x.pen,type:'death',count:x.dd,who:'كبار',reason:'لقاه العامل بالجرد'})});
 if(db){for(let j=0;j<docs.length;j+=400){const b=db.batch();docs.slice(j,j+400).forEach(d=>b.set(db.doc(FP()+'records/'+d.id),d.data));b.commit().catch(err=>toast(why(err)))}}
 else{docs.forEach(d=>recs.push({id:d.id,...d.data}));render()}
 closeSheet();toast('تم حفظ الجرد · '+invTxt(ch.reduce((a,x)=>({n:a.n+x.n,h:a.h+x.h,bad:a.bad+x.bad,l:a.l+x.l,dd:a.dd+x.dd,dc:a.dc+x.dc,oe:a.oe+(x.oe||0),oc:a.oc+(x.oc||0)}),{n:0,h:0,bad:0,l:0,dd:0,dc:0,oe:0,oc:0})))}
const SHEETS={"daily":"\u003cdiv style=\"width:1123px;height:794px;box-sizing:border-box;padding:26px 36px 24px;background:#ffffff;font-family:Tajawal,sans-serif;color:#1b1f1c;display:flex;flex-direction:column;gap:10px\">\n\u003cdiv style=\"display:flex;align-items:center;justify-content:space-between;gap:24px\">\n\u003cdiv style=\"display:flex;align-items:center;gap:12px\">\n\u003csvg viewBox=\"50 10 370 270\" style=\"width:58px;height:auto;display:block\" aria-hidden=\"true\">\u003cg stroke=\"#ffffff\" stroke-width=\"7\" stroke-linejoin=\"round\">\u003cpath fill=\"#0a7a3c\" d=\"M206 196 C 196 120, 236 46, 304 18 C 312 84, 284 150, 230 196 Z\">\u003c/path>\u003cpath fill=\"#13a352\" d=\"M200 206 C 246 126, 322 80, 406 70 C 384 140, 310 196, 214 214 Z\">\u003c/path>\u003cpath fill=\"#0a7a3c\" d=\"M210 252 C 270 220, 340 212, 396 226 C 356 262, 290 274, 226 268 Z\">\u003c/path>\u003cpath fill=\"#00924a\" d=\"M84 128 C 88 100, 118 88, 142 102 C 160 112, 168 140, 186 160 C 214 190, 270 206, 352 204 C 312 248, 236 270, 176 252 C 128 238, 100 200, 100 158 C 100 146, 96 136, 84 132 Z\">\u003c/path>\u003c/g>\u003cpath fill=\"#e3a508\" d=\"M98 118 Q 74 122 64 134 Q 80 137 100 136 Z\">\u003c/path>\u003ccircle cx=\"113\" cy=\"115\" r=\"6.5\" fill=\"#ffffff\">\u003c/circle>\u003cpath d=\"M178 222 C 214 238, 262 238, 300 226\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"5\" stroke-linecap=\"round\">\u003c/path>\u003c/svg>\n\u003cdiv style=\"display:flex;flex-direction:column\">\n\u003cdiv style=\"font-family:'Reem Kufi',Tajawal,sans-serif;font-weight:700;font-size:24px;line-height:1.1;color:#b78100\">أرياش\u003c/div>\n\u003ch1 style=\"margin:0;font-size:24px;font-weight:800;line-height:1.2\">سجل العشش اليومي\u003c/h1>\n\u003cdiv style=\"display:flex;gap:10px;font-size:12px;color:#4a554e;line-height:1.3\">\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600\" lang=\"ur\">روزانہ ریکارڈ\u003c/span>\u003cspan>·\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600\" lang=\"am\">የዕለት መዝገብ\u003c/span>\u003c/div>\n\u003c/div>\u003c/div>\n\u003cdiv style=\"display:flex;gap:26px;align-items:flex-end\">\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:15px\">التاريخ\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">تاریخ\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ቀን\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:140px;border-bottom:1.5px solid #1b1f1c;height:30px\">\u003c/span>\u003c/div>\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:15px\">اسم العامل\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">کارکن کا نام\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">የሠራተኛ ስም\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:180px;border-bottom:1.5px solid #1b1f1c;height:30px\">\u003c/span>\u003c/div>\u003c/div>\n\u003c/div>\n\u003ctable class=\"tsd\">\n\u003cthead>\u003ctr>\u003cth scope=\"col\" style=\"width:8%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">العشة\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">باڑا\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ክፍል\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:9%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">بيض موجود\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">موجود انڈے\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ያሉ እንቁላሎች\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:9%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">فروخ موجودة\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">موجود بچے\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ያሉ ጫጩቶች\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:8%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">بيض تالف\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">خراب انڈے\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">የተበላሹ እንቁላሎች\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:8%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">فروخ ميتة\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">مردہ بچے\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">የሞቱ ጫጩቶች\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:9%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">نفوق كبار\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">مردہ بڑے پرندے\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">የሞቱ ትላልቅ ወፎች\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:12%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">سبب النفوق\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">موت کی وجہ\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">የሞት ምክንያት\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:9%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">بيع (عدد)\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">فروخت (تعداد)\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ሽያጭ (ብዛት)\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:13%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">تطعيم / علاج\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">ویکسین / علاج\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ክትባት / ህክምና\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:15%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:13px\">ملاحظات\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">نوٹ\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ማስታወሻ\u003c/span>\u003c/div>\u003c/th>\u003c/tr>\u003c/thead>\n\u003ctbody>\u003ctr>\u003cth scope=\"row\">A1\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A2\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A3\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A4\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A5\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A6\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A7\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A8\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A9\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A10\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A11\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A12\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A13\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A14\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A15\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A16\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A17\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A18\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A19\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A20\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003c/tbody>\n\u003c/table>\n\u003cdiv style=\"display:flex;justify-content:space-between;align-items:flex-end;gap:20px\">\n\u003cdiv style=\"display:flex;flex-direction:column;gap:1px;font-size:12px;color:#3f4a43;line-height:1.35\">\u003cspan style=\"font-weight:700\">اكتب العدد فقط في كل خانة · اترك الخانة فاضية إذا ما فيه شي · سلّم الورقة آخر اليوم\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:500\" lang=\"ur\">ہر خانے میں صرف تعداد لکھیں · کچھ نہ ہو تو خالی چھوڑ دیں · دن کے آخر میں کاغذ جمع کرائیں\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:500;font-size:11px\" lang=\"am\">በእያንዳንዱ ሳጥን ቁጥር ብቻ ይጻፉ · ምንም ከሌለ ባዶ ይተዉ · በቀኑ መጨረሻ ወረቀቱን ያስረክቡ\u003c/span>\u003c/div>\n\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px;flex:none\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:14px\">التوقيع\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">دستخط\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ፊርማ\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:130px;border-bottom:1.5px solid #1b1f1c;height:26px\">\u003c/span>\u003c/div>\n\u003c/div>\n\u003c/div>","pull":"\u003cdiv style=\"width:794px;height:1123px;box-sizing:border-box;padding:36px 36px 30px;background:#ffffff;font-family:Tajawal,sans-serif;color:#1b1f1c;display:flex;flex-direction:column;gap:14px\">\n\u003cdiv style=\"display:flex;align-items:center;gap:12px\">\n\u003csvg viewBox=\"50 10 370 270\" style=\"width:58px;height:auto;display:block\" aria-hidden=\"true\">\u003cg stroke=\"#ffffff\" stroke-width=\"7\" stroke-linejoin=\"round\">\u003cpath fill=\"#0a7a3c\" d=\"M206 196 C 196 120, 236 46, 304 18 C 312 84, 284 150, 230 196 Z\">\u003c/path>\u003cpath fill=\"#13a352\" d=\"M200 206 C 246 126, 322 80, 406 70 C 384 140, 310 196, 214 214 Z\">\u003c/path>\u003cpath fill=\"#0a7a3c\" d=\"M210 252 C 270 220, 340 212, 396 226 C 356 262, 290 274, 226 268 Z\">\u003c/path>\u003cpath fill=\"#00924a\" d=\"M84 128 C 88 100, 118 88, 142 102 C 160 112, 168 140, 186 160 C 214 190, 270 206, 352 204 C 312 248, 236 270, 176 252 C 128 238, 100 200, 100 158 C 100 146, 96 136, 84 132 Z\">\u003c/path>\u003c/g>\u003cpath fill=\"#e3a508\" d=\"M98 118 Q 74 122 64 134 Q 80 137 100 136 Z\">\u003c/path>\u003ccircle cx=\"113\" cy=\"115\" r=\"6.5\" fill=\"#ffffff\">\u003c/circle>\u003cpath d=\"M178 222 C 214 238, 262 238, 300 226\" fill=\"none\" stroke=\"#ffffff\" stroke-width=\"5\" stroke-linecap=\"round\">\u003c/path>\u003c/svg>\n\u003cdiv style=\"display:flex;flex-direction:column\">\n\u003cdiv style=\"font-family:'Reem Kufi',Tajawal,sans-serif;font-weight:700;font-size:24px;line-height:1.1;color:#b78100\">أرياش\u003c/div>\n\u003ch1 style=\"margin:0;font-size:24px;font-weight:800;line-height:1.2\">ورقة السحب\u003c/h1>\n\u003cdiv style=\"display:flex;gap:10px;font-size:12px;color:#4a554e;line-height:1.3\">\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600\" lang=\"ur\">بچے نکالنے کا ریکارڈ\u003c/span>\u003cspan>·\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600\" lang=\"am\">የጫጩት ማውጫ መዝገብ\u003c/span>\u003c/div>\n\u003c/div>\u003c/div>\n\u003cdiv style=\"display:flex;flex-wrap:wrap;gap:12px 22px;align-items:flex-end\">\n\u003cdiv style=\"display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:15px\">اليوم\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">دن\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ዕለት\u003c/span>\u003c/div>%%DAYS%%\u003c/div>\n\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:15px\">التاريخ\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">تاریخ\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ቀን\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:110px;border-bottom:1.5px solid #1b1f1c;height:30px\">\u003c/span>\u003c/div>\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:15px\">اسم العامل\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">کارکن کا نام\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">የሠራተኛ ስም\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:140px;border-bottom:1.5px solid #1b1f1c;height:30px\">\u003c/span>\u003c/div>\n\u003c/div>\n\u003ctable class=\"tsp\">\n\u003cthead>\u003ctr>\u003cth scope=\"col\" style=\"width:12%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">العشة\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">باڑا\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ክፍል\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:16%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">عدد الفروخ\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">بچوں کی تعداد\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">የጫጩት ብዛት\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:13%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">بيع\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">فروخت\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ሽያጭ\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:13%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">تربية\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">پرورش\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ለእርባታ\u003c/span>\u003c/div>\u003c/th>\u003cth scope=\"col\" style=\"width:46%\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">ملاحظات\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9\" lang=\"ur\">نوٹ\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"am\">ማስታወሻ\u003c/span>\u003c/div>\u003c/th>\u003c/tr>\u003c/thead>\n\u003ctbody>\u003ctr>\u003cth scope=\"row\">A1\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A2\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A3\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A4\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A5\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A6\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A7\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A8\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A9\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A10\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A11\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A12\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A13\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A14\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A15\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A16\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A17\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A18\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A19\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003ctr>\u003cth scope=\"row\">A20\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003c/tbody>\n\u003ctfoot>\u003ctr>\u003cth scope=\"row\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center\">\u003cspan style=\"font-weight:800;font-size:14px\">المجموع\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">کل\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ጠቅላላ\u003c/span>\u003c/div>\u003c/th>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003ctd>\u003cbr>\u003c/td>\u003c/tr>\u003c/tfoot>\n\u003c/table>\n\u003cdiv style=\"display:flex;justify-content:space-between;align-items:flex-end;gap:16px\">\n\u003cdiv style=\"display:flex;flex-direction:column;gap:1px;font-size:12px;color:#3f4a43;line-height:1.35\">\u003cspan style=\"font-weight:700\">اكتب عدد الفروخ المسحوبة من كل عشة، ووزّعها على بيع أو تربية\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:500\" lang=\"ur\">ہر باڑے سے نکالے گئے بچوں کی تعداد لکھیں، اور فروخت یا پرورش میں تقسیم کریں\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:500;font-size:11px\" lang=\"am\">ከእያንዳንዱ ክፍል የወጡትን ጫጩቶች ብዛት ይጻፉ፤ ለሽያጭ ወይም ለእርባታ ይከፋፍሉ\u003c/span>\u003c/div>\n\u003cdiv style=\"display:flex;align-items:flex-end;gap:8px;flex:none\">\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:14px\">التوقيع\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:11px;opacity:.9\" lang=\"ur\">دستخط\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"am\">ፊርማ\u003c/span>\u003c/div>\u003cspan style=\"display:block;width:130px;border-bottom:1.5px solid #1b1f1c;height:26px\">\u003c/span>\u003c/div>\n\u003c/div>\n\u003c/div>"};
const DAYTPL="\u003cspan style=\"display:flex;align-items:center;gap:6px\">\u003cspan style=\"display:inline-block;width:18px;height:18px;border:1.5px solid #1b1f1c;border-radius:4px;flex:none\">\u003c/span>\u003cdiv style=\"display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;gap:1px;text-align:start\">\u003cspan style=\"font-weight:800;font-size:14px\">%%AR%%\u003c/span>\u003cspan style=\"font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:10px;opacity:.9\" lang=\"ur\">%%UR%%\u003c/span>\u003cspan style=\"font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:9px;opacity:.9\" lang=\"am\">%%AM%%\u003c/span>\u003c/div>\u003c/span>";
const DAYS3=[['الأحد','اتوار','እሑድ'],['الإثنين','پیر','ሰኞ'],['الثلاثاء','منگل','ማክሰኞ'],['الأربعاء','بدھ','ረቡዕ'],['الخميس','جمعرات','ሐሙስ'],['الجمعة','جمعہ','ዓርብ'],['السبت','ہفتہ','ቅዳሜ']];
const PAL={ariash:['#00924a','#00733a','#eef6f0','#b78100','#fbf3dc','#8a6200'],night:['#16301f','#16301f','#eef2ef','#b38300','#fbf3dc','#8a6200'],sand:['#8a5a1f','#6e4718','#f7efe2','#00824a','#f4ead6','#6e4718'],sky:['#173f6e','#173f6e','#eaf1f8','#b07400','#fbf1dc','#8a5a00'],slate:['#2b333d','#2b333d','#eef1f4','#2f8f80','#e6f4f1','#24685d']};
function palVars(){return '--ph:#efe6d2;--pd:#3d4a2a;--pt:#f6f1e5;--pg:#b38a45;--pfb:#f3e7c9;--pfi:#6b5326'} /* ألوان الهوية: عاجي وزيتوني وقمحي */
/* أعمدة الأوراق: الافتراضي من القالب، والمالك يقدر يغيّر الأسماء ويخفي ويضيف ويرتّب */
const COLDEF={};
function defCols(kind){if(COLDEF[kind])return COLDEF[kind];const th=SHEETS[kind].split('<thead>')[1].split('</thead>')[0].split('<th scope="col"').slice(2);
 return COLDEF[kind]=th.map((h,i)=>({id:'d'+i,ar:(/font-weight:800;font-size:\d+px">([^<]*)</.exec(h)||[])[1]||'',ur:(/lang="ur">([^<]*)</.exec(h)||[])[1]||'',am:(/lang="am">([^<]*)</.exec(h)||[])[1]||'',w:+(/width:(\d+)%/.exec(h)||[])[1]||12,on:true}))}
function sheetCols(kind){const c=cfg.sheetCols&&cfg.sheetCols[kind];if(!(Array.isArray(c)&&c.length))return defCols(kind);if(kind==='pull')return c.filter(x=>x.ar!=='ذبح'&&x.ar!=='أخرى');if(kind!=='daily')return c;
 /* الجرد: «بيض» صار «بيض موجود» و«فقس» صار «فروخ موجودة»، وعمود «بيض تالف» جديد */
 const R={'بيض':['بيض موجود','موجود انڈے','ያሉ እንቁላሎች'],'فقس':['فروخ موجودة','موجود بچے','ያሉ ጫጩቶች']},o=c.map(x=>R[x.ar]?{...x,ar:R[x.ar][0],ur:R[x.ar][1],am:R[x.ar][2]}:x);
 if(!o.some(x=>x.ar==='بيض تالف')){const k=o.findIndex(x=>x.ar==='فروخ موجودة');o.splice(k<0?o.length:k+1,0,{id:'dbad',ar:'بيض تالف',ur:'خراب انڈے',am:'የተበላሹ እንቁላሎች',w:8,on:true})}
 if(!o.some(x=>x.ar==='فروخ ميتة')){const k=o.findIndex(x=>x.ar==='بيض تالف');o.splice(k<0?o.length:k+1,0,{id:'ddc',ar:'فروخ ميتة',ur:'مردہ بچے',am:'የሞቱ ጫጩቶች',w:8,on:true})}
 o.forEach((x,j)=>{if(x.ar==='نفوق')o[j]={...x,ar:'نفوق كبار',ur:'مردہ بڑے پرندے',am:'የሞቱ ትላልቅ ወፎች'}});return o}
function applyCols(kind,html){const c=cfg.sheetCols&&cfg.sheetCols[kind];if(!Array.isArray(c)||!c.length)return html;
 const vis=c.filter(x=>x.on&&x.ar),first=/<th scope="col" style="width:(\d+)%">[\s\S]*?<\/th>/.exec(html),fw=+first[1],tot=vis.reduce((a,x)=>a+(+x.w||12),0)||1,sz=kind==='daily'?13:14;
 const TH=x=>`<th scope="col" style="width:${((100-fw)*(+x.w||12)/tot).toFixed(1)}%"><div style="display:flex;flex-direction:column;align-items:center;line-height:1.15;gap:1px;text-align:center"><span style="font-weight:800;font-size:${sz}px">${esc(x.ar)}</span>${x.ur?`<span style="font-family:'Noto Naskh Arabic',serif;font-weight:600;font-size:12px;opacity:.9" lang="ur">${esc(x.ur)}</span>`:''}${x.am?`<span style="font-family:'Noto Sans Ethiopic',sans-serif;font-weight:600;font-size:11px;opacity:.9" lang="am">${esc(x.am)}</span>`:''}</div></th>`;
 html=html.replace(/<thead><tr>[\s\S]*?<\/tr><\/thead>/,'<thead><tr>'+first[0]+vis.map(TH).join('')+'</tr></thead>');
 html=html.replace(/(<tfoot><tr><th[\s\S]*?<\/th>)(?:<td><br><\/td>)+(<\/tr><\/tfoot>)/,(m,a,b)=>a+'<td><br></td>'.repeat(vis.length)+b);
 const nc=vis.length;html=html.replace(/<tbody>[\s\S]*?<\/tbody>/,m=>m.replace(/(<th scope="row">[^<]*<\/th>)(?:<td><br><\/td>)+/g,(_,a)=>a+'<td><br></td>'.repeat(nc)));
 return html}
/* الورقة بأكثر من عمود: المحاكر تنقسم على أعمدة جنب بعض، وعمود الملاحظات ينشال */
function nUp(html,kind,pens,K){
 let ths=[...(html.match(/<thead>([\s\S]*?)<\/thead>/)||['',''])[1].matchAll(/<th scope="col"[\s\S]*?<\/th>/g)].map(m=>m[0]);
 if(ths.length>2)ths=ths.filter((t,i)=>!i||!t.includes('ملاحظات'));
 const ws=ths.map(t=>+((t.match(/width:([\d.]+)%/)||[])[1]||10)),nc=ths.length-1;{const r=ws.slice(1).reduce((a,b)=>a+b,0);if(ws[0]<r*.42)ws[0]=r*.42}const tot=ws.reduce((a,b)=>a+b,0)||1;
 ths=ths.map(t=>t.replace(/font-size:([\d.]+)px/g,(m,n)=>'font-size:'+(n*(K>2?.78:.88)).toFixed(1)+'px'));
 const SEP='border-right:2.5px solid #3d4a2a;';
 const hd=ths.map((t,i)=>t.replace(/width:[\d.]+%/,'width:'+(ws[i]/tot*100/K).toFixed(2)+'%'));
 const sep=(cell,j)=>{if(!j)return cell;const t=cell.match(/^<[^>]*>/)[0];return (t.includes('style="')?t.replace('style="','style="'+SEP):t.replace(/^<(th|td)/,`<$1 style="${SEP}"`))+cell.slice(t.length)};
 html=html.replace(/<thead>[\s\S]*?<\/thead>/,'<thead><tr>'+Array.from({length:K},(_,j)=>hd.map((c,i)=>i?c:sep(c,j)).join('')).join('')+'</tr></thead>');
 const R=Math.ceil(pens.length/K),rh=Math.floor(kind==='daily'?Math.min(44,480/Math.max(R,1)):Math.min(56,640/Math.max(R,1)));
 const RS=`white-space:nowrap;font-size:${K>2?13:14}px;padding:0 3px;`;const cellsOf=p=>p?`<th scope="row" style="${RS}">${esc(p)}</th>${'<td><br></td>'.repeat(nc)}`:`<th scope="row"></th>${'<td></td>'.repeat(nc)}`;
 const rows=Array.from({length:R},(_,r)=>`<tr style="height:${rh}px">`+Array.from({length:K},(_,j)=>{const c=cellsOf(pens[j*R+r]);return sep(c,j)}).join('')+'</tr>');
 html=html.replace(/<tbody>[\s\S]*?<\/tbody>/,'<tbody>'+rows.join('')+'</tbody>');
 html=html.replace(/<tfoot><tr>([\s\S]*?)<\/tr><\/tfoot>/,(m,inner)=>{const h=(inner.match(/<th scope="row">[\s\S]*?<\/th>/)||[''])[0];const one=h+'<td><br></td>'.repeat(nc);return '<tfoot><tr>'+Array.from({length:K},(_,j)=>sep(one,j)).join('')+'</tr></tfoot>'});
 return html}
function sheetHTML(kind,pens,K){let html=applyCols(kind,SHEETS[kind].replace('color:#b78100','color:var(--pg,#b78100)'));
 /* تصميم الهوية: عاجي وزيتوني وقمحي، خفيف على الحبر */
 /* لغات العمال أكبر وأوضح */
 html=html.replace(/font-size:(\d+)px;opacity:\.9" lang="(ur|am)"/g,(m,n,l)=>`font-size:${+n+2}px;opacity:1" lang="${l}"`)
  .replace('<span style="font-family:\'Noto Naskh Arabic\',serif;font-weight:500" lang="ur">','<span style="font-family:\'Noto Naskh Arabic\',serif;font-weight:600;font-size:13.5px" lang="ur">')
  .replace(/font-weight:500;font-size:11px" lang="am"/g,'font-weight:600;font-size:12.5px" lang="am"');
 html=html.replace(/<svg viewBox="50 10 370 270"[\s\S]*?<\/svg>/,'<div style="display:flex;align-items:center;gap:12px;flex:none;padding-inline-end:18px;margin-inline-end:6px;border-inline-end:1.5px solid #e2d9c3"><img src="logo-mark.png" alt="" style="width:64px;height:64px;display:block;flex:none"><div style="line-height:1"><div style="font-family:\'Reem Kufi\',Tajawal,sans-serif;font-weight:700;font-size:34px;color:#3d4a2a;line-height:1.05">أرياش</div></div></div>')
  .replace(kind==='daily'?'<div style="display:flex;align-items:center;justify-content:space-between;gap:24px">':'<div style="display:flex;align-items:center;gap:12px">',m=>m.replace('style="','style="padding:0 2px 12px;border-bottom:2px solid #b38a45;'))
  .replace(/<div style="font-family:'Reem Kufi',Tajawal,sans-serif;font-weight:700;font-size:24px;line-height:1.1;color:var\(--pg,#b78100\)">أرياش<\/div>/,'')
  .replace('<h1 style="margin:0;font-size:24px;font-weight:800;line-height:1.2">','<h1 style="margin:0;font-size:26px;font-weight:800;line-height:1.25;color:#2c371d">')
  .replace('color:#4a554e','color:#7b7864').replace(/border-bottom:1\.5px solid #1b1f1c/g,'border-bottom:1.5px solid #3d4a2a').replace(/color:#1b1f1c/g,'color:#272e1d').replace(/color:#3f4a43/g,'color:#5c5a48');
 if(kind==='daily')html=html.replace('سجل العشش اليومي','سجل العشش الأسبوعي').replace('روزانہ ریکارڈ','ہفتہ وار ریکارڈ').replace('የዕለት መዝገብ','ሳምንታዊ መዝገብ')
  .replace('>التاريخ<','>الأسبوع<').replace('>تاریخ<','>ہفتہ<').replace('>ቀን<','>ሳምንት<')
  .replace('اكتب العدد فقط في كل خانة · اترك الخانة فاضية إذا ما فيه شي · سلّم الورقة آخر اليوم','اكتب مجموع اللي صار في كل محكر خلال الأسبوع · اترك الخانة فاضية إذا ما فيه شي · سلّم الورقة آخر الأسبوع')
  .replace('ہر خانے میں صرف تعداد لکھیں · کچھ نہ ہو تو خالی چھوڑ دیں · دن کے آخر میں کاغذ جمع کرائیں','ہر خانے میں پورے ہفتے کی کل تعداد لکھیں · کچھ نہ ہو تو خالی چھوڑ دیں · ہفتے کے آخر میں کاغذ جمع کرائیں')
  .replace('በእያንዳንዱ ሳጥን ቁጥር ብቻ ይጻፉ · ምንም ከሌለ ባዶ ይተዉ · በቀኑ መጨረሻ ወረቀቱን ያስረክቡ','በእያንዳንዱ ሳጥን የሳምንቱን ጠቅላላ ቁጥር ይጻፉ · ምንም ከሌለ ባዶ ይተዉ · በሳምንቱ መጨረሻ ወረቀቱን ያስረክቡ');
 if(pens&&K>1)html=nUp(html,kind,pens,K);
 else if(pens){const nc=(html.match(/<th scope="col"/g)||[]).length-1;const rh=Math.floor(kind==='daily'?Math.min(44,520/Math.max(pens.length,1)):Math.min(56,690/Math.max(pens.length,1)));html=html.replace(/<tbody>[\s\S]*?<\/tbody>/,'<tbody>'+pens.map(p=>`<tr style="height:${rh}px"><th scope="row">${esc(p)}</th>${'<td><br></td>'.repeat(nc)}</tr>`).join('')+'</tbody>')}
 if(pens&&pens.length&&isCage(pens[0]))html=html.replaceAll('>العشة<','>المحكر<').replaceAll('>باڑا<','>پنجرہ<').replaceAll('>ክፍል<','>ጎጆ<');
 if(kind==='pull'){const ds=[...cfg.pullDays].sort((a,b)=>a-b);html=html.replace('%%DAYS%%',ds.map(d=>DAYTPL.replace('%%AR%%',DAYS3[d][0]).replace('%%UR%%',DAYS3[d][1]).replace('%%AM%%',DAYS3[d][2])).join(''))}
 return html}
const loadJS=src=>new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
let pdfLibs=null;
function libs(){return pdfLibs||(pdfLibs=Promise.all([
 window.html2canvas?1:loadJS('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'),
 window.jspdf?1:loadJS('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js')]).catch(e=>{pdfLibs=null;throw e}))}
let pdfFile=null,pdfUrl=null;
const sheetK=kind=>{const v=+store.get('ar.sk.'+kind);return v>=1&&v<=3?v:1};
const sheetPages=(n,k)=>k>1?Math.ceil(n/(20*k)):(()=>{const g={};selLeaves().forEach(p=>{const q=isKid(p)?parentOf(p):penGroup(p);g[q]=(g[q]||0)+1});return Object.values(g).reduce((a,c)=>a+Math.ceil(c/20),0)})();
let pickKind='daily',excl=new Set((()=>{try{return JSON.parse(store.get('ar.exc')||'[]')}catch(_){return []}})());
const selPens=()=>TOP().filter(p=>!excl.has(p));
const topOnly=()=>store.get('ar.top.'+pickKind)==='1';
const selLeaves=()=>selPens().flatMap(p=>{const k=topOnly()?[]:kidsOf(p);return k.length?k:[p]});
function pickHTML(){const sel=new Set(selPens()),n=sel.size,T0=TOP(),all=n===T0.length;
 const gs=groupsOf(T0),L=selLeaves().length,k=sheetK(pickKind);
 return `<div class="pkrow"><button type="button" data-selall class="${all?'on':''}">الكل</button><button type="button" data-selnone class="${n?'':'on'}">بدون</button>${gs.length>1?'<span class="fsep"></span>'+gs.map(g=>{const c=g.pens.filter(p=>sel.has(p)).length;return `<button type="button" data-selgrp="${g.k}" dir="ltr" class="${c===g.pens.length?'on':c?'part':''}">${g.k} <small>${c}/${g.pens.length}</small></button>`}).join(''):''}</div>
 <div class="pkgrid">${T0.map(p=>`<button type="button" data-selpen="${p}" dir="ltr" aria-pressed="${sel.has(p)}" class="${sel.has(p)?'on':''}">${p}</button>`).join('')}</div>
 <p class="pkn">المحدد ${fmt(n)} من ${fmt(T0.length)}${L!==n?` · ${fmt(L)} سطر بالورقة`:''}</p>
 <div class="card rows pkopt">
 ${SYS()==='both'&&T0.some(p=>kidsOf(p).length)?`<label class="row lini"><span>العشش بس<small>سطر لكل عشة، بدون المحاكر اللي داخلها</small></span><input type="checkbox" switch data-toponly${topOnly()?' checked':''}></label>`:''}
 <div class="row pkc"><span class="grow">بالصفحة</span><div class="seg" id="pkCols">${[1,2,3].map(c=>`<button type="button" data-pkc="${c}" class="${c===k?'on':''}">${fmt(c)} ${c>1?'أعمدة':'عمود'}<small>${(q=>q===1?'صفحة وحدة':arN(q,'صفحة','صفحتين','صفحات','صفحة'))(sheetPages(L,c))}</small></button>`).join('')}</div></div></div>
 ${k>1?'<p class="pkn">عمود الملاحظات ينشال، والمحاكر تنقسم على الأعمدة جنب بعض</p>':''}
 <div class="ffoot pkfoot"><button class="btn" id="pickGo" ${n?'':'disabled'}>تجهيز الورقة</button></div>`}
let colDraft=null,colKind='daily';
function colsSheet(kind){colKind=kind;colDraft=JSON.parse(JSON.stringify(sheetCols(kind)));sheetPen=null;
 openSheet(`<div class="shd"><h2>أعمدة ${kind==='daily'?'ورقة المتابعة':'ورقة السحب'}</h2>${X}</div><div id="colsBox"></div>`);
 colsRender();
 const box=sh.querySelector('#colsBox');
 box.addEventListener('input',e=>{const r=e.target.closest('[data-ci]');if(!r)return;const c=colDraft[+r.dataset.ci],k=e.target.dataset.k;if(k)c[k]=e.target.type==='checkbox'?e.target.checked:e.target.value.slice(0,40)});
 box.addEventListener('change',e=>{if(e.target.type==='checkbox')colsRender()});
 box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const r=b.closest('[data-ci]'),i=r?+r.dataset.ci:-1;
  const mv=d=>{const vis=colDraft.map((c,k)=>c.on?k:-1).filter(k=>k>=0),p=vis.indexOf(i),q=vis[p+d];if(q==null)return;[colDraft[q],colDraft[i]]=[colDraft[i],colDraft[q]];colsRender()};
  if(b.dataset.a==='up')mv(-1);
  else if(b.dataset.a==='dn')mv(1);
  else if(b.dataset.a==='off'){if(colDraft.filter(c=>c.on).length<2)return toast('لازم عمود واحد ظاهر على الأقل');const [c]=colDraft.splice(i,1);c.on=false;colDraft.push(c);colsRender()}
  else if(b.dataset.a==='on'){const [c]=colDraft.splice(i,1);c.on=true;const last=colDraft.map(x=>x.on).lastIndexOf(true);colDraft.splice(last+1,0,c);colsRender()}
  else if(b.dataset.a==='rm'){colDraft.splice(i,1);colsRender()}
  else if(b.dataset.a==='add'){if(colDraft.length>=10)return toast('أقصى شي ١٠ أعمدة');colDraft.push({id:'u'+Date.now().toString(36),ar:'',ur:'',am:'',w:12,on:true});colsRender();const ins=box.querySelectorAll('input[data-k=ar]');ins[ins.length-1].focus()}
  else if(b.dataset.a==='reset'){if(!await ask('ترجع أعمدة '+(colKind==='daily'?'ورقة المتابعة':'ورقة السحب')+' مثل الأصل؟'))return;await colsSave(null)}
  else if(b.dataset.a==='save'){const v=colDraft.filter(c=>c.on&&c.ar.trim());if(!v.length)return toast('لازم عمود واحد ظاهر على الأقل');
   await colsSave(colDraft.map(c=>({id:c.id,ar:c.ar.trim(),ur:(c.ur||'').trim(),am:(c.am||'').trim(),w:+c.w||12,on:!!c.on})))}})}
function colsRender(){const box=sh.querySelector('#colsBox');if(!box)return;
 const on=colDraft.map((c,i)=>({c,i})).filter(x=>x.c.on),off=colDraft.map((c,i)=>({c,i})).filter(x=>!x.c.on),tw=on.reduce((a,x)=>a+(+x.c.w||12),0)+8;
 const chev=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d?'m6 9 6 6 6-6':'m6 15 6-6 6 6'}"/></svg>`;
 box.innerHTML=`<div class="colpv" aria-hidden="true"><span class="k" style="flex:8">المحكر</span>${on.map(x=>`<span style="flex:${+x.c.w||12}">${esc(x.c.ar)}</span>`).join('')}</div>
 <p class="colh">رتّب الأعمدة بالأسهم، واضغط ✕ عشان تخفي عمود. عمود «المحكر» ثابت أول عمود.</p>
 <div class="card colsl">${on.map((x,n)=>`<div class="colr" data-ci="${x.i}"><b class="ci">${fmt(n+1)}</b><span class="ct"><span>${esc(x.c.ar)}</span><small>${esc([x.c.ur,x.c.am].filter(Boolean).join('  ·  '))}</small></span>
  <span class="cb"><button type="button" data-a="up" aria-label="فوق" ${n?'':'disabled'}>${chev(0)}</button><button type="button" data-a="dn" aria-label="تحت" ${n<on.length-1?'':'disabled'}>${chev(1)}</button><button type="button" data-a="off" class="cx" aria-label="إخفاء">✕</button></span></div>`).join('')}</div>
 ${off.length?`<div class="colo"><span>أعمدة مخفية · اضغط عشان ترجع</span><div>${off.map(x=>`<button type="button" data-ci="${x.i}" data-a="on">+ ${esc(x.c.ar)}</button>`).join('')}</div></div>`:''}
 <div class="colf"><button class="btn" data-a="save">حفظ</button><button class="link" data-a="reset">رجّع الأعمدة مثل الأصل</button></div>`}
async function colsSave(list){const sc={...(cfg.sheetCols||{})};if(list)sc[colKind]=list;else delete sc[colKind];cfg.sheetCols=sc;
 if(db){try{await db.doc(FP()+'settings/main').set({sheetCols:{[colKind]:list||firebase.firestore.FieldValue.delete()}},{merge:true})}catch(err){toast(why(err));return}}
 toast(list?'تم حفظ الأعمدة':'رجعت الأعمدة للأصل');closeSheet()}
function printSheet(kind){pickKind=kind;sheetPen=null;
 const name=kind==='daily'?'ورقة المتابعة الأسبوعية':'ورقة السحب';
 openSheet(`<div class="shd pkhd"><h2>${name}</h2>${ISW()?'':`<button class="gpill" data-cols="${kind}"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16M9 4v16M15 4v16"/></svg>الأعمدة</button>`}${X}</div><p class="pksub">اختر العشش اللي تطلع في الورقة</p><div id="pickBox">${pickHTML()}</div>`)}
function pickSave(){store.set('ar.exc',JSON.stringify([...excl].filter(p=>TOP().includes(p))));const b=$('#pickBox');if(b)b.innerHTML=pickHTML()}
function pickClick(t){
 const sp=t.closest('[data-selpen]');if(sp){const p=sp.dataset.selpen;excl.has(p)?excl.delete(p):excl.add(p);pickSave();return true}
 const sg=t.closest('[data-selgrp]');if(sg){const ps=TOP().filter(p=>penGroup(p)===sg.dataset.selgrp),all=ps.every(p=>!excl.has(p));ps.forEach(p=>all?excl.add(p):excl.delete(p));pickSave();return true}
 if(t.closest('[data-selall]')){excl.clear();pickSave();return true}
 if(t.closest('[data-selnone]')){TOP().forEach(p=>excl.add(p));pickSave();return true}
 if(t.matches&&t.matches('[data-toponly]')){store.set('ar.top.'+pickKind,t.checked?'1':'0');pickSave();return true}
 const pc=t.closest('[data-pkc]');if(pc){store.set('ar.sk.'+pickKind,pc.dataset.pkc);pickSave();return true}
 if(t.closest('#pickGo')){const l=selLeaves();if(l.length)makeSheet(pickKind,l);return true}
 return false}
async function makeSheet(kind,list){
 const name=kind==='daily'?'ورقة المتابعة الأسبوعية':'ورقة السحب';
 openSheet(`<div class="shd"><h2>${name}</h2>${X}</div><div id="pdfBox" class="card empty" style="padding:40px 14px">جاري تجهيز الملف…</div>`);
 const land=kind==='daily',W=land?1123:794,H=land?794:1123;
 const pg_={};for(const p of list){const k=isKid(p)?parentOf(p):penGroup(p);(pg_[k]=pg_[k]||[]).push(p)}
 const K=sheetK(kind),pages=[];if(K>1){const all=Object.keys(pg_).sort(penCmp).flatMap(k=>pg_[k].sort(penCmp));for(let j=0;j<all.length;j+=20*K)pages.push(all.slice(j,j+20*K))}else for(const k of Object.keys(pg_).sort(penCmp)){const ps=pg_[k].sort(penCmp);for(let j=0;j<ps.length;j+=20)pages.push(ps.slice(j,j+20))}
 const hosts=[];
 try{
  await libs();
  if(document.fonts){await Promise.all(['800 14px Tajawal','700 14px Tajawal','500 14px Tajawal','700 20px "Reem Kufi"','600 12px "Noto Naskh Arabic"','500 12px "Noto Naskh Arabic"','600 12px "Noto Sans Ethiopic"','500 12px "Noto Sans Ethiopic"'].map(f=>document.fonts.load(f,'أبجد ሰኞ'))).catch(()=>{});await document.fonts.ready}
  const {jsPDF}=window.jspdf;const doc=new jsPDF({orientation:land?'l':'p',unit:'mm',format:'a4',compress:true});
  let first=null;
  for(let n=0;n<pages.length;n++){
   const box0=$('#pdfBox');if(box0&&pages.length>1)box0.textContent='جاري تجهيز الصفحة '+(n+1)+' من '+pages.length+'…';
   const host=document.createElement('div');host.dir='rtl';host.style.cssText=`position:fixed;top:0;left:-20000px;width:${W}px;height:${H}px;background:#fff;z-index:-1;${palVars()}`;
   let sh_=sheetHTML(kind,pages[n],K);
   if(pages.length>1)sh_=sh_.replace('<div style="width:','<div style="position:relative;width:').replace(/(<div style="position:relative;[^>]*>)/,`$1<div style="position:absolute;top:10px;left:36px;font:700 12px Tajawal,sans-serif;color:#4a554e;direction:rtl">${'صفحة '+(n+1)+' من '+pages.length+' · \u2066'+pages[n][0]+'–'+pages[n][pages[n].length-1]+'\u2069'}</div>`);
   host.className='pdfhost';host.innerHTML=sh_;document.body.appendChild(host);hosts.push(host);
   const cv=await html2canvas(host.firstElementChild,{scale:pages.length>4?2:2.5,backgroundColor:'#ffffff',useCORS:true,logging:false,width:W,height:H,windowWidth:W});
   if(n)doc.addPage('a4',land?'l':'p');
   doc.addImage(cv.toDataURL('image/jpeg',.9),'JPEG',0,0,land?297:210,land?210:297);
   if(!n)first=cv.toDataURL('image/jpeg',.6);
   host.remove();
  }
  const blob=doc.output('blob'),fname=(land?'Aryash-daily-log':'Aryash-pull-sheet')+'.pdf';
  pdfFile=new File([blob],fname,{type:'application/pdf'});if(pdfUrl)URL.revokeObjectURL(pdfUrl);pdfUrl=URL.createObjectURL(blob);
  const canShare=navigator.canShare&&navigator.canShare({files:[pdfFile]});
  const box=$('#pdfBox');if(!box)return;
  box.className='';box.style.padding='0';
  box.innerHTML=`<div class="card" style="padding:10px;margin-bottom:12px;background:#fff"><img src="${first}" alt="" style="width:100%;display:block;border-radius:8px"></div>
  ${pages.length>1?`<div class="sum" style="justify-content:center">الملف فيه <b class="num">${fmt(pages.length)}</b> صفحات · ${fmt(list.length)} وحدة</div>`:''}
  <div style="display:grid;gap:8px">${canShare?'<button class="btn" id="pdfShare">مشاركة / طباعة</button>':''}<a class="btn ${canShare?'ghost':''}" href="${pdfUrl}" download="${fname}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none">فتح PDF</a></div>
  <p style="color:var(--mute);font-size:13px;margin:10px 4px 0">من «مشاركة» تقدر تطبع، أو ترسلها بالواتساب، أو تحفظها في الملفات.</p>`;
 }catch(e){const box=$('#pdfBox');if(box)box.textContent='تعذّر تجهيز الملف، تأكد من الاتصال وحاول مرة ثانية'}
 finally{hosts.forEach(h=>h.remove())}
}
async function sharePdf(){if(!pdfFile)return;try{await navigator.share({files:[pdfFile],title:pdfFile.name})}catch(e){if(e&&e.name!=='AbortError')window.open(pdfUrl,'_blank')}}
let updShown=false;
async function checkUpdate(){if(updShown||!navigator.onLine)return;
 try{const r=await fetch('./version.json?check='+Date.now(),{cache:'no-store'});if(!r.ok)return;const j=await r.json();const m=[0,j.APP_V],mv=[0,j.APP_VER];
  if(m&&+m[1]>APP_V){updShown=true;const b=document.createElement('div');b.className='upd';b.setAttribute('role','status');
   b.innerHTML='<span>فيه نسخة جديدة من التطبيق'+(mv?' (<span dir="ltr">'+esc(mv[1])+'</span>)':'')+'</span><button type="button">تحديث</button>';
   b.querySelector('button').onclick=()=>location.replace(location.pathname+'?v='+m[1]+location.hash);document.body.appendChild(b);document.body.classList.add('hasupd')}}catch(_){}}
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost'))addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
setTimeout(checkUpdate,3000);setInterval(checkUpdate,30*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkUpdate()});
function closeMenu(){const m=document.querySelector('.rmenu');if(m)m.remove()}
async function delBulk(id){const rec=recs.find(x=>x.id===id);if(!rec)return;const all=recs.filter(x=>x.bulk&&x.ts===rec.ts&&x.type===rec.type);
 if(!await ask('حذف الدفعة كاملة؟\n'+(T[rec.type]?.n||rec.type)+' مسجّل لـ '+all.length+' وحدة بتاريخ '+fd(rec.date)+'. ما ينرجع.'))return;
 if(db){try{for(let j=0;j<all.length;j+=400){const b=db.batch();all.slice(j,j+400).forEach(x=>b.delete(db.doc(FP()+'records/'+x.id)));await b.commit()}}catch(err){toast(why(err));return}}
 else{const ids=new Set(all.map(x=>x.id));recs=recs.filter(x=>!ids.has(x.id));render()}
 toast('تم حذف الدفعة ('+fmt(all.length)+')')}
function openMenu(btn){closeMenu();if(ISW())return;menuAt=Date.now();const id=btn.dataset.more,m=document.createElement('div');m.className='rmenu';m.setAttribute('role','menu');
 const rec=recs.find(x=>x.id===id),bn=rec&&rec.bulk?recs.filter(x=>x.bulk&&x.ts===rec.ts&&x.type===rec.type).length:0;
 m.innerHTML=`<button role="menuitem" data-edit="${esc(id)}"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>تعديل</button><button role="menuitem" class="danger" data-del="${esc(id)}"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>حذف</button>${bn>1?`<button role="menuitem" class="danger" data-delbulk="${esc(id)}"><svg viewBox="0 0 24 24"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/><path d="M3 4h18"/></svg>حذف الدفعة كاملة (${fmt(bn)})</button>`:''}`;
 document.body.appendChild(m);const r=btn.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
 let top=r.bottom+4;if(top+h>innerHeight-8)top=Math.max(8,r.top-h-4);
 m.style.top=top+'px';m.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px';m.querySelector('button').focus()}
let menuAt=0;window.addEventListener('scroll',e=>{if(Date.now()-menuAt>400&&!(e.target&&e.target.closest&&e.target.closest('.rmenu')))closeMenu()},true);window.addEventListener('resize',closeMenu);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let undo=null,tt=0,rcBusy=false,stBusy=false;
function toast(t,u){$('#toastT').textContent=t;undo=u||null;$('#toastB').style.display=u?'':'none';$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),u?5000:1800)}
$('#toastB').onclick=async()=>{if(undo){const u=undo;undo=null;await u()}$('#toast').classList.remove('on')};
async function del(id){const x=recs.find(r=>r.id===id);if(!x)return;
 if(!await ask('حذف سجل «'+(T[x.type]?.n||x.type)+'» للعشة '+x.pen+' بتاريخ '+fd(x.date)+'؟'))return;const {id:_,...data}=x;
 if(db){try{await db.doc(FP()+'records/'+id).delete()}catch(_){toast('تعذّر الحذف');return}}else{recs=recs.filter(r=>r.id!==id);render()}
 const sk=x.stk&&+x.stq>0&&!ISW()&&(cfg.stock||[]).find(s=>s.id===x.stk);if(sk)await stockAdj(x.stk,-x.stq);
 const lf=x.type==='pull'&&Array.isArray(x.lf)&&x.lf.length?x.lf:null;if(lf)lostApply(lostPlan([],lf));
 const rc=x.rec&&String(id).startsWith('rc_');if(rc)recSkip(id,true);
 toast(sk?'تم حذف السجل ونقص '+fmt(x.stq)+' '+sk.unit+' من '+sk.name:'تم حذف السجل',async()=>{let P=null;if(lf){P=lostPlan([{pen:x.pen,c:+x.count||0,date:x.date}]);data.lf=P.fix[0]}
  if(db)await db.doc(FP()+'records/'+id).set(data);else{recs.push({...x,...data,id});render()}if(P)lostApply(P);if(sk)await stockAdj(x.stk,+x.stq);if(rc)recSkip(id,false)})}
function csv(btn){if(ISW())return;const rows=[['التاريخ','العشة','النوع','العدد','المبلغ','التفاصيل']].concat(sorted(recs).map(x=>[x.date,x.pen,T[x.type]?.n||x.type,x.count||'',x.amount||'',desc(x)]));
 const s=rows.map(r=>r.map(v=>{let t=String(v).replace(/[\u2066-\u2069]/g,'');if(typeof v==='string'&&/^[=+\-@\t\r]/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'}).join(',')).join('\n');
 navigator.clipboard.writeText(s).then(()=>toast('تم نسخ '+fmt(recs.length)+' سجل'),()=>toast('تعذّر النسخ'))}
function paintRoot(){const c=getComputedStyle(document.body);document.documentElement.style.backgroundColor=c.backgroundColor;const t=document.createElement('i');t.style.cssText='position:absolute;width:0;height:0;background:var(--bar)';document.body.appendChild(t);const bar=getComputedStyle(t).backgroundColor;t.remove();if(bar&&bar!=='rgba(0, 0, 0, 0)')document.querySelectorAll('meta[name=theme-color]').forEach(m=>{m.content=bar})}
function setMode(m){const d=document.documentElement;d.dataset.mode=m;d.style.colorScheme=m==='auto'?'light dark':m;store.set('ar.mode',m);paintRoot();if(view==='settings')vSettings();if(sheetPen)penSheet(sheetPen,true)}
function setSkin(){}

document.addEventListener('click',e=>{
 const t=e.target;if(!t.closest('[data-more]'))closeMenu();
 if(backLP){backLP=false;if(t.closest('.sbar .back'))return}{const bm=t.closest('.bmenu button');document.querySelectorAll('.bmenu').forEach(m=>m.remove());if(bm){closeSheet();return}}
 {const xb=t.closest('.x[data-close],.sbar .back[data-close]');if(xb&&(bg.classList.contains('half')||xb.classList.contains('back'))&&!RM()&&!xb.dataset.go){xb.dataset.go=1;xb.classList.add('pop');haptic(6);setTimeout(()=>xb.click(),170);return}}
 if(t.closest('[data-close]')||t===bg){if(formParent&&$('#form')){const p=formParent;formParent=null;penSheet(p);return}closeSheet();return}
 const pg=t.closest('.pen-go');if(pg){penSheet(pg.dataset.p);return}
 if(t.closest('[data-ptools]')){penTools=!(penTools||penQ);if(!penTools&&penQ){penQ=''}vPens();if(penTools){const q=$('#penQ');q&&q.focus()}return}
 const pv=t.closest('[data-pv]');if(pv){penView=pv.dataset.pv;try{localStorage.setItem('ar.penView',penView)}catch(_){}vPens();return}
 const bn=t.closest('[data-bnext]');if(bn){const f=bn.closest('#bulk'),cs=[...f.querySelectorAll('[data-bpick]')].filter(b=>b.offsetParent),i=cs.findIndex(b=>b.classList.contains('on'));if(cs[i+1])bPick(cs[i+1]);return}
 const bk=t.closest('[data-bpick]');if(bk){bPick(bk);return}
 const ba=t.closest('[data-ball]');if(ba){const sec=ba.closest('[data-bsec]'),bs=[...sec.querySelectorAll('.btap')].filter(b=>b.offsetParent&&+b.dataset.mx>0),allOn=bs.every(b=>b.classList.contains('on'));bs.forEach(b=>bSetVal(b,allOn?0:+b.dataset.mx));return}
 if(t.closest('#bSetT')){const b=$('#bSet');b.hidden=!b.hidden;t.closest('#bSetT').classList.toggle('open',!b.hidden);return}
 const kf=t.closest('[data-kf]');if(kf){kidF=kidF===kf.dataset.kf?'':kf.dataset.kf;const y=scrollY;vPens();scrollTo(0,y);return}
 const px=t.closest('.pen-x');if(px){const cl=penOpen===px.dataset.p,cd=cl&&$('#v-pens .pfull'),run=()=>{penOpen=cl?'':px.dataset.p;kidF='';const y=scrollY;penFlip(()=>{vPens();scrollTo(0,y)})};
  if(cd&&!RM()&&cd.animate){if(cd.dataset.cl)return;cd.dataset.cl=1;const h=cd.offsetHeight;cd.style.overflow='hidden';cd.animate([{height:h+'px',opacity:1,marginTop:'0px'},{height:'0px',opacity:0,marginTop:'-10px'}],{duration:260,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}).onfinish=run}else run();return}
 const dyb=t.closest('.dayb');if(dyb){const d=dyb.dataset.day,on=!dyb.classList.contains('on'),F=FOLD[dyb.dataset.ctx];if(F){if(on){F.o.add(d);F.c.delete(d)}else{F.o.delete(d);F.c.add(d)}}dyb.classList.toggle('on',on);dyb.setAttribute('aria-expanded',on);dyb.nextElementSibling.hidden=!on;return}
 const q=t.closest('[data-quick]');if(q){formSheet(sheetPen,q.dataset.quick);return}
 if(t.closest('#bAll')){const f=$('#bulk');f.classList.add('showall');t.closest('#bAll').remove();return}
 const kpb=t.closest('[data-kp]');if(kpb){const c=kpb.dataset.kp,sel=$('#fPen');
  if(editRec||!isKid(c)){kidMulti=[];sel.value=c}
  else if(!MULTI_T.includes(formType)){kidMulti=[];sel.value=c}
  else{const S=new Set(kidMulti.length?kidMulti:(isKid(sel.value)?[sel.value]:[]));if(S.has(c)){if(S.size>1)S.delete(c)}else S.add(c);const a=[...S].sort(penCmp);kidMulti=a.length>1?a:[];sel.value=a[0]||c}
  syncPick();bulkHint();return}
 const ka=t.closest('[data-kall],[data-kready],[data-knone]');if(ka){const sel=$('#fPen'),has=v=>[...sel.options].some(o=>o.value===v);
  if(ka.dataset.knone){kidMulti=[];sel.value=ka.dataset.knone}else{const p=ka.dataset.kall||ka.dataset.kready,a=kidsOf(p).filter(has).filter(c=>!ka.dataset.kready||penInfo(c).ready>0);if(a.length){kidMulti=a.length>1?a:[];sel.value=a[0]}}
  syncPick();bulkHint();return}
 const cs=t.closest('[data-cstep]');if(cs){const c=$('#x_count');setCount(Math.max(0,(toNum(c.value)||0)+(+cs.dataset.cstep)));return}
 const cq=t.closest('[data-cq]');if(cq){setCount(+cq.dataset.cq);return}
 const dq=t.closest('[data-dq]');if(dq){const d=$('#fDate');d.value=addDays(today(),-dq.dataset.dq);d.dispatchEvent(new Event('change',{bubbles:true}));dqSync();return}
 if(t.closest('[data-unfocus]')){const f=$('#form');if(f)f.classList.remove('focus');const h=sh.querySelector('.fhd');if(h)h.remove();return}
 const ty=t.closest('[data-type]');if(ty){formType=ty.dataset.type;if(bg.classList.contains('half')&&!bg.classList.contains('big'))sh.style.minHeight=sh.offsetHeight+'px';{const h2=sh.querySelector('.shd h2');if(h2&&!editRec)h2.textContent='تسجيل '+T[formType].n}sh.querySelectorAll('[data-type]').forEach(b=>b.classList.toggle('on',b===ty));if(formType==='expense'&&!editRec&&!$('#fPen').value.startsWith('*'))$('#fPen').value='عام';penOpts();drawFields();if(editRec)fillRec(editRec);return}
 const mo=t.closest('[data-more]');if(mo){openMenu(mo);return}
 const ed=t.closest('[data-edit]');if(ed){const x=recs.find(r=>r.id===ed.dataset.edit);if(x)formSheet(x.pen,x.type,x);return}
 const db_=t.closest('[data-delbulk]');if(db_){delBulk(db_.dataset.delbulk);return}
 const d=t.closest('[data-del]');if(d){del(d.dataset.del);return}
 if(t.closest('[data-lfilt]')){logFO=!logFO;vLog();return}
 const lc=t.closest('[data-lclr]');if(lc){const k=lc.dataset.lclr;if(k==='t')logType='';else if(k==='p')logPen='';else if(k==='i')logInit=false;else logRange='';vLog();return}
 const lt=t.closest('[data-logt]');if(lt){logType=lt.dataset.logt;vLog();return}
 if(t.closest('[data-addexp]')){formSheet('عام','expense');return}
 if(t.closest('[data-report]')){makeReport(moneyMonth);return}
 const rcd=t.closest('[data-rcdel]');if(rcd){ask('حذف هذا المصروف الثابت؟\nاللي انضاف قبل يبقى بالسجل').then(ok=>{if(ok)saveRecurring((cfg.recurring||[]).filter(r=>r.id!==rcd.dataset.rcdel))});return}
 if(t.closest('[data-rcadd]')){if(rcBusy)return;const a=toNum($('#rcAmt').value),d=Math.round(toNum($('#rcDay').value));if(!(a>0)){$('#rcErr').textContent='اكتب المبلغ';return}if(!(d>=1&&d<=28)){$('#rcErr').textContent='اليوم من 1 إلى 28';return}rcBusy=true;saveRecurring([...(cfg.recurring||[]),{id:Date.now().toString(36),cat:$('#rcCat').value,amount:a,day:d}]).then(ok=>{rcBusy=false;if(ok)toast('انضاف، وبيتسجّل كل شهر يوم '+d)});return}
 if(t.closest('[data-logexp]')){openSheet(`<div class="shd"><h2>تصدير السجل</h2>${X}</div><div class="card rows"><button class="row srow" data-logrep>${sico('doc')}<div class="grow"><div class="t">تقرير PDF</div><div class="s">السجل بالفلتر الحالي، جاهز للطباعة أو الواتساب</div></div></button><button class="row srow" id="csv">${sico('out')}<div class="grow"><div class="t">نسخ لإكسل (CSV)</div><div class="s">كل السجلات</div></div></button></div>`,true);return}
 if(t.closest('[data-logrep]')){makeLogReport();return}
 if(t.closest('[data-loginit]')){logInit=!logInit;vLog();return}
 const lr=t.closest('[data-lrng]');if(lr){logRange=lr.dataset.lrng;vLog();return}
 const tg=t.closest('[data-tgrp]');if(tg){const b=tg.nextElementSibling,o=b.hidden;b.hidden=!o;tg.setAttribute('aria-expanded',o);tg.classList.toggle('on',o);return}
 const ml=t.closest('[data-golog]');if(ml){logType='money';logPen='';tab('log');return}
 const na=t.closest('.nav a');if(na&&na.dataset.v===view&&!bg.classList.contains('on')){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});return}if(na&&na.dataset.v==='log'){logType='';logPen='';logQ='';logRange=''}
 const hl=t.closest('a[href^="#"]');if(hl&&V[hl.getAttribute('href').slice(1)]){e.preventDefault();tab(hl.getAttribute('href').slice(1));return}
 const md=t.closest('[data-mode]');if(md&&md.closest('.mode')){setMode(md.dataset.mode);return}
 if(t.closest('#csv')||t.closest('#csv2')){csv();return}
 if(t.closest('#bulkPull')||t.closest('#bulkPull2')){bulkSheet();return}if(t.closest('#invGo')||t.closest('#invGo2')){invSheet();return}{const fy=t.closest('[data-fsys]');if(fy){fy.parentNode.querySelectorAll('[data-fsys]').forEach(b=>b.classList.toggle('on',b===fy));return}}{const sy=t.closest('[data-sys]');if(sy){if(ISW())return;cfg.sys=sy.dataset.sys;vSettings();if(db)db.doc(FP()+'settings/main').set({sys:cfg.sys},{merge:true}).catch(err=>toast(why(err)));toast(cfg.sys==='pen'?'صار نظامك عشش':cfg.sys==='cage'?'صار نظامك محاكر':'صار نظامك عشش ومحاكر');return}}{const mk=t.closest('[data-mergek]');if(mk){delKids(mk.dataset.mergek);return}}if(t.closest('[data-invform]')){const p=formPen;invSheet(p&&p!=='عام'&&p[0]!=='*'?p:null);return}{const iv=t.closest('[data-inv]');if(iv){invSheet(iv.dataset.inv);return}}{const st=t.closest('[data-ivs]');if(st){e.preventDefault();invStep(st);return}}{const im=t.closest('[data-ivmode]');if(im){const p=im.dataset.ivp,m=im.dataset.ivmode;invMode=m;store.set('ar.invMode',m);if(p){cfg.invModes={...(cfg.invModes||{}),[p]:m};if(db&&!ISW())db.doc(FP()+'settings/main').set({invModes:{[p]:m}},{merge:true}).catch(()=>{})}const keep=$('[data-ivpick].on');invSheet(invOnly);if(keep)invPick(keep.dataset.ivpick);return}}{const tl=t.closest('.ivt');if(tl&&!t.closest('[data-ivq]')){if(ivLong){ivLong=false;return}ivTap(tl);return}}{const iq=t.closest('[data-ivq]');if(iq){const r=iq.closest('[data-ivr]');r.dataset.q=iq.dataset.ivq;invSync();return}}{const ik=t.closest('[data-ivpick]');if(ik){invPick(ik.dataset.ivpick);return}}
 if(t.closest('#addPens')){addPensSheet();return}
 {const st=t.closest('[data-stock]');if(st){stockSheet(st.dataset.stock);return}}
 if(t.closest('[data-stockpage]')){stockPage();return}if(t.closest('[data-vaxpage]')){vaxPage();return}{const vm=t.closest('[data-vxm]');if(vm){const [yy,mm]=(vxMon||today().slice(0,7)).split('-').map(Number),d=new Date(yy,mm-1+(+vm.dataset.vxm),1);vxMon=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');vaxPage();return}}{const vk=t.closest('[data-vxk]');if(vk){const dt=vk.dataset.vxk==='date';$('#vxDt').hidden=!dt;$('#vxEv').hidden=dt;sh.querySelectorAll('[data-vxk]').forEach(b=>b.classList.toggle('on',b===vk));return}}{const vp=t.closest('[data-vxpen]');if(vp){subBack=null;penSheet(vp.dataset.vxpen);return}}{const vx=t.closest('[data-vax]');if(vx){vaxSheet(vx.dataset.vax);return}}
 {const vg=t.closest('[data-vaxgo]');if(vg){vaxForm(vg.dataset.vaxgo);return}}
 if(t.closest('[data-stadd]')){if(stBusy)return;const id=$('#stForm').dataset.id,s0=(cfg.stock||[]).find(x=>x.id===id),a=toNum(digits($('#stAdd').value));if(!s0)return;if(!(a>0)){$('#stErr').textContent='اكتب الكمية';return}const L=stockLeft(s0);stBusy=true;saveCfg({stock:cfg.stock.map(x=>x.id===id?{...x,qty:Math.round((L.left+a)*10)/10,at:today()}:x)}).then(ok=>{stBusy=false;if(ok){stockSheet(id);toast('زاد المخزون')}});return}
 if(t.closest('[data-stdel]')){const id=$('#stForm').dataset.id;ask('حذف الصنف؟').then(y=>{if(y)saveCfg({stock:cfg.stock.filter(x=>x.id!==id)}).then(ok=>ok&&backOr())});return}
 if(t.closest('[data-vxdel]')){const id=$('#vxForm').dataset.id;ask('حذف التطعيم الدوري؟\nالسجلات اللي قبل تبقى').then(y=>{if(y)saveCfg({vax:cfg.vax.filter(x=>x.id!==id)}).then(ok=>ok&&backOr())});return}
 if(t.closest('[data-rank]')){rankSheet();return}
 {const rd=t.closest('[data-rankd]');if(rd){rankDays=+rd.dataset.rankd;rankSheet();return}}
 if(t.closest('[data-qr]')){qrSheet();return}
 if(t.closest('[data-qrgo]')){makeQR($('#qrScope').value);return}
 const pk=t.closest('[data-pkind]');if(pk){const nst=pk.dataset.pkind==='nest';pKind=nst?'pen':pk.dataset.pkind;sh.querySelectorAll('[data-pkind]').forEach(b=>b.classList.toggle('on',b===pk));const c=pKind==='cage';$('#pNest').checked=nst;$('#pNestBox').style.display=nst?'grid':'none';$('#pPairsF').style.display=c||$('#pNest').checked?'none':'';$('#pFullF').style.display=c?'flex':'none';$('#pTip').textContent=c?'لمحكر واحد (مثل M7): اكتب 7 في «من» وامسح «إلى».':'لعشة وحدة (مثل B7): اكتب 7 في «من» وامسح «إلى».';if(c&&$('#pTo').value==='20')$('#pTo').value='100';penPreview();return}
 const rw=t.closest('[data-rmw]');if(rw){rmWorker(rw.dataset.rmw);return}
 const ep=t.closest('[data-editpen]');if(ep&&!ISW()){editPenSheet(ep.dataset.editpen);return}
 if(t.closest('#delPen')){delPen();return}
 const dk=t.closest('[data-delkids]');if(dk&&!ISW()){delKids(dk.dataset.delkids);return}
 const dg=t.closest('[data-delgrp]');if(dg){delGroup(dg.dataset.delgrp);return}
 const gb=t.closest('[data-grp]');if(gb){penGrp=gb.dataset.grp;vPens();return}
 const pb=t.closest('[data-pbreed]');if(pb){penBreed=penBreed===pb.dataset.pbreed?'':pb.dataset.pbreed;vPens();return}
 const ph=t.closest('[data-phas]');if(ph){penHas=penHas===ph.dataset.phas?'':ph.dataset.phas;vPens();return}
 const pd=t.closest('[data-pday]');if(pd){if(ISW())return;const d=+pd.dataset.pday;const set=new Set(cfg.pullDays);set.has(d)?set.delete(d):set.add(d);cfg.pullDays=[...set].sort();vSettings();if(db){db.doc(FP()+'settings/main').set({pullDays:cfg.pullDays},{merge:true}).catch(err=>toast(why(err)))}return}
 const pr=t.closest('[data-print]');if(pr){printSheet(pr.dataset.print);return}
 const cl=t.closest('[data-cols]');if(cl&&!ISW()){colsSheet(cl.dataset.cols);return}
 const dc=t.closest('[data-docs]');if(dc){printSheet(dc.dataset.docs);return}
 if(t.closest('[data-addw]')&&!ISW()){workerSheet();return}
 const sp=t.closest('[data-stp]');if(sp){const i=$('#'+sp.dataset.stp);if(i){const v=Math.max(+i.min,Math.min(+i.max,(+i.value||0)+ +sp.dataset.d));if(v!==+i.value){i.value=v;i.dispatchEvent(new Event('change',{bubbles:true}))}}return}
 if(pickClick(t))return;
 if(t.closest('#pdfShare')){sharePdf();return}
 if(t.closest('#logout')){openSheet(`<div class="shd"><h2>تسجيل الخروج</h2>${X}</div><div class="lgo"><span class="avatar">${esc((userEmail||'?')[0].toUpperCase())}</span><b dir="ltr">${esc(userEmail)}</b><p>بياناتك محفوظة، وترجع كاملة أول ما تدخل بنفس الإيميل من أي جوال</p></div><div class="lgo-b"><button class="btn bad" id="logoutGo">خروج</button><button class="btn ghost" data-close>إلغاء</button></div>`,true);return}
 if(t.closest('#logoutGo')){t.closest('#logoutGo').disabled=true;
  firebase.auth().signOut().then(()=>firebase.firestore().terminate()).then(()=>firebase.firestore().clearPersistence()).catch(()=>(indexedDB.databases?indexedDB.databases():Promise.resolve([])).then(L=>L.forEach(d=>{if(d.name&&d.name.startsWith('firestore/'))indexedDB.deleteDatabase(d.name)}))).catch(()=>{}).finally(()=>location.reload());return}
 if(t.closest('#seed')){seed();return}
});
document.addEventListener('submit',e=>{if(e.target.id==='wForm'){addWorker(e);return}if(e.target.id==='penForm'){addPens(e);return}if(e.target.id==='editForm'){editPen(e);return}if(e.target.id==='stForm'){saveStock(e);return}if(e.target.id==='vxForm'){saveVax(e);return}if(e.target.id==='form')save(e);if(e.target.id==='bulk')saveBulk(e);if(e.target.id==='invF')saveInv(e)});
document.addEventListener('change',e=>{if(e.target.id==='x_cat')stkUI();if(formType==='pair'&&e.target.closest&&e.target.closest('#form'))setTimeout(pairUI)});
document.addEventListener('input',e=>{if(e.target.id==='x_cnto'){const c=$('#x_count');c.value=e.target.value;c.dispatchEvent(new Event('input',{bubbles:true}));return}if(e.target.id==='x_count'){cqSync();fSum()}if(e.target.id==='fDate')dqSync();if(e.target.id==='logQ'){logQ=e.target.value;clearTimeout(window.__lq);window.__lq=setTimeout(vLog,250);return}if(e.target.id==='x_count'&&formType==='pair')pairUI();if(e.target.id==='x_count'||e.target.id==='x_price'){pullUI()}if(e.target.id==='bPrice'||(e.target.dataset&&e.target.dataset.bp!==undefined)){setTimeout(bulkAmt,0)}if(e.target.id==='bPrice'||e.target.id==='bDate')bSetSum();if(e.target.id==='pNest'){const n=e.target.checked;$('#pNestBox').style.display=n?'grid':'none';$('#pPairsF').style.display=n?'none':'';penPreview();return}if(['pPre','pFrom','pTo','pPairs','pFull','pKids','pKFull'].includes(e.target.id)){penPreview();return}if(e.target.dataset&&e.target.dataset.bp!==undefined){const bs=$('#bSave');if(bs)bs.disabled=![...sh.querySelectorAll('[data-bp]')].some(n=>num(n.value)>0);$('#bTot').textContent=fmt([...sh.querySelectorAll('[data-bp]')].reduce((a,n)=>a+(Number.isFinite(num(n.value))?num(n.value):0),0));return}if(e.target.id==='penQ'){penQ=e.target.value;const pos=e.target.selectionStart;vPens();const n=$('#penQ');n.focus();n.setSelectionRange(pos,pos)}});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.iv)invSync()})
/* تغيير تاريخ الجرد: الموجود ينحسب على الحالة بذاك اليوم (اللي ما تغيّر يتحدث لحاله) */
addEventListener('change',e=>{if(e.target.id!=='ivDate'||!sh)return;const t=iso(new Date());if(!e.target.value||e.target.value>t)e.target.value=t;const d=e.target.value;
 sh.querySelectorAll('[data-ivr]').forEach(r=>{const i=atDo(d,()=>penInfo(r.dataset.ivr)),E0=r.dataset.e0,C0=r.dataset.c0;r.querySelectorAll('[data-k="e"]').forEach(n=>{if(n.value===E0)n.value=i.eggN});r.querySelectorAll('[data-k="c"]').forEach(n=>{if(n.value===C0)n.value=i.chicks});r.dataset.e0=i.eggN;r.dataset.c0=i.chicks});invSync()});
document.addEventListener('keydown',e=>{const t=e.target;if(e.key!=='Enter'||!t.dataset||!t.dataset.iv)return;e.preventDefault();const all=[...sh.querySelectorAll('[data-iv]')].filter(i=>i.offsetParent),k=all.indexOf(t),n=all[k+1];if(n){n.focus();n.scrollIntoView({block:'nearest'})}else t.blur()});
document.addEventListener('focusin',e=>{const t=e.target;if(t.dataset&&t.dataset.iv)setTimeout(()=>{if(document.activeElement===t)try{t.select()}catch(_){}},0)});
document.addEventListener('change',async e=>{const id=e.target.id;if(id==='fDate')dqSync();if(id==='bDest'||id==='bDate')bSetSum();if(id==='fPen'){bulkHint();return}if(id==='fTop'){kidMulti=[];const v=e.target.value,sel=$('#fPen');sel.value=kidsOf(v).length&&!(BULK_T.includes(formType)&&[...sel.options].some(o=>o.value===v)&&!formType.match(/^(pull|egg|hatch)$/))?bestKid(v):v;syncPick();bulkHint();pullUI();return}if(id==='pNest'){const n=e.target.checked;$('#pNestBox').style.display=n?'grid':'none';$('#pPairsF').style.display=n?'none':'';penPreview();return}if(id==='pFull'||id==='pKFull'){penPreview();return}if(id==='x_dest'){pullUI();return}if(id==='bDest'){bulkAmt();return}
 if(id==='penSort'){penSort=e.target.value;store.set('ar.sort',penSort);vPens()}
 if(id==='logPen'){logPen=e.target.value;vLog()}
 if(id==='mm'){moneyMonth=e.target.value;vMoney()}
 if(id==='hd'){const n=Math.round(+e.target.value);if(n>=10&&n<=30){cfg.hatchDays=n;if(db){try{await db.doc(FP()+'settings/main').set({hatchDays:n},{merge:true})}catch(err){toast(why(err));return}}toast('تم الحفظ')}}
 if(id==='pa'){const n=Math.round(+e.target.value);if(n>=14&&n<=45){cfg.pullAge=n;if(db){try{await db.doc(FP()+'settings/main').set({pullAge:n},{merge:true})}catch(err){toast(why(err));return}}toast('تم الحفظ')}}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bg.classList.contains("on"))closeSheet()});
document.addEventListener('submit',e=>{if(e.target&&e.target.id==='form'){const v=$('#fPen')&&$('#fPen').value;if(v&&v!=='عام'&&v[0]!=='*')try{localStorage.setItem('ar.lastPen',v)}catch(_){}}},true);
{let ly=0;addEventListener('scroll',()=>{const y=scrollY;if(y>ly+6&&y>80)document.body.classList.add('fabhide');else if(y<ly-6||y<80)document.body.classList.remove('fabhide');ly=y},{passive:true})}
$('#fab').onclick=()=>formSheet(sheetPen||null,cfg.pullDays.includes(new Date().getDay())?'pull':null);

const hdrDay=()=>{const d=new Date();$('#today').textContent=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][d.getDay()]+' '+d.getDate()+' '+MN[d.getMonth()]};hdrDay();document.addEventListener('visibilitychange',()=>{if(!document.hidden){const o=$('#today').textContent;hdrDay();if($('#today').textContent!==o)render()}});
paintRoot();addEventListener('DOMContentLoaded',paintRoot);addEventListener('load',paintRoot);matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{paintRoot();render()});
go(location.hash.slice(1)||'home');
const st=$('#status'),SKEL=st.innerHTML;function stLoad(){st.className='load sk';st.innerHTML=SKEL}function stMsg(t){st.className='load';st.textContent=t}
const timer=setTimeout(()=>{if(st.classList.contains('sk'))stMsg('التحميل يأخذ وقت… تأكد من الاتصال')},10000);
async function seed(){if(recs.length||!db)return;const b=db.batch();
 SEED.forEach((c,k)=>b.set(db.doc(FP()+'records/init-A'+(k+1)),{pen:'A'+(k+1),type:'pair',count:c,date:today(),note:'العدد الأولي',ts:1}));
 try{await b.commit();toast('تمت إضافة الأعداد')}catch(_){toast('تعذّرت الإضافة')}}
// وضع مفتوح مؤقت: التطبيق يدخل بدون رقم سري. لإرجاع الرقم السري خلّها false (ومعها openMode في firestore.rules)
const OPEN_MODE=false;
let unsub=[],subTry=0;
if(!FIREBASE_CONFIG.projectId){clearTimeout(timer);stMsg('أضف إعدادات Firebase في أعلى ملف index.html');}
else{
 firebase.initializeApp(FIREBASE_CONFIG);
 // آخر مرة كان طالع؟ تطلع شاشة الدخول على طول بدل ما يبان التحميل
 if(store.get('ar.authed')==='0'&&!OPEN_MODE){$('#login').classList.add('on');clearTimeout(timer)}
 const fs=firebase.firestore();
 fs.enablePersistence({synchronizeTabs:true}).catch(()=>{});
 let lSign=false;const lErr=(m,ok)=>{const e=$('#lErr');e.textContent=m||'';e.classList.toggle('ok',!!ok)};
 const lAuthErr=c=>/wrong-password|invalid-credential|user-not-found/.test(c)?'البريد أو كلمة المرور غير صحيحة':/invalid-email|missing-email/.test(c)?'الإيميل غير صحيح':/missing-password/.test(c)?'اكتب كلمة المرور':/email-already-in-use/.test(c)?'الإيميل مسجّل من قبل، ادخل بكلمة مرورك':/weak-password/.test(c)?'كلمة المرور ٦ خانات أو أكثر':/too-many-requests/.test(c)?'محاولات كثيرة، جرّب بعد شوي':/unauthorized-domain|operation-not-allowed/.test(c)?'الطريقة هذي مو مفعّلة بعد':'تعذّر الدخول، تأكد من الاتصال';
 $('#loginForm').addEventListener('submit',async e=>{e.preventDefault();lErr('');const em=$('#lEmail').value.trim(),pw=$('#lPass').value;
  if(lSign&&pw.length<6)return lErr('كلمة المرور ٦ خانات أو أكثر');$('#lBtn').disabled=true;
  try{const A=firebase.auth();await(lSign?A.createUserWithEmailAndPassword(em,pw):A.signInWithEmailAndPassword(em,pw))}
  catch(err){lErr(lAuthErr(err.code||''))}
  $('#lBtn').disabled=false});
 const lMail=on=>{$('#login').classList.toggle('em',on);lErr('');if(on)setTimeout(()=>$('#lEmail').focus(),50)};
 $('#mBtn').addEventListener('click',()=>lMail(true));$('#lBack').addEventListener('click',()=>lMail(false));
 $('#lMode').addEventListener('click',()=>{lSign=!lSign;lErr('');$('#lBtn').textContent=lSign?'إنشاء حساب':'دخول';$('#lTitle').textContent=lSign?'حساب جديد':'الدخول بالإيميل';$('#lMode').textContent=lSign?'عندك حساب؟ ادخل':'ما عندك حساب؟ سجّل';$('#lPass').autocomplete=lSign?'new-password':'current-password';$('#lForgot').hidden=lSign});
 $('#lForgot').addEventListener('click',async()=>{const em=$('#lEmail').value.trim();if(!em)return lErr('اكتب إيميلك فوق أول');
  try{await firebase.auth().sendPasswordResetEmail(em);lErr('أرسلنا لك رابط تغيير كلمة المرور على الإيميل',true)}catch(err){lErr(lAuthErr(err.code||''))}});
 $('#gBtn').addEventListener('click',async()=>{const GP=firebase.auth.GoogleAuthProvider;if(!GP)return lErr('تعذّر الدخول، تأكد من الاتصال');lErr('');
  const pr=new GP();pr.setCustomParameters({prompt:'select_account'});$('#gBtn').disabled=true;
  try{await firebase.auth().signInWithPopup(pr)}
  catch(err){const c=err.code||'';if(/popup-blocked|operation-not-supported|web-storage-unsupported/.test(c)){try{await firebase.auth().signInWithRedirect(pr)}catch(x){lErr(lAuthErr(x.code||''))}}else if(!/popup-closed|cancelled-popup/.test(c))lErr(lAuthErr(c))}
  $('#gBtn').disabled=false});
 // إنشاء حظيرة جديدة: المستند والعضوية دفعة وحدة، وبعدها قائمة عشش فاضية
 $('#farmForm').addEventListener('submit',async e=>{e.preventDefault();const n=$('#fName').value.trim().slice(0,40),er=$('#fErr');er.textContent='';if(!n){er.textContent='اكتب اسم الحظيرة';return}
  const em=userEmail.toLowerCase(),f='f'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);$('#fBtn').disabled=true;
  try{const b=fs.batch();b.set(fs.doc('farms/'+f),{name:n,owner:em,created:Date.now(),fresh:1});b.set(fs.doc('members/'+em),{farm:f,role:'owner'});await b.commit();
   await fs.doc('farms/'+f+'/settings/pens').set({list:[],empty:true},{merge:true});const sy=($('#farmForm [data-fsys].on')||{dataset:{}}).dataset.fsys||'both';cfg.sys=sy;await fs.doc('farms/'+f+'/settings/main').set({sys:sy},{merge:true});$('#fName').value=''}
  catch(x){er.textContent=why(x)}$('#fBtn').disabled=false});
 $('#fOut').addEventListener('click',()=>firebase.auth().signOut().finally(()=>location.reload()));
 const farmNew=on=>{const L=$('#login');L.classList.toggle('farm',on);L.classList.toggle('on',on);if(on){$('#fMail').textContent=userEmail;clearTimeout(timer);stMsg('')}};
 let munsub=null;
 firebase.auth().onAuthStateChanged(u=>{
  unsub.forEach(f=>f());unsub=[];if(munsub){munsub();munsub=null}
  store.set('ar.authed',u?'1':'0');
  if(!u&&!OPEN_MODE){db=null;FARM=null;recs=[];$('#login').classList.remove('farm','em');$('#login').classList.add('on');clearTimeout(timer);stMsg('');render();return}
  $('#login').classList.remove('on');userEmail=(u&&u.email)||'';db=fs;ROLE=store.get('ar.role.'+userEmail)==='worker'?'worker':'owner';TEAM=[];document.body.dataset.role=ROLE;stLoad();
  const em=userEmail.toLowerCase(),fk='ar.farm.'+em;let first=true;
  const start=f=>{subTry=0;unsub.forEach(x=>x());unsub=[];if(f!==FARM){recs=[];recsLoaded=false;if(FARM)farmReset()}FARM=f;subData()};
  if(!em){start(null);return}
  // الحظيرة من members/{email}: إذا ما له حظيرة تطلع «أنشئ حظيرتك»
  munsub=fs.doc('members/'+em).onSnapshot({includeMetadataChanges:true},s=>{if(s.metadata&&s.metadata.hasPendingWrites)return;const cache=!!(s.metadata&&s.metadata.fromCache),d=s.exists?s.data():null;let f=d&&typeof d.farm==='string'&&FARM_RE.test(d.farm)?d.farm:null;
   if(!f&&cache){f=store.get(fk)||null;if(!f)return}
   if(!f){store.set(fk,'');unsub.forEach(x=>x());unsub=[];FARM=null;recs=[];farmReset();first=true;farmNew(true);return}
   farmNew(false);store.set(fk,f);if(d){const r=d.role==='worker'?'worker':'owner';if(r!==ROLE){ROLE=r;store.set('ar.role.'+userEmail,r);document.body.dataset.role=r;if(r==='worker'&&view==='money')tab('home')}}
   if(first||f!==FARM){first=false;start(f);liveRender()}},
   ()=>{const f=store.get(fk);if(first&&f){first=false;start(f)}else if(!f){clearTimeout(timer);stMsg('تعذّر التحميل، تأكد من الاتصال')}});
 });
 function subData(){
  FNAME='';FFRESH=false;if(FARM)unsub.push(fs.doc('farms/'+FARM).onSnapshot(s=>{const n=s.exists?String(s.data().name||'').slice(0,40):'';const fr=!!(s.exists&&s.data().fresh);if(fr&&!FFRESH){FFRESH=true;if(!pensDoc&&PENS.join()===DEF_PENS.join()){PENS=[];liveRender()}if(pensSeen===false&&ROLE==='owner')fs.doc(FP()+'settings/pens').set({list:[],empty:true},{merge:true}).catch(()=>{})}if(n!==FNAME){FNAME=n;if(view==='settings')liveRender()}},()=>{}));
  unsub.push(fs.doc(FP()+'settings/pens').onSnapshot(s=>{pensSeen=s.exists;const l=s.exists&&Array.isArray(s.data().list)?s.data().list.filter(p=>typeof p==='string'&&PEN_RE.test(p)):null;pensDoc=!!(l&&l.length);const kd={};const rk=s.exists&&s.data().kinds;if(rk&&typeof rk==='object')for(const k in rk)if(/^[A-Z]{1,3}$/.test(k)&&rk[k]==='cage')kd[k]='cage';const inf={},ri=s.exists&&s.data().info;if(ri&&typeof ri==='object')for(const k in ri){const v=ri[k];if(PEN_RE.test(k)&&v&&typeof v==='object'){const b=String(v.breed||'').slice(0,40),d=String(v.desc||'').slice(0,200);if(b||d)inf[k]={breed:b,desc:d}}}const ich=JSON.stringify(inf)!==JSON.stringify(INFO);INFO=inf;const kch=JSON.stringify(kd)!==JSON.stringify(KINDS)||ich;KINDS=kd;const nl=(l&&l.length?l:(s.exists&&s.data().empty)||FFRESH?[]:DEF_PENS).slice().sort(penCmp);if(nl.join()!==PENS.join()||kch){PENS=nl;liveRender()}},()=>{}));
  unsub.push(fs.doc(FP()+'settings/team').onSnapshot(s=>{const w=s.exists&&Array.isArray(s.data().workers)?s.data().workers.filter(x=>typeof x==='string').map(x=>x.toLowerCase()):[];
   const r=FARM?ROLE:w.includes((userEmail||'').toLowerCase())?'worker':'owner';store.set('ar.role.'+userEmail,r);const ch=r!==ROLE||w.join()!==TEAM.join();TEAM=w;ROLE=r;document.body.dataset.role=r;
   if(ch){if(r==='worker'&&view==='money'){tab('home');return}liveRender()}},()=>{if(FARM)return;ROLE='owner';document.body.dataset.role='owner';liveRender()}));
  unsub.push(fs.doc(FP()+'settings/main').onSnapshot(s=>{if(s.exists){const d=s.data(),h=+d.hatchDays,a=+d.pullAge;let ch=false;if(d.invModes&&typeof d.invModes==='object')cfg.invModes=d.invModes;if(Array.isArray(d.recSkip))cfg.recSkip=d.recSkip;if(d.sys&&d.sys!==cfg.sys){cfg.sys=d.sys;ch=true}if(h>=10&&h<=30&&h!==cfg.hatchDays){cfg.hatchDays=h;ch=true}if(a>=14&&a<=45&&a!==cfg.pullAge){cfg.pullAge=a;ch=true}if(d.sheetCols&&typeof d.sheetCols==='object'&&JSON.stringify(d.sheetCols)!==JSON.stringify(cfg.sheetCols)){cfg.sheetCols=d.sheetCols;ch=true}if(Array.isArray(d.pullDays)){const pd=d.pullDays.filter(x=>x>=0&&x<=6).sort();if(pd.join()!==cfg.pullDays.join()){cfg.pullDays=pd;ch=true}}if(Array.isArray(d.recurring)&&JSON.stringify(d.recurring)!==JSON.stringify(cfg.recurring)){cfg.recurring=d.recurring.filter(r=>r&&r.id&&+r.amount>0&&r.day>=1&&r.day<=28);ch=true}for(const k of ['stock','vax'])if(Array.isArray(d[k])&&JSON.stringify(d[k])!==JSON.stringify(cfg[k])){cfg[k]=d[k].filter(x=>x&&x.id&&x.name);ch=true}if(ch)liveRender();applyRecurring()}},()=>{}));
  unsub.push(fs.collection(FP()+'records').onSnapshot({includeMetadataChanges:true},snap=>{clearTimeout(timer);if(!snap.metadata.fromCache&&!recsLoaded){recsLoaded=true;setTimeout(applyRecurring,0)}if(recs.length&&!snap.docChanges().length)return;recs=snap.docs.map(d=>({id:d.id,...d.data()}));
   stMsg(recs.length||snap.metadata.fromCache?'':(PENS.length?(DEF_PENS.every(p=>PENS.includes(p))?'ما فيه بيانات بعد — من الإعدادات اضغط «الأعداد الأولية» لإضافة أزواج العشش':'ما فيه بيانات بعد — سجّل الأزواج من زر +'):''));liveRender()},
   err=>{if(err.code==='permission-denied'&&FARM&&subTry<2){subTry++;const f0=FARM;setTimeout(()=>{if(FARM===f0){unsub.forEach(x=>x());unsub=[];subData()}},1500*subTry);return}
    clearTimeout(timer);stMsg(err.code==='permission-denied'?'حسابك ما له صلاحية — كلّم صاحب المشروع':'تعذّر تحميل البيانات')}));
 }
}
