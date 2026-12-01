# TalkMotion AI

موقع React/Vite منشور على GitHub Pages، وخادم إنشاء الفيديو موجود داخل نفس المستودع ويُنشر على Cloudflare Workers. لا يوجد أي مفتاح API داخل كود المتصفح أو ملفات Git.

## المطلوب لتشغيل التوليد الفعلي (إعداد مرة واحدة)

1. من [Cloudflare API Tokens](https://dash.cloudflare.com/profile/api-tokens) أنشئ Token بصلاحية **Workers Scripts: Edit** للحساب المطلوب.
2. انسخ **Account ID** من صفحة Overview في لوحة Cloudflare.
3. في [إعدادات Secrets للمستودع](https://github.com/yoursmartsite-com/TalkMotion-AI-/settings/secrets/actions) أضف Secret باسم `CLOUDFLARE_API_TOKEN`.
4. في [إعدادات Variables للمستودع](https://github.com/yoursmartsite-com/TalkMotion-AI-/settings/variables/actions) أضف Variable باسم `CLOUDFLARE_ACCOUNT_ID` وقيمته Account ID.
5. شغّل [Deploy TalkMotion API to Cloudflare](https://github.com/yoursmartsite-com/TalkMotion-AI-/actions/workflows/deploy-worker.yml) ثم Run workflow.
6. بعد ظهور Worker باسم `talkmotion-ai-api` في Cloudflare، افتح Settings → Variables and Secrets وأضف `HEYGEN_API_KEY` كـ **Secret**. أنشئ المفتاح من [HeyGen API](https://app.heygen.com/settings/api).
7. انسخ عنوان Worker الذي يظهر في Cloudflare (ينتهي بـ `.workers.dev`) وأضفه كـ GitHub Actions Variable باسم `VITE_TALKMOTION_API_URL` من [إعدادات Variables](https://github.com/yoursmartsite-com/TalkMotion-AI-/settings/variables/actions). سيُضمّن الرابط تلقائياً في نسخة الموقع التالية، ولن يحتاج الزوار إلى إدخاله يدوياً.

## بعد الإعداد
- اختيار صورة شخصية (JPG / PNG / WEBP).
- حدّ حماية للخادم: حتى 5 طلبات إنشاء فيديو لكل عنوان IP خلال الدقيقة.
- كتابة النص واختيار اللغة والصوت من أصوات حساب HeyGen.
- تحديد حركة طبيعية هادئة أو تعبيرية.
- إنشاء فيديو مع مزامنة الكلام وحركة الوجه، متابعة المعالجة، معاينة الفيديو وتحميله.

## API
- `GET /health`
- `GET /api/voices`
- `POST /api/videos`
- `GET /api/videos/:videoId`

التوليد يتطلب حساب HeyGen فعالاً ورصيداً/خطة تسمح باستخدام API. مفاتيح Cloudflare وHeyGen خاصة بصاحب الحساب ولا يمكن إنشاؤها نيابة عنه أو تخمينها.
