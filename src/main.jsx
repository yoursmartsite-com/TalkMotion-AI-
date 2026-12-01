import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Upload, WandSparkles, Mic2, Play, Download, Image as ImageIcon, Video, Sparkles, Volume2, Languages, Clock3, ShieldCheck, ChevronDown, X, CircleHelp } from 'lucide-react';
import './style.css';

function App() {
  const [image, setImage] = useState('');
  const [fileName, setFileName] = useState('');
  const [script, setScript] = useState('أهلاً بيكم! أنا هنا عشان أحكيلكم حكاية جديدة.');
  const [voice, setVoice] = useState('ar');
  const [style, setStyle] = useState('real');
  const [notice, setNotice] = useState('');
  const [apiBase, setApiBase] = useState(() => localStorage.getItem('talkmotion_api') || import.meta.env.VITE_TALKMOTION_API_URL || '');
  const [voices, setVoices] = useState([]);
  const [voiceId, setVoiceId] = useState('');
  const [busy, setBusy] = useState(false);
  const [videoId, setVideoId] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const inputRef = useRef(null);

  useEffect(() => { localStorage.setItem('talkmotion_api', apiBase.trim()); }, [apiBase]);
  useEffect(() => {
    if (!apiBase.trim()) return;
    let active = true;
    fetch(apiBase.replace(/\/$/, '') + '/api/voices')
      .then(r => r.json()).then(data => {
        if (!active) return;
        const list = data.voices || [];
        setVoices(list);
        if (list.length && !voiceId) setVoiceId(list[0].voice_id || list[0].id || '');
      }).catch(() => {});
    return () => { active = false; };
  }, [apiBase]);
  function chooseFile(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setNotice('من فضلك اختار صورة بصيغة JPG أو PNG أو WEBP.'); return; }
    if (file.size > 12 * 1024 * 1024) { setNotice('حجم الصورة لازم يكون أقل من 12 ميجابايت.'); return; }
    setImage(URL.createObjectURL(file)); setFileName(file.name); setNotice('');
  }
  function previewVoice() {
    if (!('speechSynthesis' in window)) { setNotice('المتصفح لا يدعم معاينة الصوت.'); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(script || 'اكتب النص الأول');
    utterance.lang = voice === 'ar' ? 'ar-EG' : 'en-US';
    window.speechSynthesis.speak(utterance);
  }
  async function generate() {
    if (!image) { setNotice('ارفع صورة الأول عشان نبدأ.'); return; }
    if (!script.trim()) { setNotice('اكتب الكلام اللي الشخصية هتقوله.'); return; }
    if (!apiBase.trim()) { setNotice('أضف رابط خادم TalkMotion بعد نشره على Cloudflare من خانة إعدادات الربط.'); return; }
    if (!voiceId) { setNotice('اختار صوت من قائمة الأصوات المتاحة في حساب HeyGen.'); return; }
    setBusy(true); setVideoUrl(''); setVideoId(''); setNotice('بنرفع الصورة ونبدأ إنشاء الفيديو...');
    try {
      const file = inputRef.current?.files?.[0];
      if (!file) throw new Error('ارفع الصورة مرة تانية.');
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('تعذر قراءة الصورة.'));
        reader.readAsDataURL(file);
      });
      const base = apiBase.trim().replace(/\/$/, '');
      const response = await fetch(base + '/api/videos', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64, mediaType: file.type, script, voiceId, aspectRatio: '9:16', style, locale: voice })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'فشل إرسال طلب الفيديو.');
      const id = payload.videoId || payload.id;
      if (!id) throw new Error('الخادم لم يرجع رقم الفيديو.');
      setVideoId(id); setNotice('الفيديو قيد الإنشاء. هنراجع الحالة تلقائياً...');
      for (let attempt = 0; attempt < 60; attempt++) {
        await new Promise(resolve => setTimeout(resolve, 5000));
        const statusResponse = await fetch(base + '/api/videos/' + encodeURIComponent(id));
        const statusData = await statusResponse.json();
        if (!statusResponse.ok) throw new Error(statusData.error || 'تعذر متابعة حالة الفيديو.');
        const data = statusData.video || statusData;
        const url = data.video_url || data.url || data.videoUrl;
        const status = String(data.status || data.state || '').toLowerCase();
        if (url) { setVideoUrl(url); setNotice('الفيديو جاهز! تقدر تشغّله أو تحفظه.'); return; }
        if (status.includes('fail') || status.includes('error')) throw new Error(data.error || 'مزود الفيديو فشل في إنشاء الفيديو.');
        setNotice('الفيديو قيد المعالجة... (' + (attempt + 1) + '/60)');
      }
      setNotice('الفيديو لسه بيتجهز. رقم الطلب: ' + id + ' — تقدر تتابعه لاحقاً.');
    } catch (error) { setNotice(error.message || 'حصل خطأ أثناء إنشاء الفيديو.'); }
    finally { setBusy(false); }
  }

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><WandSparkles size={21}/></span><span>TalkMotion<span className="brand-ai"> AI</span></span></a>
      <nav><a href="#create">إنشاء فيديو</a><a href="#how">طريقة العمل</a><a href="#features">المميزات</a></nav>
      <button className="top-cta" onClick={()=>document.getElementById('create').scrollIntoView({behavior:'smooth'})}>ابدأ مجاناً <span>←</span></button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-glow"></div>
        <div className="eyebrow"><span className="pulse"></span> استوديو صناعة الفيديو بالذكاء الاصطناعي</div>
        <h1>خلّي صورك <span>تتكلم</span></h1>
        <p className="hero-copy">حوّل أي صورة إلى تجربة ناطقة. اكتب النص، اختار الصوت، وجهّز فيديوك الإبداعي في مكان واحد.</p>
        <div className="hero-tags"><span><Sparkles size={14}/> صور واقعية وكرتونية</span><span><Mic2 size={14}/> أصوات متعددة اللغات</span><span><Video size={14}/> فيديوهات عمودية وأفقية</span></div>
      </section>

      <section className="workspace" id="create">
        <div className="workspace-head"><div><div className="section-kicker">مساحة الإبداع</div><h2>أنشئ فيديو جديد</h2></div><span className="draft"><span></span> مشروع جديد</span></div>
        <div className="editor-grid">
          <div className="panel upload-panel">
            <div className="panel-title"><span className="step">01</span><div><h3>اختار الصورة</h3><p>ارفع صورة الشخصية اللي هتتكلم</p></div></div>
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>chooseFile(e.target.files?.[0])}/>
            <div className={'dropzone '+(image?'has-image':'')} onClick={()=>inputRef.current?.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();chooseFile(e.dataTransfer.files?.[0]);}}>
              {image ? <><img src={image} alt="معاينة الصورة"/><button className="remove-image" onClick={e=>{e.stopPropagation();setImage('');setFileName('');}}><X size={16}/></button><div className="image-label"><ImageIcon size={14}/>{fileName}</div></> : <><div className="upload-icon"><Upload size={24}/></div><strong>اسحب الصورة هنا أو اضغط للاختيار</strong><span>JPG أو PNG أو WEBP · حتى 12MB</span><button className="browse-btn" type="button">اختار صورة من جهازك</button></>}
            </div>
            <div className="privacy-note"><ShieldCheck size={15}/> استخدم صوراً تملك حق استخدامها أو لديك موافقة صاحبها.</div>
          </div>

          <div className="panel settings-panel">
            <div className="panel-title"><span className="step">02</span><div><h3>اكتب الكلام</h3><p>النص اللي الشخصية هتقوله في الفيديو</p></div></div>
            <textarea value={script} onChange={e=>setScript(e.target.value)} maxLength={700} placeholder="اكتب النص هنا..."/>
            <div className="text-meta"><span>{script.length}/700 حرف</span><button onClick={previewVoice}><Play size={13}/> اسمع معاينة الصوت</button></div>
            <div className="options-row">
              <label><Languages size={16}/> لغة الصوت</label>
              <select value={voice} onChange={e=>setVoice(e.target.value)}><option value="ar">العربية - مصري</option><option value="en">English</option></select>
            </div>
            <div className="options-row">
              <label><Mic2 size={16}/> الصوت المتاح</label>
              <select value={voiceId} onChange={e=>setVoiceId(e.target.value)}><option value="">اختار صوتاً من حساب HeyGen</option>{voices.map(v=><option key={v.voice_id || v.id} value={v.voice_id || v.id}>{v.name || v.display_name || v.voice_id}</option>)}</select>
              {apiBase && voices.length === 0 && <small className="voice-hint">تعذر تحميل الأصوات؛ تأكد من تفعيل خادم الفيديو ومفتاح HeyGen.</small>}
            </div>
            <div className="options-row">
              <label><ImageIcon size={16}/> حركة الشخصية</label>
              <div className="style-switch"><button className={style==='real'?'selected':''} onClick={()=>setStyle('real')}>هادئ طبيعي</button><button className={style==='expressive'?'selected':''} onClick={()=>setStyle('expressive')}>تعبيري وحيوي</button></div>
            </div>
          </div>
        </div>
        <details className="api-settings"><summary>إعدادات ربط محرك الفيديو</summary><label>رابط خادم TalkMotion على Cloudflare</label><input value={apiBase} onChange={e=>setApiBase(e.target.value)} placeholder="https://اسم-الخادم.اسم-حسابك.workers.dev"/><small>يُحفظ الرابط على جهازك فقط. لا تضع مفتاح HeyGen هنا.</small></details>
        {notice && <div className="notice"><CircleHelp size={17}/><span>{notice}</span></div>}
        {videoUrl && <div className="video-result"><video controls playsInline src={videoUrl}/><a href={videoUrl} target="_blank" rel="noreferrer" download>تحميل الفيديو <Download size={16}/></a></div>}
        {videoId && <p className="under-button">رقم الفيديو: {videoId}</p>}
        <button className="generate-btn" onClick={generate} disabled={busy}><WandSparkles size={19}/> {busy ? 'جاري إنشاء الفيديو...' : 'جهّز الفيديو'} <span>←</span></button>
        <p className="under-button">تقدر تراجع إعداداتك قبل بدء التوليد</p>
      </section>

      <section className="how-section" id="how"><div className="section-kicker">ببساطة</div><h2>من صورة لفيديو في 3 خطوات</h2><div className="steps"><article><span>1</span><Upload/><h3>ارفع صورتك</h3><p>اختار صورة واضحة للشخصية أو الرسم.</p></article><article><span>2</span><Mic2/><h3>اكتب النص واختار الصوت</h3><p>حدد اللغة ونوع الشخصية واكتب الكلام.</p></article><article><span>3</span><Video/><h3>أنشئ الفيديو</h3><p>بعد تفعيل محرك الفيديو، عاين النتيجة واحفظها.</p></article></div></section>
      <section className="features" id="features"><div><Sparkles/><b>واقعي أو كرتوني</b><small>أنماط مختلفة للشخصيات</small></div><div><Volume2/><b>أصوات متعددة</b><small>دعم العربية والإنجليزية</small></div><div><Clock3/><b>تحكم في النص</b><small>راجع كلامك قبل الإنشاء</small></div><div><Download/><b>تنزيل الفيديو</b><small>حفظ النتيجة على جهازك بعد التوليد</small></div></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-mark"><WandSparkles size={18}/></span>TalkMotion<span className="brand-ai"> AI</span></a><span>مساحة إبداعك تبدأ من صورة.</span><span>© 2026 TalkMotion AI</span></footer>
  </div>;
}

createRoot(document.getElementById('root')).render(<App />);
