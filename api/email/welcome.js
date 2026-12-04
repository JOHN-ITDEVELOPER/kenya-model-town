import {
  getFirebaseAdmin,
  verifyFirebaseBearerToken,
  assertUserAccountActive,
  toFirestoreFields,
  fsTimestamp
} from '../_lib/firebaseAdmin.js';
import { sendWelcomeEmail } from '../_lib/email.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const decodedUser = await verifyFirebaseBearerToken(req);
    if (!decodedUser.email) {
      return res.status(400).json({ error: 'A verified account email is required.' });
    }

    const { adminDb } = getFirebaseAdmin();
    await assertUserAccountActive(adminDb, decodedUser.uid);
    const userSnap = await adminDb.getDoc('users', decodedUser.uid);
    if (!userSnap.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const user = userSnap.data;
    if (!['PENDING', 'FAILED'].includes(user.welcomeEmailStatus)) {
      return res.status(200).json({ sent: false, status: user.welcomeEmailStatus || 'NOT_PENDING' });
    }

    await adminDb.commitWrites([
      {
        update: {
          name: adminDb.docName('users', decodedUser.uid),
          fields: toFirestoreFields({
            welcomeEmailStatus: 'PENDING',
            welcomeEmailLastAttemptAt: fsTimestamp(new Date()),
            welcomeEmailError: null
          })
        },
        updateMask: {
          fieldPaths: [
            'welcomeEmailStatus',
            'welcomeEmailLastAttemptAt',
            'welcomeEmailError'
          ]
        }
      }
    ]);

    let delivery;
    try {
      delivery = await sendWelcomeEmail({
        uid: decodedUser.uid,
        email: decodedUser.email,
        displayName: user.displayName || decodedUser.name
      });
    } catch (err) {
      await adminDb.commitWrites([
        {
          update: {
            name: adminDb.docName('users', decodedUser.uid),
            fields: toFirestoreFields({
              welcomeEmailStatus: 'FAILED',
              welcomeEmailError: String(err.message || 'Email delivery failed.').slice(0, 300),
              welcomeEmailLastAttemptAt: fsTimestamp(new Date())
            })
          },
          updateMask: {
            fieldPaths: [
              'welcomeEmailStatus',
              'welcomeEmailError',
              'welcomeEmailLastAttemptAt'
            ]
          }
        }
      ]);
      throw err;
    }

    await adminDb.commitWrites([
      {
        update: {
          name: adminDb.docName('users', decodedUser.uid),
          fields: toFirestoreFields({
            welcomeEmailStatus: 'SENT',
            welcomeEmailSentAt: fsTimestamp(new Date()),
            welcomeEmailError: null,
            welcomeEmailProviderId: delivery.id || null
          })
        },
        updateMask: {
          fieldPaths: [
            'welcomeEmailStatus',
            'welcomeEmailSentAt',
            'welcomeEmailError',
            'welcomeEmailProviderId'
          ]
        }
      }
    ]);

    return res.status(200).json({
      sent: true,
      status: 'SENT',
      providerMessageId: delivery.id || null
    });
  } catch (err) {
    console.error('Welcome email delivery failed:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Could not send welcome email.'
    });
  }
}
