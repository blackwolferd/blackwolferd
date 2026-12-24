// Visitors' ideas and votes go to Azeem on Telegram. Needs TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel.
// Without them this answers "closed" and the page offers email instead. Nothing is stored here.
const IDEAS = ['Aasra', 'Hienar', 'Note-maker'], PER_HOUR = 6, ALL_PER_DAY = 200;
const seen = new Map(); let all = { day: 0, n: 0 };
const allowed = (ip, now) => {
  const day = Math.floor(now / 864e5);
  if (all.day !== day) { all = { day, n: 0 }; seen.clear(); }
  if (seen.size > 5000) seen.clear();
  const t = (seen.get(ip) || []).filter(x => now - x < 36e5);
  if (t.length >= PER_HOUR || all.n >= ALL_PER_DAY) return false;
  t.push(now); all.n++; seen.set(ip, t);
  return true;
};
const sameSite = req => { try { return new URL(req.headers.origin).host === req.headers.host; } catch { return false; } };

module.exports = async (req, res) => {
  const say = (code, body) => res.status(code).json(body);
  res.setHeader('Cache-Control', 'no-store');
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID, open = !!(token && chat);
  if (req.method === 'GET') return say(200, { open });
  if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return say(405, { error: 'POST only' }); }
  if (!sameSite(req)) return say(403, { error: 'Not allowed' });
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return say(415, { error: 'JSON only' });
  if (Number(req.headers['content-length'] || 0) > 2500) return say(413, { error: 'Too long' });
  if (!open) return say(503, { error: 'Closed' });
  let b; try { b = req.body; } catch { return say(400, { error: 'Bad request' }); }
  let text;
  if (b && IDEAS.includes(b.vote)) text = 'Portfolio vote: ' + b.vote;
  else if (b && typeof b.idea === 'string' && b.idea.trim().length >= 4) text = 'Portfolio idea from a visitor:\n' + b.idea.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 300);
  else return say(400, { error: 'Bad request' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (!allowed(ip, Date.now())) { res.setHeader('Retry-After', '3600'); return say(429, { error: 'Too many' }); }
  try {
    const r = await fetch('https://api.telegram.org/bot' + token + '/sendMessage', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ chat_id: chat, text, link_preview_options: { is_disabled: true } })
    });
    console.log(JSON.stringify({ at: 'idea', status: r.status }));
    return r.ok ? say(200, { ok: true }) : say(502, { error: 'Not sent' });
  } catch { return say(504, { error: 'Not sent' }); }
};
