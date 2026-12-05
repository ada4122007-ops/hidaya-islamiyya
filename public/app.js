'use strict';
/* هداية إسلامية: client app (vanilla JS, no framework). All DOM text is set via textContent (no innerHTML with data). */
const $=(s,r=document)=>r.querySelector(s);
const NS='http://www.w3.org/2000/svg';
function h(tag,attrs,...kids){const e=document.createElement(tag);for(const k in(attrs||{})){const v=attrs[k];if(v==null||v===false)continue;if(k==='class')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  for(const c of kids.flat(9)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c))}return e}
function svg(paths,cls){const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 24 24');if(cls)s.setAttribute('class',cls);s.setAttribute('aria-hidden','true');paths.split('|').forEach(d=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);s.append(p)});return s}
const IC={search:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z|M21 21l-4.3-4.3',gear:'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z|M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',moon:'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M3 12h18|M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
 quran:'M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z|M12 6v13.5',hadith:'M12 3l2 5 5 .5-4 3.5 1.3 5L12 14.200 7.700 17l1.300-5L5 8.500 10 8z|M4 21h16',pray:'M12 3c1 3 1 5 0 7|M7 21v-6c0-2 1-4 3-5l2-2 2 2c2 1 3 3 3 5v6|M9 21v-4M15 21v-4',scale:'M12 3v18|M5 21h14|M4 7h16|M4 7l-3 8a3.500 3.500 0 0 0 6 0zM20 7l-3 8a3.500 3.500 0 0 0 6 0z',books:'M4 7l8-4 8 4-8 4z|M4 12l8 4 8-4|M4 17l8 4 8-4',play:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z|M10 8.500l6 3.500-6 3.500z'};
/* ---------- i18n (UI chrome only; religious content stays Arabic) ---------- */
const L={ar:{community:'المجتمع',home:'الرئيسية',quran:'القرآن الكريم',hadith:'الحديث النبوي',adhkar:'الأذكار والأدعية',fiqh:'الفقه والفتاوى',articles:'مقالات إسلامية',media:'مكتبة الوسائط',contact:'اتصل بنا',search:'ابحث في الموقع...',discover:'اكتشف المزيد',tag1:'منصة إسلامية شاملة .. لكل مسلم ومسلمة',tag2:'محتوى موثوق .. معرفة نافعة .. حياة أفضل في ظل الإسلام',
  d_quran:'تلاوة وتفسير وعلومه',d_hadith:'شرح وتطبيقات عملية',d_adhkar:'لراحة القلب وطمأنينته',d_fiqh:'أحكام شرعية موثوقة',d_articles:'في الدين والحياة',d_media:'محاضرات ومرئيات نافعة',
  ayahw:'آية من القرآن الكريم',tafsirbtn:'قراءة التفسير',hadithw:'أحاديث نبوية شريفة',morehad:'المزيد من الأحاديث',prayerw:'مواقيت الصلاة',moredet:'المزيد من التفاصيل',fajr:'الفجر',sunrise:'الشروق',dhuhr:'الظهر',asr:'العصر',maghrib:'المغرب',isha:'العشاء',settings:'الإعدادات',dark:'الوضع الليلي',language:'اللغة'},
 en:{community:'Community',home:'Home',quran:'Holy Quran',hadith:'Prophetic Hadith',adhkar:'Adhkar & Duas',fiqh:'Fiqh & Fatwas',articles:'Articles',media:'Media Library',contact:'Contact',search:'Search the site...',discover:'Discover more',tag1:'A comprehensive Islamic platform for every Muslim',tag2:'Trusted content .. useful knowledge .. a better life in Islam',
  d_quran:'Recitation, tafsir and sciences',d_hadith:'Texts and practical lessons',d_adhkar:'For the comfort of the heart',d_fiqh:'Reliable rulings',d_articles:'On faith and life',d_media:'Useful audio and talks',
  ayahw:'Verse of the Quran',tafsirbtn:'Read tafsir',hadithw:'Noble Hadiths',morehad:'More hadiths',prayerw:'Prayer times',moredet:'More details',fajr:'Fajr',sunrise:'Sunrise',dhuhr:'Dhuhr',asr:'Asr',maghrib:'Maghrib',isha:'Isha',settings:'Settings',dark:'Dark mode',language:'Language'}};
const S=Object.assign({theme:'light',fs:1,lang:'ar',city:'cairo',rec:'alafasy'},JSON.parse(localStorage.getItem('hd.settings')||'{}'));
const t=k=>(L[S.lang]||L.ar)[k]||L.ar[k]||k;
function applySettings(){document.documentElement.dataset.pal=new URLSearchParams(location.search).get('pal')||(S.theme==='dark'?'bk':'wh');const pl=new URLSearchParams(location.search).get('pal');if(pl)document.documentElement.dataset.pal=pl;const hv=new URLSearchParams(location.search).get('hv');if(hv)document.documentElement.dataset.hv=hv;document.documentElement.dataset.theme=S.theme;document.documentElement.style.setProperty('--fs',S.fs);document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='en'?'ltr':'rtl';localStorage.setItem('hd.settings',JSON.stringify(S))}
const HS={add(title,url){let v=JSON.parse(localStorage.getItem('hd.hist')||'[]').filter(x=>x.url!==url);v.unshift({title,url,ts:Date.now()});localStorage.setItem('hd.hist',JSON.stringify(v.slice(0,50)))},get:()=>JSON.parse(localStorage.getItem('hd.hist')||'[]'),clear:()=>localStorage.removeItem('hd.hist')};
const POS={get:()=>JSON.parse(localStorage.getItem('hd.pos')||'null'),set:v=>localStorage.setItem('hd.pos',JSON.stringify(v))};
const BM={get:()=>JSON.parse(localStorage.getItem('hd.bm')||'[]'),set:v=>localStorage.setItem('hd.bm',JSON.stringify(v))};
/* ---------- api ---------- */
const cache={};
async function api(p,opt){const k=p;if(!opt&&cache[k])return cache[k];const r=await fetch('/api/'+p,opt);if(!r.ok)throw Object.assign(new Error('http '+r.status),{status:r.status});const j=await r.json();if(!opt)cache[k]=j;return j}
/* ---------- layout ---------- */
const NAV=[
 {k:'home',href:'/'},
 {k:'quran',href:'/quran',sub:[['فهرس السور','/quran'],['البحث في القرآن','/search?type=quran'],['التلاوات الصوتية','/media'],['اسأل المكتبة','/ask']]},
 {k:'hadith',href:'/hadith',sub:[['الأربعون النووية','/hadith/nawawi'],['صحيح البخاري','/hadith/bukhari'],['صحيح مسلم','/hadith/muslim'],['البحث في الأحاديث','/search?type=hadith']]},
 {k:'adhkar',href:'/adhkar',sub:[['أذكار الصباح والمساء','/adhkar#morning-evening'],['أذكار النوم','/adhkar#sleep'],['التسبيح والتحميد','/adhkar#tasbih'],['أدعية من القرآن','/adhkar#quranic-duas'],['أدعية نبوية مختارة','/adhkar#prophetic-duas'],['أذكار بعد الصلاة','/adhkar#after-prayer'],['أذكار السفر والنزول','/adhkar#travel'],['المسبحة الإلكترونية','/adhkar#counter']]},
 {k:'fiqh',href:'/fiqh',sub:[['أحاديث الأحكام حسب الأبواب','/fiqh'],['الفتاوى','/fiqh#fatwas'],['مواقيت الصلاة','/prayer']]},
 {k:'articles',href:'/articles',sub:[['جميع المقالات','/articles']]},
 {k:'media',href:'/media',sub:[['التلاوات','/media'],['الإذاعات المباشرة','/radio'],['الروابط والمرئيات','/media?type=link']]},
 {k:'community',href:'/community',sub:[['المنتدى','/community'],['اسأل المكتبة','/ask'],['حسابي','/account']]},
 {k:'contact',href:'/contact'}];
function curSection(){const p=location.pathname;if(p==='/')return'home';const s=p.split('/')[1];return({quran:'quran',hadith:'hadith',adhkar:'adhkar',fiqh:'fiqh',prayer:'fiqh',articles:'articles',media:'media',radio:'media',community:'community',ask:'community',account:'community',contact:'contact'})[s]||''}
function header(){
  const on=curSection();
  const q=h('input',{type:'search',placeholder:t('search'),'aria-label':t('search'),name:'q'});
  const form=h('form',{class:'search',role:'search',onsubmit:e=>{e.preventDefault();go('/search?q='+encodeURIComponent(q.value))}},q,h('button',{type:'submit','aria-label':'بحث'},svg(IC.search)));
  const nav=h('nav',{class:'nav','aria-label':'القائمة الرئيسية'},h('button',{class:'ham','aria-expanded':'false',onclick:e=>{const n=e.target.closest('.nav');n.classList.toggle('open');e.target.setAttribute('aria-expanded',n.classList.contains('open'))}},'☰ '+t('home')+' / القائمة'),
   h('ul',null,NAV.map(n=>h('li',null,n.sub?[h('button',{class:n.k===on?'on':'','aria-haspopup':'true','aria-expanded':'false',onclick:e=>{const li=e.currentTarget.parentElement;const o=li.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',o);if(!o)return;e.currentTarget.dataset.t=1}},h('span',{class:'car'}),t(n.k)),h('div',{class:'sub'},h('a',{href:n.href,onclick:nl},t(n.k)),n.sub.slice(n.sub[0][1]===n.href?1:0).map(s=>h('a',{href:s[1],onclick:nl},s[0])))]
     :[h('a',{href:n.href,class:n.k===on?'on':'',onclick:nl},n.k==='home'?[svg('M3 11l9-8 9 8|M5 10v10h5v-6h4v6h5V10','x'),' ']:'',n.k==='contact'?[svg('M3 6h18v12H3z|M3 7l9 6 9-6','x'),' ']:'',t(n.k))]))));
  nav.querySelectorAll('svg.x').forEach(s=>{s.style.cssText='width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round'});
  return h('header',null,h('div',{class:'top'},h('div',{class:'wrap'},
    h('a',{class:'brand',href:'/',onclick:nl,'aria-label':'هداية إسلامية، الرئيسية'},h('b',null,'هداية إسلامية'),h('img',{src:'/img/logo.svg',alt:''})),
    h('div',{class:'tools'},form,
      h('button',{class:'ibtn','aria-label':t('settings'),title:t('settings'),onclick:openSettings},svg(IC.gear)),
      h('button',{class:'ibtn','aria-label':t('dark'),title:t('dark'),onclick:()=>{S.theme=S.theme==='dark'?'light':'dark';applySettings()}},svg(IC.moon)),
      h('button',{class:'ibtn','aria-label':t('language'),title:t('language'),onclick:()=>{S.lang=S.lang==='ar'?'en':'ar';applySettings();render()}},svg(IC.globe)),
      h('button',{class:'lang',onclick:()=>{S.lang=S.lang==='ar'?'en':'ar';applySettings();render()}},S.lang==='ar'?'العربية ▾':'English ▾')))),nav)}
function footer(){return h('footer',null,h('div',{class:'wrap'},h('div',{class:'cols'},
  h('div',null,h('b',null,'هداية إسلامية'),h('div',null,'منصة إسلامية مستقلة. لا تغني عن الرجوع لأهل العلم.')),
  h('div',null,h('a',{href:'/about',onclick:nl},'حول المنصة والمصادر والتراخيص'),h('br'),h('a',{href:'/bookmarks',onclick:nl},'المحفوظات'),h('br'),h('a',{href:'/history',onclick:nl},'السجل'),h('br'),h('a',{href:'/radio',onclick:nl},'الإذاعات'),h('br'),h('a',{href:'/community',onclick:nl},'المجتمع'),h('br'),h('a',{href:'/ask',onclick:nl},'اسأل المكتبة'),h('br'),h('a',{href:'/privacy',onclick:nl},'سياسة الخصوصية'),h('br'),h('a',{href:'/terms',onclick:nl},'شروط الاستخدام'),h('br'),h('a',{href:'/contact',onclick:nl},'اتصل بنا')),
  h('div',null,'النصوص الشرعية تُعرض كما وردت في مصادرها دون تعديل.'))))}
let RC=null;const recs=async()=>RC||(RC=await api('reciters'));
const curRec=()=>(RC||[]).find(r=>r.id===S.rec)||(RC||[])[0]||{ed:'ar.alafasy',tpl:'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/{n}.mp3'};
const surahUrl=n=>curRec().tpl.replace('{n3}',String(n).padStart(3,'0')).replace('{n}',n);
function recSel(){const sel=h('select',{'aria-label':'القارئ',onchange:e=>{S.rec=e.target.value;applySettings()}});recs().then(r=>r.forEach(x=>sel.append(h('option',{value:x.id,selected:x.id===S.rec},x.name))));return sel}
function openSettings(){const m=h('div',{class:'modal',role:'dialog','aria-modal':'true','aria-label':t('settings'),onclick:e=>{if(e.target===m)m.remove()}});
  const fs=h('input',{type:'range',min:'0.8',max:'1.6',step:'0.1',value:S.fs,'aria-label':'حجم الخط',oninput:e=>{S.fs=+e.target.value;applySettings()}});
  const th=h('select',{'aria-label':t('dark'),onchange:e=>{S.theme=e.target.value;applySettings()}},h('option',{value:'light',selected:S.theme==='light'},'فاتح'),h('option',{value:'dark',selected:S.theme==='dark'},'ليلي'));
  const lg=h('select',{'aria-label':t('language'),onchange:e=>{S.lang=e.target.value;applySettings();render();m.remove()}},h('option',{value:'ar',selected:S.lang==='ar'},'العربية'),h('option',{value:'en',selected:S.lang==='en'},'English'));
  m.append(h('div',{class:'box'},h('h2',null,t('settings')),h('div',{class:'row'},'حجم الخط',fs),h('div',{class:'row'},'المظهر',th),h('div',{class:'row'},'القارئ',recSel()),h('div',{class:'row'},t('language'),lg),h('div',{class:'row'},h('button',{class:'mini',onclick:()=>{localStorage.removeItem('hd.settings');Object.assign(S,{theme:'light',fs:1,lang:'ar',city:'cairo'});applySettings();m.remove();render()}},'استعادة الافتراضي'),h('button',{class:'mini on',onclick:()=>m.remove()},'إغلاق'))));
  document.body.append(m);$('select,input',m).focus();m.addEventListener('keydown',e=>{if(e.key==='Escape')m.remove()})}
/* ---------- router ---------- */
function nl(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();go(e.currentTarget.getAttribute('href'))}
function go(u){history.pushState(null,'',u);render();window.scrollTo(0,0)}
window.addEventListener('popstate',render);
const A=(href,...k)=>{let at={};if(k[0]&&typeof k[0]==='object'&&!k[0].nodeType&&!Array.isArray(k[0]))at=k.shift();return h('a',Object.assign({href,onclick:nl},at),...k)};
const SECCOVER={quran:1,hadith:1,adhkar:1,fiqh:1,articles:1,media:1,radio:1,community:1,prayer:1,ask:1};
async function render(){const app=$('#app');const main=h('main',{id:'main',tabindex:'-1'});const wrap=h('div',{class:'wrap'});main.append(wrap);
  const path=location.pathname.replace(/\/+$/,'')||'/';const seg=path.split('/').filter(Boolean);
  const isHome=path==='/';
  app.replaceChildren(header(),isHome?'':h('div'),main,footer());
  document.title='هداية إسلامية';
  try{
    if(isHome){main.style.padding='0 0 30px';main.replaceChildren(...await Home())}
    else{
      const v=({quran:Quran,hadith:Hadith,adhkar:Adhkar,fiqh:Fiqh,prayer:Prayer,articles:Articles,media:Media,radio:Radio,ask:Ask,community:Community,account:Account,contact:Contact,search:Search,about:About,privacy:Privacy,terms:Terms,history:History,bookmarks:Bookmarks,admin:Admin})[seg[0]];
      if(!v)wrap.append(NotFound());else await v(wrap,seg.slice(1),new URLSearchParams(location.search));
    }
  }catch(e){const w=$('.wrap',main)||main;w.replaceChildren(NotFound(e&&e.status===404?'':'تعذر تحميل البيانات. حاول مرة أخرى.'))}
  if(!isHome&&seg.length===1&&SECCOVER[seg[0]]){const h1=wrap.querySelector('h1.pg');if(h1){const cv=document.createElement('div');cv.className='seccover';cv.setAttribute('role','presentation');wrap.insertBefore(cv,h1);cv.appendChild(h1)}}
  main.focus({preventScroll:true});
}
function NotFound(msg){return h('div',{class:'panel'},h('h1',{class:'pg'},msg||'الصفحة غير موجودة'),h('p',null,'الصفحة المطلوبة غير متوفرة. ',A('/','العودة إلى الرئيسية')))}
const setTitle=s=>{document.title=s+' | هداية إسلامية'};
const hno=x=>String(x&&x.a?x.a:(x?x.n:'')).replace(/\.\d+$/,'');
/* ---------- prayer times (offline astronomical algorithm; no network) ---------- */
const METH={egypt:{f:19.5,i:17.5},mwl:{f:18,i:17},isna:{f:15,i:15},makkah:{f:18.5,im:90},karachi:{f:18,i:18},turkey:{f:18,i:17}};
const D2R=Math.PI/180,sin=d=>Math.sin(d*D2R),cos=d=>Math.cos(d*D2R),tan=d=>Math.tan(d*D2R),acos=x=>Math.acos(x)/D2R,atan=x=>Math.atan(x)/D2R,fix=(a,b)=>{a=a-b*Math.floor(a/b);return a<0?a+b:a};
function sunPos(jd){const d=jd-2451545,g=fix(357.529+.98560028*d,360),q=fix(280.459+.98564736*d,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-.00000036*d,RA=Math.atan2(cos(e)*sin(L),cos(L))/D2R/15;return{dec:Math.asin(sin(e)*sin(L))/D2R,eq:q/15-fix(RA,24)}}
function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function tzOffset(date,tz){const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(date).reduce((o,p)=>(o[p.type]=+p.value,o),{});return(Date.UTC(f.year,f.month-1,f.day,f.hour,f.minute,f.second)-Math.floor(date.getTime()/1000)*1000)/36e5}
function prayerTimes(city,date){const P=METH[city.m]||METH.mwl;const tz=tzOffset(date,city.tz);const parts=new Intl.DateTimeFormat('en-CA',{timeZone:city.tz,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date).reduce((o,p)=>(o[p.type]=+p.value,o),{});
  const jd=julian(parts.year,parts.month,parts.day)-city.lon/(15*24);
  const at=(ang,t,ccw)=>{const s=sunPos(jd+t),noon=12-s.eq;const v=acos((-sin(ang)-sin(s.dec)*sin(city.lat))/(cos(s.dec)*cos(city.lat)));return noon+(ccw?-v:v)/15};
  const mid=12-sunPos(jd+.5).eq,base=mid+tz-city.lon/15; // dhuhr local
  const T0={fajr:5,sunrise:6,dhuhr:12,asr:13,maghrib:18,isha:19};
  const sd=sunPos(jd+.5).dec;
  const asrAng=-atan(1/(1+tan(Math.abs(city.lat-sd))));
  const g=(a,t,ccw)=>{const s=sunPos(jd+t/24),noon=12-s.eq,v=acos((-sin(a)-sin(s.dec)*sin(city.lat))/(cos(s.dec)*cos(city.lat)));return noon+(ccw?-v:v)/15};
  const adj=x=>x+tz-city.lon/15;
  let R={fajr:adj(g(P.f,T0.fajr,true)),sunrise:adj(g(.833,T0.sunrise,true)),dhuhr:adj(12-sunPos(jd+.5).eq),asr:adj(g(asrAng,T0.asr,false)),maghrib:adj(g(.833,T0.maghrib,false)),isha:0};
  R.isha=P.im?R.maghrib+P.im/60:adj(g(P.i,T0.isha,false));
  R.maghrib+=0; return R}
const fmt=x=>{x=fix(x+.5/60,24);let hh=Math.floor(x),mm=Math.floor((x-hh)*60);const ap=hh;let h12=hh%12||12;return h12+':'+String(mm).padStart(2,'0')}
const fmt24=x=>{x=fix(x+.5/60,24);return String(Math.floor(x)).padStart(2,'0')+':'+String(Math.floor((x-Math.floor(x))*60)).padStart(2,'0')}
const KEYS=['fajr','sunrise','dhuhr','asr','maghrib','isha'];
function hijri(d,tz){try{return new Intl.DateTimeFormat(S.lang==='en'?'en-u-ca-islamic-umalqura':'ar-EG-u-ca-islamic-umalqura',{timeZone:tz,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(d)}catch(e){return''}}
function nowHour(tz){const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',hour:'numeric',minute:'numeric'}).formatToParts(new Date()).reduce((o,p)=>(o[p.type]=+p.value,o),{});return f.hour+f.minute/60}
async function cityList(){return api('cities')}
function prayerTable(city,compact){const pt=prayerTimes(city,new Date());const nh=nowHour(city.tz);const next=KEYS.find(k=>pt[k]>nh)||'fajr';
  return h('table',{class:'pt'},h('tbody',null,h('tr',null,[...KEYS].reverse().map(k=>h('td',{class:k===next?'next':''},t(k)))),h('tr',null,[...KEYS].reverse().map(k=>h('td',{class:k===next?'next':''},(compact?fmt:fmt)(pt[k]))))))}
/* ---------- home ---------- */
async function Home(){
  const cities=await cityList();const city=cities.find(c=>c.id===S.city)||cities[0];
  const daily=await api('daily');
  const CARDS=[['quran','quran','/quran'],['hadith','hadith','/hadith'],['adhkar','pray','/adhkar'],['fiqh','scale','/fiqh'],['articles','books','/articles'],['media','play','/media']];
  const hero=h('section',{class:'hero','aria-label':'بانر'},h('img',{class:'bg',src:'/img/banner.svg',alt:'',width:1280,height:300}),h('img',{class:'lant',src:'/img/lantern.svg',alt:''}),
    h('div',{class:'txt'},h('h1',null,'هداية إسلامية'),h('p',{class:'s1'},t('tag1')),h('p',{class:'s2'},t('tag2')),A('/about',{class:'btn'},'')));
  const btn=$('a',hero);btn.className='btn';btn.append('‹ '+t('discover'));
  const sel=h('select',{class:'sel','aria-label':'المدينة',onchange:e=>{S.city=e.target.value;applySettings();render()}},cities.map(c=>h('option',{value:c.id,selected:c.id===city.id},S.lang==='en'?c.en:c.ar)));
  const y=daily.ayah,hd=daily.hadith;const pos=POS.get();
  return [header2(),hero,h('div',{class:'wrap'},
    h('section',{class:'cards','aria-label':'الأقسام'},CARDS.map(([k,ic,href])=>{const c=h('a',{class:'card',href,onclick:nl},svg(IC[ic],'ic'),h('b',null,t(k)),h('small',null,t('d_'+k)),h('span',{class:'arr'},'‹'));return c})),
    h('section',{class:'widgets'},
      h('article',{class:'wd'},h('h2',null,h('span',null,t('ayahw')),svg('M4 5h6a3 3 0 0 1 2 1 3 3 0 0 1 2-1h6v13h-6a3 3 0 0 0-2 1 3 3 0 0 0-2-1H4z','x')),h('div',{class:'in'},h('p',{class:'qv'},'﴿ '+y.t+' ﴾'),h('div',{class:'ref'},'('+y.surah+': '+y.a+')'),A('/quran/'+y.s+'?a='+y.a,{class:'btn sm'},t('tafsirbtn')),pos?A(pos.url,{class:'mini'},'تابع القراءة: '+pos.title):'')),
      h('article',{class:'wd'},h('h2',null,h('span',null,t('hadithw'))),h('div',{class:'in'},h('p',{class:'had'},hd.t),h('div',{class:'ref'},'('+hd.collection+'، '+hno(hd)+')'),A('/hadith/'+hd.key+'/'+hd.n,{class:'btn sm'},t('morehad')))),
      h('article',{class:'wd'},h('h2',null,h('span',null,t('prayerw')),sel),h('div',{class:'in'},h('div',{class:'ref'},'◉ '+(S.lang==='en'?city.en:city.ar)+' · '+hijri(new Date(),city.tz)),prayerTable(city),A('/prayer',{class:'btn sm'},t('moredet'))))))]}
function header2(){return h('span')}
/* fix: A() with attrs object as first child */
function A2(){}
/* ---------- quran ---------- */
async function Quran(w,seg,qs){
  if(seg[0]==='page'){const n=Math.min(604,Math.max(1,+seg[1]||1));const d=await api('quran/page/'+n);setTitle('صفحة '+n);HS.add('المصحف، صفحة '+n,'/quran/page/'+n);
    w.append(h('div',{class:'crumbs'},A('/quran','القرآن الكريم'),' › صفحة '+n),h('div',{class:'surahhead'},h('div',{class:'hmeta'},'الصفحة '+n+' من 604 · الجزء '+d.juz)));
    const box=h('div',{class:'panel quran'});let cur=0;d.ayahs.forEach(a=>{if(a.first){box.append(h('div',{class:'surahhead',style:'font-size:.5em'},h('b',null,'سورة '+a.surah)));if(a.basmala)box.append(h('div',{class:'basm'},'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'))}box.append(h('span',{class:'ay'},a.t,h('span',{class:'num'},String(a.a))),' ')});
    const jump=h('input',{type:'number',min:1,max:604,value:n,class:'sel',style:'width:6em','aria-label':'رقم الصفحة',onchange:e=>go('/quran/page/'+e.target.value)});
    w.append(box,h('div',{class:'pager'},h('button',{disabled:n>=604,onclick:()=>go('/quran/page/'+(n+1))},'الصفحة التالية'),jump,h('button',{disabled:n<=1,onclick:()=>go('/quran/page/'+(n-1))},'الصفحة السابقة')),h('p',{class:'notice'},'ترقيم الصفحات حسب مصحف المدينة كما في بيانات المصدر. تقسيم الأسطر داخل الصفحة غير مطابق للمصحف المطبوع.'));return}
  if(!seg[0]){setTitle('القرآن الكريم');const sur=await api('quran/surahs');
    w.append(h('h1',{class:'pg'},'القرآن الكريم'),h('p',{class:'lead'},'المصحف بالرسم العثماني (رواية حفص)، مع التفسير الميسر. '+sur.length+' سورة.'));
    const pos=POS.get();if(pos)w.append(h('p',null,A(pos.url,{class:'btn sm'},'تابع القراءة: '+pos.title)));
    w.append(h('p',null,A('/quran/page/1',{class:'mini'},'تصفح المصحف بالصفحات (604)')));w.querySelectorAll('a.mini').forEach(a=>a.className='mini');
    const f=h('input',{type:'search',placeholder:'ابحث عن سورة بالاسم أو الرقم',class:'sel',style:'width:100%;margin-bottom:12px','aria-label':'ابحث عن سورة'});
    const g=h('div',{class:'grid'});const draw=()=>{const n=norm(f.value);g.replaceChildren(...sur.filter(s=>!n||norm(s.name).includes(n)||s.en.toLowerCase().includes(n)||String(s.n)===n).map(s=>h('a',{class:'tile',href:'/quran/'+s.n,onclick:nl},h('span',{class:'no'},s.n),h('span',null,h('b',null,'سورة '+s.name),h('small',null,(s.type==='Meccan'?'مكية':'مدنية')+' · '+s.count+' آية · الجزء '+s.juz)))))};
    f.addEventListener('input',draw);draw();w.append(f,g);return}
  const n=+seg[0];await recs();const d=await api('quran/surah/'+n);const s=d.surah;setTitle('سورة '+s.name);HS.add('سورة '+s.name,'/quran/'+n);
  const hl=+qs.get('a')||0;
  let tafOn=false;
  w.append(h('div',{class:'crumbs'},A('/quran','القرآن الكريم'),' › سورة '+s.name),
   h('div',{class:'surahhead'},h('h1',null,'سورة '+s.name),h('div',{class:'hmeta'},(s.type==='Meccan'?'مكية':'مدنية')+' · '+s.count+' آية')));
  const aud=h('audio',{controls:true,preload:'none',src:surahUrl(n),style:'width:100%;margin:8px 0','aria-label':'تلاوة سورة '+s.name});
  w.append(aud,h('p',{class:'hmeta'},'التلاوة: مشاري العفاسي، بث من IslamicNetwork.'));
  const bar=h('div',{class:'acts'},h('button',{class:'mini',onclick:e=>{tafOn=!tafOn;e.target.classList.toggle('on',tafOn);rows.querySelectorAll('.tafsir').forEach(x=>x.hidden=!tafOn)}},'عرض التفسير لكل الآيات'),
    n>1?A('/quran/'+(n-1),{class:'mini'},'السورة السابقة'):'',n<114?A('/quran/'+(n+1),{class:'mini'},'السورة التالية'):'');
  bar.querySelectorAll('a').forEach(a=>a.className='mini');
  w.append(bar);
  if(s.basmala)w.append(h('div',{class:'basm'},'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'));
  const rows=h('div');
  d.ayahs.forEach(a=>{const bm=()=>BM.get().some(b=>b.k==='q'+n+':'+a.a);
    const tf=h('div',{class:'tafsir',hidden:true},h('b',null,'التفسير الميسر: '),a.tf);
    const bb=h('button',{class:'mini'+(bm()?' on':''),onclick:e=>{let v=BM.get();const k='q'+n+':'+a.a;if(bm())v=v.filter(x=>x.k!==k);else v.push({k,title:'سورة '+s.name+' '+a.a,url:'/quran/'+n+'?a='+a.a});BM.set(v);e.target.classList.toggle('on',bm());e.target.textContent=bm()?'محفوظة ✓':'حفظ'}},bm()?'محفوظة ✓':'حفظ');
    const row=h('div',{class:'ayrow',id:'a'+a.a},h('div',{class:'quran'},h('span',{class:'ay'+(a.a===hl?' hl':'')},a.t,h('span',{class:'num'},String(a.a)))),
      h('div',{class:'acts'},h('button',{class:'mini',onclick:()=>{tf.hidden=!tf.hidden}},'التفسير'),h('button',{class:'mini',onclick:e=>{if(!curRec().ed){e.target.textContent='لا تتوفر تلاوة الآية لهذا القارئ';return}const au=new Audio('https://cdn.islamic.network/quran/audio/128/'+curRec().ed+'/'+a.g+'.mp3');au.play().then(()=>{e.target.textContent='جار التشغيل'},()=>{e.target.textContent='تعذر التشغيل'});au.onended=()=>{e.target.textContent='استماع'}}},'استماع'),bb,h('button',{class:'mini',onclick:e=>{const txt='﴿'+a.t+'﴾ ['+s.name+': '+a.a+']';(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>{e.target.textContent='تم النسخ'},()=>{e.target.textContent='تعذر النسخ'})}},'نسخ')),tf);
    rows.append(row)});
  let tmr=0;window.addEventListener('scroll',function sv(){if(!location.pathname.startsWith('/quran/'+n)){window.removeEventListener('scroll',sv);return}clearTimeout(tmr);tmr=setTimeout(()=>{const els=[...document.querySelectorAll('.ayrow')];const el=els.find(r=>r.getBoundingClientRect().bottom>80);if(el)POS.set({s:n,a:+el.id.slice(1),title:'سورة '+s.name+' آية '+el.id.slice(1),url:'/quran/'+n+'?a='+el.id.slice(1)})},400)});
  w.append(h('div',{class:'panel'},rows),h('p',{class:'notice'},'النص: القرآن الكريم برسم عثماني (Tanzil.net، دون تعديل). التفسير: التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف، عبر alquran.cloud. راجع صفحة المصادر والتراخيص.'));
  if(hl){const el=$('#a'+hl);if(el)setTimeout(()=>el.scrollIntoView({block:'center'}),50)}
}
function norm(s){return String(s).replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase().trim()}
/* ---------- hadith ---------- */
const GM={Sahih:'صحيح',Daif:'ضعيف',Hasan:'حسن','Hasan Sahih':'حسن صحيح','Isnaad Hasan':'إسناده حسن','Isnaad Sahih':'إسناده صحيح','Sahih Lighairihi':'صحيح لغيره','Very Daif':'ضعيف جدًا',Shadh:'شاذ',Munkar:'منكر',Mawdu:'موضوع','Hasan Lighairihi':'حسن لغيره','Sahih Isnaad':'صحيح الإسناد','Daif Isnaad':'ضعيف الإسناد','Sahih - Agreed Upon':'صحيح (متفق عليه)'};
const GN={'Al-Albani':'الألباني','Zubair Ali Zai':'الزبير علي زئي','Shuaib Al Arnaut':'شعيب الأرناؤوط','Abu Ghuddah':'أبو غدة','Muhammad Muhyi Al-Din Abdul Hamid':'محمد محيي الدين عبد الحميد','Muhammad Fouad Abd al-Baqi':'محمد فؤاد عبد الباقي','Ahmad Muhammad Shakir':'أحمد محمد شاكر','Bashar Awad Maarouf':'بشار عواد معروف'};
function gradesView(x){if(!x.g||!x.g.length)return '';return h('div',{class:'hmeta',style:'margin-top:6px'},h('b',null,'الحكم (بحسب المحدّثين، كما ورد في المصدر): '),x.g.map(([n,g])=>(GN[n]||n)+': '+(GM[g]||g)).join(' · '))}
function hadithCard(x,key,name){const bm=()=>BM.get().some(b=>b.k===key+':'+x.n);
  const bb=h('button',{class:'mini'+(bm()?' on':''),onclick:e=>{let v=BM.get();const k=key+':'+x.n;if(bm())v=v.filter(y=>y.k!==k);else v.push({k,title:name+' '+x.n,url:'/hadith/'+key+'/'+x.n});BM.set(v);e.target.classList.toggle('on',bm());e.target.textContent=bm()?'محفوظ ✓':'حفظ'}},bm()?'محفوظ ✓':'حفظ');
  return h('article',{class:'panel'},h('div',{class:'hmeta'},name+' · رقم '+hno(x)),h('p',{class:'had'},x.t),gradesView(x),
    h('div',{class:'acts'},A('/hadith/'+key+'/'+x.n,{class:'mini'},'فتح'),bb,h('button',{class:'mini',onclick:e=>{(navigator.clipboard?navigator.clipboard.writeText(x.t+'\n['+name+' '+x.n+']'):Promise.reject()).then(()=>{e.target.textContent='تم النسخ'},()=>{e.target.textContent='تعذر النسخ'})}},'نسخ')))}
async function Hadith(w,seg,qs){
  if(!seg[0]){setTitle('الحديث النبوي');const c=await api('hadith');w.append(h('h1',{class:'pg'},'الحديث النبوي'),h('p',{class:'lead'},'نصوص المصادر الأصلية دون تعديل، مع العزو إلى الكتاب ورقم الحديث. الأرقام بترقيم عبد الباقي، وقد تختلف بحديث أو حديثين عن بعض المواقع، وأكثر ما يظهر الخلاف في صحيح مسلم لأن sunnah.com يعتمد ترقيم دار السلام.'),
    h('div',{class:'grid'},c.map(x=>h('a',{class:'tile',href:'/hadith/'+x.key,onclick:nl},h('span',{class:'no'},'✦'),h('span',null,h('b',null,x.name),h('small',null,x.count+' حديث'))))),
    h('p',{class:'notice'},'درجة الحديث لم تُعرض لأن الكتب المعروضة (الأربعين النووية، صحيحا البخاري ومسلم) أصول صحيحة معتمدة؛ ولا يُضاف غيرها دون توثيق وتخريج.'));return}
  const key=seg[0];
  if(seg[1]){const x=await api('hadith/'+key+'/'+seg[1]);setTitle(x.collection+' '+hno(x));HS.add(x.collection+' '+x.n,'/hadith/'+key+'/'+x.n);w.append(h('div',{class:'crumbs'},A('/hadith','الحديث'),' › ',A('/hadith/'+key,x.collection),' › '+hno(x)),hadithCard(x,key,x.collection),h('div',{class:'acts'},A('/hadith/'+key+(x.b?'?book='+x.b:''),{class:'mini'},'بقية أحاديث هذا الكتاب')));return}
  const book=qs.get('book');const page=+qs.get('page')||1;
  const [list,books]=await Promise.all([api('hadith/'+key+'?'+(book!=null?'book='+encodeURIComponent(book)+'&':'')+'page='+page),api('hadith/'+key+'/books')]);
  setTitle(list.name);
  const nameOf=b=>b.ar||b.en;
  w.append(h('div',{class:'crumbs'},A('/hadith','الحديث'),' › '+list.name),h('h1',{class:'pg'},list.name));
  if(books.length>1){const sel=h('select',{class:'sel','aria-label':'الكتاب',style:'margin-bottom:12px',onchange:e=>go('/hadith/'+key+(e.target.value===''?'':'?book='+e.target.value))},h('option',{value:''},'كل الكتب'),books.filter(b=>b.count).map(b=>h('option',{value:b.id,selected:String(b.id)===book},b.id+'. '+nameOf(b)+' ('+b.count+')')));w.append(sel)}
  w.append(h('p',{class:'hmeta'},'عدد الأحاديث: '+list.total));
  list.items.forEach(x=>w.append(hadithCard(x,key,list.name)));
  const pages=Math.ceil(list.total/list.per);const go2=p=>'/hadith/'+key+'?'+(book!=null?'book='+book+'&':'')+'page='+p;
  w.append(h('div',{class:'pager'},h('button',{disabled:page<=1,onclick:()=>go(go2(page-1))},'السابق'),h('span',null,page+' / '+pages),h('button',{disabled:page>=pages,onclick:()=>go(go2(page+1))},'التالي')))}
/* ---------- adhkar ---------- */
function refView(r){if(r.type==='quran')return h('div',{class:'refbox'},r.items.map(y=>h('p',{class:'qv',style:'text-align:center'},'﴿ '+y.t+' ﴾')),h('div',{class:'ref'},r.items[0].surah+': '+r.items[0].a+(r.items.length>1?'-'+r.items[r.items.length-1].a:'')));
  const x=r.item;return x?h('div',{class:'refbox'},h('p',{class:'had'},x.t),h('div',{class:'ref'},x.collection+'، رقم '+hno(x))):h('div')}
async function Adhkar(w){setTitle('الأذكار والأدعية');const c=await api('adhkar');w.append(h('h1',{class:'pg'},'الأذكار والأدعية'),h('p',{class:'lead'},'نصوص من القرآن الكريم والصحيحين مع العزو.'),h('nav',{class:'chips',style:'display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px','aria-label':'أقسام الأذكار'},c.map(cat=>h('a',{class:'mini',href:'#'+cat.id,onclick:e=>{e.preventDefault();const el=document.getElementById(cat.id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'})}},cat.title))));
  c.forEach(cat=>{const p=h('section',{class:'panel',id:cat.id},h('h2',{style:'margin:0 0 8px;font-family:var(--fh,Amiri);font-size:1.15em'},cat.title),cat.note?h('p',{class:'notice'},cat.note):'');
    cat.items.forEach(it=>p.append(h('details',{id:it.id},h('summary',{style:'cursor:pointer;font-family:var(--fh,Amiri);font-size:.95em;padding:5px 0'},it.title),it.refs.map(refView))));w.append(p)});
  let n=+(localStorage.getItem('hd.tasbih')||0);const out=h('b',null,String(n));
  const set=v=>{n=v;out.textContent=n;localStorage.setItem('hd.tasbih',n)};
  w.append(h('section',{class:'panel',id:'counter'},h('h2',{style:'margin:0 0 8px;font-family:var(--fh,Amiri);font-size:1.15em'},'المسبحة الإلكترونية'),h('div',{class:'counter'},h('button',{class:'mini',onclick:()=>set(0)},'تصفير'),out,h('button',{class:'btn',onclick:()=>set(n+1)},'سبّح +1'),h('button',{class:'mini',onclick:()=>set(Math.max(0,n-1))},'-1'))));
  if(location.hash){const el=document.getElementById(location.hash.slice(1));if(el){if(el.tagName==='DETAILS')el.open=true;setTimeout(()=>el.scrollIntoView(),50)}}}
/* ---------- fiqh ---------- */
async function Fiqh(w){setTitle('الفقه والفتاوى');const [d,f]=await Promise.all([api('fiqh/topics'),api('fiqh/fatwas')]);
  w.append(h('h1',{class:'pg'},'الفقه والفتاوى'),h('p',{class:'notice'},d.note));
  d.topics.forEach(tp=>w.append(h('section',{class:'panel'},h('h2',{style:'margin:0 0 8px;font-family:var(--fh,Amiri);font-size:1.15em'},tp.title),h('div',{class:'grid'},tp.books.map(b=>h('a',{class:'tile',href:'/hadith/bukhari?book='+b.id,onclick:nl},h('span',{class:'no'},b.id),h('span',null,h('b',null,'كتاب '+b.ar),h('small',null,b.count+' حديث'))))))));
  const sec=h('section',{class:'panel',id:'fatwas'},h('h2',{style:'margin:0 0 8px;font-family:var(--fh,Amiri);font-size:1.15em'},'الفتاوى'));
  if(!f.items.length)sec.append(h('p',null,'لا توجد فتاوى منشورة بعد.'),h('p',{class:'notice'},f.note+' عند إضافة فتوى يلزم إدخال اسم المفتي أو الجهة والمصدر.'));
  f.items.forEach(x=>sec.append(h('div',{class:'refbox'},h('b',null,x.question),h('p',null,x.answer),h('div',{class:'ref'},x.scholar+' · '+x.source+' · '+x.date))));w.append(sec)}
async function Prayer(w){setTitle('مواقيت الصلاة');const cities=await cityList();const city=cities.find(c=>c.id===S.city)||cities[0];
  const sel=h('select',{class:'sel','aria-label':'المدينة',onchange:e=>{S.city=e.target.value;applySettings();render()}},cities.map(c=>h('option',{value:c.id,selected:c.id===city.id},c.ar)));
  const today=new Date();
  w.append(h('h1',{class:'pg'},'مواقيت الصلاة'),h('p',{class:'lead'},hijri(today,city.tz)),h('div',{class:'row'},'المدينة: ',sel),h('div',{class:'panel'},prayerTable(city)),qiblaView(city));
  const rows=[];for(let i=0;i<7;i++){const d=new Date(today.getTime()+i*864e5);const pt=prayerTimes(city,d);rows.push(h('tr',null,h('td',null,new Intl.DateTimeFormat('ar-EG',{timeZone:city.tz,weekday:'long',day:'numeric',month:'numeric'}).format(d)),KEYS.map(k=>h('td',null,fmt24(pt[k])))))}
  w.append(h('table',{class:'t'},h('thead',null,h('tr',null,h('th',null,'اليوم'),KEYS.map(k=>h('th',null,t(k))))),h('tbody',null,rows)),
   h('p',{class:'notice'},'تُحسب المواقيت داخل المتصفح بخوارزمية فلكية دون إرسال أي موقع. طريقة الحساب لهذه المدينة: '+({egypt:'الهيئة المصرية العامة للمساحة (فجر 19.5° وعشاء 17.5°)',makkah:'أم القرى (فجر 18.5° وعشاء 90 دقيقة بعد المغرب)',mwl:'رابطة العالم الإسلامي (18° و17°)',isna:'أمريكا الشمالية (15° و15°)',karachi:'كراتشي (18° و18°)',turkey:'تقريب لطريقة ديانت (18° و17°) وقد تختلف بدقائق'})[city.m]+'. الأوقات تقريبية وقد تختلف دقائق عن التقويم الرسمي المحلي، فاعتمد تقويم مسجدك عند الاختلاف.'))}
function qiblaBearing(lat,lon){const k=[21.4225,39.8262],p1=lat*D2R,p2=k[0]*D2R,dl=(k[1]-lon)*D2R;return fix(Math.atan2(Math.sin(dl)*Math.cos(p2),Math.cos(p1)*Math.sin(p2)-Math.sin(p1)*Math.cos(p2)*Math.cos(dl))/D2R,360)}
function qiblaView(city){const b=qiblaBearing(city.lat,city.lon);const arrow=h('div',{style:'width:6px;height:90px;background:linear-gradient(var(--gold),var(--g));border-radius:3px;position:absolute;left:calc(50% - 3px);top:10px;transform-origin:50% 90%;transform:rotate('+b+'deg)'});
  const ring=h('div',{style:'position:relative;width:140px;height:140px;border:3px solid var(--gold);border-radius:50%;margin:8px auto;background:var(--cream2)'},h('span',{style:'position:absolute;top:-1px;left:calc(50% - 6px);font-family:Naskh,Amiri,serif;font-size:.6em'},'N'),arrow);
  const note=h('div',{class:'hmeta',style:'text-align:center'},'اتجاه القبلة من '+city.ar+': '+b.toFixed(1)+'° من الشمال الحقيقي (باتجاه عقارب الساعة).');
  const btn=h('button',{class:'mini',onclick:async()=>{try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission)await DeviceOrientationEvent.requestPermission();window.addEventListener('deviceorientationabsolute',ev=>{if(ev.alpha!=null)arrow.style.transform='rotate('+(b-(360-ev.alpha))+'deg)'});window.addEventListener('deviceorientation',ev=>{const hd=ev.webkitCompassHeading;if(hd!=null)arrow.style.transform='rotate('+(b-hd)+'deg)'});btn.textContent='البوصلة تعمل (حرّك الجهاز)'}catch(e){btn.textContent='تعذر الوصول للبوصلة'}}},'تفعيل بوصلة الجهاز');
  return h('div',{class:'panel',style:'text-align:center'},h('h2',{style:'margin:0;font-family:var(--fh,Amiri);font-size:1.05em'},'اتجاه القبلة'),ring,note,btn)}
/* ---------- articles ---------- */
async function Articles(w,seg){
  if(!seg[0]){setTitle('مقالات إسلامية');const a=await api('articles');w.append(h('h1',{class:'pg'},'مقالات إسلامية'),h('p',{class:'lead'},'مقالات مبنية على نصوص موثقة. كل مقالة تحمل حالتها ومصادرها.'),
    ...a.map(x=>h('article',{class:'panel'},h('h2',{style:'margin:0'},A('/articles/'+x.slug,x.title)),h('div',{class:'hmeta'},x.category+' · '+x.date+' · '+x.author),h('p',null,x.summary),x.status?h('span',{class:'badge'},x.status):'')));return}
  const x=await api('articles/'+decodeURIComponent(seg[0]));setTitle(x.title);
  w.append(h('div',{class:'crumbs'},A('/articles','المقالات'),' › '+x.title),h('article',{class:'article panel'},h('h1',{class:'pg'},x.title),h('div',{class:'hmeta'},x.category+' · '+x.date+' · '+x.author),x.status?h('p',null,h('span',{class:'badge'},x.status)):'',
   x.blocks.map(b=>b.ref?refView(b.ref):h('p',null,b.p)),x.sources.length?h('div',{class:'notice'},h('b',null,'المصادر: '),x.sources.join(' · ')):''))}
/* ---------- media ---------- */
async function Media(w,seg,qs){setTitle('مكتبة الوسائط');const type=qs.get('type');
  let rec=qs.get('rec')||S.rec;
  const load=async()=>api('media?reciter='+encodeURIComponent(rec)+(type?'&type='+encodeURIComponent(type):''));
  let d=await load();
  w.append(h('h1',{class:'pg'},'مكتبة الوسائط'),h('p',{class:'notice'},d.sourceNote));
  const sel=h('select',{class:'sel',style:'width:100%;margin-bottom:10px','aria-label':'القارئ'});
  d.reciters.forEach(r=>sel.append(h('option',{value:r.id,selected:r.id===rec},r.name)));
  const f=h('input',{type:'search',class:'sel',style:'width:100%;margin-bottom:12px',placeholder:'ابحث في الوسائط','aria-label':'ابحث في الوسائط'});
  const list=h('div');const player=h('audio',{controls:true,preload:'none',style:'width:100%;position:sticky;top:0;z-index:4','aria-label':'مشغل الصوت'});
  const draw=()=>{const n=norm(f.value);list.replaceChildren(...d.items.filter(i=>!n||norm(i.title+' '+(i.reciter||'')+' '+(i.category||'')).includes(n)).slice(0,200).map(i=>h('div',{class:'tile',style:'margin-bottom:6px'},h('span',{class:'no'},i.type==='audio'?'♪':'↗'),h('span',{style:'flex:1'},h('b',null,i.title),h('small',null,[i.reciter,i.category,i.source].filter(Boolean).join(' · '))),
    i.type==='audio'?h('button',{class:'mini on',onclick:()=>{player.src=i.url;player.play().catch(()=>{})}},'تشغيل'):h('a',{class:'mini',href:i.url,target:'_blank',rel:'noopener noreferrer'},'فتح الرابط'))))};
  sel.onchange=async()=>{rec=sel.value;d=await load();draw()};
  f.addEventListener('input',draw);draw();w.append(sel,player,f,list)}
/* ---------- contact ---------- */
function Contact(w){setTitle('اتصل بنا');const msg=h('div');
  const f=h('form',{class:'f panel',onsubmit:async e=>{e.preventDefault();msg.className='';msg.textContent='جار الإرسال...';const fd=Object.fromEntries(new FormData(f));
    try{await api('contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(fd)});msg.className='ok';msg.textContent='تم استلام رسالتك. جزاك الله خيرًا.';f.reset()}catch(er){msg.className='err';msg.textContent=er.status===429?'عدد كبير من المحاولات، حاول لاحقًا.':'تعذر الإرسال، تأكد من الاسم والرسالة والبريد.'}}},
   h('label',{for:'n'},'الاسم'),h('input',{id:'n',name:'name',required:true,maxlength:80,autocomplete:'name'}),h('label',{for:'e'},'البريد الإلكتروني (اختياري)'),h('input',{id:'e',name:'email',type:'email',maxlength:120,autocomplete:'email'}),
   h('label',{for:'s'},'الموضوع'),h('input',{id:'s',name:'subject',maxlength:120}),h('label',{for:'m'},'الرسالة'),h('textarea',{id:'m',name:'message',rows:6,required:true,minlength:5,maxlength:2000}),h('input',{class:'hp',name:'website',tabindex:'-1',autocomplete:'off','aria-hidden':'true'}),h('p',null,h('button',{class:'btn',type:'submit'},'إرسال')),msg,
   h('p',{class:'hmeta'},'تُخزَّن الرسالة على خادم المنصة فقط ولا تُشارك مع أي جهة.'));
  w.append(h('h1',{class:'pg'},'اتصل بنا'),f)}
/* ---------- search ---------- */
async function Search(w,seg,qs){const q=qs.get('q')||'';const type=qs.get('type')||'';setTitle('بحث');
  const tp=[['','الكل'],['quran','القرآن'],['hadith','الحديث'],['adhkar','الأذكار'],['article','المقالات']];
  const inp=h('input',{type:'search',class:'sel',value:q,style:'width:100%','aria-label':'بحث'});
  w.append(h('h1',{class:'pg'},'نتائج البحث'),h('form',{onsubmit:e=>{e.preventDefault();go('/search?q='+encodeURIComponent(inp.value)+(type?'&type='+type:''))}},inp),h('div',{class:'tabs',style:'margin-top:10px'},tp.map(([k,l])=>A('/search?q='+encodeURIComponent(q)+(k?'&type='+k:''),{class:k===type?'on':''},l))));
  w.querySelectorAll('.tabs a').forEach((a,i)=>{a.textContent=tp[i][1];a.className=tp[i][0]===type?'on':''});
  if(norm(q).length<2){w.append(h('p',{class:'lead'},'اكتب كلمتين أو أكثر من حرفين للبحث (يتجاهل التشكيل).'));return}
  const d=await api('search?q='+encodeURIComponent(q)+(type?'&type='+type:''));
  w.append(h('p',{class:'hmeta'},'عدد النتائج: '+d.total+(d.total>d.results.length?' (يُعرض أول '+d.results.length+')':'')));
  const names={quran:'قرآن',hadith:'حديث',article:'مقالة',adhkar:'ذكر'};
  w.append(h('div',{class:'results panel'},d.results.length?d.results.map(r=>h('div',{class:'it'},h('span',{class:'badge'},names[r.type]),' ',A(r.url,r.title),h('div',{class:r.type==='quran'?'qv':'had',style:r.type==='quran'?'font-size:1.2em':'font-size:1em'},r.text))):h('p',null,'لا نتائج. جرّب كلمات أخرى.')))}
/* ---------- bookmarks / about ---------- */
function Bookmarks(w){setTitle('المحفوظات');const v=BM.get();w.append(h('h1',{class:'pg'},'المحفوظات'),h('p',{class:'lead'},'تُحفظ في متصفحك فقط ولا تُرسل إلى الخادم.'),h('div',{class:'panel'},v.length?v.map(b=>h('div',{class:'it',style:'padding:6px 0'},A(b.url,b.title),' ',h('button',{class:'mini',onclick:()=>{BM.set(BM.get().filter(x=>x.k!==b.k));render()}},'حذف'))):h('p',null,'لا محفوظات بعد.')))}
function History(w){setTitle('السجل');const v=HS.get();w.append(h('h1',{class:'pg'},'السجل'),h('p',{class:'lead'},'آخر ما قرأته. يُحفظ في متصفحك فقط ولا يُرسل إلى الخادم.'),h('div',{class:'panel'},v.length?[v.map(b=>h('div',{style:'padding:4px 0'},A(b.url,b.title),' ',h('small',{class:'hmeta'},new Date(b.ts).toLocaleString('ar-EG')))),h('p',null,h('button',{class:'mini',onclick:()=>{HS.clear();render()}},'مسح السجل'))]:h('p',null,'السجل فارغ.')))}
function legal(title,paras){return w=>{setTitle(title);w.append(h('h1',{class:'pg'},title),h('p',{class:'notice'},'مسودة أعدها فريق التطوير ولم تُراجع قانونيًا. يعتمدها المالك ويعدّلها قبل النشر العام.'),h('div',{class:'panel article'},paras.map(([hd,tx])=>[h('h2',null,hd),h('p',null,tx)])))}}
const Privacy=legal('سياسة الخصوصية',[
 ['ما نجمعه','لا يتطلب تصفح المنصة حسابًا ولا نجمع اسمك أو موقعك. إن استخدمت نموذج «اتصل بنا» نحفظ ما تكتبه (الاسم والرسالة والموضوع والبريد إن أدخلته) على خادم المنصة لنرد عليك أو نقرأ ملاحظتك.'],
 ['الحساب والمجتمع (اختياري)','عند إنشاء حساب نحفظ اسم المستخدم وبصمة مشفّرة لكلمة المرور (scrypt) وملف جلسة (كوكي HttpOnly) على خادم المنصة، دون بريد ولا اسم حقيقي. ما تكتبه في المجتمع يُحفظ على الخادم، ويظهر لك فقط حتى يقبله المشرف، وبعد القبول يراه الجميع باسم المستخدم. يمكنك حذف حسابك وبياناته من صفحة حسابي. الرفع إلى الحساب يتم بزر منك فقط.'],
 ['ما يبقى في جهازك فقط','المفضلة وسجل القراءة وموضع القراءة وإعدادات المظهر وعدّاد المسبحة تُحفظ في متصفحك (localStorage) ولا تُرسل إلينا. يمكنك مسحها من صفحة السجل أو من إعدادات المتصفح.'],
 ['مواقيت الصلاة','تُحسب داخل المتصفح للمدينة التي تختارها. لا يُطلب موقعك الجغرافي ولا يُرسل إلى أي جهة.'],
 ['الخدمات الخارجية','عند تشغيل التلاوات أو الإذاعات يتصل متصفحك بخوادم IslamicNetwork CDN وMP3Quran وQurango وRadiojar فترى عنوان الشبكة الخاص بك كأي موقع صوتي. «اسأل المكتبة» يعمل داخل خادم المنصة فقط ولا يرسل سؤالك لأي جهة. لا نضيف أدوات تتبع أو إعلانات.'],
 ['مدة الحفظ والحذف','رسائل نموذج التواصل: تُحذف تلقائيًا بعد 90 يومًا من إرسالها، ويمكن للمالك حذف أي رسالة قبل ذلك من لوحة الإدارة. حسابك: يبقى حتى تحذفه أنت من صفحة «حسابي»، وحذفه يحذف بياناته من الخادم. ما تكتبه في المجتمع يبقى باسم مستخدمك حتى تحذفه أو تحذف حسابك. المفضلة والسجل والإعدادات في متصفحك وتمسحها متى شئت.'],
 ['الأمان','تُخدم الصفحات بسياسة أمان صارمة وحد لعدد الرسائل. لا تُرسل بيانات حساسة عبر النموذج.'],
 ['التواصل بخصوص الخصوصية','لطلب حذف رسالة أو حساب أو لأي سؤال عن بياناتك استخدم نموذج «اتصل بنا» واكتب في الموضوع: خصوصية.']]);
const Terms=legal('شروط الاستخدام',[
 ['الغرض','«هداية إسلامية» منصة معرفية للقراءة والاستماع. ما فيها لا يغني عن سؤال أهل العلم في النوازل.'],
 ['النصوص الشرعية','تُعرض نصوص القرآن والحديث كما وردت في مصادرها دون تعديل مع العزو. أحكام المحدّثين على الأحاديث منقولة باسم كل محدّث وليست فتوى من المنصة.'],
 ['الاستخدام المسموح','للاستخدام الشخصي والتعليمي مع الإسناد. يُمنع إعادة نشر المحتوى تجاريًا أو تغيير النصوص الشرعية أو نسبة قول لغير قائله.'],
 ['حقوق الغير','التلاوات والتفسير ونصوص الأحاديث تعود حقوقها لأصحابها كما في صفحة «حول المنصة». شروط تراخيص هذه المواد تسري على استخدامك لها.'],
 ['إخلاء المسؤولية','تُقدَّم المنصة كما هي، وقد تقع أخطاء. أبلغنا عن أي خطأ في نص أو نسبة عبر صفحة التواصل لنصححه.'],
 ['التغييرات','قد تُعدَّل هذه الشروط. التاريخ والجهة المسؤولة يحددهما المالك قبل النشر العام.']]);
function About(w){setTitle('حول المنصة');w.append(h('h1',{class:'pg'},'حول المنصة والمصادر'),h('div',{class:'panel article'},
  h('p',null,'«هداية إسلامية» منصة إسلامية مستقلة بُنيت من الصفر. الشعار والزخارف والبانر مرسومة يدويًا بصيغة SVG.'),
  h('div',{class:'notice'},h('b',null,'إقرار المالك بالتراخيص: '),'يُقرّ مالك المنصة بأنه حصل على الأذونات اللازمة من جهات وأصحاب الحقوق عبر الأزهر الشريف، ويتحمل مسؤولية ذلك. لا توجد نسخ من هذه الأذونات لدى المنصة، ولم يجرِ التحقق منها بصورة مستقلة، ولذلك لا يُعدّ أي مصدر أدناه «موثَّق الترخيص» حتى تُقدَّم وثيقته.'),
  h('h2',null,'المصادر وحالة الترخيص'),
  h('table',{class:'t'},h('thead',null,h('tr',null,['المحتوى','المصدر','الحالة'].map(x=>h('th',null,x)))),h('tbody',null,
   [['القرآن الكريم','Tanzil.net، رسم عثماني (عبر alquran.cloud)، النص غير معدّل','بحسب إقرار المالك، دون وثيقة ولا تحقق مستقل'],
    ['التفسير الميسر','مجمع الملك فهد لطباعة المصحف الشريف (عبر alquran.cloud)','بحسب إقرار المالك، دون وثيقة ولا تحقق مستقل'],
    ['الأربعون النووية والصحيحان والسنن الأربعة','fawazahmed0/hadith-api (نصوص عربية، الأحكام كما وردت باسم كل محدّث)','بحسب إقرار المالك، دون وثيقة ولا تحقق مستقل. الطبعة الأصلية غير مسجّلة'],
    ['التلاوات','IslamicNetwork CDN (سورة وآية) وMP3Quran.net (قرّاء متعددون)، بث دون نسخ','بحسب إقرار المالك، دون وثيقة ولا تحقق مستقل'],
    ['الإذاعات','قائمة MP3Quran.net وبث Qurango وRadiojar، بث مباشر دون نسخ','بحسب إقرار المالك، دون وثيقة ولا تحقق مستقل'],
    ['الخطوط','Amiri وAmiri Quran للنص، وAref Ruqaa لاسم المنصة، وNoto Naskh للواجهة','SIL Open Font License (موثّق)'],
    ['الشعار والزخارف والبانر','عمل أصلي في المشروع','ملك المنصة'],
    ['الأذكار والمقالات','تجميع من النصوص أعلاه فقط','مسودات بانتظار مراجعة شرعية']].map(r=>h('tr',null,r.map(c=>h('td',null,c)))))),
  h('p',null,A('/privacy','سياسة الخصوصية'),' · ',A('/terms','شروط الاستخدام')),
  h('h2',null,'حدود المنصة'),h('p',null,'لا تتضمن المنصة فتاوى حتى تُضاف من مصادر معتمدة عبر لوحة الإدارة. لا تغني عن سؤال أهل العلم.')))}
/* ---------- admin ---------- */
async function Admin(w){setTitle('لوحة الإدارة');let tok=sessionStorage.getItem('hd.adm')||'';
  const call=(p,m,b)=>fetch('/api/admin/'+p,{method:m||'GET',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:b?JSON.stringify(b):undefined}).then(async r=>{if(!r.ok)throw Object.assign(new Error(),{status:r.status,body:await r.json().catch(()=>({}))});return r.json()});
  const box=h('div');w.append(h('h1',{class:'pg'},'لوحة الإدارة'),box);
  const login=()=>{const i=h('input',{type:'password',class:'sel',style:'width:100%','aria-label':'رمز الإدارة',autocomplete:'off'});const m=h('div',{class:'err'});
    box.replaceChildren(h('form',{class:'panel',onsubmit:async e=>{e.preventDefault();tok=i.value;try{await call('check');sessionStorage.setItem('hd.adm',tok);panel()}catch(er){m.textContent='رمز غير صحيح'}}},h('label',null,'رمز الإدارة (من ملف data/user/admin_token.txt على الخادم)'),i,h('p',null,h('button',{class:'btn',type:'submit'},'دخول')),m))};
  const KINDS=[['articles','المقالات'],['media','الوسائط'],['fatwas','الفتاوى'],['messages','رسائل التواصل'],['community','مشاركات المجتمع']];
  const panel=async(kind='articles')=>{const data=await call(kind).catch(e=>{if(e.status===401){login();return null}throw e});if(!data)return;
    const tabs=h('div',{class:'tabs'},KINDS.map(([k,l])=>h('a',{href:'#',class:k===kind?'on':'',onclick:e=>{e.preventDefault();panel(k)}},l)),h('a',{href:'#',onclick:e=>{e.preventDefault();sessionStorage.removeItem('hd.adm');login()}},'خروج'));
    const list=h('div',{class:'panel'},data.length?data.map(x=>h('div',{class:'it',style:'padding:6px 0;border-bottom:1px solid var(--line)'},h('b',null,x.title||x.question||x.name||x.user),' ',h('small',null,x.date||x.url||''),kind==='messages'?h('p',null,(x.email?x.email+' · ':'')+x.message):'',kind==='community'?[h('p',null,x.status+' · '+x.user+' · '+x.body),['approved','rejected'].map(st=>h('button',{class:'mini',onclick:async()=>{await call('community','POST',{id:x.id,status:st});panel(kind)}},st==='approved'?'قبول':'رفض'))]:'',h('button',{class:'mini',onclick:async()=>{if(confirm('حذف؟')){await call(kind+'/'+encodeURIComponent(x.slug||x.id),'DELETE');panel(kind)}}},'حذف'))):h('p',null,'لا عناصر.'));
    const F={articles:[['title','العنوان'],['slug','المعرّف (اختياري)'],['summary','ملخص'],['category','التصنيف'],['author','الكاتب'],['status','الحالة (مثال: مسودة بانتظار مراجعة)'],['body','النص. للإدراج الموثق: {{q:2:153}} للآية و{{h:bukhari:1}} للحديث','ta'],['sources','المصادر (سطر لكل مصدر)','ta']],media:[['title','العنوان'],['type','النوع (audio/video/link)'],['url','الرابط (https فقط ومرخّص)'],['reciter','القارئ/المحاضر'],['category','التصنيف'],['source','المصدر والترخيص']],fatwas:[['question','السؤال','ta'],['answer','الجواب','ta'],['scholar','المفتي أو الجهة'],['source','المصدر (رابط أو مرجع)']]}[kind];
    const msg=h('div');const form=F?h('form',{class:'f panel',onsubmit:async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(e.target));if(fd.sources)fd.sources=fd.sources.split('\n').filter(Boolean);try{await call(kind,'POST',fd);panel(kind)}catch(er){msg.className='err';msg.textContent='تحقق من الحقول المطلوبة: '+JSON.stringify(er.body||{})}}},h('h2',{style:'font-family:Naskh,Amiri,serif;font-size:.9em'},'إضافة'),F.map(([n,l,ta])=>[h('label',null,l),ta?h('textarea',{name:n,rows:5}):h('input',{name:n})]),h('p',null,h('button',{class:'btn',type:'submit'},'حفظ')),msg):'';
    box.replaceChildren(tabs,list,form)};
  if(tok){panel()}else login()}
/* ---------- radio / ask / community / account ---------- */
async function Radio(w){setTitle('الإذاعات المباشرة');const d=await api('radios');
  const player=h('audio',{controls:true,preload:'none',style:'width:100%;position:sticky;top:0;z-index:4','aria-label':'مشغل الإذاعة'});const now=h('p',{class:'hmeta'},'اختر إذاعة للاستماع.');
  const f=h('input',{type:'search',class:'sel',style:'width:100%;margin:10px 0 18px;display:block;padding:8px 12px',placeholder:'ابحث عن قارئ أو إذاعة','aria-label':'بحث'});const list=h('div',{class:'cards',style:'grid-template-columns:repeat(auto-fill,minmax(190px,1fr))'});
  const draw=()=>{const n=norm(f.value);list.replaceChildren(...d.items.filter(i=>!n||norm(i.name).includes(n)).map(i=>h('button',{class:'card',style:'text-align:center;cursor:pointer',onclick:()=>{player.src=i.url;player.play().then(()=>{now.textContent='يُبث الآن: '+i.name},()=>{now.textContent='تعذر التشغيل، جرّب إذاعة أخرى'})}},h('b',{style:'font-size:1.2em'},i.name))))};
  f.oninput=draw;draw();w.append(h('h1',{class:'pg'},'الإذاعات المباشرة'),h('p',{class:'notice'},d.note),player,now,f,list)}
async function Ask(w,seg,qs){setTitle('اسأل المكتبة');const q=qs.get('q')||'';
  const inp=h('input',{type:'search',class:'sel',style:'width:100%','aria-label':'سؤالك',placeholder:'مثال: فضل الصبر، حكم الغيبة، بر الوالدين',value:q});
  w.append(h('h1',{class:'pg'},'اسأل المكتبة'),h('p',{class:'lead'},'بحث ذكي داخل نصوص المنصة (القرآن والتفسير وكتب الحديث) مرتب بحسب الصلة. لا يولّد إجابات من عنده ولا يرسل سؤالك لأي جهة خارجية.'),h('form',{onsubmit:e=>{e.preventDefault();go('/ask?q='+encodeURIComponent(inp.value))}},inp,h('p',null,h('button',{class:'btn',type:'submit'},'ابحث'))));
  if(!q)return;const r=await api('ask?q='+encodeURIComponent(q));
  w.append(h('p',{class:'notice'},r.note));
  w.append(h('h2',{style:'font-family:Ruqaa,Amiri'},'من القرآن الكريم'),...(r.quran.length?r.quran.map(x=>h('div',{class:'panel',style:'margin-bottom:8px'},h('p',{class:'qv',style:'font-size:1.3em'},'﴿ '+x.t+' ﴾'),h('div',{class:'ref'},'('+x.surah+': '+x.a+')'),h('p',{class:'hmeta'},'التفسير الميسر: '+x.tf),A('/quran/'+x.s+'?a='+x.a,{class:'mini'},'فتح في المصحف'))):[h('p',null,'لا نتائج.')]));
  w.append(h('h2',{style:'font-family:Ruqaa,Amiri'},'من كتب الحديث'),...(r.hadith.length?r.hadith.map(x=>h('div',{class:'panel',style:'margin-bottom:8px'},h('p',{class:'had'},x.t),h('div',{class:'ref'},'('+x.collection+'، '+hno(x)+')'),gradesView(x),A('/hadith/'+x.key+'/'+x.n,{class:'mini'},'فتح الحديث'))):[h('p',null,'لا نتائج.')]))}
let ME=undefined;const me=async(force)=>{if(ME===undefined||force)ME=(await api('auth/me',{credentials:'same-origin'})).username;return ME};
const jpost=(u,b,m)=>fetch('/api/'+u,{method:m||'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(b||{})}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(new Error(j.error||'خطأ'),{status:r.status});return j});
async function Community(w,seg){if(seg[0]==='new')return CommunityNew(w);setTitle('المجتمع');const u=await me();
  if(seg[0]){const d=await api('community/'+seg[0]);if(!d.post){w.append(h('p',null,'غير موجود.'));return}
    w.append(h('div',{class:'crumbs'},A('/community','المجتمع'),' › '+d.post.title),h('article',{class:'panel'},h('h1',{class:'pg'},d.post.title),h('div',{class:'hmeta'},d.post.user+' · '+d.post.date.slice(0,10)),h('p',{style:'white-space:pre-wrap'},d.post.body)),h('h2',{style:'font-family:Ruqaa,Amiri'},'الردود ('+d.replies.length+')'),...d.replies.map(r=>h('div',{class:'panel',style:'margin-bottom:6px'},h('div',{class:'hmeta'},r.user+' · '+r.date.slice(0,10)),h('p',{style:'white-space:pre-wrap'},r.body))));
    if(u){const ta=h('textarea',{rows:4,class:'sel',style:'width:100%','aria-label':'ردك'});const m=h('p');w.append(h('form',{class:'panel',onsubmit:async e=>{e.preventDefault();try{await jpost('community/reply',{parent:seg[0],body:ta.value});ta.value='';m.className='ok';m.textContent='وصل ردك وسيظهر بعد مراجعة المشرف.'}catch(er){m.className='err';m.textContent=er.message}}},h('label',null,'أضف ردًا'),ta,h('p',null,h('button',{class:'btn',type:'submit'},'إرسال')),m))}
    else w.append(h('p',null,A('/account','سجّل الدخول'),' لتشارك بردّ.'));return}
  const d=await api('community');w.append(h('h1',{class:'pg'},'المجتمع'),h('p',{class:'lead'},'مساحة للنقاش الهادئ في العلم والتزكية. كل مشاركة تُراجع قبل ظهورها. ليست مكانًا للفتاوى الشخصية، ولا تكتب بياناتك الخاصة.'),
    h('p',null,u?A('/community/new',{class:'btn sm'},'موضوع جديد'):[A('/account',{class:'btn sm'},'سجّل الدخول للمشاركة')]),
    h('div',null,d.items.length?d.items.map(x=>h('a',{href:'/community/'+x.id,onclick:nl,class:'panel',style:'display:block;margin-bottom:8px;text-decoration:none;color:inherit'},h('b',{style:'font-family:Ruqaa,Amiri;font-size:1.3em'},x.title),h('div',{class:'hmeta'},x.user+' · '+x.date.slice(0,10)+' · '+x.replies+' رد'),h('p',null,x.body))):h('p',{class:'panel'},'لا مواضيع منشورة بعد.')))}
async function CommunityNew(w){setTitle('موضوع جديد');const u=await me();if(!u){w.append(h('p',null,A('/account','سجّل الدخول أولًا')));return}
  const t1=h('input',{class:'sel',style:'width:100%','aria-label':'العنوان'}),ta=h('textarea',{rows:7,class:'sel',style:'width:100%','aria-label':'النص'}),m=h('p');
  w.append(h('h1',{class:'pg'},'موضوع جديد'),h('form',{class:'panel',onsubmit:async e=>{e.preventDefault();try{await jpost('community',{title:t1.value,body:ta.value});t1.value=ta.value='';m.className='ok';m.textContent='وصل موضوعك وسيظهر بعد مراجعة المشرف.'}catch(er){m.className='err';m.textContent=er.message}}},h('label',null,'العنوان'),t1,h('label',null,'النص'),ta,h('p',null,h('button',{class:'btn',type:'submit'},'إرسال للمراجعة')),m))}
async function Account(w){setTitle('حسابي');const u=await me(true);const m=h('p');
  w.append(h('h1',{class:'pg'},'حسابي'),h('p',{class:'notice'},'الحساب اختياري. نخزن اسم مستخدم وكلمة مرور (مشفّرة) فقط على خادم المنصة، دون بريد ولا اسم حقيقي، ولا نستخدم أي خدمة خارجية. لا تستخدم اسمك الحقيقي ولا كلمة مرور تستعملها في مكان آخر.'));
  if(u){const loc=()=>({bm:BM.get(),hist:HS.get(),pos:POS.get()});
    w.append(h('div',{class:'panel'},h('p',null,'مسجّل باسم: ',h('b',null,u)),
      h('p',null,h('button',{class:'btn sm',onclick:async()=>{try{await jpost('me/data',loc(),'PUT');m.className='ok';m.textContent='رُفعت محفوظاتك وسجلك إلى حسابك.'}catch(e){m.className='err';m.textContent=e.message}}},'رفع محفوظاتي وسجلي إلى الحساب')),
      h('p',null,h('button',{class:'btn sm',onclick:async()=>{try{const d=await (await fetch('/api/me/data',{credentials:'same-origin'})).json();if(d.bm)BM.set(d.bm);if(d.hist)localStorage.setItem('hd.hist',JSON.stringify(d.hist));if(d.pos)POS.set(d.pos);m.className='ok';m.textContent='نُزّلت بيانات حسابك إلى هذا الجهاز.'}catch(e){m.className='err';m.textContent=e.message}}},'تنزيل بيانات الحساب إلى هذا الجهاز')),
      h('p',null,h('button',{class:'mini',onclick:async()=>{await jpost('auth/logout');await me(true);render()}},'تسجيل الخروج'),' ',h('button',{class:'mini',onclick:async()=>{if(confirm('حذف الحساب وبياناته نهائيًا؟')){await jpost('me/data',{}, 'DELETE');await me(true);render()}}},'حذف حسابي')),m));return}
  const un=h('input',{class:'sel',style:'width:100%',autocomplete:'username','aria-label':'اسم المستخدم'}),pw=h('input',{type:'password',class:'sel',style:'width:100%',autocomplete:'current-password','aria-label':'كلمة المرور'});
  const go2=async k=>{try{await jpost('auth/'+k,{username:un.value,password:pw.value});await me(true);render()}catch(e){m.className='err';m.textContent=e.message}};
  w.append(h('form',{class:'panel',onsubmit:e=>{e.preventDefault();go2('login')}},h('label',null,'اسم المستخدم'),un,h('label',null,'كلمة المرور (8 أحرف فأكثر)'),pw,h('p',null,h('button',{class:'btn',type:'submit'},'دخول'),' ',h('button',{class:'btn sm',type:'button',onclick:()=>go2('register')},'إنشاء حساب')),m))}
/* ---------- boot ---------- */
applySettings();render();
