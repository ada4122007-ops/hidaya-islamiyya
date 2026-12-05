# Builds data/*.json from raw sources (Tanzil/alquran.cloud, fawazahmed0 hadith-api). Run once.
import json,re
R='raw/'; D='data/'
BASM='بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'
def strip_basm(t,sn,an):
    t=t.lstrip('\ufeff')
    if sn not in (1,9) and an==1:
        w=t.split(' ')
        assert len(w)>4 and w[0].replace('\u0651','').startswith('بِسْمِ'), (sn,t)
        t=' '.join(w[4:])
    return t
q=json.load(open(R+'quran.json'))['data']['surahs']
m=json.load(open(R+'muyassar.json'))['data']['surahs']
surahs=[];ayahs=[]
for s,t in zip(q,m):
    assert s['number']==t['number'] and len(s['ayahs'])==len(t['ayahs'])
    surahs.append({'n':s['number'],'name':s['name'].replace('سُورَةُ ','').replace('سُورَةُ','').strip(),'en':s['englishName'],'type':s['revelationType'],'count':len(s['ayahs']),'basmala':s['number'] not in (1,9),'page':s['ayahs'][0]['page'],'juz':s['ayahs'][0]['juz']})
    ayahs.append([{'t':strip_basm(a['text'],s['number'],a['numberInSurah']),'tf':b['text'].lstrip('\ufeff'),'g':a['number'],'juz':a['juz'],'page':a['page']} for a,b in zip(s['ayahs'],t['ayahs'])])
json.dump({'surahs':surahs,'ayahs':ayahs},open(D+'quran.json','w'),ensure_ascii=False,separators=(',',':'))
def had(fn,key,name,sections_ar):
    j=json.load(open(R+fn)); secs=j['metadata']['sections']
    out=[]
    for h in j['hadiths']:
        if not h.get('text'): continue
        it={'n':h['hadithnumber'],'a':str(h.get('arabicnumber',h['hadithnumber'])),'t':h['text'].strip(),'b':h.get('reference',{}).get('book',0)}
        gr=[[g['name'],g['grade']] for g in h.get('grades',[]) if g.get('grade') and g['grade']!='-']
        if gr: it['g']=gr
        out.append(it)
    return {'key':key,'name':name,'books':{k:v for k,v in secs.items() if v},'items':out}
H={}
H['nawawi']=had('ara-nawawi.json','nawawi','الأربعون النووية',None)
H['bukhari']=had('ara-bukhari.json','bukhari','صحيح البخاري',None)
H['muslim']=had('ara-muslim.json','muslim','صحيح مسلم',None)
H['abudawud']=had('ara-abudawud.json','abudawud','سنن أبي داود',None)
H['tirmidhi']=had('ara-tirmidhi.json','tirmidhi','جامع الترمذي',None)
H['nasai']=had('ara-nasai.json','nasai','سنن النسائي',None)
H['ibnmajah']=had('ara-ibnmajah.json','ibnmajah','سنن ابن ماجه',None)
json.dump(H,open(D+'hadith.json','w'),ensure_ascii=False,separators=(',',':'))
print({k:len(v['items']) for k,v in H.items()}, len(surahs))
