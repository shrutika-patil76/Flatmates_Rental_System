const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT, 10),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

async function sendEmail({ to, subject, html }) {
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
  } catch (err) {
    // Non-fatal: log and continue
    console.error('Email send failed:', err.message);
  }
}

function notifyOwnerHighScoreInterest({ ownerEmail, ownerName, tenantName, score, listingTitle }) {
  return sendEmail({
    to: ownerEmail,
    subject: `High compatibility match for "${listingTitle}"`,
    html: `
      <h2>Strong Match Alert!</h2>
      <p>Hi ${ownerName},</p>
      <p><strong>${tenantName}</strong> has expressed interest in your listing <strong>${listingTitle}</strong>.</p>
      <p>Their compatibility score is <strong>${score}/100</strong>, which is above your high-match threshold.</p>
      <p>Log in to review their profile and accept or decline.</p>
    `,
  });
}

function notifyTenantInterestResponse({ tenantEmail, tenantName, status, listingTitle, ownerName }) {
  const accepted = status === 'accepted';
  return sendEmail({
    to: tenantEmail,
    subject: `Your interest in "${listingTitle}" was ${status}`,
    html: `
      <h2>Interest ${accepted ? 'Accepted' : 'Declined'}</h2>
      <p>Hi ${tenantName},</p>
      <p>${ownerName} has <strong>${status}</strong> your interest in <strong>${listingTitle}</strong>.</p>
      ${accepted ? '<p>You can now chat with the owner directly on the platform.</p>' : ''}
    `,
  });
}

module.exports = { notifyOwnerHighScoreInterest, notifyTenantInterestResponse };
