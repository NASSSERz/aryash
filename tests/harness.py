"""Firebase وهمي بالذاكرة لأرياش: تسجيل دخول جاهز + مستندات ومجموعات مع onSnapshot."""
import os
APP = os.environ.get('APP_URL', 'http://127.0.0.1:4173/index.html')

MOCK = r"""
(()=>{
const store={}, ls=[];
const col=p=>Object.keys(store).filter(k=>k.startsWith(p+'/')&&!k.slice(p.length+1).includes('/'));
const notify=()=>ls.slice().forEach(f=>f());
const ap=(old,d)=>{const o={...(old||{})};for(const k in d){const v=d[k];if(v&&v.__op==='union')o[k]=[...new Set([...(o[k]||[]),...v.v])];else if(v&&v.__op==='remove')o[k]=(o[k]||[]).filter(x=>!v.v.includes(x));else o[k]=v}return o};
const AL=p=>p.replace(/^farms\/ftest\//,'');
const docRef=path=>(path=AL(path),{path,id:path.split('/').pop(),
  get:async()=>({exists:path in store,data:()=>store[path]}),
  set:async(d,o)=>{store[path]=o&&o.merge?ap(store[path],d):ap({},d);notify()},
  update:async d=>{store[path]=ap(store[path],d);notify()},
  delete:async()=>{delete store[path];notify()},
  onSnapshot:(a,b)=>{const cb=typeof a==='function'?a:b;const f=()=>cb({exists:path in store,data:()=>store[path],metadata:{fromCache:false}});ls.push(f);setTimeout(f,0);return()=>{const i=ls.indexOf(f);if(i>=0)ls.splice(i,1)}}});
const colRef=p=>(p=AL(p),{path:p,
  add:async d=>{const id='n'+Math.random().toString(36).slice(2,8);store[p+'/'+id]=d;notify();return{id}},
  doc:id=>docRef(p+'/'+id),
  orderBy(){return this},limit(){return this},where(){return this},
  get:async()=>({docs:col(p).map(k=>({id:k.split('/').pop(),data:()=>store[k]})),empty:!col(p).length}),
  onSnapshot:(a,b)=>{const cb=typeof a==='function'?a:b;const f=()=>cb({metadata:{fromCache:false},docChanges:()=>[1],docs:col(p).map(k=>({id:k.split('/').pop(),data:()=>store[k]}))});ls.push(f);setTimeout(f,0);return()=>{const i=ls.indexOf(f);if(i>=0)ls.splice(i,1)}}});
const fsd={doc:docRef,collection:colRef,enablePersistence:()=>Promise.resolve(),
  batch:()=>{const ops=[];return{set:(r,d)=>ops.push(()=>store[r.path]=d),update:(r,d)=>ops.push(()=>store[r.path]={...(store[r.path]||{}),...d}),delete:r=>ops.push(()=>delete store[r.path]),commit:async()=>{ops.forEach(f=>f());notify()}}},
  runTransaction:async f=>f({get:async r=>r.get(),set:(r,d)=>{store[r.path]=d},update:(r,d)=>{store[r.path]={...(store[r.path]||{}),...d}},delete:r=>{delete store[r.path]}})};
if(!window.__noFarm)store['members/a@b.c']={farm:'ftest',role:'owner'};
const user=window.__noUser?null:{email:'a@b.c',uid:'u1'};
const authO={createUserWithEmailAndPassword:async()=>({user}),sendPasswordResetEmail:async()=>{},signInWithPopup:async()=>({user}),onAuthStateChanged:cb=>{setTimeout(()=>cb(user),0);return()=>{}},signInWithEmailAndPassword:async()=>({user}),signOut:async()=>{},currentUser:user};
window.__store=store;window.__notify=notify;
window.firebase={apps:[],initializeApp(){const a={name:'[DEFAULT]'};this.apps.push(a);return a},auth:()=>authO,firestore:Object.assign(()=>fsd,{FieldValue:{serverTimestamp:()=>Date.now(),delete:()=>undefined,increment:n=>n,arrayUnion:(...a)=>({__op:'union',v:a}),arrayRemove:(...a)=>({__op:'remove',v:a})},FieldPath:{documentId:()=>'__id__'}})};
})();
"""

def page(p, errs, user=True, farm=True):
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 390, 'height': 800}, device_scale_factor=2)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if any(h in r.request.url for h in ('gstatic', 'googleapis', 'cdnjs', 'jsdelivr')) else r.continue_())
    if user is None: pg.add_init_script('window.__noUser=true')
    if not farm: pg.add_init_script('window.__noFarm=true')
    pg.add_init_script(MOCK)
    pg.goto(APP); pg.wait_for_timeout(800)
    return pg

def seed(pg, docs):
    pg.evaluate("(d)=>{for(const [k,v] of Object.entries(d))window.__store[k]=v}", docs)
    pg.evaluate("()=>window.__notify()"); pg.wait_for_timeout(300)
