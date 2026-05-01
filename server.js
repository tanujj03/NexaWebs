require('dotenv').config();

const express    = require('express');
const nodemailer = require('nodemailer');
const cors       = require('cors');
const path       = require('path');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ── Middleware ── */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Serve the static website from the same folder */
app.use(express.static(path.join(__dirname)));

/* ── Nodemailer transporter (Gmail SMTP — explicit host so spaces in App Password are safe) ── */
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,           // SSL on port 465
  auth: {
    user: process.env.GMAIL_USER,
    pass: (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, ''), // strip any spaces from App Password
  },
});

/* ── POST /api/contact ── */
app.post('/api/contact', async (req, res) => {
  const { name, email, phone, project_type, budget, message } = req.body;

  /* Basic server-side validation */
  if (!name || !email || !message) {
    return res.status(400).json({ success: false, error: 'Name, email and message are required.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
  }

  const mailOptions = {
    from:    `"NexaWebs Enquiry" <${process.env.GMAIL_USER}>`,
    to:       process.env.GMAIL_USER,   // your inbox: theroyals0310@gmail.com
    replyTo:  email,                    // reply goes directly to the client
    subject: `New Project Enquiry — ${name} | NexaWebs`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <style>
    body        { margin:0; padding:0; background:#f4f4f4; font-family:'Segoe UI',Arial,sans-serif; }
    .wrapper    { max-width:620px; margin:32px auto; background:#0a0a0a; border-radius:16px; overflow:hidden; }
    .header     { background:linear-gradient(135deg,#1a1a1a,#222); padding:36px 40px; border-bottom:1px solid #2a2a2a; }
    .logo       { font-size:1.5rem; font-weight:700; letter-spacing:1px; color:#fff; }
    .logo span  { color:#c9a84c; }
    .badge      { display:inline-block; margin-top:10px; background:rgba(201,168,76,0.15); border:1px solid rgba(201,168,76,0.3); color:#c9a84c; font-size:.72rem; font-weight:700; letter-spacing:2px; text-transform:uppercase; padding:4px 14px; border-radius:50px; }
    .body       { padding:36px 40px; }
    .greeting   { font-size:1.1rem; color:#fff; margin-bottom:6px; }
    .sub        { font-size:.875rem; color:rgba(255,255,255,0.5); margin-bottom:28px; }
    .field      { margin-bottom:20px; }
    .label      { font-size:.7rem; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#c9a84c; margin-bottom:6px; }
    .value      { font-size:.95rem; color:#e0e0e0; line-height:1.6; background:#1a1a1a; border:1px solid #2a2a2a; border-radius:8px; padding:12px 16px; }
    .message    { white-space:pre-wrap; }
    .divider    { height:1px; background:#2a2a2a; margin:28px 0; }
    .cta        { text-align:center; margin-top:28px; }
    .cta a      { display:inline-block; background:linear-gradient(135deg,#a07830,#c9a84c); color:#000; font-weight:700; font-size:.9rem; padding:14px 32px; border-radius:50px; text-decoration:none; letter-spacing:.5px; }
    .footer     { background:#111; padding:20px 40px; text-align:center; font-size:.75rem; color:rgba(255,255,255,0.25); }
    .footer a   { color:#c9a84c; text-decoration:none; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div class="logo">Nexa<span>Webs</span></div>
      <div class="badge">New Project Enquiry</div>
    </div>
    <div class="body">
      <p class="greeting">You have a new enquiry 🎉</p>
      <p class="sub">Someone just filled out the contact form on your website. Details below.</p>

      <div class="field">
        <div class="label">Client Name</div>
        <div class="value">${escapeHtml(name)}</div>
      </div>
      <div class="field">
        <div class="label">Email Address</div>
        <div class="value"><a href="mailto:${escapeHtml(email)}" style="color:#c9a84c">${escapeHtml(email)}</a></div>
      </div>
      ${phone ? `
      <div class="field">
        <div class="label">Phone / WhatsApp</div>
        <div class="value"><a href="tel:${escapeHtml(phone)}" style="color:#c9a84c">${escapeHtml(phone)}</a></div>
      </div>` : ''}
      ${project_type ? `
      <div class="field">
        <div class="label">Project Type</div>
        <div class="value">${escapeHtml(project_type)}</div>
      </div>` : ''}
      ${budget ? `
      <div class="field">
        <div class="label">Budget Range</div>
        <div class="value">${escapeHtml(budget)}</div>
      </div>` : ''}

      <div class="divider"></div>

      <div class="field">
        <div class="label">Message</div>
        <div class="value message">${escapeHtml(message)}</div>
      </div>

      <div class="cta">
        <a href="mailto:${escapeHtml(email)}">Reply to ${escapeHtml(name)} →</a>
      </div>
    </div>
    <div class="footer">
      © 2025 NexaWebs · <a href="https://wa.me/919699353728">WhatsApp</a> · This email was sent by your NexaWebs contact form
    </div>
  </div>
</body>
</html>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`[NexaWebs] Email sent — from: ${email} (${name})`);
    return res.json({ success: true });
  } catch (err) {
    console.error('[NexaWebs] Mail error:', err.message);
    return res.status(500).json({ success: false, error: 'Failed to send email. Please try again.' });
  }
});

/* ── 404 fallback → serve 404.html ── */
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

/* ── Start ── */
app.listen(PORT, () => {
  console.log(`✅ NexaWebs server running → http://localhost:${PORT}`);
});

/* ── Helpers ── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}
