import { collection, getDocs } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase.js';
import { validateTheoryQuestionBank } from '../utils/theoryUtils.js';

const THEORY_QUESTIONS_COLLECTION = 'theoryQuestions';

export async function fetchTheoryQuestions() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add the Firebase web app settings before loading theory practice.');
  }

  const snapshot = await getDocs(collection(db, THEORY_QUESTIONS_COLLECTION));
  const questions = snapshot.docs
    .map((questionDoc) => ({ ...questionDoc.data(), id: questionDoc.id }))
    .filter((question) => question.active !== false);

  return validateTheoryQuestionBank(questions);
}
