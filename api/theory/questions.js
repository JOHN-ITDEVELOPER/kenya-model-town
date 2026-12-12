import {
  getFirebaseAdmin,
  verifyFirebaseBearerToken,
  assertUserAccountActive
} from '../_lib/firebaseAdmin.js';
import {
  getTheoryAccessExpiryMs,
  validateTheoryQuestionBank
} from '../../src/utils/theoryUtils.js';

const QUESTION_COLLECTION = 'theoryQuestions';
const ADMIN_EMAIL = (
  process.env.VITE_ADMIN_EMAIL ||
  process.env.ADMIN_EMAIL ||
  'johnnjenga7852@gmail.com'
).toLowerCase();

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const decodedUser = await verifyFirebaseBearerToken(req);
    const { adminDb } = getFirebaseAdmin();
    await assertUserAccountActive(adminDb, decodedUser.uid);

    const userSnap = await adminDb.getDoc('users', decodedUser.uid);
    const isAdmin = (decodedUser.email || '').toLowerCase() === ADMIN_EMAIL;
    if (
      !isAdmin &&
      (!userSnap.exists || getTheoryAccessExpiryMs(userSnap.data) <= Date.now())
    ) {
      return res.status(403).json({
        error: 'An active 90-day Full Driving Class Pass or Theory Practice Pass is required.'
      });
    }

    const questions = (await adminDb.listDocs(QUESTION_COLLECTION))
      .filter(({ data }) => data.active === true)
      .map(({ id, data }) => ({ ...data, id }));
    validateTheoryQuestionBank(questions);
    const banks = await adminDb.listDocs('theoryQuestionBanks');
    const totalAvailable = banks.reduce(
      (total, bank) => total + (Number(bank.data?.questions_in_batch) || 0),
      0
    );

    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json({ questions, totalAvailable });
  } catch (error) {
    console.error('Paid theory question request failed:', error);
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      error:
        statusCode >= 500
          ? 'Could not load practice questions right now. Please try again later.'
          : error.message || 'Could not load paid theory questions.'
    });
  }
}
