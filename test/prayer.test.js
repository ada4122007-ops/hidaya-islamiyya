// Validates the offline prayer-time algorithm against the Aladhan API for several cities (needs internet; test only).
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/../public/app.js','utf8');
const a=src.indexOf('const METH='),b=src.indexOf('const fmt=');
const ctx={Intl,Math,Date};vm.createContext(ctx);vm.runInContext(src.slice(a,b)+';this.prayerTimes=prayerTimes;this.fix=fix;',ctx);
const cities=JSON.parse(fs.readFileSync(__dirname+'/../data/content.json','utf8')).cities;
const AL={egypt:5,mwl:3,isna:2,makkah:4,karachi:1,turkey:13};
(async()=>{let worst=0;const date=new Date(Date.UTC(2026,11,5,9,0,0));
 for(const c of cities){const r=await fetch(`https://api.aladhan.com/v1/timings/05-12-2026?latitude=${c.lat}&longitude=${c.lon}&method=${AL[c.m]}&timezonestring=${c.tz}`).then(r=>r.json()).catch(()=>null);
  if(!r||!r.data){console.log(c.id,'api-fail');continue}
  const T=r.data.timings,mine=ctx.prayerTimes(c,date);const o=[];
  for(const [k,K] of [['fajr','Fajr'],['sunrise','Sunrise'],['dhuhr','Dhuhr'],['asr','Asr'],['maghrib','Maghrib'],['isha','Isha']]){const [h,m]=T[K].split(':').map(Number);const d=(mine[k]-(h+m/60))*60;o.push(k+':'+d.toFixed(1));if(!(c.m==='turkey'))worst=Math.max(worst,Math.abs(d))}
  console.log(c.id,c.m,o.join(' '))}
 console.log('worst abs diff (min, excluding turkey):',worst.toFixed(1))})();
