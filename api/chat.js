export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method salah' });
  try {
    const { msg, nama, image, history } = req.body || {};
    const userMsg = (msg || '').toString();
    const namaUser = nama || 'Bos';
    const historyArr = Array.isArray(history) ? history.slice(-10) : [];

    // Siapkan history untuk AI
    let messages = [
      { role: 'system', content: `Kamu adalah King AI, asisten gaul Jawa, santai, lucu, panggil user dengan sebutan ${namaUser}. Jawab singkat, jelas, pakai bahasa gaul Jawa campur Indonesia. Kalau user kirim foto, jelaskan isi fotonya dengan detail.` },
      ...historyArr,
      { role: 'user', content: userMsg || 'Jelaskan foto ini!' }
    ];

    // Kalau ada foto, tambahkan ke pesan terakhir untuk model vision
    let hasImage = !!image;
    let lastMsgContent = userMsg || 'Jelaskan foto ini!';

    // 1. COBA GEMINI DULU KALAU ADA FOTO (paling jago baca foto)
    if (hasImage && process.env.GEMINI_API_KEY) {
      try {
        const base64 = image.split(',')[1] || image;
        const mime = image.includes('data:') ? image.split(';')[0].split(':')[1] : 'image/jpeg';
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `Kamu King AI, panggil user ${namaUser}. Jelaskan foto ini dengan detail, gaul, Jawa campur Indonesia. Pertanyaan user: ${lastMsgContent}` }, { inlineData: { mimeType: mime, data: base64 } }] }]
          })
        });
        const geminiData = await geminiRes.json();
        const reply = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return res.status(200).json({ reply });
      } catch (e) { console.log('Gemini foto gagal', e.message); }
    }

    // 2. COBA GROQ (teks saja)
    if (process.env.GROQ_API_KEY && !hasImage) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: messages, temperature: 0.7, max_tokens: 1000 })
        });
        const groqData = await groqRes.json();
        const reply = groqData?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply });
      } catch (e) { console.log('Groq gagal', e.message); }
    }

    // 3. COBA OPENROUTER (bisa foto juga)
    if (process.env.OPENROUTER_API_KEY) {
      try {
        let orMessages = [...messages];
        if (hasImage) {
          orMessages[orMessages.length - 1] = { role: 'user', content: [{ type: 'text', text: lastMsgContent }, { type: 'image_url', image_url: { url: image } }] };
        }
        const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: hasImage ? 'google/gemini-2.0-flash-001' : 'meta-llama/llama-3.1-8b-instruct', messages: orMessages, max_tokens: 1000 })
        });
        const orData = await orRes.json();
        const reply = orData?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply });
      } catch (e) { console.log('OpenRouter gagal', e.message); }
    }

    // 4. COBA GEMINI TEKS (kalau gak ada foto)
    if (process.env.GEMINI_API_KEY && !hasImage) {
      try {
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `Kamu King AI, panggil user ${namaUser}. Jawab gaul Jawa. Chat: ${historyArr.map(h=>h.role+': '+h.content).join('\n')}\nUser: ${userMsg}` }] }] })
        });
        const geminiData = await geminiRes.json();
        const reply = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return res.status(200).json({ reply });
      } catch (e) { console.log('Gemini teks gagal', e.message); }
    }

    return res.status(200).json({ reply: `Waduh ${namaUser}, King gagal moco foto / bales. Coba kirim foto sing lebih cilik ya, atau ketik ulang!` });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ reply: 'Error server, coba lagi Bos!' });
  }
}
