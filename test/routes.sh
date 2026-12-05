#!/bin/bash
# Renders each route in headless Chrome and checks an expected string appears and no error panel.
cd "$(dirname "$0")/.."
PORT=8124 node src/server.js >/tmp/srv2.log 2>&1 & SP=$!; sleep 1.2
pass=0; fail=0
chk(){ path="$1"; want="$2"; dom=$(google-chrome --headless=new --no-sandbox --disable-gpu --virtual-time-budget=6000 --dump-dom "http://localhost:8124$path" 2>/dev/null)
  if echo "$dom" | grep -q "$want" && ! echo "$dom" | grep -q '\[object \|تعذر تحميل'; then pass=$((pass+1)); echo "PASS $path"; else fail=$((fail+1)); echo "FAIL $path"; fi; }
chk / "آية من القرآن الكريم"
chk /quran "فهرس\|ابحث عن سورة"
chk "/quran/36" "سورة"
chk /quran/114 "التفسير الميسر"
chk /hadith "الأربعون النووية"
chk /hadith/bukhari "صحيح البخاري"
chk "/hadith/bukhari?book=4" "الوضوء"
chk /hadith/muslim/4899 "صحيح مسلم"
chk /hadith/nawawi/3 "الأربعون النووية"
chk /adhkar "آية الكرسي"
chk /fiqh "الطهارة"
chk /prayer "مواقيت الصلاة"
chk /articles "أركان الإسلام"
chk /articles/fadl-al-dhikr "المصادر"
chk /media "التلاوات"
chk "/media?type=link" "مكتبة الوسائط"
chk /contact "إرسال"
chk "/search?q=%D8%A7%D9%84%D8%B5%D8%A7%D8%A8%D8%B1%D9%8A%D9%86" "عدد النتائج"
chk /about "المصادر والتراخيص"
chk /bookmarks "المحفوظات"
chk /admin "رمز الإدارة"
chk /does-not-exist "الصفحة غير موجودة"
chk /quran/999 "الصفحة غير موجودة"
kill $SP; echo "routes: $pass passed, $fail failed"
