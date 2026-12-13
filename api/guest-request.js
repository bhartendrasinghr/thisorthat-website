// Guest requests from be-a-guest.html: people asking to come on the show.
// Many come from a PR agency or the guest's team rather than the guest, so a
// request records who filled it in (mode: self or behalf), who they are, and
// whether the guest has agreed. The reply contact is always the person who wrote.
//
// Kept apart from api/lead.js and api/message.js on purpose. A lead wants an
// adviser, a message is somebody writing in, and a guest request is a pitch to
// be screened. Each has its own shape, and mixing them would muddle the CSVs.
//
// Runs on what the site already has: the private Blob store (BLOB_READ_WRITE_TOKEN)
// and the same Resend setup the lead and message forms use (RESEND_API_KEY,
// LEAD_EMAIL_TO, LEADS_KEY). Nothing new to configure.
//
// POST: stores the request, then emails it. Storing comes first so a request
//       survives Resend having a bad day.
// GET ?key=<LEADS_KEY>: every request so far, newest first, as a table.
//       Add &format=csv for a spreadsheet or &format=json for raw data.
import { put, list } from '@vercel/blob';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
const isEmail = (s) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s);
// Only http(s) links are kept, so a pasted javascript: URL can never become a
// clickable link in the inbox or the admin table.
const safeLink = (s) => (/^https?:\/\/\S+$/i.test(s) ? s : '');
const agreedText = (g) => g.mode !== 'behalf' ? '' : g.guest_agreed === 'yes' ? 'Yes' : g.guest_agreed === 'not_yet' ? 'Not yet' : '';
const roleLine = (g) => [g.role, g.company].filter(Boolean).join(', ');

function toCsv(rows) {
  const cell = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const head = ['When (UTC)', 'Guest', 'Role', 'Company', 'Profile', 'Topic', 'Why it matters to listeners', 'Past talk or interview',
    'Sent by', 'Sender name', 'Sender agency or company', 'Relation to guest', 'Guest agreed', 'Reply email', 'Reply phone', 'Status'];
  const body = rows.map(g => [
    (g.at || '').replace('T', ' ').slice(0, 19),
    g.name, g.role, g.company, g.profile, g.topic, g.why, g.link,
    g.mode === 'behalf' ? 'On behalf of guest' : 'Guest',
    g.rep_name, g.rep_org, g.rep_relation, agreedText(g),
    g.email, g.phone, 'New'
  ].map(cell).join(','));
  // BOM so Excel and Numbers keep rupee signs and Devanagari intact
  return '﻿' + [head.map(cell).join(','), ...body].join('\r\n');
}

async function allRequests() {
  const { blobs } = await list({ prefix: 'guest-requests/', limit: 1000 });
  blobs.sort((a, b) => (a.pathname < b.pathname ? 1 : -1)); // newest first
  const out = [];
  for (const b of blobs) {
    try {
      let r = await fetch(b.downloadUrl || b.url);
      if (!r.ok) r = await fetch(b.url, { headers: { authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}` } });
      if (r.ok) out.push(await r.json());
    } catch (e) { /* skip unreadable blob */ }
  }
  return out;
}

async function emailRequest(g) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.LEAD_EMAIL_TO;
  if (!key || !to) return { sent: false, why: 'not configured' };

  const row = (k, v) => v ? `<tr><td style="padding:6px 14px 6px 0;color:#7A7368;white-space:nowrap;vertical-align:top">${k}</td><td style="padding:6px 0;color:#1A1813"><strong>${v}</strong></td></tr>` : '';
  const html = `<div style="font-family:-apple-system,system-ui,sans-serif;max-width:560px">
    <p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8F6600;font-weight:800;margin:0 0 6px">New guest request</p>
    <h2 style="font-size:22px;margin:0 0 4px;color:#1A1813">${esc(g.name)}</h2>
    <p style="font-size:14px;color:#57534A;margin:0 0 16px">${esc(roleLine(g))}</p>
    <table style="font-size:14px;border-collapse:collapse">
      ${row('Topic', esc(g.topic))}
      ${row('Profile', g.profile ? `<a href="${esc(g.profile)}" style="color:#0249B1">${esc(g.profile)}</a>` : '')}
      ${row('Past talk', g.link ? `<a href="${esc(g.link)}" style="color:#0249B1">${esc(g.link)}</a>` : '')}
      ${row('Sent by', g.mode === 'behalf' ? esc([g.rep_name, g.rep_org].filter(Boolean).join(', ')) + (g.rep_relation ? ' (' + esc(g.rep_relation) + ')' : '') : 'The guest')}
      ${row('Guest agreed', esc(agreedText(g)))}
      ${row('Reply to', `<a href="mailto:${esc(g.email)}" style="color:#0249B1">${esc(g.email)}</a>`)}
      ${row('Phone', esc(g.phone))}
    </table>
    <p style="font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#7A7368;font-weight:800;margin:20px 0 6px">Why listeners would care</p>
    <div style="background:#F6F4EE;border-left:4px solid #FFC21F;padding:14px 16px;font-size:15px;line-height:1.6;color:#2C2A23;white-space:pre-wrap">${esc(g.why)}</div>
    <p style="font-size:13px;color:#57534A;margin-top:22px;padding-top:16px;border-top:1px solid #E1DDD1">
      Hit reply and it goes straight to ${g.mode === 'behalf' ? 'the person who sent it' : 'them'}.</p>
    <p style="font-size:12px;color:#9A9284;margin-top:10px">${esc(g.at)} UTC &middot; from /${esc(g.page)}</p>
  </div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: process.env.LEAD_EMAIL_FROM || 'ThisOrThat <onboarding@resend.dev>',
        to: to.split(',').map(x => x.trim()).filter(Boolean),
        reply_to: g.email,
        subject: `Guest request: ${g.name}, ${g.topic}${g.mode === 'behalf' && g.rep_org ? ' (via ' + g.rep_org + ')' : ''}`.slice(0, 200),
        html
      })
    });
    if (!r.ok) {
      console.error('guest request email failed', r.status, (await r.text()).slice(0, 300));
      return { sent: false, why: 'upstream' };
    }
    return { sent: true };
  } catch (e) {
    console.error('guest request email threw', e);
    return { sent: false, why: 'threw' };
  }
}

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const b = req.body || {};
    // honeypot: bots fill every field, humans never see this one
    if (b.website) return res.status(200).json({ ok: true });

    const behalf = b.mode === 'behalf';
    const g = {
      at: new Date().toISOString(),
      mode: behalf ? 'behalf' : 'self',
      name: clip(b.name, 120),
      role: clip(b.role, 120),
      company: clip(b.company, 120),
      profile: safeLink(clip(b.profile, 500)),
      link: safeLink(clip(b.link, 500)),
      topic: clip(b.topic, 200),
      why: clip(b.why, 3000),
      rep_name: behalf ? clip(b.rep_name, 120) : '',
      rep_org: behalf ? clip(b.rep_org, 120) : '',
      rep_relation: behalf ? clip(b.rep_relation, 120) : '',
      guest_agreed: behalf && ['yes', 'not_yet'].includes(b.guest_agreed) ? b.guest_agreed : '',
      email: clip(b.email, 160),
      phone: clip(b.phone, 30),
      page: clip(b.page, 60) || 'be-a-guest',
      ua: clip(req.headers['user-agent'], 200)
    };

    if (!g.name) return res.status(400).json({ ok: false, error: 'name' });
    if (!g.role) return res.status(400).json({ ok: false, error: 'role' });
    if (!g.company) return res.status(400).json({ ok: false, error: 'company' });
    if (behalf && (!g.rep_name || !g.rep_org || !g.rep_relation)) return res.status(400).json({ ok: false, error: 'about_you' });
    if (behalf && !g.guest_agreed) return res.status(400).json({ ok: false, error: 'agreed' });
    if (!isEmail(g.email)) return res.status(400).json({ ok: false, error: 'email' });
    if (!g.topic) return res.status(400).json({ ok: false, error: 'topic' });
    if (g.why.length < 20) return res.status(400).json({ ok: false, error: 'why' });

    let stored = false;
    try {
      const stamp = g.at.replace(/[:.]/g, '-');
      await put(`guest-requests/${stamp}.json`, JSON.stringify(g, null, 2), {
        access: 'private',
        contentType: 'application/json'
      });
      stored = true;
    } catch (e) {
      console.error('guest request store failed, still trying to send', e);
    }

    const mail = await emailRequest(g);
    // Either one is enough: the request is either in the store or in the inbox.
    if (!stored && !mail.sent) return res.status(502).json({ ok: false, error: 'save' });
    return res.status(200).json({ ok: true, emailed: mail.sent });
  }

  if (req.method === 'GET') {
    const key = req.query.key || '';
    if (!process.env.LEADS_KEY || key !== process.env.LEADS_KEY) {
      return res.status(404).send('Not found');
    }
    try {
      const rows = await allRequests();
      if (req.query.format === 'json') return res.status(200).json({ count: rows.length, requests: rows });
      if (req.query.format === 'csv') {
        const stamp = new Date().toISOString().slice(0, 10);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="thisorthat-guest-requests-${stamp}.csv"`);
        res.setHeader('X-Robots-Tag', 'noindex');
        return res.status(200).send(toCsv(rows));
      }
      const trs = rows.map(g => `
        <tr>
          <td>${esc((g.at || '').replace('T', ' ').slice(0, 16))}</td>
          <td><strong>${esc(g.name)}</strong><br><span style="color:#57534A">${esc(roleLine(g))}</span>${g.profile ? `<br><a href="${esc(g.profile)}" rel="noopener noreferrer" target="_blank">profile</a>` : ''}</td>
          <td>${g.mode === 'behalf' ? esc([g.rep_name, g.rep_org].filter(Boolean).join(', ')) + '<br><span style="color:#57534A">' + esc(g.rep_relation) + ', guest agreed: ' + esc(agreedText(g)) + '</span>' : 'The guest'}</td>
          <td>${esc(g.email)}${g.phone ? '<br>' + esc(g.phone) : ''}</td>
          <td><strong>${esc(g.topic)}</strong></td>
          <td style="max-width:360px">${esc(g.why)}</td>
          <td>${g.link ? `<a href="${esc(g.link)}" rel="noopener noreferrer" target="_blank">link</a>` : ''}</td>
        </tr>`).join('');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('X-Robots-Tag', 'noindex');
      return res.status(200).send(`<!doctype html><html><head><meta charset="utf-8"><title>Guest requests (${rows.length})</title>
        <meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1">
        <style>body{font-family:-apple-system,system-ui,sans-serif;margin:24px;color:#1A1813;background:#FCFBF8}
        h1{font-size:20px} table{border-collapse:collapse;width:100%;font-size:13px}
        th,td{border-bottom:1px solid #E1DDD1;padding:8px 10px;text-align:left;vertical-align:top}
        th{background:#F6F4EE;position:sticky;top:0} a{color:#0249B1}</style></head>
        <body><h1>Guest requests &middot; ${rows.length}</h1>
        <p style="margin:-6px 0 18px">
          <a href="?key=${encodeURIComponent(key)}&amp;format=csv" style="display:inline-block;background:#1A1813;color:#FCFBF8;font-weight:700;font-size:13px;padding:9px 16px;border-radius:99px;text-decoration:none">Download CSV</a>
          <a href="?key=${encodeURIComponent(key)}&amp;format=json" style="margin-left:10px;font-size:13px;color:#57534A">or JSON</a>
        </p>
        <table><tr><th>When (UTC)</th><th>Guest</th><th>Sent by</th><th>Reply to</th><th>Topic</th><th>Why listeners would care</th><th>Past talk</th></tr>${trs}</table>
        </body></html>`);
    } catch (err) {
      console.error('guest request list failed:', err);
      return res.status(500).send('Error listing guest requests');
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'method' });
}
