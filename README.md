# TalkMotion AI

واجهة React/Vite منشورة على GitHub Pages، وخادم API منفصل داخل هذا المستودع ويُنشر إلى Cloudflare Workers.

## تفعيل إنشاء فيديوهات الصور الناطقة

1. في إعدادات مستودع GitHub افتح Settings → Secrets and variables → Actions، وأضف:
   - `CLOUDFLARE_API_TOKEN`: Cloudflare API Token بصلاحية Workers Scripts: Edit.
   - `CLOUDFLARE_ACCOUNT_ID`: Cloudflare Account ID.
2. بعد حفظ السرّين، شغّل workflow باسم **Deploy TalkMotion API to Cloudflare** من تبويب Actions. أو ادفع تعديلًا جديدًا داخل `worker/`.
3. بعد أول نشر، افتح Cloudflare → Workers & Pages → `talkmotion-ai-api` → Settings → Variables and Secrets، وأضف `HEYGEN_API_KEY` كـ **Secret**.
4. افتح الموقع، ثم «إعدادات ربط محرك الفيديو» والصق عنوان Worker الذي يظهر في Cloudflare بصيغة `https://talkmotion-ai-api.<your-subdomain>.workers.dev`.
5. حدّث الصفحة. ستُحمّل الأصوات من حساب HeyGen؛ بعدها ارفع صورة واكتب النص وابدأ الإنشاء.

## API
- `GET /health`
- `GET /api/voices`
- `POST /api/videos` — صورة base64 + نص + voiceId
- `GET /api/videos/:videoId`

مفتاح HeyGen لا يُرسل للمتصفح ولا يُحفظ في GitHub. يستخدم الخادم واجهة HeyGen API v3 لإنشاء فيديو من صورة مع مزامنة الكلام وحركة الوجه. تكلفة الفيديو وتوفر الميزات يعتمدان على رصيد وخطة حساب HeyGen.
