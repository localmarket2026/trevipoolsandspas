/**
 * Vercel Serverless Function: /api/calgary-lead
 * Receives Calgary Quote, Contact, and Service Request form submissions
 * and emails them via Resend directly to jesse@trevicalgary.ca (or CALGARY_TO_EMAIL).
 *
 * Required Vercel Environment Variable:
 *   RESEND_API_KEY       - Your Resend API key (from https://resend.com/api-keys)
 *
 * Optional Vercel Environment Variables:
 *   CALGARY_TO_EMAIL     - Recipient inbox (defaults to jesse@trevicalgary.ca)
 *   CALGARY_FROM_EMAIL   - Verified sender address (defaults to Trevi Pools & Spas Calgary <onboarding@resend.dev>)
 *   CALGARY_WEBHOOK_URL  - Optional CRM / Zapier / Make webhook URL to mirror submissions
 */

const DEFAULT_TO_EMAIL = 'jesse@trevicalgary.ca';
const DEFAULT_FROM_EMAIL = 'Trevi Pools & Spas Calgary <onboarding@resend.dev>';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanField(val, maxLen = 500) {
  return String(val == null ? '' : val).trim().slice(0, maxLen);
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: 'Invalid JSON payload.' });
    }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ ok: false, error: 'Missing request payload.' });
  }

  // Honeypot anti-spam check: silently accept automated bot submissions
  if (cleanField(body.website, 100) !== '') {
    return res.status(200).json({ ok: true, message: 'Received.' });
  }

  const firstName = cleanField(body.firstName, 100);
  const lastName = cleanField(body.lastName, 100);
  const fullName = [firstName, lastName].filter(Boolean).join(' ');
  const email = cleanField(body.email, 200);
  const phone = cleanField(body.phone, 60);
  const address = cleanField(body.address, 200);
  const city = cleanField(body.city, 120) || 'Calgary, AB';
  const reason = cleanField(body.reason, 160) || 'General Inquiry';
  const yardAccess = cleanField(body.yardAccess, 120);
  const promoCode = cleanField(body.promoCode, 80);
  const message = cleanField(body.message, 3000);
  const formType = cleanField(body.formType, 60) || 'quote';
  const sourcePage = cleanField(body.sourcePage, 250) || '/';
  const consent = body.consent !== false;

  if (!firstName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      ok: false,
      error: 'Please enter your first name and a valid email address.'
    });
  }

  if (!consent) {
    return res.status(400).json({
      ok: false,
      error: 'Please confirm contact consent before submitting.'
    });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.CALGARY_TO_EMAIL || DEFAULT_TO_EMAIL;
  const fromEmail = process.env.CALGARY_FROM_EMAIL || DEFAULT_FROM_EMAIL;
  const webhookUrl = process.env.CALGARY_WEBHOOK_URL || '';

  if (!resendApiKey && !webhookUrl) {
    console.error('Calgary lead handler missing RESEND_API_KEY and CALGARY_WEBHOOK_URL');
    return res.status(503).json({
      ok: false,
      error: 'Online email delivery is being finalized. Please call Calgary directly at (403) 698-8485.'
    });
  }

  const isService = formType === 'service' || /service|repair|opening|closing|liner|maintenance/i.test(reason);
  const formLabel = isService
    ? 'Calgary Service Request'
    : formType === 'contact'
      ? 'Calgary Contact Inquiry'
      : 'Calgary Quote Request';

  const subject = `[Trevi ${formLabel}] ${reason} - ${fullName} (${city})`;

  const timestamp = new Intl.DateTimeFormat('en-CA', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/Edmonton'
  }).format(new Date());

  const rows = [
    ['Lead Type', formLabel],
    ['Customer Name', fullName],
    ['Email', email],
    ['Phone', phone || 'Not provided'],
    ['City / Community', city],
    address ? ['Street Address', address] : null,
    ['Request / Interest', reason],
    yardAccess ? ['Backyard Access', yardAccess] : null,
    promoCode ? ['Promo Code', promoCode] : null,
    ['Submitted From', sourcePage],
    ['Timestamp (MT)', timestamp]
  ].filter(Boolean);

  const tableRowsHtml = rows
    .map(([label, val]) => {
      let formatted = escapeHtml(val);
      if (label === 'Email') {
        formatted = `<a href="mailto:${escapeHtml(val)}" style="color:#0077b6;">${escapeHtml(val)}</a>`;
      } else if (label === 'Phone' && phone) {
        const digits = phone.replace(/[^\d+]/g, '');
        formatted = `<a href="tel:${escapeHtml(digits)}" style="color:#0077b6;">${escapeHtml(val)}</a>`;
      }
      return `<tr>
        <td style="padding:10px 14px;border-bottom:1px solid #e5ebf1;font-weight:600;color:#102a43;width:180px;vertical-align:top;">${escapeHtml(label)}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #e5ebf1;color:#334e68;vertical-align:top;">${formatted}</td>
      </tr>`;
    })
    .join('');

  const htmlBody = `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9e2ec;border-radius:10px;overflow:hidden;">
      <div style="background:#082032;color:#ffffff;padding:22px 24px;">
        <div style="font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#62c3f5;font-weight:700;">Trevi Pools &amp; Spas Calgary</div>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:600;">New ${escapeHtml(formLabel)}</h1>
      </div>
      <div style="padding:20px 24px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;">
          ${tableRowsHtml}
        </table>
        ${
          message
            ? `<div style="margin-top:20px;padding:16px;background:#f7f9fc;border-left:4px solid #0077b6;border-radius:4px;">
                 <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#102a43;margin-bottom:6px;">Customer Notes / Project Details</div>
                 <div style="font-size:14px;line-height:1.6;color:#243b53;white-space:pre-wrap;">${escapeHtml(message)}</div>
               </div>`
            : ''
        }
        <p style="margin:22px 0 0;font-size:12px;color:#627d98;">Reply directly to this email to respond to ${escapeHtml(fullName)} (${escapeHtml(email)}).</p>
      </div>
    </div>
  `.trim();

  const textBody = [
    `NEW ${formLabel.toUpperCase()} - TREVI POOLS & SPAS CALGARY`,
    '------------------------------------------------------------',
    ...rows.map(([label, val]) => `${label}: ${val}`),
    '',
    'Customer Notes / Project Details:',
    message || '(None provided)'
  ].join('\n');

  const deliveries = [];

  if (resendApiKey) {
    deliveries.push(
      fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: fromEmail,
          to: toEmail.split(',').map((s) => s.trim()).filter(Boolean),
          reply_to: email,
          subject,
          html: htmlBody,
          text: textBody
        })
      }).then(async (r) => {
        if (!r.ok) {
          const errTxt = await r.text().catch(() => '');
          throw new Error(`Resend HTTP ${r.status}: ${errTxt}`);
        }
        return r.json();
      })
    );
  }

  if (webhookUrl) {
    deliveries.push(
      fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branch: 'Calgary, AB',
          formType,
          formLabel,
          firstName,
          lastName,
          email,
          phone,
          address,
          city,
          province: 'AB',
          reason,
          yardAccess,
          promoCode,
          message,
          sourcePage,
          timestamp
        })
      }).then((r) => {
        if (!r.ok) throw new Error(`Webhook HTTP ${r.status}`);
      })
    );
  }

  try {
    await Promise.all(deliveries);
    return res.status(200).json({
      ok: true,
      message: `Thank you, ${firstName}. Your ${formLabel.toLowerCase()} has been sent to our Calgary team.`
    });
  } catch (err) {
    console.error('Calgary lead delivery error:', err);
    return res.status(502).json({
      ok: false,
      error: 'Unable to send your request online right now. Please call Calgary directly at (403) 698-8485.'
    });
  }
};
