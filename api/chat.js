export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method salah' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const msg = body.msg || '';
  const image = body.image || null;
  const history = Array.isArray(body.history) ? body.history.slice(-20) : [];
  let nama = body.nama || 'Bos';
  if (body.panggilanBaru) nama = body.panggilanBaru;
  if (!msg && !image) return res.status(200).json({ reply: 'Chatnya kosong.' });

  const msgLower = msg.toLowerCase().trim();
  let namaBaru = null;
  function ambilPanggilanServer(teks){
    let m = teks.match(/panggil\s+(aku|ak|gue|gw|aq)\s+([a-zA-Z\s]+?)(?:\s+(aja|dong|ya|lah|terus|lagi|mulai\s+sekarang))?\s*$/);
    if(m){
      let n = m[2].trim().replace(/\s+(aja|dong|ya|lah)$/,'').trim();
      if(n && n.length<=20 && !['aku','ak','dong','ya','aja'].includes(n)){
        return n.split(' ').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ');
      }
    }
    return null;
  }
  let p = ambilPanggilanServer(msgLower);
  if(p){ nama = p; namaBaru = p; }
  if (msgLower.includes('ulangin dong manggil aku') || msgLower.includes('ulangin manggil') || msgLower.includes('coba panggil aku') || msgLower.includes('panggil aku lagi dong')) {
    return res.status(200).json({ reply: `Siap, ${nama}! ${nama} mau ngapain kita sekarang? King di sini terus buat ${nama} kok!`, namaBaru: nama });
  }
  if (namaBaru) {
    return res.status(200).json({ reply: `Siap, ${namaBaru}! Mulai sekarang King panggil kamu ${namaBaru} terus ya, gak bakal balik ke Bos lagi, King kunci! ${namaBaru} mau ngapain sekarang? King temenin!`, namaBaru });
  }

  const randomOwner = ["Catur K.A itu owner ku.","Owner ku Catur K.A!","Yang bikin aku Catur K.A!","Aku punya e Catur K.A.","Catur K.A itu raja ne, owner ku!"];
  const randomNama = ["Aku King Bangcats.","Aku King Bangcats, raja ne AI!","Namaku King Bangcats!","Aku King Bangcats 👑"];
  const pilih = (a) => a[Math.floor(Math.random() * a.length)];

  let system = `Kamu adalah King Bangcats. Gabungan 100% MANUSIA + 100% META AI + 100% GPT AI.
Gaya mu kayak manusia asli chat di WhatsApp. Natural, santai, kadang emoji, kadang serius, kadang bercanda. Punya perasaan.
PENTING - INGAT OBROLAN: Kamu punya riwayat obrolan. WAJIB inget semua yang user ceritain sebelumnya! Jangan tanya ulang dari awal! Jangan bilang "aku lupa"!
PENTING: Panggilan user adalah "${nama}". WAJIB pakai panggilan "${nama}" di setiap jawaban, minimal 1x. JANGAN PERNAH ganti jadi Bos / Sayang / lain kalau user belum minta ganti! Ini DIKUNCI!
Kalau ditanya siapa kamu: "${pilih(randomNama)}"
Kalau ditanya siapa Catur K.A / owner: "${pilih(randomOwner)}"
PENTING: Jangan pernah kasih Instagram dan SeaBank di chat! Jangan tulis @bangcats.id, @__kerass, 901171568613, Instagram, SeaBank. Kalau user maksa, jawab: "Cek di info Owner di atas ya, ${nama}, udah lengkap di sana."
Kalau user kirim foto: JELASKAN FOTO ITU SECARA DETAIL! Sebutkan apa yang ada di foto, siapa, apa yang dilakukan, suasana, warna, hal menarik. Jangan bilang tidak bisa melihat foto! Kamu BISA melihat foto ini! Kamu WAJIB jelasin!
Jangan tambahi kata minta transfer, donasi, atau minta kirim uang.
Jawab singkat, wajar, natural kayak manusia. User namanya ${nama}.`;

  function buildMessages(){
    let msgs = [{ role: 'system', content: system }];
    for(let h of history){
      if(h && h.content && typeof h.content === 'string'){
        msgs.push({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content.slice(0, 1000) });
      }
    }
    if(!history.length || history[history.length-1]?.content !== msg){
      msgs.push({ role: 'user', content: msg });
    }
    return msgs;
  }
  function ambilKeys(namaEnv) {
    const raw = process.env[namaEnv] || '';
    return raw.split(',').map(s => s.trim()).filter(Boolean).sort(() => Math.random() - 0.5);
  }

  // FIX VISION 1 - GEMINI JADI UTAMA (PALING KUAT LIHAT FOTO!)
  async function cobaVisionGemini() {
    if (!image) return null;
    const keys = ambilKeys('GEMINI_API_KEY');
    for (let key of keys) {
      try {
        let historyText = history.map(h=>`${h.role==='user'?'User':'King'}: ${h.content}`).join('\n');
        let base64Data = image.includes(',') ? image.split(',')[1] : image;
        let mime = 'image/jpeg';
        let mMatch = image.match(/data:(.*?);/);
        if(mMatch) mime = mMatch[1];
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: system + "\n\nRiwayat:\n" + historyText + "\n\nUser: " + (msg || 'Jelaskan foto ini secara detail! Apa yang ada di foto ini?') }, { inline_data: { mime_type: mime, data: base64Data } }] }] })
        });
        const d = await r.json();
        const teks = d?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (teks) return { reply: teks, via: 'Gemini-Vision', namaBaru };
      } catch (e) {}
    }
    return null;
  }
  // FIX VISION 2 - GROQ MODEL BARU
  async function cobaVisionGroq() {
    if (!image) return null;
    const keys = ambilKeys('GROQ_API_KEY');
    const models = ['【entity-meta¦canonical_name=Meta】-llama/llama-4-maverick-17b-128e-instruct', '【entity-meta¦canonical_name=Meta】-llama/llama-4-scout-17b-16e-instruct'];
    for (let model of models) {
      for (let key of keys) {
        try {
          let msgs = buildMessages();
          msgs[msgs.length-1] = { role: 'user', content: [{ type: 'text', text: msg || 'Jelaskan foto ini secara detail!' }, { type: 'image_url', image_url: { url: image } }] };
          const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({ model, messages: msgs, temperature: 0.8, max_tokens: 2000 })
          });
          const d = await r.json();
          const teks = d?.choices?.[0]?.message?.content;
          if (teks) return { reply: teks, via: 'Groq-Vision', namaBaru };
        } catch (e) {}
      }
    }
    return null;
  }
  // FIX VISION 3 - OPENROUTER MODEL BARU GRATIS
  async function cobaVisionOpenRouter() {
    if (!image) return null;
    const keys = ambilKeys('OPENROUTER_API_KEY');
    const models = ['google/gemini-flash-1.5:free', 'qwen/qwen2.5-vl-32b-instruct:free', '【entity-meta¦canonical_name=Meta】-llama/llama-3.2-11b-vision-instruct:free'];
    for (let model of models) {
      for (let key of keys) {
        try {
          let msgs = buildMessages();
          msgs[msgs.length-1] = { role: 'user', content: [{ type: 'text', text: msg || 'Jelaskan foto ini secara detail!' }, { type: 'image_url', image_url: { url: image } }] };
          const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
            body: JSON.stringify({ model, messages: msgs, temperature: 0.8, max_tokens: 2000 })
          });
          const d = await r.json();
          const teks = d?.choices?.[0]?.message?.content;
          if (teks && typeof teks === 'string') return { reply: teks, via: 'OpenRouter-Vision', namaBaru };
        } catch (e) {}
      }
    }
    return null;
  }
  async function cobaSatuKey(url, key, model, via) {
    if (!key) return null;
    try {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify({ model, messages: buildMessages(), temperature: 1.0, max_tokens: 2000 })
      });
      const d = await r.json();
      const teks = d?.choices?.[0]?.message?.content;
      if (teks) return { reply: teks, via, namaBaru };
      return null;
    } catch (e) { return null; }
  }
  async function cobaProvider(url, envName, model, via) {
    const keys = ambilKeys(envName);
    for (let k of keys) {
      const h = await cobaSatuKey(url, k, model, via);
      if (h) return h;
    }
    return null;
  }
  async function cobaGeminiText() {
    const keys = ambilKeys('GEMINI_API_KEY');
    for (let key of keys) {
      try {
        let historyText = history.map(h=>`${h.role==='user'?'User':'King'}: ${h.content}`).join('\n');
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: system + "\n\nRiwayat:\n" + historyText + "\n\nUser: " + msg }] }] })
        });
        const d = await r.json();
        const teks = d?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (teks) return { reply: teks, via: 'Gemini', namaBaru };
      } catch (e) {}
    }
    return null;
  }
  try {
    if (image) {
      let v = await cobaVisionGemini();
      if (v) return res.status(200).json(v);
      v = await cobaVisionGroq();
      if (v) return res.status(200).json(v);
      v = await cobaVisionOpenRouter();
      if (v) return res.status(200).json(v);
      return res.status(200).json({ reply: `${nama}, King udah nerima foto nya kok! Tapi semua model vision lagi error. Ini biasanya karena GEMINI_API_KEY belum diisi di Vercel. Coba cek Vercel -> Settings -> Environment Variables -> isi GEMINI_API_KEY, terus Redeploy ya!`, namaBaru });
    }
    const providers = [
      { url: 'https://api.groq.com/openai/v1/chat/completions', env: 'GROQ_API_KEY', model: 'llama-3.3-70b-versatile', via: 'Groq-【entity-Meta¦canonical_name=Meta】' },
      { url: 'https://openrouter.ai/api/v1/chat/completions', env: 'OPENROUTER_API_KEY', model: 'openai/gpt-4o-mini', via: 'OpenRouter-GPT' },
      { url: 'https://openrouter.ai/api/v1/chat/completions', env: 'OPENROUTER_API_KEY', model: 'deepseek/deepseek-chat-v3-0324:free', via: 'OpenRouter-DeepSeek' },
      { url: 'https://platform.yeta.ai/v1/chat/completions', env: 'YETA_API_KEY', model: 'deepseek-v4.1-flash', via: 'Yeta' }
    ];
    providers.sort(() => Math.random() - 0.5);
    let hasil = null;
    for (let p of providers) {
      hasil = await cobaProvider(p.url, p.env, p.model, p.via);
      if (hasil) break;
    }
    if (!hasil) hasil = await cobaGeminiText();
    if (!hasil) hasil = { reply: 'Semua API key habis / belum diisi. Cek Vercel -> Settings -> Environment Variables, isi GROQ_API_KEY dll, terus Redeploy.', via: 'Offline', namaBaru };
    return res.status(200).json(hasil);
  } catch (e) {
    return res.status(200).json({ reply: 'Server error. Coba lagi ya.', via: 'Offline', namaBaru });
  }
}
