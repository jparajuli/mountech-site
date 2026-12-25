// The contact form. MounTech's own mail function first; a form service only if that is unavailable.
import { MAIL, isAcademy } from '../site.js';

const json = async r => { try { return await r.json(); } catch { return {}; } };
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
const sent = async r => r.ok && String((await json(r.clone())).success) === 'true';

async function send(d) {
  const academy = isAcademy(d.topic), subject = `Website enquiry: ${d.topic}, ${d.name}`;
  let r;
  try {
    r = await post('/api/send', { inbox: academy ? 'academy' : 'main', subject, reply_to: d.email, _honey: '',
      fields: { Name: d.name, Email: d.email, Organisation: d.organisation || '—', Phone: d.phone || '—', Topic: d.topic, Message: d.message, Page: location.pathname } });
    if (await sent(r)) return;
  } catch { r = null; }
  if (r && ![404, 405, 500, 501, 502, 503].includes(r.status)) throw new Error((await json(r)).message || `HTTP ${r.status}`);
  // FormSubmit is only activated for the main inbox, so Academy mail goes there with a copy to the Academy.
  const body = { ...d, page: location.pathname, _subject: (academy ? '[Academy] ' : '') + subject, _template: 'table', _captcha: 'false' };
  const url = `https://formsubmit.co/ajax/${MAIL.main}`;
  if (academy) {
    body.forward_to = MAIL.academy;
    try { if (await sent(await post(url, { ...body, _cc: MAIL.academy }))) return; } catch {}
  }
  r = await post(url, body);
  if (!await sent(r)) throw new Error((await json(r)).message || `HTTP ${r.status}`);
}

for (const form of document.querySelectorAll('[data-contact]')) {
  const msg = form.querySelector('[data-msg]'), button = form.querySelector('button');
  const inbox = () => (isAcademy(form.elements.topic.value) ? MAIL.academy : MAIL.main);
  const route = () => { form.querySelector('[data-to]').textContent = inbox(); };
  form.addEventListener('change', route);
  route(); // the browser may have kept a choice from an earlier visit
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (d._honey) return;
    delete d._honey;
    msg.className = 'form-msg'; msg.textContent = 'Sending your message…';
    button.disabled = true;
    try {
      await send(d);
      msg.classList.add('ok');
      msg.textContent = `Thank you, ${d.name.split(' ')[0]}. Your message was sent to ${inbox()}. We reply within one working day.`;
      form.reset(); route();
    } catch (err) {
      console.error('Contact form:', err);
      const a = document.createElement('a');
      a.textContent = 'Open it in your email app';
      a.href = `mailto:${inbox()}?subject=${encodeURIComponent(`Website enquiry: ${d.topic}`)}&body=${encodeURIComponent(`${d.message}\n\n${d.name}\n${d.organisation}\n${d.phone}`)}`;
      msg.classList.add('bad');
      msg.replaceChildren(`Your message wasn’t sent. Your text is still here. Please email ${inbox()} instead. `, a);
    } finally { button.disabled = false; }
  });
}
