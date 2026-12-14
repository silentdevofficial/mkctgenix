const nodemailer = require('nodemailer');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

exports.handler = async function (event) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method Not Allowed' })
    };
  }

  try {
    const gmailUser = (process.env.GMAIL_USER || '').trim();
    const gmailAppPass = (process.env.GMAIL_APP_PASS || '').replace(/\s+/g, '');
    const receiverEmail = (process.env.RECEIVER_EMAIL || gmailUser).trim();

    if (!gmailUser || !gmailAppPass) {
      return {
        statusCode: 500,
        headers,
        body: JSON.stringify({ error: 'Mail service is not configured' })
      };
    }

    const data = JSON.parse(event.body || '{}');
    const name = (data.name || '').trim();
    const email = (data.email || '').trim();
    const message = (data.message || '').trim();

    if (!name || !email || !message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'All fields are required' })
      };
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailAppPass
      }
    });

    await transporter.sendMail({
      from: '"MKCT Genix Website" <' + gmailUser + '>',
      to: receiverEmail,
      replyTo: email,
      subject: 'New Inquiry from ' + name + ' - MKCT Genix',
      text: 'Name: ' + name + '\nEmail: ' + email + '\n\nMessage:\n' + message,
      html: '<div style="font-family:Arial,sans-serif;padding:24px;background:#0a0a0e;color:#f5f5f7;border-radius:12px;">'
        + '<h2 style="color:#ffb347;margin-top:0;">New Website Inquiry - MKCT Genix</h2>'
        + '<p><strong>Name:</strong> ' + escapeHtml(name) + '</p>'
        + '<p><strong>Email:</strong> ' + escapeHtml(email) + '</p>'
        + '<div style="margin-top:16px;padding:16px;background:#14141c;border-left:3px solid #ff6a2b;border-radius:6px;white-space:pre-wrap;">'
        + escapeHtml(message)
        + '</div></div>'
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Failed to send message' })
    };
  }
};
