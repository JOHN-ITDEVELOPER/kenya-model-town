import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';
import { validateTheoryQuestionBank } from '../utils/theoryUtils.js';

const THEORY_QUESTIONS_COLLECTION = 'theoryQuestions';
const THEORY_BANKS_COLLECTION = 'theoryQuestionBanks';

export async function fetchTheoryQuestions(user) {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Practice questions are temporarily unavailable. Please try again later.');
  }

  const previewQuery = query(
    collection(db, THEORY_QUESTIONS_COLLECTION),
    where('active', '==', true),
    where('isPreview', '==', true)
  );
  let previewSnapshot;
  let banksSnapshot;
  try {
    [previewSnapshot, banksSnapshot] = await Promise.all([
      getDocs(previewQuery),
      getDocs(collection(db, THEORY_BANKS_COLLECTION))
    ]);
  } catch (error) {
    console.error('Could not load theory practice content:', error);
    throw new Error('Could not load practice questions. Please try again later.');
  }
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
