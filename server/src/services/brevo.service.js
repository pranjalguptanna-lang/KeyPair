import { AppError } from '../utils/AppError.js';

const BREVO_SMTP_URL = 'https://api.brevo.com/v3/smtp/email';

/**
 * Sends a transactional 6-digit email OTP via Brevo API v3.
 * Uses BREVO_API_KEY, BREVO_SENDER_EMAIL, and BREVO_SENDER_NAME from process.env.
 */
export async function sendOtpEmail({
  toEmail,
  toName,
  otp,
  expiresInMinutes = 10,
  purpose = 'EMAIL_VERIFY',
}) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'KeyPair').trim();

  if (!apiKey || !senderEmail) {
    throw new AppError(
      'Brevo email credentials (BREVO_API_KEY / BREVO_SENDER_EMAIL) are not configured in server/.env',
      500,
      'EMAIL_NOT_CONFIGURED'
    );
  }

  const isReset = purpose === 'PASSWORD_RESET';
  const subject = isReset
    ? `${otp} is your ${senderName} password reset code`
    : `${otp} is your ${senderName} verification code`;
  const heading = isReset ? 'Reset your password' : 'Verify your email address';
  const bodyLead = isReset
    ? `Hi ${toName || 'there'}, enter this 6-digit code in ${senderName} to choose a new password:`
    : `Hi ${toName || 'there'}, enter this 6-digit code in ${senderName} to unlock posting listings and safe flatmate connections:`;
  const textContent = `${bodyLead}\n\nCode: ${otp}\n\nThis code expires in ${expiresInMinutes} minutes. If you didn't request this, you can safely ignore this email.`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 28px; background: #151515; color: #ffffff; border-radius: 20px;">
      <div style="display: inline-block; background: ${isReset ? '#FF9CEE' : '#FFE14D'}; color: #151515; font-weight: 800; padding: 6px 14px; border-radius: 999px; font-size: 13px; letter-spacing: 0.04em; text-transform: uppercase;">
        ${senderName}
      </div>
      <h1 style="margin: 20px 0 8px; font-size: 22px; color: #ffffff;">${heading}</h1>
      <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.5; color: rgba(255,255,255,0.75);">
        ${bodyLead}
      </p>
      <div style="background: ${isReset ? '#FF9CEE' : '#FFE14D'}; color: #151515; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 32px; font-weight: 800; letter-spacing: 0.25em; text-align: center; padding: 16px; border-radius: 14px;">
        ${otp}
      </div>
      <p style="margin: 18px 0 0; font-size: 12px; color: rgba(255,255,255,0.55);">
        This code expires in ${expiresInMinutes} minutes. If you didn't request it, you can ignore this email.
      </p>
    </div>
  `;

  const response = await fetch(BREVO_SMTP_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: toEmail, name: toName || undefined }],
      subject,
      textContent,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    console.error('[brevo] Send OTP failed:', response.status, errBody.code || '', errBody.message || '');
    throw new AppError(
      errBody.message || 'Failed to send verification email via Brevo',
      502,
      'EMAIL_DELIVERY_FAILED'
    );
  }

  return response.json().catch(() => ({ sent: true }));
}

/**
 * Sends an admin response email regarding a Request-to-Connect via Brevo API v3.
 */
export async function sendConnectionReplyEmail({
  toEmail,
  toName,
  targetTitle,
  replyMessage,
  status,
}) {
  const apiKey = (process.env.BREVO_API_KEY || '').trim();
  const senderEmail = (process.env.BREVO_SENDER_EMAIL || '').trim();
  const senderName = (process.env.BREVO_SENDER_NAME || 'KeyPair').trim();

  if (!apiKey || !senderEmail || !toEmail || toEmail.endsWith('@demo.keypair.local')) {
    return { skipped: true };
  }

  const statusLine = status ? `Status updated to: ${status}` : '';
  const subject = `Update on your ${senderName} request: ${targetTitle || 'Listing'}`;
  const textContent = `Hi ${toName || 'there'},\n\n${statusLine ? statusLine + '\n\n' : ''}${
    replyMessage ? `Message from ${senderName} Admin:\n${replyMessage}\n\n` : ''
  }Open your Connections Inbox on ${senderName} to view full details.`;

  const htmlContent = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 28px; background: #151515; color: #ffffff; border-radius: 20px;">
      <div style="display: inline-block; background: #6F85FF; color: #151515; font-weight: 800; padding: 6px 14px; border-radius: 999px; font-size: 13px; letter-spacing: 0.04em; text-transform: uppercase;">
        ${senderName} Admin
      </div>
      <h1 style="margin: 18px 0 8px; font-size: 20px; color: #ffffff;">Update on your connection request</h1>
      <p style="margin: 0 0 14px; font-size: 13px; color: rgba(255,255,255,0.72);">
        Post: <strong style="color: #FFE14D;">${targetTitle || 'Listing / Flatmate Request'}</strong>
      </p>
      ${
        status
          ? `<p style="margin: 0 0 14px; font-size: 13px;">Status: <strong style="color: ${
              status === 'ACCEPTED' ? '#5CE5A5' : '#FF9CEE'
            };">${status}</strong></p>`
          : ''
      }
      ${
        replyMessage
          ? `<div style="background: #222222; border-left: 4px solid #FFE14D; padding: 14px 16px; border-radius: 10px; font-size: 14px; line-height: 1.5; color: #ffffff;">${replyMessage.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br/>')}</div>`
          : ''
      }
      <p style="margin: 18px 0 0; font-size: 12px; color: rgba(255,255,255,0.55);">
        Log in to your Connections Inbox on ${senderName} to view contact details and follow up.
      </p>
    </div>
  `;

  const response = await fetch(BREVO_SMTP_URL, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: toEmail, name: toName || undefined }],
      subject,
      textContent,
      htmlContent,
    }),
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({}));
    console.error('[brevo] Admin reply email failed:', response.status, errBody.message || '');
    return { sent: false, error: errBody.message || 'Email delivery failed' };
  }

  return { sent: true };
}
