# دليل النشر (استضافة مجانية بلا بطاقة)

الخادم Node بلا أي اعتماديات خارجية، ويقرأ المنفذ من `PORT`، ويستمع على كل الواجهات.

## ما يلزم قبل النشر
1. مستودع Git (GitHub) يحتوي المشروع بعد استثناء `raw/` و`ref/` و`data/user/`.
2. حساب على منصة استضافة مجانية. **إنشاء الحساب يحتاج موافقة المالك** (بريده أو اسمه).
3. رمز إدارة: المنصة تولّده تلقائيًا عبر `ADMIN_TOKEN` (لا يُكتب في المستودع).

## Render (خطة Free، بلا بطاقة)
1. Render Dashboard > New > Blueprint، واختر المستودع. يقرأ `render.yaml` تلقائيًا.
2. الخطة Free، الأمر `node src/server.js`، فحص الصحة `/api/health`.
3. أول نشر يعطي رابطًا مثل `https://hidaya-islamiyya.onrender.com` مع TLS مجاني.
4. رمز الإدارة يظهر في Environment > `ADMIN_TOKEN`؛ احفظه في مدير كلمات المرور وافتح `/admin`.

قيود خطة Free كما تنص وثائق Render:
- الخدمة تنام بعد 15 دقيقة بلا زيارات، وأول زيارة بعدها تستغرق نحو دقيقة.
- القرص مؤقت: أي تغيير في الملفات يضيع عند إعادة النشر أو إعادة التشغيل أو النوم، وهذا يشمل `data/user` (الحسابات والمجتمع ورسائل التواصل).
- 750 ساعة تشغيل شهريًا. عند تجاوز النطاق الشهري بدون وسيلة دفع توقف Render الخدمات المجانية لبقية الشهر بدل أن تحاسب.
- قواعد Postgres المجانية تنتهي بعد 30 يومًا من إنشائها.

## الحفظ الدائم: قاعدة Supabase مجانية (مطبَّق فعلًا)
الخادم يقرأ `SUPA_URL` و`SUPA_KEY`؛ إذا وُجدا يكتب كل وثائق البيانات (المستخدمون، الجلسات، المجتمع، رسائل التواصل، الإحصاءات) في جدول واحد `hd_store` عبر PostgREST، وإلا رجع إلى ملفات `data/` المؤقتة.

خطوات الإعداد كما نُفِّذت:
1. مشروع Supabase مجاني (بلا بطاقة)، ثم في SQL Editor:
   ```sql
   create table if not exists hd_store (
     name text primary key,
     doc jsonb not null,
     updated_at timestamptz not null default now()
   );
   -- عند إنشاء الجدول يطلب محرر Supabase تفعيل RLS: اختر "Run and enable RLS"
   grant usage on schema public to service_role;
   grant select, insert, update, delete on public.hd_store to service_role;
   notify pgrst, 'reload schema';
   ```
2. Settings > API Keys > New secret key باسم وصفي (مثل `hidaya_server`). المفتاح السري لا يُكتب في المستودع ولا في الكود.
3. في Render > Environment أضف:
   - `SUPA_URL` = `https://<project-ref>.supabase.co`
   - `SUPA_KEY` = المفتاح السري (`sb_secret_...`)
4. أعد النشر، ثم افتح `/api/health` وتأكد أن `store` يساوي `supabase`.

ملاحظات أمان:
- RLS مفعّل وبلا سياسات، فلا يستطيع المفتاح العام قراءة الجدول. الخادم وحده يستخدم المفتاح السري.
- المفتاح السري في متغيرات البيئة على المنصة فقط.

## النشر اليدوي على Render
النشر التلقائي من GitHub مُغلق على الخدمة: بعد كل دفع إلى `main` استخدم Manual Deploy > Deploy latest commit، ثم تحقق من `/api/health`.

## بدائل جُرِّبت معرفتها## بدائل جُرِّبت معرفتها
- Fly.io وRailway وKoyeb: تتطلب بطاقة أو رصيدًا، لا تصلح لشرط «بلا بطاقة».
- استضافة ثابتة (Vercel/Netlify/Cloudflare Pages): لا تشغّل خادم Node بحالة وحسابات دون إعادة كتابة.
- تشغيل محلي أو على جهاز المالك: مجاني تمامًا، ويحتاج جهازًا يعمل دائمًا.

## بعد النشر
- افتح `/api/health` للتأكد.
- راجع صفحتي `/privacy` و`/terms`، ونموذج «اتصل بنا» يبقى بلا بريد منشور (التواصل عبر النموذج فقط).
- اربط النطاق إن وُجد من إعدادات المنصة.
