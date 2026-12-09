export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ reply: 'Method salah' });
  try {
    const { msg, nama, image, history } = req.body || {};
    const userMsg = (msg || '').toString();
    const namaUser = nama || 'Bos';
    const historyArr = Array.isArray(history) ? history.slice(-10) : [];
    let hasImage = !!image;
    let lastMsgContent = userMsg || 'Jelaskan foto ini!';

    if (hasImage && process.env.GEMINI_API_KEY) {
      try {
        const base64 = image.split(',')[1] || image;
        const mime = image.includes('data:') ? image.split(';')[0].split(':')[1] : 'image/jpeg';
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `Kamu King AI, panggil user ${namaUser}. Jelaskan foto ini dengan detail, gaul, Jawa campur Indonesia. Pertanyaan user: ${lastMsgContent}` }, { inlineData: { mimeType: mime, data: base64 } }] }] })
        });
        const geminiData = await geminiRes.json();
        const reply = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return res.status(200).json({ reply });
        console.log('Gemini error:', JSON.stringify(geminiData).slice(0,500));
      } catch (e) { console.log('Gemini foto gagal', e.message); }
    }

    if (process.env.OPENROUTER_API_KEY && hasImage) {
      try {
        const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'google/gemini-flash-1.5', messages: [{ role: 'user', content: [{ type: 'text', text: lastMsgContent }, { type: 'image_url', image_url: { url: image } }] }], max_tokens: 1000 })
        });
        const orData = await orRes.json();
        const reply = orData?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply });
      } catch (e) { console.log('OpenRouter gagal', e.message); }
    }

    if (process.env.GROQ_API_KEY && !hasImage) {
      try {
        const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: 'llama-3.3-70b-versatile', messages: [{ role: 'system', content: `Kamu King AI, panggil user ${namaUser}, gaul Jawa.` }, ...historyArr, { role: 'user', content: userMsg }], temperature: 0.7, max_tokens: 1000 })
        });
        const groqData = await groqRes.json();
        const reply = groqData?.choices?.[0]?.message?.content;
        if (reply) return res.status(200).json({ reply });
      } catch (e) {}
    }

    if (process.env.GEMINI_API_KEY && !hasImage) {
      try {
        const geminiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `Kamu King AI, panggil user ${namaUser}. Jawab gaul Jawa. User: ${userMsg}` }] }] })
        });
        const geminiData = await geminiRes.json();
        const reply = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) return res.status(200).json({ reply });
      } catch (e) {}
    }

    return res.status(200).json({ reply: `Waduh ${namaUser}, King gagal moco foto / bales. Coba kirim foto sing lebih cilik ya, atau ketik ulang!` });
  } catch (err) {
    return res.status(500).json({ reply: 'Error server, coba lagi Bos!' });
  }
}
