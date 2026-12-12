import { validateTheoryQuestionBank } from '../../src/utils/theoryUtils.js';

const SAFE_DOCUMENT_ID = /^[A-Za-z0-9_-]{1,128}$/;
const MAX_QUESTIONS_PER_BATCH = 499;

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  throw error;
}

function metadataText(value, fallback, fieldName, maxLength = 2000) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string' || value.length > maxLength) {
    badRequest(`The question batch has an invalid ${fieldName}.`);
  }
  return value.trim();
}

export function prepareTheoryQuestionBatch(bank, existingQuestions, existingBank) {
  if (!bank || typeof bank !== 'object' || Array.isArray(bank)) {
    badRequest('Upload a JSON object containing batch metadata and a questions array.');
  }

  const batchId = typeof bank.batch_id === 'string' ? bank.batch_id.trim() : '';
  if (!SAFE_DOCUMENT_ID.test(batchId)) {
    badRequest('Batch ID must contain only letters, numbers, hyphens or underscores.');
  }

  const bankName = metadataText(bank.bank_name, '', 'bank name', 200);
  if (!bankName) {
    badRequest('A bank_name is required for this question batch.');
  }

  if (!Array.isArray(bank.questions) || bank.questions.length === 0) {
    badRequest('The uploaded batch must contain at least one question.');
  }
  if (bank.questions.length > MAX_QUESTIONS_PER_BATCH) {
    badRequest(`A batch can contain at most ${MAX_QUESTIONS_PER_BATCH} questions.`);
  }
  try {
    validateTheoryQuestionBank(bank.questions);
  } catch (error) {
    badRequest(error.message);
  }
  for (const question of bank.questions) {
    if (!SAFE_DOCUMENT_ID.test(question.id)) {
      badRequest(`Question ID "${question.id}" contains unsupported characters.`);
    }
  }

  const existingById = new Map(existingQuestions.map((question) => [question.id, question]));
  const conflicts = bank.questions
    .filter((question) => {
      const existing = existingById.get(question.id);
      return existing && existing.data?.batch_id !== batchId;
    })
    .map((question) => question.id);
  if (conflicts.length) {
    badRequest(`These question IDs already belong to another batch: ${conflicts.join(', ')}`);
  }

  const questions = bank.questions.map((question) => ({
    ...question,
    active: true,
    isPreview: existingById.get(question.id)?.data?.isPreview === true,
    batch_id: batchId,
    bank_name: bankName
  }));
  const activeQuestions = new Map(
    existingQuestions
      .filter(({ data }) => data?.batch_id === batchId && data.active === true)
      .map(({ id, data }) => [id, data.isPreview === true])
  );
  for (const question of questions) {
    activeQuestions.set(question.id, question.isPreview);
  }

  const sourceData = bank.sources ?? existingBank?.sources ?? {};
  if (!sourceData || typeof sourceData !== 'object') {
    badRequest('The question batch sources field must be an object or an array.');
  }

  const createdDate = metadataText(
    bank.created_date,
    existingBank?.created_date || new Date().toISOString().slice(0, 10),
    'created_date',
    40
  );
  const examLength = bank.suggested_mock_exam_length ?? existingBank?.suggested_mock_exam_length ?? 30;
  if (!Number.isInteger(examLength) || examLength < 1 || examLength > 100) {
    badRequest('suggested_mock_exam_length must be a whole number between 1 and 100.');
  }

  const metadata = {
    batch_id: batchId,
    bank_name: bankName,
    created_date: createdDate,
    language: metadataText(bank.language, existingBank?.language || 'English', 'language', 100),
    question_type: metadataText(
      bank.question_type,
      existingBank?.question_type || 'single_select',
      'question_type',
      100
    ),
    questions_in_batch: activeQuestions.size,
    preview_questions_in_batch: [...activeQuestions.values()].filter(Boolean).length,
    suggested_mock_exam_length: examLength,
    official_exam_status: metadataText(
      bank.official_exam_status,
      existingBank?.official_exam_status || 'Original independent practice questions.',
      'official_exam_status'
    ),
    content_note: metadataText(bank.content_note, existingBank?.content_note || '', 'content_note'),
    sources: sourceData,
    updated_at: new Date().toISOString()
  };

  return {
    batchId,
    questions,
    metadata,
    createdCount: questions.filter((question) => !existingById.has(question.id)).length,
    updatedCount: questions.filter((question) => existingById.has(question.id)).length
  };
}
