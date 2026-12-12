import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  createExamSession,
  getTheoryAccessExpiryMs,
  scoreExam,
  validateTheoryQuestionBank
} from '../src/utils/theoryUtils.js';
import { addExamResult, addPracticeAttempt, createEmptyTheoryProgress } from '../src/services/theoryProgressService.js';

function buildQuestions(count = 40) {
  return Array.from({ length: count }, (_, index) => ({
    id: `Q-${index}`,
    category: index % 2 ? 'Signs' : 'Rules',
    difficulty: 'easy',
    question: `Question ${index}`,
    options: { A: 'A', B: 'B', C: 'C', D: 'D' },
    correct_option: 'C',
    correct_answer: 'C',
    explanation: 'Explanation'
  }));
}

test('full driving and standalone theory passes both grant theory access until the later expiry', () => {
  const fullPassExpiry = Date.now() + 60_000;
  const theoryPassExpiry = Date.now() + 120_000;
  assert.equal(getTheoryAccessExpiryMs({ passExpiresAt: fullPassExpiry }), fullPassExpiry);
  assert.equal(
    getTheoryAccessExpiryMs({
      passExpiresAt: fullPassExpiry,
      theoryPassExpiresAt: theoryPassExpiry
    }),
    theoryPassExpiry
  );
  const expiredPass = Date.now() - 1;
  assert.equal(getTheoryAccessExpiryMs({ passExpiresAt: expiredPass }), expiredPass);
  assert.equal(
    getTheoryAccessExpiryMs({ passExpiresAt: { seconds: Math.floor(fullPassExpiry / 1000) } }),
    Math.floor(fullPassExpiry / 1000) * 1000
  );
});

test('question bank validation rejects duplicate ids and answer mapping errors', () => {
  assert.throws(() => validateTheoryQuestionBank([]), /empty/);
  const questions = buildQuestions(2);
  questions[1].id = questions[0].id;
  assert.throws(() => validateTheoryQuestionBank(questions), /invalid or duplicate/);

  const wrongAnswer = buildQuestions(1);
  wrongAnswer[0].correct_answer = 'A';
  assert.throws(() => validateTheoryQuestionBank(wrongAnswer), /invalid or duplicate/);
});

test('mock exams select unique questions and preserve correct answer keys after option shuffle', () => {
  const exam = createExamSession(buildQuestions(), {
    count: 30,
    now: 1000,
    random: () => 0.37
  });
  assert.equal(exam.questions.length, 30);
  assert.equal(new Set(exam.questions.map((question) => question.id)).size, 30);
  for (const question of exam.questions) {
    assert.deepEqual(new Set(question.optionOrder), new Set(['A', 'B', 'C', 'D']));
    assert.equal(question.options[question.correct_option], question.correct_answer);
  }
});

test('exam score treats unanswered items as incorrect and avoids counting them as answered', () => {
  const exam = {
    id: 'mock-1',
    startedAt: Date.now() - 5000,
    durationSeconds: 1800,
    questions: buildQuestions(3),
    answers: { 'Q-0': 'C', 'Q-1': 'A' }
  };
  const result = scoreExam(exam);
  assert.deepEqual(
    { correct: result.correct, incorrect: result.incorrect, unanswered: result.unanswered, percentage: result.percentage },
    { correct: 1, incorrect: 1, unanswered: 1, percentage: 33 }
  );
});

test('practice and exam performance updates track categories and missed questions', () => {
  let progress = createEmptyTheoryProgress();
  const [correct, incorrect] = buildQuestions(2);
  progress = addPracticeAttempt(progress, correct, 'C');
  progress = addPracticeAttempt(progress, incorrect, 'A');
  assert.equal(progress.attemptedQuestions, 2);
  assert.equal(progress.correctAnswers, 1);
  assert.deepEqual(progress.incorrectQuestionIds, ['Q-1']);

  const result = scoreExam({
    id: 'mock-2',
    startedAt: Date.now(),
    durationSeconds: 1800,
    questions: [correct],
    answers: { 'Q-0': 'A' }
  });
  progress = addExamResult(progress, result);
  assert.equal(progress.completedExams, 1);
  assert.equal(progress.examHistory.length, 1);
  assert.ok(progress.incorrectQuestionIds.includes('Q-0'));
});
