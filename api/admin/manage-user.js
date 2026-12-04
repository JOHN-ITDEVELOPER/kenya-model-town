import {
  getFirebaseAdmin,
  verifyFirebaseBearerToken,
  toFirestoreFields,
  fsTimestamp
} from '../_lib/firebaseAdmin.js';

const ADMIN_EMAILS = new Set(
  [
    'johnnjenga7852@gmail.com',
    process.env.VITE_ADMIN_EMAIL || '',
    process.env.ADMIN_EMAIL || ''
  ]
    .flatMap((value) => value.split(','))
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const adminUser = await verifyFirebaseBearerToken(req);
    if (!ADMIN_EMAILS.has((adminUser.email || '').trim().toLowerCase())) {
      return res.status(403).json({ error: 'Admin access required.' });
    }

    const rawBody =
      typeof req.body === 'string' && req.body.trim()
        ? JSON.parse(req.body)
        : req.body || {};
    const { uid, action } = rawBody;
    if (
      typeof uid !== 'string' ||
      !uid.trim() ||
      uid.length > 128 ||
      uid.includes('/')
    ) {
      return res.status(400).json({ error: 'A valid user ID is required.' });
    }
    if (!['disable', 'enable', 'delete'].includes(action)) {
      return res.status(400).json({ error: 'Choose disable, enable, or delete.' });
    }
    if (uid === adminUser.uid) {
      return res.status(400).json({ error: 'You cannot change your own account here.' });
    }

    const { adminDb, manageAuthUser } = getFirebaseAdmin();
    const profileSnap = await adminDb.getDoc('users', uid);
    if (!profileSnap.exists) {
      return res.status(404).json({ error: 'User profile not found.' });
    }

    const profile = profileSnap.data;
    const profileEmail = (profile.email || '').trim().toLowerCase();
    if (profile.role === 'admin' || ADMIN_EMAILS.has(profileEmail)) {
      return res.status(403).json({ error: 'Admin accounts cannot be changed here.' });
    }

    if (action === 'delete') {
      try {
        await manageAuthUser(uid, 'delete');
      } catch (err) {
        if (err.code !== 'USER_NOT_FOUND') {
          throw err;
        }
      }

      const deletedSnap = await adminDb.getDoc('deleted_accounts', uid);
      const deleteWrites = [
        {
          delete: adminDb.docName('users', uid),
          currentDocument: profileSnap.updateTime
            ? { updateTime: profileSnap.updateTime }
            : { exists: true }
        }
      ];
      if (!deletedSnap.exists) {
        deleteWrites.push({
          update: {
            name: adminDb.docName('deleted_accounts', uid),
            fields: toFirestoreFields({ deletedAt: fsTimestamp(new Date()) })
          },
          currentDocument: { exists: false }
        });
      }
      await adminDb.commitWrites(deleteWrites);
      return res.status(200).json({
        status: 'DELETED',
        retainedData: 'M-Pesa transaction records'
      });
    }

    const accountDisabled = action === 'disable';
    const fields = {
      accountDisabled,
      accountDisabledAt: accountDisabled ? fsTimestamp(new Date()) : null
    };

    if (action === 'disable') {
      await adminDb.commitWrites([
        {
          update: {
            name: adminDb.docName('users', uid),
            fields: toFirestoreFields(fields)
          },
          updateMask: { fieldPaths: Object.keys(fields) },
          currentDocument: profileSnap.updateTime
            ? { updateTime: profileSnap.updateTime }
            : { exists: true }
        }
      ]);
      try {
        await manageAuthUser(uid, 'disable');
      } catch (err) {
        try {
          const previousFields = {
            accountDisabled: profile.accountDisabled === true,
            accountDisabledAt: profile.accountDisabledAt || null
          };
          await adminDb.commitWrites([
            {
              update: {
                name: adminDb.docName('users', uid),
                fields: toFirestoreFields(previousFields)
              },
              updateMask: { fieldPaths: Object.keys(previousFields) }
            }
          ]);
        } catch (rollbackErr) {
          const partialError = new Error(
            `Firebase sign-in could not be disabled, and the app-access change could not be rolled back. The account remains blocked in the app. Retry after resolving the server error. ${rollbackErr.message}`
          );
          partialError.statusCode = 500;
          throw partialError;
        }

        const actionError = new Error(
          `Firebase sign-in could not be disabled; the app-access change was rolled back. ${err.message}`
        );
        actionError.statusCode = err.code === 'USER_NOT_FOUND' ? 404 : 500;
        throw actionError;
      }
    } else {
      await manageAuthUser(uid, 'enable');
      await adminDb.commitWrites([
        {
          update: {
            name: adminDb.docName('users', uid),
            fields: toFirestoreFields(fields)
          },
          updateMask: { fieldPaths: Object.keys(fields) },
          currentDocument: profileSnap.updateTime
            ? { updateTime: profileSnap.updateTime }
            : { exists: true }
        }
      ]);
    }

    return res.status(200).json({
      status: accountDisabled ? 'DISABLED' : 'ENABLED'
    });
  } catch (err) {
    console.error('Admin user action failed:', err);
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Could not update this account.'
    });
  }
}
