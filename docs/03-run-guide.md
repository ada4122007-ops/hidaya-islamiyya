# دليل التشغيل والتثبيت

المتطلبات: Node.js 18 أو أحدث. لا توجد حزم خارجية.

```
cd hidaya
node src/server.js          # المنفذ الافتراضي 8080 (PORT=3000 لتغييره)
```
- البيانات الكبيرة جاهزة في `data/` (quran.json وhadith.json وcontent.json). لإعادة توليدها: ضع المصادر في `raw/` ثم `python3 src/prep.py && python3 src/content.py`.
- لوحة الإدارة: `/admin`. الرمز في متغير البيئة `ADMIN_TOKEN` أو يُنشأ تلقائيًا في `data/user/admin_token.txt` (لا يُقدَّم عبر الويب، لا تضعه في Git).
- بيانات المستخدم في `data/user/*.json`: رسائل التواصل والمقالات والوسائط المضافة، والحسابات (`users.json`)، والجلسات (`sessions.json`)، ومشاركات المجتمع (`community.json`). احتفظ بهذا المجلد ولا تضع `admin_token.txt` في Git أو في أي نسخة تُوزع.
- قوائم الصوت: `data/reciters.json` و`data/radios.json` تُبنى بـ`python3 src/fetch_audio.py` (يختبر كل رابط قبل إدراجه).
- الحسابات محلية بالكامل: اسم مستخدم وكلمة مرور مشفّرة بـscrypt، وكوكي جلسة HttpOnly SameSite=Strict. لا بريد ولا خدمة خارجية. خلف HTTPS أرسل ترويسة `X-Forwarded-Proto: https` ليُضاف `Secure` إلى الكوكي.
- مراجعة المجتمع: من `/admin` ← «مشاركات المجتمع» ← قبول أو رفض.
- النشر: يعمل خلف أي وكيل عكسي (Nginx/Caddy) مع HTTPS. لا تنشر علنًا قبل حسم التراخيص في صفحة «حول المنصة».

الاختبارات:
```
node test/integrity.test.js   # مطابقة النصوص للمصادر
node test/api.test.js         # 37 اختبار واجهة
test/routes.sh                # 23 مسارًا في Chrome
node test/ui.test.js          # 32 اختبار تفاعل (Chrome)
node test/prayer.test.js      # مقارنة المواقيت مع Aladhan (يحتاج إنترنت)
```
