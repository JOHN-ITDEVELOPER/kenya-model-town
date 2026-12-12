import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';
import { validateTheoryQuestionBank } from '../utils/theoryUtils.js';

const THEORY_QUESTIONS_COLLECTION = 'theoryQuestions';
const THEORY_BANKS_COLLECTION = 'theoryQuestionBanks';

export async function fetchTheoryQuestions(user) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add the Firebase web app settings before loading theory practice.');
  }

  const previewQuery = query(
    collection(db, THEORY_QUESTIONS_COLLECTION),
    where('active', '==', true),
    where('isPreview', '==', true)
  );
  const [previewSnapshot, banksSnapshot] = await Promise.all([
    getDocs(previewQuery),
    getDocs(collection(db, THEORY_BANKS_COLLECTION))
  ]);
  const totalAvailable = banksSnapshot.docs.reduce(
    (total, bankDoc) => total + (Number(bankDoc.data().questions_in_batch) || 0),
    0
  );
  const previewQuestions = previewSnapshot.docs
    .map((questionDoc) => ({ ...questionDoc.data(), id: questionDoc.id }))
    .filter((question) => question.active !== false);

  if (!user) {
    return {
      questions: validateTheoryQuestionBank(previewQuestions),
      hasFullAccess: false,
      totalAvailable
    };
  }

  const idToken = await user.getIdToken();
  const response = await fetch('/api/theory/questions', {
    headers: { Authorization: `Bearer ${idToken}` }
  });
  if (response.status === 403) {
    return {
      questions: validateTheoryQuestionBank(previewQuestions),
      hasFullAccess: false,
      totalAvailable
    };
  }
  const responseText = await response.text();
  let data;
  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error(`Theory questions API returned non-JSON response (HTTP ${response.status}).`);
  }
  if (!response.ok) {
    throw new Error(data.error || `Could not load paid theory questions (HTTP ${response.status}).`);
  }
  return {
    questions: validateTheoryQuestionBank(data.questions),
    hasFullAccess: true,
    totalAvailable: Number(data.totalAvailable) || data.questions.length
  };
}
