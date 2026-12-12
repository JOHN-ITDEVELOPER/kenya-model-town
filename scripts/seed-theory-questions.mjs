import fs from 'node:fs';
import path from 'node:path';
import { getFirebaseAdmin, toFirestoreFields } from '../api/_lib/firebaseAdmin.js';
import { validateTheoryQuestionBank } from '../src/utils/theoryUtils.js';

const ROOT = process.cwd();
const DEFAULT_INPUT_FILE = 'kmtb_ntsa_question_bank_batch_001.json';
const QUESTION_COLLECTION = 'theoryQuestions';
const BANK_COLLECTION = 'theoryQuestionBanks';
const WRITE_BATCH_SIZE = 400;
const DEFAULT_PREVIEW_QUESTION_COUNT = 20;

function choosePreviewQuestionIds(questions, previewCount) {
  const categories = new Map();
  for (const question of questions) {
    const categoryQuestions = categories.get(question.category) || [];
    categoryQuestions.push(question);
    categories.set(question.category, categoryQuestions);
  }

  const orderedCategories = [...categories.keys()].sort((a, b) => a.localeCompare(b));
  const previewIds = new Set();
  for (let round = 0; previewIds.size < previewCount; round += 1) {
    let addedThisRound = false;
    for (const category of orderedCategories) {
      const question = categories.get(category)[round];
      if (question && previewIds.size < previewCount) {
        previewIds.add(question.id);
        addedThisRound = true;
      }
    }
    if (!addedThisRound) break;
  }
  return previewIds;
}

async function main() {
  const inputArgument = process.argv[2];
  const inputFile = path.resolve(ROOT, inputArgument || DEFAULT_INPUT_FILE);
  const previewCountArgument = process.argv[3];
  const previewCount = previewCountArgument === undefined
    ? (inputArgument ? 0 : DEFAULT_PREVIEW_QUESTION_COUNT)
    : Number(previewCountArgument);
  if (!Number.isInteger(previewCount) || previewCount < 0) {
    throw new Error('Preview question count must be a non-negative integer.');
  }
  if (!fs.existsSync(inputFile)) {
    throw new Error(`Question source file not found: ${inputFile}`);
  }

  const bank = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  validateTheoryQuestionBank(bank.questions);
  const { adminDb } = getFirebaseAdmin();
  const existingQuestions = await adminDb.listDocs(QUESTION_COLLECTION);
  const existingBatches = new Map(
    existingQuestions.map(({ id, data }) => [id, data.batch_id])
  );
  const idConflicts = bank.questions.filter(
    (question) =>
      existingBatches.has(question.id) &&
      existingBatches.get(question.id) !== bank.batch_id
  );
  if (idConflicts.length) {
    throw new Error(
      `Question IDs already belong to another batch: ${idConflicts.map((question) => question.id).join(', ')}`
    );
  }
  const previewQuestionIds = choosePreviewQuestionIds(
    bank.questions,
    Math.min(previewCount, bank.questions.length)
  );
  const questions = bank.questions.map((question) => ({
    ...question,
    active: true,
    isPreview: previewQuestionIds.has(question.id),
    batch_id: bank.batch_id,
    bank_name: bank.bank_name
  }));
  const activeQuestionIds = new Set(questions.map((question) => question.id));
  const staleQuestions = existingQuestions
    .filter(({ data }) => data.batch_id === bank.batch_id)
    .filter(({ id }) => !activeQuestionIds.has(id))
    .map(({ id }) => ({
      update: {
        name: adminDb.docName(QUESTION_COLLECTION, id),
        fields: toFirestoreFields({ active: false, isPreview: false })
      },
      updateMask: { fieldPaths: ['active', 'isPreview'] }
    }));

  const questionWrites = questions.map((question) => ({
    update: {
      name: adminDb.docName(QUESTION_COLLECTION, question.id),
      fields: toFirestoreFields(question)
    }
  }));
  const allWrites = [...questionWrites, ...staleQuestions];
  for (let offset = 0; offset < allWrites.length; offset += WRITE_BATCH_SIZE) {
    const writes = allWrites.slice(offset, offset + WRITE_BATCH_SIZE);
    await adminDb.commitWrites(writes);
    console.log(`Updated ${Math.min(offset + WRITE_BATCH_SIZE, allWrites.length)} of ${allWrites.length} question records.`);
  }

  await adminDb.commitWrites([
    {
      update: {
        name: adminDb.docName(BANK_COLLECTION, bank.batch_id),
        fields: toFirestoreFields({
          batch_id: bank.batch_id,
          bank_name: bank.bank_name,
          created_date: bank.created_date,
          language: bank.language,
          question_type: bank.question_type,
          questions_in_batch: questions.length,
          preview_questions_in_batch: previewQuestionIds.size,
          suggested_mock_exam_length: bank.suggested_mock_exam_length,
          official_exam_status: bank.official_exam_status,
          content_note: bank.content_note,
          sources: bank.sources,
          updated_at: new Date().toISOString()
        })
      }
    }
  ]);
  console.log(
    `Question bank ${bank.batch_id} imported (${questions.length} questions, ${previewQuestionIds.size} free previews).`
  );
}

main().catch((error) => {
  console.error('Could not seed the Firebase theory question bank:', error);
  process.exitCode = 1;
});
