import {
  assertUserAccountActive,
  getFirebaseAdmin,
  toFirestoreFields,
  verifyFirebaseBearerToken
} from '../_lib/firebaseAdmin.js';
import { prepareTheoryQuestionBatch } from '../_lib/theoryQuestionImport.js';

const QUESTION_COLLECTION = 'theoryQuestions';
const BANK_COLLECTION = 'theoryQuestionBanks';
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

    const { adminDb } = getFirebaseAdmin();
    await assertUserAccountActive(adminDb, adminUser.uid);

    let bank;
    try {
      bank =
        typeof req.body === 'string' && req.body.trim()
          ? JSON.parse(req.body)
          : req.body;
    } catch {
      return res.status(400).json({ error: 'The uploaded file is not valid JSON.' });
    }

    const batchId = typeof bank?.batch_id === 'string' ? bank.batch_id.trim() : '';
    if (!/^[A-Za-z0-9_-]{1,128}$/.test(batchId)) {
      return res.status(400).json({
        error: 'Batch ID must contain only letters, numbers, hyphens or underscores.'
      });
    }

    const [existingQuestions, existingBank] = await Promise.all([
      adminDb.listDocs(QUESTION_COLLECTION),
      adminDb.getDoc(BANK_COLLECTION, batchId)
    ]);
    const prepared = prepareTheoryQuestionBatch(
      bank,
      existingQuestions,
      existingBank.exists ? existingBank.data : null
    );

    const writes = [
      ...prepared.questions.map((question) => ({
        update: {
          name: adminDb.docName(QUESTION_COLLECTION, question.id),
          fields: toFirestoreFields(question)
        }
      })),
      {
        update: {
          name: adminDb.docName(BANK_COLLECTION, prepared.batchId),
          fields: toFirestoreFields(prepared.metadata)
        }
      }
    ];
    await adminDb.commitWrites(writes);

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({
      batchId: prepared.batchId,
      bankName: prepared.metadata.bank_name,
      createdCount: prepared.createdCount,
      updatedCount: prepared.updatedCount,
      totalActiveQuestions: prepared.metadata.questions_in_batch,
      previewQuestions: prepared.metadata.preview_questions_in_batch
    });
  } catch (error) {
    if (!error.statusCode || error.statusCode >= 500) {
      console.error('Theory question batch import failed:', error);
    }
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error:
        statusCode >= 500
          ? 'Could not import this question batch right now. Please try again later.'
          : error.message || 'Could not import the theory question batch.'
    });
  }
}
