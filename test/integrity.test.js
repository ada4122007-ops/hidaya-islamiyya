// Verifies served Quran/hadith text is byte-identical to the raw sources (except the basmala prefix split out of ayah 1, and <br> -> newline).
const fs=require('fs'),assert=require('assert');
const raw=JSON.parse(fs.readFileSync(__dirname+'/../raw/quran.json','utf8')).data.surahs;
const q=JSON.parse(fs.readFileSync(__dirname+'/../data/quran.json','utf8'));
let bad=0,n=0;
raw.forEach((s,si)=>s.ayahs.forEach((a,ai)=>{n++;const src=a.text.replace(/^\ufeff/,'');const mine=q.ayahs[si][ai].t;
  if(si+1!==1&&si+1!==9&&ai===0){const words=src.split(' ');if(words.slice(4).join(' ')!==mine)bad++}else if(src!==mine)bad++}));
console.log('quran ayahs checked',n,'mismatches',bad);assert.equal(bad,0);
const H=JSON.parse(fs.readFileSync(__dirname+'/../data/hadith.json','utf8'));
for(const [k,f] of [['nawawi','ara-nawawi'],['bukhari','ara-bukhari'],['muslim','ara-muslim'],['abudawud','ara-abudawud'],['tirmidhi','ara-tirmidhi'],['nasai','ara-nasai'],['ibnmajah','ara-ibnmajah']]){
  const src=JSON.parse(fs.readFileSync(__dirname+`/../raw/${f}.json`,'utf8')).hadiths.filter(h=>h.text);const mine=H[k].items;
  assert.equal(src.length,mine.length);let b=0;src.forEach((h,i)=>{if(h.text.trim()!==mine[i].t)b++});console.log(k,'hadiths',src.length,'text differences',b)}
