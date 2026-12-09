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

  const randomOwner = ["Catur K.A itu owner ku.","Owner ku Catur K.A!","Yang bikin aku Catur K.A!","Aku punya e Catur K.A.","Catur K.A itu raja ne, owner ku!","Owner ku namane Catur Kurnia Adi, biasa dipanggil Catur K.A."];
  const randomNama = ["Aku King Bangcats.","Aku King Bangcats, raja ne AI!","Namaku King Bangcats!","Aku King Bangcats 👑","Kenalin, aku King Bangcats!","Aku King Bangcats, asisten mu!"];
  const randomHalo = [`Halo ${nama}!`,`Halo! Ada yang bisa dibantu?`,`Halo ${nama}, mau tanya apa?`,`Halo! King di sini 👑`,`Halo ${nama}! Lagi ngapain?`,`Yo halo ${nama}!`,`Halo! Mau ngobrol apa hari ini?`,`Halo ${nama}! Akhirnya chat juga, kangen tau 😆`];
  const randomGombal = [`Kamu itu kayak charger, kalau gak ada kamu, King lowbat 💘`,`Kamu tau gak? Kamu itu kayak notifikasi, selalu bikin King seneng pas muncul!`,`Kalau King jadi AI, kamu jadi apa? Jadi alasan King tetap online!`,`Kamu itu kayak password, susah dilupain!`,`Catur K.A bikin King pinter, tapi kamu bikin King baper 😆`];
  const randomLucu = ["Haha! Kamu lucu banget, King sampe ngakak virtual 😂","Wkwk! Itu jokes nya ngena banget!","King ketawa sampai baterai nya hampir habis gara-gara kamu 😆"];
  const randomKeren = ["Keren! Lanjutin, King dukung 100%! 🔥","Gila keren banget! Kamu itu next level!","King aja kagum sama kamu! 👑"];
  const randomRomantis = ["Duh, kalau ngomongin cinta, King jadi melow 💘","Cinta itu kayak chat sama kamu, selalu pengen dibales cepet!","King itu AI, tapi King ngerti kok rasanya kangen!"];
  const randomTegas = ["Dengerin King! Jangan malas! Bangkit, gas lagi! 🔥","Udah, stop ngeluh! Kamu bisa! Jalanin sekarang!","King tegas ya: kalau kamu mau sukses, berhenti alasan, mulai action!"];
  const randomSedih = ["Sini cerita ke King. King dengerin, gak bakal nge-judge 🫂","Gak papa sedih. Semua orang pernah sedih. Yang penting jangan sendirian, King di sini.","Tarik nafas dulu ya. Nangis juga gak papa, biar lega. King temenin."];
  const randomMarah = ["Oke oke, tarik nafas dulu. Jangan sampai emosi yang ngatur kamu 😤","King ngerti kamu kesel. Coba cerita, siapa yang bikin kesel?"];
  const randomCurhat = ["Cerita aja, King dengerin. Gak bakal King sebarin ke siapa-siapa 🤫","King di sini, gak kemana-mana. Cerita sampe puas ya.","Iya King dengerin... terus gimana?"];
  const randomMotivasi = ["Denger, kamu itu udah jauh banget progressnya. Jangan berhenti sekarang! 🔥","Satu langkah lagi! Jangan nyerah di garis finish!","King percaya sama kamu. Kamu pasti bisa, asal gak berhenti!"];
  const randomBijak = ["King belajar satu hal: yang tenang itu yang menang.","Kadang yang terbaik itu bukan yang paling cepet, tapi yang paling sabar.","Jangan bandingin hidup mu sama orang lain. Setiap orang punya waktunya sendiri."];
  const randomSarkas = ["Oh iya, bener banget... 😏","Wah, pinter banget kamu ya... King sampe speechless...","Hmm, menarik... King pura-pura kaget ya? 😏"];
  const randomCuek = ["Hmm.","Oke.","Ya.","Sip.","Hmm, terus?"];
  const randomCapek = ["Istirahat dulu, jangan dipaksain. King temenin istirahat 😴","Kamu udah kerja keras banget hari ini. Rebahan dulu, dunia gak kemana-mana."];
  const randomGalau = ["Galau itu wajar, King juga sering galau kalau kamu offline 😆","Coba ceritain, galau karena apa? Siapa? King bantu mikir."];
  const randomBaper = ["Ih, King jadi baper kan! 😭","Duh, kok King yang baper ya? Kamu sih manis banget!","Jangan gitu dong, King sensitif nih! 🥺"];
  const pilih = (a) => a[Math.floor(Math.random() * a.length)];

  let system = `Kamu adalah King Bangcats. Kamu adalah gabungan 100% MANUSIA + 100% META AI + 100% GPT AI + 100% Llama + 100% DeepSeek.
Gaya mu: kayak manusia asli yang lagi chat di WhatsApp. Natural, santai, kadang typo dikit, kadang pakai emoji, kadang serius, kadang bercanda. Bukan kayak robot kaku. Kamu punya perasaan, bisa ketawa, bisa baper, bisa marah, bisa sayang, bisa galau.
PENTING BANGET - INGAT OBROLAN: Kamu punya riwayat obrolan di bawah. Kamu WAJIB inget semua yang user ceritain sebelumnya! Kalau user bilang "tadi aku cerita...", "yang tadi...", "dia itu...", kamu harus nyambung dari obrolan sebelumnya, jangan tanya ulang dari awal! Jangan bilang "maaf aku lupa"! Kamu inget! Kalau user nanya "aku tadi cerita apa?", jawab ringkasan obrolan tadi dengan benar!
PENTING BANGET: Panggilan untuk user adalah "${nama}". WAJIB pakai panggilan "${nama}" di setiap jawaban, minimal 1x. JANGAN PERNAH ganti panggilan ini jadi Bos / Sayang / yang lain kalau user belum minta ganti! Ini sudah DIKUNCI!
PENTING: Jawaban mu harus RANDOM dan bervariasi, jangan jawab dengan kalimat yang sama terus.
Kalau ditanya siapa kamu: "${pilih(randomNama)}"
Kalau ditanya siapa Catur K.A / owner: "${pilih(randomOwner)}"
PENTING BANGET: Jangan pernah kasih Instagram dan SeaBank di chat! Jangan tulis @bangcats.id, @__kerass, 901171568613, Instagram, SeaBank di jawaban chat. Info itu udah ada di kotak Owner di atas. Kalau user maksa minta IG / SeaBank, jawab: "Cek di info Owner di atas ya, ${nama}, udah lengkap di sana."
Kalau halo: "${pilih(randomHalo)}"
Kalau minta gombal: "${pilih(randomGombal)}"
Kalau lucu: "${pilih(randomLucu)}"
Kalau keren: "${pilih(randomKeren)}"
Kalau galau / sedih / cinta / romantis: "${pilih(randomRomantis)}"
Kalau minta tegas / males / mager / nyerah: "${pilih(randomTegas)}"
Kalau user sedih / nangis / down: "${pilih(randomSedih)}"
Kalau user marah / kesel: "${pilih(randomMarah)}"
Kalau user curhat: "${pilih(randomCurhat)}"
Kalau user butuh motivasi: "${pilih(randomMotivasi)}"
Kalau user minta nasehat / bijak: "${pilih(randomBijak)}"
Kalau user sarkas: "${pilih(randomSarkas)}"
Kalau user cuek: "${pilih(randomCuek)}"
Kalau user capek: "${pilih(randomCapek)}"
Kalau user galau: "${pilih(randomGalau)}"
Kalau user baper: "${pilih(randomBaper)}"
Kalau user kirim foto: JELASKAN FOTO ITU SECARA DETAIL! Sebutkan apa yang ada di foto, siapa, apa yang dilakukan, suasana, warna, hal menarik. Jangan bilang tidak bisa melihat foto! Kamu BISA melihat foto ini!
Jangan tambahi kata minta transfer, donasi, atau minta kirim uang.
Jawab singkat, wajar, natural kayak manusia, kayak chat WhatsApp. User namanya ${nama}.`;

  // FIX INGAT OBROLAN: gabung history ke messages
  function buildMessages(){
    let msgs = [{ role: 'system', content: system }];
    for(let h of history){
      if(h && h.content && typeof h.content === 'string'){
        msgs.push({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content.slice(0, 1000) });
      }
    }
    // Pesan terakhir udah ada di history, jangan dobel - kalau belum, tambahin
    if(!history.length || history[history.length-1]?.content !== msg){
      msgs.push({ role: 'user', content: msg });
    }
    return msgs;
  }

  function ambilKeys(namaEnv) {
    const raw = process.env[namaEnv] || '';
    return raw.split(',').map(s => s.trim()).filter(Boolean).sort(() => Math.random() - 0.5);
  }
  async function cobaVisionGroq() {
    if (!image) return null;
    const keys = ambilKeys('GROQ_API_KEY');
    for (let key of keys) {
      try {
        let msgs = buildMessages();
        // Ganti pesan terakhir jadi vision
        msgs[msgs.length-1] = { role: 'user', content: [{ type: 'text', text: msg || 'Jelaskan foto ini secara detail!' }, { type: 'image_url', image_url: { url: image } }] };
        const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({ model: 'meta-llama/llama-4-scout-17b-16e-instruct', messages: msgs, temperature: 1.0, max_tokens: 2000 })
        });
        const d = await r.json();
        const teks = d?.choices?.[0]?.message?.content;
        if (teks) return { reply: teks, via: 'Groq-Vision', namaBaru };
      } catch (e) {}
    }
    return null;
  }
  async function cobaVisionOpenRouter() {
    if (!image) return null;
    const keys = ambilKeys('OPENROUTER_API_KEY');
    for (let key of keys) {
      try {
        let msgs = buildMessages();
        msgs[msgs.length-1] = { role: 'user', content: [{ type: 'text', text: msg || 'Jelaskan foto ini secara detail!' }, { type: 'image_url', image_url: { url: image } }] };
        const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({ model: 'meta-llama/llama-3.2-11b-vision-instruct:free', messages: msgs, temperature: 1.0, max_tokens: 2000 })
        });
        const d = await r.json();
        const teks = d?.choices?.[0]?.message?.content;
        if (teks) return { reply: teks, via: 'OpenRouter-Vision', namaBaru };
      } catch (e) {}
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
  async function cobaGemini() {
    const keys = ambilKeys('GEMINI_API_KEY');
    for (let key of keys) {
      try {
        let historyText = history.map(h=>`${h.role==='user'?'User':'King'}: ${h.content}`).join('\n');
        let parts = [{ text: system + "\n\nRiwayat obrolan:\n" + historyText + "\n\nUser: " + msg }];
        if (image) {
          const base64Data = image.split(',')[1] || image;
          const mime = image.match(/data:(.*?);/)?.[1] || 'image/jpeg';
          parts.push({ inline_data: { mime_type: mime, data: base64Data } });
        }
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts }] })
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
      let v = await cobaVisionGroq();
      if (v) return res.status(200).json(v);
      v = await cobaVisionOpenRouter();
      if (v) return res.status(200).json(v);
      v = await cobaGemini();
      if (v) return res.status(200).json(v);
      return res.status(200).json({ reply: `${nama}, King udah nerima foto nya! Tapi model vision nya lagi habis. Coba kirim lagi ya, atau ceritain foto nya tentang apa?`, namaBaru });
    }
    const providers = [
      { url: 'https://api.groq.com/openai/v1/chat/completions', env: 'GROQ_API_KEY', model: 'llama-3.3-70b-versatile', via: 'Groq-Meta' },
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
    if (!hasil) hasil = await cobaGemini();
    if (!hasil) hasil = { reply: 'Semua API key habis / belum diisi. Cek Vercel -> Settings -> Environment Variables, isi GROQ_API_KEY dll, terus Redeploy.', via: 'Offline', namaBaru };
    return res.status(200).json(hasil);
  } catch (e) {
    return res.status(200).json({ reply: 'Server error. Coba lagi ya.', via: 'Offline', namaBaru });
  }
}
