# Builds data/reciters.json and data/radios.json from free sources:
#  - MP3Quran.net API (surah audio per reciter, live radio list)
#  - IslamicNetwork CDN (per-ayah audio editions)
# Every URL is probed before it is written. Nothing here is marked verified or licensed.
import json,urllib.request,concurrent.futures as cf,re,time,os
UA={'User-Agent':'Mozilla/5.0'}
def get(u):return json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25))
def ok(u):
    try:return urllib.request.urlopen(urllib.request.Request(u,headers={**UA,'Range':'bytes=0-1'}),timeout=12).status in(200,206)
    except Exception:return False
def norm(s):return re.sub(r'[\u064B-\u0652\u0640]','',s).replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه').replace(' ','')
MAX=50
PRIORITY_IDS=[123,51,102,118,112,31,54,92,30,86,5,109,74,4,111,121,125,106,60,59,20,221,12,6,245,108,64,46,62,159,13]  # mp3quran reciter ids, curated order
# per-ayah editions on cdn.islamic.network, matched to reciter names
ED=[('ar.alafasy','العفاسي'),('ar.abdulbasitmurattal','عبد الباسط'),('ar.mahermuaiqly','المعيقلي'),('ar.husary','الحصري'),('ar.husarymujawwad','الحصري'),('ar.minshawi','المنشاوي'),('ar.ahmedajamy','العجمي'),('ar.hudhaify','الحذيفي'),('ar.shaatree','الشاطري'),('ar.muhammadayyoub','أيوب'),('ar.muhammadjibreel','جبريل'),('ar.abdurrahmaansudais','السديس'),('ar.saoodshuraym','الشريم'),('ar.hanirifai','رفاعي')]
ed_ok={}
def ed_alive(e):
    if e not in ed_ok:ed_ok[e]=ok(f'https://cdn.islamic.network/quran/audio/128/{e}/262.mp3')
    return ed_ok[e]
def pick_ed(name):
    n=norm(name)
    for e,key in ED:
        if norm(key) in n and ed_alive(e):return e
    return None
R=get('https://www.mp3quran.net/api/v3/reciters?language=ar')['reciters']
by_name={r['name'].strip():r for r in R}
def full(r):
    mo=[m for m in r['moshaf'] if 'مرتل' in m['name']] or r['moshaf']
    for m in mo:
        sl=[int(x) for x in m['surah_list'].split(',') if x]
        if len(sl)==114:return m
    return None
by_id={r['id']:r for r in R}
order=[by_id[i] for i in PRIORITY_IDS if i in by_id]
seen={r['id'] for r in order}
rest=[r for r in R if r['id'] not in seen]
out=[]
def build(r):
    m=full(r)
    if not m:return None
    srv=m['server'].rstrip('/')
    if not (ok(srv+'/001.mp3') and ok(srv+'/114.mp3')):return None
    return {'id':r['id'],'name':r['name'].strip(),'server':srv,'surahs':114,'riwaya':m['name'],'ed':pick_ed(r['name'])}
with cf.ThreadPoolExecutor(4) as ex:
    for r in order+rest:
        if len(out)>=MAX:break
        b=build(r)
        if b:out.append(b);print('ok',b['name'],'ayah:',b['ed'])
        if len(order)+0==0:break
json.dump(out,open('data/reciters.json','w'),ensure_ascii=False)
def stream_ok(u,tries=3):
    for i in range(tries):
        try:
            r=urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=12)
            b=r.read(1024);r.close()
            if r.status in (200,206) and b:return True
        except Exception:time.sleep(0.5*(i+1))
    return False
import os
rad=get('https://www.mp3quran.net/api/v3/radios?language=ar')['radios']
prev={}
if os.path.exists('data/radios.json'):
    for x in json.load(open('data/radios.json')):prev[x['url']]=x
def chk(x):
    if not x['url'].startswith('https://'):return None
    if x['url'] in prev:return prev[x['url']]
    return {'id':x['id'],'name':x['name'].strip(),'url':x['url']} if stream_ok(x['url']) else None
with cf.ThreadPoolExecutor(4) as ex:good=[x for x in ex.map(chk,rad) if x]
json.dump(good,open('data/radios.json','w'),ensure_ascii=False)
print('reciters',len(out),'with per-ayah',sum(1 for x in out if x['ed']),'| radios',len(good),'of',len(rad))
