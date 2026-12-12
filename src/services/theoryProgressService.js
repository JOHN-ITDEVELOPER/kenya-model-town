const STORAGE_KEY = 'kmtb_theory_progress_v1';
const MAX_EXAM_HISTORY = 20;

export function createEmptyTheoryProgress() {
  return {
    attemptedQuestions: 0,
    correctAnswers: 0,
    completedExams: 0,
    examHistory: [],
    incorrectQuestionIds: [],
    categoryStats: {},
    activeExam: null,
    lastExamResult: null
  };
}

export function readTheoryProgress() {
  if (typeof window === 'undefined') return createEmptyTheoryProgress();
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return createEmptyTheoryProgress();
    return { ...createEmptyTheoryProgress(), ...JSON.parse(stored) };
  } catch (error) {
    console.warn('Could not restore theory practice progress:', error);
    return createEmptyTheoryProgress();
  }
}

export function writeTheoryProgress(progress) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.warn('Could not save theory practice progress:', error);
    return false;
  }
}

export function addPracticeAttempt(progress, question, selectedKey) {
  const isCorrect = selectedKey === question.correct_option;
  const categoryStats = { ...progress.categoryStats };
  const previous = categoryStats[question.category] || { attempts: 0, correct: 0 };
  categoryStats[question.category] = {
    attempts: previous.attempts + 1,
    correct: previous.correct + (isCorrect ? 1 : 0)
  };

  const incorrectQuestionIds = new Set(progress.incorrectQuestionIds);
  if (isCorrect) incorrectQuestionIds.delete(question.id);
  else incorrectQuestionIds.add(question.id);

  return {
    ...progress,
    attemptedQuestions: progress.attemptedQuestions + 1,
    correctAnswers: progress.correctAnswers + (isCorrect ? 1 : 0),
    categoryStats,
    incorrectQuestionIds: [...incorrectQuestionIds]
  };
}

export function addExamResult(progress, result) {
  const categoryStats = { ...progress.categoryStats };
  const incorrectQuestionIds = new Set(progress.incorrectQuestionIds);

  for (const answer of result.results) {
    if (!answer.selectedKey) continue;
    const { question } = answer;
    const previous = categoryStats[question.category] || { attempts: 0, correct: 0 };
    categoryStats[question.category] = {
      attempts: previous.attempts + 1,
      correct: previous.correct + (answer.isCorrect ? 1 : 0)
    };
    if (answer.isCorrect) incorrectQuestionIds.delete(question.id);
    else incorrectQuestionIds.add(question.id);
  }

  const historyEntry = {
    examId: result.examId,
    completedAt: result.completedAt,
    total: result.total,
    correct: result.correct,
    percentage: result.percentage,
    timeTakenSeconds: result.timeTakenSeconds,
    incorrectQuestionIds: result.results
      .filter((answer) => answer.selectedKey && !answer.isCorrect)
      .map((answer) => answer.question.id)
  };

  return {
    ...progress,
    attemptedQuestions: progress.attemptedQuestions + result.total - result.unanswered,
    correctAnswers: progress.correctAnswers + result.correct,
    completedExams: progress.completedExams + 1,
    examHistory: [historyEntry, ...progress.examHistory].slice(0, MAX_EXAM_HISTORY),
    incorrectQuestionIds: [...incorrectQuestionIds],
    categoryStats,
    activeExam: null,
    lastExamResult: result
  };
}

export function getProgressAccuracy(progress) {
  if (!progress.attemptedQuestions) return 0;
  return Math.round((progress.correctAnswers / progress.attemptedQuestions) * 100);
}
