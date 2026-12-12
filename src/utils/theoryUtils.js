export const THEORY_QUESTION_COUNT = 30;
export const THEORY_EXAM_DURATION_SECONDS = 30 * 60;
export const THEORY_PASS_THRESHOLD = 70;

const OPTION_KEYS = ['A', 'B', 'C', 'D'];

function timestampToMillis(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (value instanceof Date) return value.getTime();
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.seconds === 'number') return value.seconds * 1000;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function getTheoryAccessExpiryMs(userProfile) {
  return Math.max(
    timestampToMillis(userProfile?.passExpiresAt),
    timestampToMillis(userProfile?.theoryPassExpiresAt)
  );
}

export function validateTheoryQuestion(question) {
  if (!question || typeof question !== 'object') return false;
  if (typeof question.id !== 'string' || !question.id.trim()) return false;
  if (typeof question.category !== 'string' || !question.category.trim()) return false;
  if (typeof question.question !== 'string' || !question.question.trim()) return false;
  if (!question.options || typeof question.options !== 'object') return false;
  if (
    Object.keys(question.options).length !== OPTION_KEYS.length ||
    !OPTION_KEYS.every((key) => typeof question.options[key] === 'string' && question.options[key].trim())
  ) {
    return false;
  }
  if (!OPTION_KEYS.includes(question.correct_option)) return false;
  if (
    typeof question.correct_answer !== 'string' ||
    question.correct_answer !== question.options[question.correct_option]
  ) {
    return false;
  }
  if (typeof question.explanation !== 'string' || !question.explanation.trim()) return false;
  return true;
}

export function validateTheoryQuestionBank(questions) {
  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('The question bank is empty. Please try again later.');
  }

  const invalidIds = [];
  const seenIds = new Set();
  for (const question of questions) {
    if (!validateTheoryQuestion(question) || seenIds.has(question.id)) {
      invalidIds.push(question?.id || '(missing question id)');
    }
    if (question?.id) seenIds.add(question.id);
  }
  if (invalidIds.length) {
    throw new Error(`The question bank contains invalid or duplicate questions: ${invalidIds.join(', ')}`);
  }
  return questions;
}

export function shuffleItems(items, random = Math.random) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function createExamSession(questions, {
  count = THEORY_QUESTION_COUNT,
  durationSeconds = THEORY_EXAM_DURATION_SECONDS,
  now = Date.now(),
  random = Math.random
} = {}) {
  if (questions.length < count) {
    throw new Error(`At least ${count} active questions are required to start a mock examination.`);
  }

  const selectedQuestions = shuffleItems(questions, random).slice(0, count);
  return {
    id: `${now}-${Math.floor(random() * 1_000_000)}`,
    startedAt: now,
    deadlineAt: now + durationSeconds * 1000,
    durationSeconds,
    currentIndex: 0,
    answers: {},
    questions: selectedQuestions.map((question) => ({
      ...question,
      optionOrder: shuffleItems(OPTION_KEYS, random)
    }))
  };
}

export function scoreExam(exam) {
  const answers = exam.answers || {};
  const results = exam.questions.map((question) => {
    const selectedKey = answers[question.id] || null;
    return {
      question,
      selectedKey,
      isCorrect: selectedKey === question.correct_option
    };
  });
  const correct = results.filter((result) => result.isCorrect).length;
  const unanswered = results.filter((result) => !result.selectedKey).length;
  const percentage = results.length ? Math.round((correct / results.length) * 100) : 0;
  const timeTakenSeconds = Math.max(
    0,
    Math.min(exam.durationSeconds, Math.floor((Date.now() - exam.startedAt) / 1000))
  );

  return {
    examId: exam.id,
    total: results.length,
    correct,
    incorrect: results.length - correct - unanswered,
    unanswered,
    percentage,
    passed: percentage >= THEORY_PASS_THRESHOLD,
    timeTakenSeconds,
    completedAt: Date.now(),
    results
  };
}

export function formatDuration(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}
