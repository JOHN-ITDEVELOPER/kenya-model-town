import { fsTimestamp, toFirestoreFields } from './firebaseAdmin.js';

const RESEND_EMAILS_URL = 'https://api.resend.com/emails';
const DEFAULT_FROM_EMAIL = 'support@mail.kenyamodeltown.co.ke';
const SITE_URL = 'https://kenyamodeltown.co.ke';
const SUPPORT_EMAIL = 'support@kenyamodeltown.co.ke';

function getFromEmail() {
  let from = process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;
  if (
    (from.startsWith('"') && from.endsWith('"')) ||
    (from.startsWith("'") && from.endsWith("'"))
  ) {
    from = from.slice(1, -1).trim();
  }

  const displayNameMatch = from.match(/^(.+?)\s*<([^<>]+)>$/);
  const address = displayNameMatch ? displayNameMatch[2].trim() : from;
  const emailPattern = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
  if (
    !emailPattern.test(address) ||
    /[\r\n]/.test(from) ||
    (displayNameMatch && !displayNameMatch[1].trim())
  ) {
    throw new Error(
      'Invalid RESEND_FROM_EMAIL. Use a bare address like support@mail.kenyamodeltown.co.ke or Name <support@mail.kenyamodeltown.co.ke>; do not include wrapping quotes.'
    );
  }

  return from;
}

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

async function sendResendEmail({ to, subject, html, text, idempotencyKey }) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured on the server.');
  }

  const response = await fetch(RESEND_EMAILS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey
    },
    body: JSON.stringify({
      from: getFromEmail(),
      to: [to],
      reply_to: SUPPORT_EMAIL,
      subject,
      html,
      text
    })
  });

  const responseText = await response.text();
  let result = {};
  try {
    result = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(`Resend returned an invalid response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new Error(
      result.message || result.error || `Resend could not send the email (HTTP ${response.status}).`
    );
  }

  console.info('Resend accepted transactional email.', {
    id: result.id || null,
    subject
  });
  return result;
}

export async function sendWelcomeEmail({ uid, email, displayName }) {
  const name = displayName || 'Student Driver';
  const escapedName = escapeHtml(name);
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:0 auto">
      <h1 style="color:#047857">Welcome to Kenya Model Town Board</h1>
      <p>Hello ${escapedName},</p>
      <p>Your account is ready. Practice model town board routes, review driving theory, and track your challenge progress.</p>
      <p><a href="${SITE_URL}" style="display:inline-block;background:#059669;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Open the simulator</a></p>
      <p>Explore the <a href="${SITE_URL}/model-town-board-basics">theory and learning guides</a> whenever you are ready.</p>
      <p style="color:#64748b;font-size:13px">This is an account-related message. For help, reply to this email or contact ${SUPPORT_EMAIL}.</p>
    </div>`;
  const text = [
    'Welcome to Kenya Model Town Board',
    '',
    `Hello ${name},`,
    'Your account is ready. Practice model town board routes, review driving theory, and track your challenge progress.',
    `Open the simulator: ${SITE_URL}`,
    `Theory and learning guides: ${SITE_URL}/model-town-board-basics`,
    `For help, contact ${SUPPORT_EMAIL}.`
  ].join('\n');

  return sendResendEmail({
    to: email,
    subject: 'Welcome to Kenya Model Town Board',
    html,
    text,
    idempotencyKey: `welcome-${uid}`
  });
}

export async function deliverPaymentStatusEmail(adminDb, checkoutRequestId, payment) {
  if (
    !payment ||
    !['COMPLETED', 'FAILED', 'CANCELLED'].includes(payment.status) ||
    payment.emailNotificationStatus === 'SENT' ||
    payment.emailNotificationStatus === 'SKIPPED'
  ) {
    return;
  }

  if (!payment.userEmail) {
    console.warn(`Payment notification skipped: no email for ${checkoutRequestId}.`);
    try {
      await adminDb.commitWrites([
        {
          update: {
            name: adminDb.docName('payments', checkoutRequestId),
            fields: toFirestoreFields({
              emailNotificationStatus: 'SKIPPED',
              emailNotificationUpdatedAt: fsTimestamp(new Date())
            })
          },
          updateMask: { fieldPaths: ['emailNotificationStatus', 'emailNotificationUpdatedAt'] }
        }
      ]);
    } catch (err) {
      console.error(`Could not record skipped payment email for ${checkoutRequestId}:`, err);
    }
    return;
  }

  const completed = payment.status === 'COMPLETED';
  const planDescription =
    payment.plan === 'pass90'
      ? '90-day Full Driving Class Pass (including full NTSA Theory Practice)'
      : payment.plan === 'theory90'
        ? '90-day NTSA Theory Practice Pass'
        : `custom challenge${payment.challengeTitle ? `: ${payment.challengeTitle}` : ''}`;
  const amount = Number(payment.paidAmount ?? payment.amount) || 0;
  const receipt = payment.mpesaReceiptNumber || 'Not provided by M-Pesa';
  const escapedName = escapeHtml(payment.userName || 'Student Driver');
  const escapedPlan = escapeHtml(planDescription);
  const escapedReceipt = escapeHtml(receipt);
  const escapedResult = escapeHtml(
    payment.resultDesc || (completed ? 'Payment confirmed and access is active.' : 'Payment was not completed.')
  );
  const subject = completed
    ? 'M-Pesa payment confirmed - Kenya Model Town Board'
    : `M-Pesa payment ${payment.status.toLowerCase()} - Kenya Model Town Board`;
  const html = completed
    ? `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:0 auto">
        <h1 style="color:#047857">Payment confirmed</h1>
        <p>Hello ${escapedName},</p>
        <p>Your M-Pesa payment was successful and your ${escapedPlan} is now active.</p>
        <ul><li>Amount: KES ${amount}</li><li>M-Pesa receipt: ${escapedReceipt}</li></ul>
        <p><a href="${SITE_URL}" style="display:inline-block;background:#059669;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Continue learning</a></p>
        <p style="color:#64748b;font-size:13px">For help, reply to this email or contact ${SUPPORT_EMAIL}.</p>
      </div>`
    : `
      <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1e293b;max-width:600px;margin:0 auto">
        <h1 style="color:#b45309">Payment ${escapeHtml(payment.status.toLowerCase())}</h1>
        <p>Hello ${escapedName},</p>
        <p>Your M-Pesa payment for ${escapedPlan} was not completed. No access was granted for this transaction.</p>
        <p>${escapedResult}</p>
        <p>You can try again from the simulator. If you were charged, contact <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a> with your M-Pesa receipt.</p>
      </div>`;
  const text = completed
    ? [
        'Payment confirmed',
        '',
        `Hello ${payment.userName || 'Student Driver'},`,
        `Your M-Pesa payment was successful and your ${planDescription} is now active.`,
        `Amount: KES ${amount}`,
        `M-Pesa receipt: ${receipt}`,
        `Continue learning: ${SITE_URL}`,
        `For help, contact ${SUPPORT_EMAIL}.`
      ].join('\n')
    : [
        `Payment ${payment.status.toLowerCase()}`,
        '',
        `Hello ${payment.userName || 'Student Driver'},`,
        `Your M-Pesa payment for ${planDescription} was not completed. No access was granted for this transaction.`,
        payment.resultDesc || 'Payment was not completed.',
        `If you were charged, contact ${SUPPORT_EMAIL} with your M-Pesa receipt.`
      ].join('\n');

  try {
    const delivery = await sendResendEmail({
      to: payment.userEmail,
      subject,
      html,
      text,
      idempotencyKey: `payment-${checkoutRequestId}-${payment.status.toLowerCase()}`
    });

    await adminDb.commitWrites([
      {
        update: {
          name: adminDb.docName('payments', checkoutRequestId),
          fields: toFirestoreFields({
            emailNotificationStatus: 'SENT',
            emailNotificationSentAt: fsTimestamp(new Date()),
            emailNotificationProviderId: delivery.id || null,
            emailNotificationError: null
          })
        },
        updateMask: {
          fieldPaths: [
            'emailNotificationStatus',
            'emailNotificationSentAt',
            'emailNotificationProviderId',
            'emailNotificationError'
          ]
        }
      }
    ]);
  } catch (err) {
    console.error(`Could not send payment email for ${checkoutRequestId}:`, err);
    try {
      await adminDb.commitWrites([
        {
          update: {
            name: adminDb.docName('payments', checkoutRequestId),
            fields: toFirestoreFields({
              emailNotificationStatus: 'FAILED',
              emailNotificationError: String(err.message || 'Email delivery failed.').slice(0, 300),
              emailNotificationUpdatedAt: fsTimestamp(new Date())
            })
          },
          updateMask: {
            fieldPaths: [
              'emailNotificationStatus',
              'emailNotificationError',
              'emailNotificationUpdatedAt'
            ]
          }
        }
      ]);
    } catch (recordErr) {
      console.error(`Could not record payment email failure for ${checkoutRequestId}:`, recordErr);
    }
  }
}
