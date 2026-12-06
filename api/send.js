// Sends website form messages (contact, enrolment, newsletter) from MounTech's own Gmail.
// Needs two Vercel environment variables: GMAIL_USER and GMAIL_APP_PASSWORD.
// It only ever sends to the two fixed MounTech inboxes below, so it cannot be used as an open relay.
const nodemailer = require('nodemailer');

const INBOX = {
  main: 'mountechsolutions@gmail.com',
  academy: 'aimldsn@gmail.com',
};
const MAX = 4000; // max characters per field
const recent = new Map(); // light per-instance rate limit: ip -> [timestamps]

function clean(v) {
  return String(v == null ? '' : v).replace(/\r/g, '').slice(0, MAX).trim();
}
function esc(s) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, configured: !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) });
  }
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Method not allowed' });

  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return res.status(503).json({ success: false, message: 'Email sending is not configured yet' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
  body = body || {};

  // honeypot: bots fill hidden fields
  if (body._honey) return res.status(200).json({ success: true });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  const now = Date.now(), list = (recent.get(ip) || []).filter(t => now - t < 10 * 60 * 1000);
  if (list.length >= 8) return res.status(429).json({ success: false, message: 'Too many messages, please try again later' });
  list.push(now); recent.set(ip, list);

  const to = INBOX[body.inbox] || INBOX.main;
  const subject = clean(body.subject).replace(/\n/g, ' ').slice(0, 180) || 'Website message';
  const replyTo = clean(body.reply_to);
  const fields = body.fields && typeof body.fields === 'object' ? body.fields : {};
  const rows = Object.entries(fields).slice(0, 30).map(([k, v]) => [clean(k).slice(0, 60), clean(v)]).filter(([k]) => k);
  if (!rows.length) return res.status(400).json({ success: false, message: 'Empty message' });

  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + '\n\n— Sent from the MounTech Solution website';
  const html = '<table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">' +
    rows.map(([k, v]) => `<tr><td style="padding:6px 12px;border:1px solid #ddd;background:#f5f8fa;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="padding:6px 12px;border:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`).join('') +
    '</table><p style="font-family:Arial,sans-serif;font-size:12px;color:#888">Sent from the MounTech Solution website</p>';

  try {
    const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } });
    await transporter.sendMail({
      from: `"MounTech Website" <${user}>`,
      to,
      replyTo: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo) ? replyTo : undefined,
      subject,
      text,
      html,
    });
    return res.status(200).json({ success: true, message: 'Sent' });
  } catch (err) {
    console.error('send failed:', err && err.message);
    return res.status(502).json({ success: false, message: 'The mail server rejected the message' });
  }
};
