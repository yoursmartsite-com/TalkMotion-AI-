const DEFAULT_ORIGIN = "https://yoursmartsite-com.github.io";

function corsHeaders(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || DEFAULT_ORIGIN;
  const headers = {
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    "Vary": "Origin"
  };
  if (!origin || origin === allowed) headers["Access-Control-Allow-Origin"] = allowed;
  return headers;
}
function json(data, status, origin, env) {
  return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...corsHeaders(origin, env) } });
}
async function heygen(path, init, env) {
  const response = await fetch("https://api.heygen.com" + path, {
    ...init,
    headers: { "X-Api-Key": env.HEYGEN_API_KEY, ...(init?.headers || {}) }
  });
  const raw = await response.text();
  let data;
  try { data = JSON.parse(raw); } catch { data = { message: raw.slice(0, 500) }; }
  if (!response.ok) {
    const message = data?.error?.message || data?.message || data?.error || "HeyGen API request failed";
    throw new Error(String(message));
  }
  return data;
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin && origin !== (env.ALLOWED_ORIGIN || DEFAULT_ORIGIN)) return new Response("Origin not allowed", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(origin, env) });
    const url = new URL(request.url);
    try {
      if (url.pathname === "/health" && request.method === "GET") return json({ ok: true, service: "TalkMotion AI API" }, 200, origin, env);
      if (!env.HEYGEN_API_KEY) return json({ error: "مفتاح HeyGen غير مضبوط على الخادم بعد." }, 503, origin, env);
      if (url.pathname === "/api/voices" && request.method === "GET") {
        const result = await heygen("/v3/voices", { method: "GET" }, env);
        const voices = result?.data?.voices || result?.voices || result?.data || [];
        return json({ voices: Array.isArray(voices) ? voices : [] }, 200, origin, env);
      }
      if (url.pathname === "/api/videos" && request.method === "POST") {
        const ip = request.headers.get("CF-Connecting-IP") || "unknown";
        const rate = await env.API_RATE_LIMITER.limit({ key: ip });
        if (!rate.success) return json({ error: "طلبات إنشاء كثيرة خلال وقت قصير. جرّب بعد دقيقة." }, 429, origin, env);
        const body = await request.json();
        if (!body.image || !body.mediaType || !body.script?.trim() || !body.voiceId) return json({ error: "الصورة والنص والصوت مطلوبون." }, 400, origin, env);
        if (!["image/jpeg", "image/png", "image/webp"].includes(body.mediaType)) return json({ error: "صيغة الصورة غير مدعومة." }, 400, origin, env);
        if (body.image.length > 15_000_000) return json({ error: "حجم الصورة كبير جداً." }, 413, origin, env);
        if (body.script.length > 700) return json({ error: "النص أطول من الحد المسموح." }, 400, origin, env);
        const payload = {
          type: "image",
          image: { type: "base64", media_type: body.mediaType, data: body.image },
          script: body.script,
          voice_id: body.voiceId,
          aspect_ratio: body.aspectRatio === "16:9" ? "16:9" : "9:16",
          resolution: "720p",
          expressiveness: body.style === "expressive" ? "high" : "medium",
          motion_prompt: body.style === "expressive"
            ? "Natural speaking motion with expressive facial expressions and subtle head movement."
            : "Natural, calm speaking motion with subtle facial expressions and minimal head movement.",
          voice_settings: { locale: body.locale === "en" ? "en-US" : "ar-EG" }
        };
        const result = await heygen("/v3/videos", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }, env);
        const videoId = result?.data?.video_id || result?.video_id || result?.data?.id || result?.id;
        if (!videoId) return json({ error: "HeyGen لم يرجع رقم الفيديو.", details: result }, 502, origin, env);
        return json({ videoId }, 202, origin, env);
      }
      const match = url.pathname.match(/^\/api\/videos\/([^/]+)$/);
      if (match && request.method === "GET") {
        const result = await heygen("/v3/videos/" + encodeURIComponent(match[1]), { method: "GET" }, env);
        return json({ video: result?.data || result }, 200, origin, env);
      }
      return json({ error: "المسار غير موجود." }, 404, origin, env);
    } catch (error) {
      return json({ error: error?.message || "حدث خطأ غير متوقع." }, 502, origin, env);
    }
  }
};
