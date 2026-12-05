'use strict';
// Hidaya Islamiyya server. Zero dependencies. Node >= 18.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=path.join(__dirname,'..'),PUB=path.join(ROOT,'public'),DATA=path.join(ROOT,'data'),UDIR=path.join(DATA,'user');
const PORT=+process.env.PORT||8080;
fs.mkdirSync(UDIR,{recursive:true});
// ---- admin token (env or generated file; never served) ----
let TOKEN=process.env.ADMIN_TOKEN;
const TF=path.join(UDIR,'admin_token.txt');
if(!TOKEN){ if(fs.existsSync(TF)) TOKEN=fs.readFileSync(TF,'utf8').trim(); else {TOKEN=crypto.randomBytes(18).toString('hex'); fs.writeFileSync(TF,TOKEN,{mode:0o600});} }
// ---- data ----
const Q=JSON.parse(fs.readFileSync(path.join(DATA,'quran.json'),'utf8'));
const H=JSON.parse(fs.readFileSync(path.join(DATA,'hadith.json'),'utf8'));
const CFG=JSON.parse(fs.readFileSync(path.join(DATA,'content.json'),'utf8'));
const norm=s=>String(s).replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u0653-\u065F]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ـ/g,'').toLowerCase();
for(const k in H){const c=H[k];c.items.forEach(i=>{i.t=i.t.replace(/<br\s*\/?>/gi,'\n')});c.byN=new Map(c.items.map(i=>[i.n,i]));c.items.forEach(i=>i._s=null);}
const ayNorm=Q.ayahs.map(a=>a.map(x=>norm(x.t)));
const tfNorm=Q.ayahs.map(a=>a.map(x=>norm(x.tf)));
const hdNorm={};for(const k in H)hdNorm[k]=H[k].items.map(i=>norm(i.t));
// ---- user store ----
/* ---- storage: local JSON files, or a free external Postgres (Supabase REST) when SUPA_URL/SUPA_KEY are set ---- */
const SUPA_URL=(process.env.SUPA_URL||'').replace(/\/+$/,''),SUPA_KEY=process.env.SUPA_KEY||'';
const REMOTE=!!(SUPA_URL&&SUPA_KEY);
const NAMES=['users','sessions','community','messages','articles','media','fatwas'];
const MEM=new Map();
const supaHeaders=()=>({apikey:SUPA_KEY,Authorization:'Bearer '+SUPA_KEY,'Content-Type':'application/json'});
let writeChain=Promise.resolve();
const load=n=>{
  if(REMOTE)return MEM.get(n)||[];
  try{return JSON.parse(fs.readFileSync(path.join(UDIR,n+'.json'),'utf8'))}catch(e){return []}};

const RETENTION_DAYS=90;
function pruneMessages(){try{const all=load('messages');const cut=Date.now()-RETENTION_DAYS*864e5;const keep=all.filter(m=>{const t=Date.parse(m.date||m.created||0);return !isFinite(t)||t>=cut});if(keep.length!==all.length){save('messages',keep);console.log('[retention] deleted '+(all.length-keep.length)+' contact messages older than '+RETENTION_DAYS+' days')}}catch(e){}}
const save=(n,v)=>{
  if(REMOTE){
    MEM.set(n,v);
    const body=JSON.stringify([{name:n,doc:v,updated_at:new Date().toISOString()}]);
    writeChain=writeChain
      .then(()=>fetch(SUPA_URL+'/rest/v1/hd_store',{method:'POST',headers:{...supaHeaders(),Prefer:'resolution=merge-duplicates'},body}))
      .then(r=>{if(!r.ok)return r.text().then(t=>console.error('[store] save failed',n,r.status,t.slice(0,200)))})
      .catch(e=>console.error('[store] save error',n,e.message));
    return;
  }
  const f=path.join(UDIR,n+'.json');fs.writeFileSync(f+'.tmp',JSON.stringify(v,null,1));fs.renameSync(f+'.tmp',f)};
async function pullStore(){
  if(!REMOTE)return;
  const r=await fetch(SUPA_URL+'/rest/v1/hd_store?select=name,doc',{headers:supaHeaders()});
  if(!r.ok)throw new Error('store pull failed: '+r.status+' '+(await r.text()).slice(0,200));
  const rows=await r.json();
  for(const row of rows)MEM.set(row.name,row.doc);
  console.log('[store] pulled '+rows.length+' documents from Postgres');
}
// ---- resolvers ----
function ayah(s,a){const S=Q.surahs[s-1];if(!S||a<1||a>S.count)return null;const x=Q.ayahs[s-1][a-1];return{s,a,surah:S.name,t:x.t,tf:x.tf}}
function hadith(key,n){const c=H[key];const h=c&&c.byN.get(+n);return h?{key,collection:c.name,n:h.n,a:h.a,t:h.t,b:h.b,g:h.g}:null}
function resolveRefs(refs){return (refs||[]).map(r=>{
  if(r.q){const [s,a1,a2]=r.q;const out=[];for(let a=a1;a<=(a2||a1);a++){const y=ayah(s,a);if(y)out.push(y)}return{type:'quran',items:out}}
  if(r.h){const h=hadith(r.h[0],r.h[1]);return{type:'hadith',item:h}} return null}).filter(Boolean)}
function expand(text){ // article markers {{q:2:153}} {{h:nawawi:3}}
  return String(text).replace(/\{\{q:(\d+):(\d+)(?:-(\d+))?\}\}/g,(m,s,a,b)=>'\u0001'+JSON.stringify({q:[+s,+a,b?+b:+a]})+'\u0002')
   .replace(/\{\{h:(\w+):(\d+)\}\}/g,(m,k,n)=>'\u0001'+JSON.stringify({h:[k,+n]})+'\u0002')}
function articleOut(a,full){const o={slug:a.slug,title:a.title,summary:a.summary,status:a.status||'',date:a.date,author:a.author||'',category:a.category||''};
  if(full){o.blocks=expand(a.body).split(/\n\n+/).map(p=>{const m=p.match(/^\u0001(.+)\u0002$/);return m?{ref:resolveRefs([JSON.parse(m[1])])[0]}:{p:p.replace(/\u0001|\u0002/g,'')}});o.sources=a.sources||[]}return o}
const allArticles=()=>CFG.articles.concat(load('articles'));
const allMedia=recId=>mediaSeed(recId).concat(load('media'));
const RECS=(()=>{try{return JSON.parse(fs.readFileSync(path.join(DATA,'reciters.json'),'utf8')).map(r=>({id:'r'+r.id,name:r.name,ed:r.ed||null,tpl:r.server.replace(/\/+$/,'')+'/{n3}.mp3',riwaya:r.riwaya||''}))}catch(e){return[]}})();
const recUrl=(r,n)=>r.tpl.replace('{n3}',String(n).padStart(3,'0'));
const RADIOS=(()=>{try{return JSON.parse(fs.readFileSync(path.join(DATA,'radios.json'),'utf8'))}catch(e){return[]}})();
const recById=id=>RECS.find(r=>r.id===id)||RECS[0];
function mediaSeed(recId){const r=recById(recId);if(!r)return[];return Q.surahs.map(s=>({id:'rec-'+r.id+'-'+s.n,type:'audio',title:'سورة '+s.name,reciter:r.name,category:'تلاوات',url:recUrl(r,s.n),source:'MP3Quran.net (بث مباشر بلا نسخ)'}))}
function pickHadith(d){const L=CFG.dailyHadith;for(let i=0;i<L.length;i++){const r=L[(d+i)%L.length];const x=hadith(r[0],r[1]);if(x&&x.t.length<=330)return r}return L[0]}
function dayIndex(){const d=new Date(Date.now()+2*3600e3);return Math.floor(d/86400e3)}
// ---- search ----
function search(q,type,limit){const nq=norm(q).trim();if(nq.length<2)return{q,results:[],total:0};
  const words=nq.split(/\s+/).filter(Boolean);const match=t=>words.every(w=>t.includes(w));const R=[];
  if(!type||type==='quran')ayNorm.forEach((arr,si)=>arr.forEach((t,ai)=>{if(match(t)||match(tfNorm[si][ai]))R.push({type:'quran',s:si+1,a:ai+1,title:`${Q.surahs[si].name} ${ai+1}`,text:Q.ayahs[si][ai].t,url:`/quran/${si+1}?a=${ai+1}`})}));
  if(!type||type==='hadith')for(const k in H){const arr=hdNorm[k];for(let i=0;i<arr.length&&R.length<4000;i++)if(match(arr[i])){const h=H[k].items[i];R.push({type:'hadith',title:`${H[k].name} (${h.n})`,text:h.t.slice(0,260),url:`/hadith/${k}/${h.n}`})}}
  if(!type||type==='article')allArticles().forEach(a=>{if(match(norm(a.title+' '+a.summary+' '+a.body)))R.push({type:'article',title:a.title,text:a.summary,url:'/articles/'+a.slug})});
  if(!type||type==='adhkar')CFG.adhkar.forEach(c=>c.items.forEach(it=>{if(match(norm(it.title)))R.push({type:'adhkar',title:it.title,text:c.title,url:'/adhkar#'+it.id})}));
  const total=R.length;return{q,total,results:R.slice(0,limit||60)}}
// ---- http helpers ----
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const SEC={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; img-src 'self' data:; media-src 'self' https://cdn.islamic.network https://cdn.mp3quran.net https://backup.qurango.net https://stream.radiojar.com; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self'; frame-ancestors 'none'"};
const J=(res,code,o,xh)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...SEC,...(xh||{})});res.end(JSON.stringify(o))};
const body=req=>new Promise((ok,no)=>{let b='',n=0;req.on('data',c=>{n+=c.length;if(n>50000){no(new Error('big'));req.destroy()}else b+=c});req.on('end',()=>{try{ok(b?JSON.parse(b):{})}catch(e){no(e)}})});
const rl=new Map();const limited=(ip,k,max,win)=>{const key=k+ip,now=Date.now();let a=(rl.get(key)||[]).filter(t=>now-t<win);a.push(now);rl.set(key,a);return a.length>max};
const clip=(s,n)=>String(s==null?'':s).slice(0,n);
const safeEq=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};

// ---- accounts + community (local only; no third-party services, no email, no real names) ----
const hash=(pw,salt)=>crypto.scryptSync(pw,salt,32).toString('hex');
const cookie=req=>Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split('=')).filter(x=>x[0]).map(x=>[x[0],x.slice(1).join('=')]));
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
function sessUser(req){const t=cookie(req).hd_s;if(!t)return null;const S=load('sessions');const x=S.find(v=>v.h===sha(t)&&v.exp>Date.now());return x?x.u:null}
function setCookie(req,tok,maxAge){return {'Set-Cookie':`hd_s=${tok}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${req.headers['x-forwarded-proto']==='https'?'; Secure':''}`}}
async function social(req,res,u,p,m,ip){
  if(m!=='GET'&&!/application\/json/.test(req.headers['content-type']||''))return J(res,415,{error:'json only'});
  if(p[0]==='auth'){
    if(p[1]==='logout'&&m==='POST'){const t=cookie(req).hd_s;if(t)save('sessions',load('sessions').filter(v=>v.h!==sha(t)));return J(res,200,{ok:true},setCookie(req,'',0))}
    if((p[1]==='register'||p[1]==='login')&&m==='POST'){
      if(limited(ip,'au',15,600e3))return J(res,429,{error:'محاولات كثيرة، حاول بعد قليل'});
      const b=await body(req);const un=clip(b.username,24).trim().toLowerCase(),pw=String(b.password||'').slice(0,200);
      if(!/^[a-z0-9_\u0621-\u064A]{3,24}$/.test(un))return J(res,400,{error:'اسم المستخدم من 3 إلى 24 حرفًا (حروف وأرقام وشرطة سفلية). لا تستخدم اسمك الحقيقي.'});
      const users=load('users');let usr=users.find(x=>x.u===un);
      if(p[1]==='register'){if(pw.length<8)return J(res,400,{error:'كلمة المرور 8 أحرف على الأقل'});if(usr)return J(res,409,{error:'اسم المستخدم مستخدم'});if(users.length>=5000)return J(res,503,{error:'التسجيل مغلق مؤقتًا'});
        const salt=crypto.randomBytes(16).toString('hex');usr={u:un,salt,pw:hash(pw,salt),date:new Date().toISOString().slice(0,10),data:{}};users.push(usr);save('users',users)}
      else if(!usr||!safeEq(hash(pw,usr.salt),usr.pw))return J(res,401,{error:'بيانات الدخول غير صحيحة'});
      const tok=crypto.randomBytes(32).toString('hex');const S=load('sessions').filter(v=>v.exp>Date.now());S.push({h:sha(tok),u:un,exp:Date.now()+30*864e5});save('sessions',S);
      return J(res,200,{username:un},setCookie(req,tok,30*86400))}
    if(p[1]==='me')return J(res,200,{username:sessUser(req)})}
  const user=sessUser(req);
  if(p[0]==='me'&&p[1]==='data'){if(!user)return J(res,401,{error:'login'});const users=load('users');const usr=users.find(x=>x.u===user);if(!usr)return J(res,401,{error:'login'});
    if(m==='GET')return J(res,200,usr.data||{});
    if(m==='PUT'){const b=await body(req);const d={bm:Array.isArray(b.bm)?b.bm.slice(0,500):[],hist:Array.isArray(b.hist)?b.hist.slice(0,50):[],pos:b.pos&&typeof b.pos==='object'?b.pos:null};if(JSON.stringify(d).length>40000)return J(res,413,{error:'big'});usr.data=d;save('users',users);return J(res,200,{ok:true})}
    if(m==='DELETE'){save('users',users.filter(x=>x.u!==user));save('sessions',load('sessions').filter(v=>v.u!==user));return J(res,200,{ok:true},setCookie(req,'',0))}}
  if(p[0]==='community'){
    if(m==='GET'){const all=load('community').filter(x=>x.status==='approved');const posts=all.filter(x=>x.type==='post').sort((a,b)=>b.date<a.date?-1:1);
      if(p[1])return J(res,200,{post:posts.find(x=>x.id===p[1])||null,replies:all.filter(x=>x.type==='reply'&&x.parent===p[1])});
      return J(res,200,{items:posts.map(x=>({id:x.id,title:x.title,body:x.body.slice(0,300),user:x.user,date:x.date,replies:all.filter(r=>r.parent===x.id).length}))})}
    if(m==='POST'){if(!user)return J(res,401,{error:'سجّل الدخول أولًا'});if(limited(ip+user,'cm',6,3600e3))return J(res,429,{error:'عدد كبير من المشاركات، حاول لاحقًا'});
      const b=await body(req);const all=load('community');const txt=clip(b.body,2000).trim();if(txt.length<5)return J(res,400,{error:'النص قصير'});
      let it;if(p[1]==='reply'){const par=all.find(x=>x.id===b.parent&&x.type==='post'&&x.status==='approved');if(!par)return J(res,404,{error:'not found'});it={id:crypto.randomUUID(),type:'reply',parent:par.id,body:txt,user,date:new Date().toISOString(),status:'pending'}}
      else{const title=clip(b.title,120).trim();if(title.length<4)return J(res,400,{error:'العنوان قصير'});it={id:crypto.randomUUID(),type:'post',title,body:txt,user,date:new Date().toISOString(),status:'pending'}}
      all.push(it);save('community',all);return J(res,200,{ok:true,pending:true})}}
  return J(res,404,{error:'not found'})}
// ---- "اسأل المكتبة": on-site retrieval (BM25). No generation, no external call, nothing leaves the server ----
const STOP=new Set('من في على الى عن ما هل كيف لماذا ماذا هو هي هذا هذه ذلك التي الذي ان كان قال ثم او ايضا كل لا لم لن قد'.split(' '));
const stem=w=>{w=w.replace(/^(وال|بال|كال|فال|لل|ال)/,'');return w.length>2?w:null};
const toks=t=>norm(t).replace(/[^\u0621-\u064Aa-z0-9\s]/g,' ').split(/\s+/).filter(w=>w&&!STOP.has(w)).map(stem).filter(Boolean);
let IDX=null,BUILD=null;
function startBuild(){if(BUILD)return;const items=[];Q.ayahs.forEach((arr,si)=>arr.forEach((x,ai)=>items.push([{type:'quran',s:si+1,a:ai+1},x.t+' '+x.tf])));for(const k in H)H[k].items.forEach(i=>items.push([{type:'hadith',k,n:i.n},i.t]));
  const docs=[],inv=new Map();BUILD={items,docs,inv,pos:0,tot:0};
  const step=()=>{const B=BUILD;const end=Math.min(B.pos+1500,B.items.length);for(;B.pos<end;B.pos++){const [ref,text]=B.items[B.pos];const tk=toks(text);const id=B.docs.length;B.docs.push({ref,len:tk.length||1});B.tot+=tk.length;const c=new Map();tk.forEach(x=>c.set(x,(c.get(x)||0)+1));c.forEach((n,x)=>{let l=B.inv.get(x);if(!l){l=[];B.inv.set(x,l)}l.push([id,n])})}
    if(B.pos>=B.items.length){IDX={docs:B.docs,inv:B.inv,avg:B.tot/B.docs.length}}else setImmediate(step)};setImmediate(step)}
function buildIdx(){startBuild();while(!IDX){const B=BUILD;const end=Math.min(B.pos+1500,B.items.length);for(;B.pos<end;B.pos++){const [ref,text]=B.items[B.pos];const tk=toks(text);const id=B.docs.length;B.docs.push({ref,len:tk.length||1});B.tot+=tk.length;const c=new Map();tk.forEach(x=>c.set(x,(c.get(x)||0)+1));c.forEach((n,x)=>{let l=B.inv.get(x);if(!l){l=[];B.inv.set(x,l)}l.push([id,n])})}if(B.pos>=B.items.length)IDX={docs:B.docs,inv:B.inv,avg:B.tot/B.docs.length}}}
function ask(q){if(!IDX)buildIdx();const qt=[...new Set(toks(q))];if(!qt.length)return{q,quran:[],hadith:[],note:'اكتب سؤالًا أو كلمات مفتاحية.'};
  const {docs,inv,avg}=IDX,N=docs.length,sc=new Map(),k1=1.2,b=.75;
  for(const w of qt){const l=inv.get(w);if(!l)continue;const idf=Math.log(1+(N-l.length+.5)/(l.length+.5));for(const [id,tf] of l){const d=docs[id];sc.set(id,(sc.get(id)||0)+idf*tf*(k1+1)/(tf+k1*(1-b+b*d.len/avg)))}}
  const top=[...sc.entries()].sort((a,b)=>b[1]-a[1]);const out={q,quran:[],hadith:[],terms:qt};
  for(const [id,v] of top){const r=docs[id].ref;if(r.type==='quran'&&out.quran.length<8){const y=ayah(r.s,r.a);out.quran.push({s:r.s,a:r.a,surah:y.surah,t:y.t,tf:y.tf,score:+v.toFixed(2)})}
    else if(r.type==='hadith'&&out.hadith.length<8){const y=hadith(r.k,r.n);out.hadith.push({key:r.k,collection:y.collection,n:y.n,t:y.t.slice(0,400),g:y.g,score:+v.toFixed(2)})}
    if(out.quran.length>=8&&out.hadith.length>=8)break}
  out.note='نتائج استرجاع من نصوص المنصة بحسب تطابق الكلمات. لا يولّد النظام إجابات ولا يرسل سؤالك إلى أي جهة. ليست فتوى.';return out}
// ---- API ----
async function api(req,res,u){const p=u.pathname.split('/').filter(Boolean).slice(1),m=req.method,qs=u.searchParams,ip=req.socket.remoteAddress;
  if(p[0]==='quran'){
    if(p[1]==='surahs')return J(res,200,Q.surahs);
    if(p[1]==='surah'){const s=+p[2];if(!Q.surahs[s-1])return J(res,404,{error:'not found'});return J(res,200,{surah:Q.surahs[s-1],ayahs:Q.ayahs[s-1].map((x,i)=>({a:i+1,t:x.t,tf:x.tf,juz:x.juz,page:x.page,g:x.g})),audio:`https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${s}.mp3`})}
    if(p[1]==='page'){const n=+p[2];if(!(n>=1&&n<=604))return J(res,404,{error:'not found'});const out=[];Q.ayahs.forEach((arr,si)=>arr.forEach((x,ai)=>{if(x.page===n)out.push({s:si+1,surah:Q.surahs[si].name,a:ai+1,t:x.t,tf:x.tf,first:ai===0,basmala:ai===0&&Q.surahs[si].basmala})}));return out.length?J(res,200,{page:n,ayahs:out,juz:Q.ayahs[out[0].s-1][out[0].a-1].juz}):J(res,404,{error:'not found'})}
    if(p[1]==='ayah'){const y=ayah(+p[2],+p[3]);return y?J(res,200,y):J(res,404,{error:'not found'})}}
  if(p[0]==='hadith'){
    if(!p[1])return J(res,200,Object.values(H).map(c=>({key:c.key,name:c.name,count:c.items.length,books:Object.keys(c.books).length})));
    const c=H[p[1]];if(!c)return J(res,404,{error:'not found'});
    if(p[2]==='books'){const cnt={};c.items.forEach(i=>cnt[i.b]=(cnt[i.b]||0)+1);return J(res,200,Object.entries(c.books).map(([id,en])=>({id:+id,en,ar:(CFG.bukhariBooks[id]&&c.key==='bukhari')?CFG.bukhariBooks[id]:null,count:cnt[id]||0})))}
    if(p[2]){const h=hadith(c.key,p[2]);return h?J(res,200,h):J(res,404,{error:'not found'})}
    const book=qs.get('book'),page=Math.max(1,+qs.get('page')||1),per=20;let list=c.items;if(book!==null&&book!=='')list=list.filter(i=>i.b===+book);
    return J(res,200,{name:c.name,key:c.key,total:list.length,page,per,items:list.slice((page-1)*per,page*per).map(i=>({n:i.n,a:i.a,t:i.t,b:i.b,g:i.g}))})}
  if(p[0]==='adhkar')return J(res,200,CFG.adhkar.map(c=>({id:c.id,title:c.title,note:c.note,items:c.items.map(it=>({id:it.id,title:it.title,count:it.count,refs:resolveRefs(it.refs)}))})));
  if(p[0]==='fiqh'){if(p[1]==='topics')return J(res,200,{topics:CFG.fiqhTopics.map(t=>({id:t.id,title:t.title,books:t.books.map(b=>({id:b,ar:CFG.bukhariBooks[b],count:H.bukhari.items.filter(i=>i.b===b).length}))})),note:CFG.fiqhNote});
    if(p[1]==='fatwas')return J(res,200,{items:load('fatwas').filter(f=>f.published!==false),note:'لا تُنشر فتوى في المنصة إلا من مصدر معتمد مع نسبتها لأهل العلم أو الجهة المصدرة.'})}
  if(p[0]==='articles'){if(p[1]){const a=allArticles().find(x=>x.slug===p[1]);return a?J(res,200,articleOut(a,true)):J(res,404,{error:'not found'})}
    return J(res,200,allArticles().map(a=>articleOut(a,false)))}
  if(p[0]==='media')return J(res,200,{items:allMedia(qs.get('reciter')).filter(x=>(!qs.get('type')||x.type===qs.get('type'))),sourceNote:CFG.mediaNote,reciters:RECS.map(r=>({id:r.id,name:r.name}))});
  if(p[0]==='search')return J(res,200,search(clip(qs.get('q'),80),qs.get('type'),+qs.get('limit')||60));
  if(p[0]==='health')return J(res,200,{ok:true,uptimeSec:Math.round(process.uptime()),retentionDays:RETENTION_DAYS,reciters:RECS.length,radios:RADIOS.length,store:REMOTE?'supabase':(process.env.DATA_DIR?'custom-dir':'repo-data')});
  if(p[0]==='daily'){const d=dayIndex();const ar=CFG.dailyAyahs[d%CFG.dailyAyahs.length];const nh=pickHadith(d);
    return J(res,200,{ayah:ayah(ar[0],ar[1]),hadith:hadith(nh[0],nh[1]),tafsirNote:'تفسير الميسر (مجمع الملك فهد)'})}
  if(p[0]==='cities')return J(res,200,CFG.cities);
  if(p[0]==='contact'&&m==='POST'){if(limited(ip,'c',5,3600e3))return J(res,429,{error:'عدد كبير من الرسائل، حاول لاحقًا'});
    const b=await body(req);const name=clip(b.name,80).trim(),msg=clip(b.message,2000).trim(),email=clip(b.email,120).trim();
    if(b.website)return J(res,200,{ok:true});
    if(!name||msg.length<5)return J(res,400,{error:'الاسم والرسالة مطلوبان'});if(email&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return J(res,400,{error:'بريد إلكتروني غير صالح'});
    pruneMessages();const all=load('messages');all.push({id:crypto.randomUUID(),date:new Date().toISOString(),name,email,subject:clip(b.subject,120),message:msg,read:false});save('messages',all);return J(res,200,{ok:true})}
  if(p[0]==='reciters')return J(res,200,RECS.map(r=>({id:r.id,name:r.name,ed:r.ed,tpl:r.tpl,riwaya:r.riwaya})));
  if(p[0]==='radios')return J(res,200,{items:RADIOS,note:'بث إذاعي مباشر من MP3Quran.net وQurango. لا تُنسخ المواد إلى المنصة. المصدر حسب إقرار المالك دون وثيقة ولا تحقق مستقل.'});
  if(p[0]==='ask')return J(res,200,ask(clip(qs.get('q'),120)));
  if(p[0]==='auth'||p[0]==='me'||p[0]==='community')return await social(req,res,u,p,m,ip);
  if(p[0]==='admin'){ if(limited(ip,'a',60,60e3))return J(res,429,{error:'rate'});
    const tok=(req.headers.authorization||'').replace(/^Bearer /,'');if(!safeEq(tok,TOKEN))return J(res,401,{error:'unauthorized'});
    const kind=p[1];if(p[1]==='check')return J(res,200,{ok:true});
    if(!['articles','media','fatwas','messages','community'].includes(kind))return J(res,404,{error:'not found'});
    const key=kind==='articles'?'slug':'id';
    if(m==='GET')return J(res,200,load(kind));
    if(m==='POST'&&kind==='community'){const b=await body(req);const all=load('community');const it=all.find(x=>x.id===b.id);if(!it||!['approved','pending','rejected'].includes(b.status))return J(res,400,{error:'id and status (approved|pending|rejected) required'});it.status=b.status;save('community',all);return J(res,200,it)}
    if(m==='POST'&&kind!=='messages'){const b=await body(req);let all=load(kind),it;
      if(kind==='articles'){it={slug:clip(b.slug,80).replace(/[^a-zA-Z0-9\u0600-\u06FF_-]/g,'-')||crypto.randomBytes(4).toString('hex'),title:clip(b.title,200),summary:clip(b.summary,500),body:clip(b.body,30000),category:clip(b.category,60),author:clip(b.author,80),date:new Date().toISOString().slice(0,10),status:clip(b.status,80),sources:Array.isArray(b.sources)?b.sources.map(s=>clip(s,300)).slice(0,20):[]};if(!it.title||!it.body)return J(res,400,{error:'title/body'})}
      else if(kind==='media'){it={id:crypto.randomUUID(),type:['audio','video','link'].includes(b.type)?b.type:'link',title:clip(b.title,200),reciter:clip(b.reciter,100),category:clip(b.category,60),url:clip(b.url,500),source:clip(b.source,200)};if(!it.title||!/^https:\/\//.test(it.url))return J(res,400,{error:'title and https url required'})}
      else {it={id:crypto.randomUUID(),question:clip(b.question,1000),answer:clip(b.answer,8000),scholar:clip(b.scholar,200),source:clip(b.source,300),date:new Date().toISOString().slice(0,10),published:b.published!==false};if(!it.question||!it.answer||!it.source||!it.scholar)return J(res,400,{error:'question, answer, scholar and source are required'})}
      all=all.filter(x=>x[key]!==it[key]);all.push(it);save(kind,all);return J(res,200,it)}
    if(m==='DELETE'){const id=p[2];save(kind,load(kind).filter(x=>x[key]!==id));return J(res,200,{ok:true})}}
  return J(res,404,{error:'not found'})}
// ---- static / SPA ----
const INDEX=fs.readFileSync(path.join(PUB,'index.html'));
// ---- per-route metadata (title, description, canonical, JSON-LD) ----
const ROUTE_META={
 '/':['هداية إسلامية | منصة إسلامية شاملة','منصة إسلامية مستقلة مجانية بلا إعلانات: القرآن الكريم بالرسم العثماني والتفسير الميسر، الحديث النبوي، الأذكار، الفقه، المقالات، والتلاوات.'],
 '/quran':['القرآن الكريم','المصحف كاملًا بالرسم العثماني مع التفسير الميسر والصوت لكل آية.'],
 '/hadith':['الحديث النبوي','الأربعون النووية وصحيحا البخاري ومسلم والسنن بأحكام المحدّثين منسوبة بأسمائهم.'],
 '/adhkar':['الأذكار والأدعية','أذكار الصباح والمساء والنوم والسفر والطعام والمسجد وغيرها بنصوصها ومصادرها.'],
 '/fiqh':['الفقه وأحاديث الأحكام','أحاديث الأحكام مرتبة على الأبواب الفقهية من كتب السنة.'],
 '/articles':['مقالات إسلامية','مقالات بمراجع من القرآن والسنة.'],
 '/media':['مكتبة الوسائط','تلاوات القرآن الكريم بأصوات القرّاء، والإذاعات المباشرة.'],
 '/radio':['الإذاعات المباشرة','بث مباشر لمحطات القرآن الكريم.'],
 '/prayer':['مواقيت الصلاة والقبلة','مواقيت الصلاة حسب مدينتك واتجاه القبلة.'],
 '/ask':['اسأل المكتبة','بحث في نصوص القرآن والتفسير والحديث داخل المنصة.'],
 '/sources':['المصادر والتراخيص','مصادر النصوص والصوت وحالة الأذونات كما أقرّها مالك المنصة.'],
 '/about':['عن المنصة','هداية إسلامية: منصة مستقلة مجانية بلا إعلانات.'],
 '/contact':['اتصل بنا','نموذج التواصل مع إدارة منصة هداية إسلامية.'],
 '/privacy':['سياسة الخصوصية','ما تجمعه المنصة من بيانات وكيف يُحفظ ويُحذف.'],
 '/terms':['شروط الاستخدام','شروط استخدام منصة هداية إسلامية.'],
 '/community':['المجتمع','منتدى المنصة، وكل موضوع ورد قيد المراجعة قبل النشر.'],
 '/search':['البحث في الموقع','البحث في القرآن والحديث والأذكار والمقالات.'],
 '/qibla':['اتجاه القبلة','اتجاه القبلة من موقعك الحالي.'],
};
function metaFor(pathname){
  const p=pathname.replace(/\/+$/,'')||'/';
  let t=ROUTE_META[p];
  if(!t){const seg=p.split('/').filter(Boolean);
    if(seg[0]==='quran'&&seg[1]&&Q.surahs[+seg[1]-1]){const S=Q.surahs[+seg[1]-1];t=['سورة '+S.name,'قراءة سورة '+S.name+' بالرسم العثماني مع التفسير الميسر والصوت.']}
    else if(seg[0]==='hadith'&&seg[1]&&H[seg[1]])t=[H[seg[1]].name,'أحاديث '+H[seg[1]].name+' كاملة بالنص والرقم.'];
    else if(seg[0]==='articles'&&seg[1]){const a=(CFG.articles||[]).find(x=>x.slug===seg[1]);if(a)t=[a.title,a.summary||'مقال من منصة هداية إسلامية.']}
  }
  return t||ROUTE_META['/'];
}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// ---- server-side content for crawlers and first paint (client app replaces #app on boot) ----
const NAVS=[['/quran','القرآن الكريم'],['/hadith','الحديث النبوي'],['/adhkar','الأذكار والأدعية'],['/fiqh','الفقه'],['/articles','مقالات'],['/media','الوسائط'],['/prayer','مواقيت الصلاة'],['/ask','اسأل المكتبة'],['/sources','المصادر'],['/about','عن المنصة']];
const ssrNav=()=>'<nav aria-label="التنقل الرئيسي"><a href="/">الرئيسية</a> '+NAVS.map(n=>'<a href="'+n[0]+'">'+esc(n[1])+'</a>').join(' ')+'</nav>';
function ssrBody(pathname){
  const p=pathname.replace(/\/+$/,'')||'/';const seg=p.split('/').filter(Boolean);
  const [t0,desc]=metaFor(p);let h='';
  try{
    if(p==='/'){const d=dayIndex(),ar=CFG.dailyAyahs[d%CFG.dailyAyahs.length],y=ayah(ar[0],ar[1]);
      h='<h1>هداية إسلامية</h1><p>'+esc(desc)+'</p>'+(y?'<section><h2>آية اليوم</h2><blockquote>'+esc(y.t)+' ﴿'+esc(y.surah)+': '+y.a+'﴾</blockquote></section>':'')+'<ul>'+NAVS.slice(0,6).map(n=>'<li><a href="'+n[0]+'">'+esc(n[1])+'</a></li>').join('')+'</ul>'}
    else if(p==='/quran'){h='<h1>القرآن الكريم</h1><p>'+esc(desc)+'</p><ol>'+Q.surahs.map(s=>'<li><a href="/quran/'+s.n+'">سورة '+esc(s.name)+'</a> ('+s.count+' آية)</li>').join('')+'</ol>'}
    else if(seg[0]==='quran'&&seg.length===2&&Q.surahs[+seg[1]-1]){const S=Q.surahs[+seg[1]-1],A=Q.ayahs[S.n-1];
      h='<h1>سورة '+esc(S.name)+'</h1><p>'+esc(desc)+'</p><section>'+A.map((x,i)=>'<p id="a'+(i+1)+'">'+esc(x.t)+' ﴿'+(i+1)+'﴾</p>').join('')+'</section><section><h2>التفسير الميسر</h2>'+A.map((x,i)=>'<p>'+(i+1)+'. '+esc(x.tf)+'</p>').join('')+'</section>'+(S.n>1?'<a href="/quran/'+(S.n-1)+'">السورة السابقة</a> ':'')+(S.n<114?'<a href="/quran/'+(S.n+1)+'">السورة التالية</a>':'')}
    else if(p==='/hadith'){h='<h1>الحديث النبوي</h1><p>'+esc(desc)+'</p><ul>'+Object.values(H).map(c=>'<li><a href="/hadith/'+esc(c.key)+'">'+esc(c.name)+'</a> ('+c.items.length+' حديثًا)</li>').join('')+'</ul>'}
    else if(seg[0]==='hadith'&&seg.length===2&&H[seg[1]]){const c=H[seg[1]];h='<h1>'+esc(c.name)+'</h1><p>'+esc(desc)+'</p>'+c.items.slice(0,20).map(i=>'<article><p>'+esc(i.t)+'</p><p>'+esc(c.name)+' رقم '+i.n+(i.g?' | '+esc(i.g):'')+'</p></article>').join('')}
    else if(p==='/adhkar'){h='<h1>الأذكار والأدعية</h1><p>'+esc(desc)+'</p>'+CFG.adhkar.map(c=>'<section><h2>'+esc(c.title)+'</h2><ul>'+c.items.map(it=>'<li id="'+esc(it.id)+'">'+esc(it.title)+'</li>').join('')+'</ul></section>').join('')}
    else if(p==='/fiqh'){h='<h1>الفقه وأحاديث الأحكام</h1><p>'+esc(desc)+'</p><ul>'+CFG.fiqhTopics.map(t=>'<li>'+esc(t.title)+'</li>').join('')+'</ul>'}
    else if(p==='/articles'){h='<h1>مقالات إسلامية</h1><p>'+esc(desc)+'</p>'+allArticles().map(a=>'<article><h2><a href="/articles/'+encodeURIComponent(a.slug)+'">'+esc(a.title)+'</a></h2><p>'+esc(a.summary||'')+'</p></article>').join('')}
    else if(seg[0]==='articles'&&seg.length===2){const a=allArticles().find(x=>x.slug===decodeURIComponent(seg[1]));if(a){const o=articleOut(a,true);
      h='<article><h1>'+esc(a.title)+'</h1><p>'+esc([a.category,a.date,a.author].filter(Boolean).join(' · '))+'</p>'+o.blocks.map(b=>b.ref?(b.ref.type==='quran'?'<blockquote>'+b.ref.items.map(y=>esc(y.t)+' ﴿'+esc(y.surah)+': '+y.a+'﴾').join(' ')+'</blockquote>':(b.ref.item?'<blockquote>'+esc(b.ref.item.t)+' ('+esc(b.ref.item.collection)+' رقم '+b.ref.item.n+')</blockquote>':'')):'<p>'+esc(b.p)+'</p>').join('')+'</article>'}}
    else{h='<h1>'+esc(t0)+'</h1><p>'+esc(desc)+'</p>'}
  }catch(e){h='<h1>'+esc(t0)+'</h1><p>'+esc(desc)+'</p>'}
  return '<div id="ssr">'+ssrNav()+'<main>'+h+'</main></div>'}
function renderIndex(origin,pathname){
  const p=pathname.replace(/\/+$/,'')||'/';
  const [t0,desc]=metaFor(p),canonical=origin+p,title=t0.includes('هداية إسلامية')?t0:t0+' | هداية إسلامية';
  const jsonld=JSON.stringify({'@context':'https://schema.org','@graph':[
    {'@type':'WebSite',name:'هداية إسلامية',url:origin+'/',inLanguage:'ar',potentialAction:{'@type':'SearchAction',target:origin+'/search?q={search_term_string}','query-input':'required name=search_term_string'}},
    {'@type':'Organization',name:'هداية إسلامية',url:origin+'/',logo:origin+'/img/og.png'}]}).replace(/</g,'\\u003c');
  return INDEX.toString('utf8').replace(/__ORIGIN__/g,origin)
    .replace(/__TITLE__/g,esc(title)).replace(/__DESC__/g,esc(desc))
    .replace(/__CANONICAL__/g,esc(canonical))
    .replace('<div id="app"></div>',()=>'<div id="app">'+ssrBody(pathname)+'</div>')
    .replace('__JSONLD__','<script type="application/ld+json">'+jsonld+'<\/script>');
}
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,'http://x');
  if(u.pathname.startsWith('/api/'))return await api(req,res,u);
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
  let f=path.normalize(decodeURIComponent(u.pathname)).replace(/^(\.\.[\/\\])+/,'');const fp=path.join(PUB,f);
  if(fp.startsWith(PUB)&&f!=='/'&&fs.existsSync(fp)&&fs.statSync(fp).isFile()){const ext=path.extname(fp);res.writeHead(200,{'Content-Type':MIME[ext]||'application/octet-stream','Cache-Control':ext==='.ttf'?'public, max-age=86400':'no-cache',...SEC});return fs.createReadStream(fp).pipe(res)}
  if(f==='/robots.txt'){res.writeHead(200,{'Content-Type':MIME['.txt']});return res.end('User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/admin/\nSitemap: '+((req.headers['x-forwarded-proto']||'http')+'://'+(req.headers.host||'localhost'))+'/sitemap.xml\n')}
  if(f==='/sitemap.xml'){const base=(req.headers['x-forwarded-proto']||'http')+'://'+(req.headers.host||'localhost');const urls=['/','/radio','/ask','/community','/quran','/hadith','/adhkar','/fiqh','/prayer','/articles','/media','/contact','/about','/sources','/privacy','/terms'].concat(Q.surahs.map(s=>'/quran/'+s.n));res.writeHead(200,{'Content-Type':'application/xml; charset=utf-8'});return res.end('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+base+u+'</loc></url>').join('')+'</urlset>')}
  if(path.extname(f)&&!/^\/[^.]*$/.test(f)){res.writeHead(404);return res.end('404')}
  const origin=(req.headers['x-forwarded-proto']||'http')+'://'+(req.headers.host||'localhost');
  res.writeHead(200,{'Content-Type':MIME['.html'],...SEC});res.end(renderIndex(origin,u.pathname))}catch(e){try{J(res,e.message==='big'?413:500,{error:'error'})}catch(_){}}});
setTimeout(startBuild,3000);
pullStore()
  .then(()=>{pruneMessages();server.listen(PORT,()=>console.log('هداية إسلامية on http://localhost:'+PORT+' store='+(REMOTE?'postgres':'files'))) })
  .catch(e=>{console.error('[store] fatal',e.message);process.exit(1)});
module.exports={norm};
