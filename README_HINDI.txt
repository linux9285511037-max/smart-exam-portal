SMART EXAM PORTAL — SETUP GUIDE (Hindi)

Is starter website mein:
- Admin login karke paper ka title + poora paper paste karke publish kar sakta hai.
- Students account bana kar login karte hain.
- Students paper padh sakte hain aur PDF/JPG/PNG answer sheet upload kar sakte hain.
- Admin submitted answer sheets dekh/download kar sakta hai.
- Koi fixed exam date/time ya timer nahi hai.

IMPORTANT: Website ko live karne ke liye ek baar setup zaroori hai. Gmail password ya Supabase service-role key kisi ko share na karein.

STEP 1 — Supabase database (free plan available)
1. https://supabase.com par apne Gmail se account banayein.
2. New project create karein. Project password ko safe jagah rakhein.
3. Project ke SQL Editor mein supabase_setup.sql file ka poora code paste karke RUN karein.
4. Project Settings > API mein Project URL aur anon/public key copy karein.
5. app.js file mein:
   SUPABASE_URL = "PASTE_SUPABASE_PROJECT_URL_HERE"
   SUPABASE_ANON_KEY = "PASTE_SUPABASE_ANON_KEY_HERE"
   in dono placeholders ko apne values se replace karein.
   NOTE: Sirf anon/public key browser mein use karein. service_role key kabhi nahi.

STEP 2 — Apna Admin account banayein
1. Website open karke apne email se Student Sign Up karein.
2. Supabase Dashboard > Authentication > Users mein apna user dekhein aur uska UUID copy karein.
3. SQL Editor mein ye query apne UUID ke saath run karein:
   update public.profiles set role='admin' where id='PASTE-YOUR-USER-UUID-HERE';
4. Website se logout/login karein. Ab Admin Panel dikhega.
5. Students ko website par Student Sign Up karna hoga. Unka role automatically student rahega.

STEP 3 — Website publish karna (Vercel)
1. https://github.com par account banayein (Gmail se).
2. New repository banayein, e.g. smart-exam-portal.
3. Is ZIP ke andar ki saari files repository mein upload karein (index.html, style.css, app.js).
   supabase_setup.sql aur README_HINDI.txt bhi rakh sakte hain.
4. https://vercel.com par GitHub se sign in karein.
5. Add New > Project > apni repository Import karein.
6. Framework Preset: Other; Build command aur Output Directory blank/default rakhein.
7. Deploy dabayein. Vercel tumhe live website link dega, jaise smart-exam-portal.vercel.app.
8. Ye link students ko bhej sakte hain.

PAPER PUBLISH KARNA
Admin login > Paper title > Subject > paper ko textbox mein paste > Publish Paper.

STUDENT ANSWER SUBMIT
Student login > paper padhe > answer sheet PDF/photo choose kare > Submit answer sheet.

LIMITATIONS / NOTES
- Ye basic first version hai. Online typed answers, automatic marking, question-wise MCQ, timer, anti-cheating, student roster/admin-created passwords abhi included nahi hain.
- Students apna account khud sign up karte hain. Admin role sirf tumhare account ko SQL se diya jata hai.
- Answer sheet upload limit 10 MB per file hai.
- Supabase/Vercel ke free plans ki limits aur terms badal sakti hain; high usage par paid plan lag sakta hai.
- Students ko real naam/email use karne se pehle privacy/parental consent aur school requirements ka dhyan rakhein.
