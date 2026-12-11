import {
  getFirebaseAdmin,
  verifyFirebaseBearerToken,
  assertUserAccountActive
} from '../_lib/firebaseAdmin.js';
import {
  getDarajaConfig,
  assertDarajaConfigured,
  queryStkPushStatus
} from '../_lib/daraja.js';
import { fulfillPaymentTransaction, toMillisSafe } from '../_lib/fulfillPayment.js';
import { deliverPaymentStatusEmail } from '../_lib/email.js';

const ADMIN_EMAIL = (
  process.env.VITE_ADMIN_EMAIL ||
  process.env.ADMIN_EMAIL ||
  'johnnjenga7852@gmail.com'
).toLowerCase();

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const decodedUser = await verifyFirebaseBearerToken(req);
    const rawBody =
      typeof req.body === 'string' && req.body.trim()
        ? JSON.parse(req.body)
        : req.body || {};
    const { checkoutRequestId } = rawBody;

    if (!checkoutRequestId || typeof checkoutRequestId !== 'string') {
      return res.status(400).json({ error: 'checkoutRequestId is required.' });
    }

    const { adminDb } = getFirebaseAdmin();
    await assertUserAccountActive(adminDb, decodedUser.uid);
    const paymentSnap = await adminDb.getDoc('payments', checkoutRequestId);
    if (!paymentSnap.exists) {
      return res.status(404).json({ error: 'Payment transaction not found.' });
    }

    const payment = paymentSnap.data;
    const isAdmin = (decodedUser.email || '').toLowerCase() === ADMIN_EMAIL;
    if (payment.uid !== decodedUser.uid && !isAdmin) {
      return res.status(403).json({ error: 'Access denied.' });
    }

    // Code 4999 means Daraja is still processing; allow old records finalized as FAILED to be rechecked.
    const mayStillBeProcessing =
      payment.status === 'FAILED' && Number(payment.resultCode) === 4999;
    if (payment.status !== 'PENDING' && !mayStillBeProcessing) {
      const completedAgeMs = Date.now() - toMillisSafe(payment.completedAt || payment.updatedAt);
      const waitingForCallbackReceipt =
        payment.status === 'COMPLETED' &&
        !payment.mpesaReceiptNumber &&
        payment.emailNotificationStatus === 'AWAITING_RECEIPT' &&
        completedAgeMs < 25000;
      if (!waitingForCallbackReceipt) {
        await deliverPaymentStatusEmail(adminDb, checkoutRequestId, payment);
      }
      return res.status(200).json({
        status: payment.status,
        fulfilled: Boolean(payment.fulfilled),
        mpesaReceiptNumber: payment.mpesaReceiptNumber || null,
        resultDesc: payment.resultDesc || '',
        stillProcessing: false
      });
    }

    // Query Safaricom Daraja STK Status API directly (fallback if callback is slow or local dev)
    const cfg = getDarajaConfig();
    assertDarajaConfigured(cfg);

    const statusResult = await queryStkPushStatus({ cfg, checkoutRequestId });
    if (statusResult.stillProcessing) {
      return res.status(200).json({
        status: 'PENDING',
        fulfilled: false,
        stillProcessing: true,
        resultDesc: statusResult.resultDesc
      });
    }

    const finalized = await fulfillPaymentTransaction(adminDb, {
      checkoutRequestId,
      resultCode: statusResult.resultCode,
      resultDesc: statusResult.resultDesc,
      mpesaReceiptNumber: payment.mpesaReceiptNumber || null,
      paidAmount: payment.amount
    });

    return res.status(200).json({
      status: finalized.status,
      fulfilled: finalized.status === 'COMPLETED',
      mpesaReceiptNumber: finalized.mpesaReceiptNumber || null,
      resultDesc: finalized.resultDesc || statusResult.resultDesc || '',
      stillProcessing: false
    });
  } catch (err) {
    console.error('STK Query error:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Could not query M-Pesa payment status.'
    });
  }
}
