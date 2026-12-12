import fs from 'node:fs';
import path from 'node:path';
import { getFirebaseAdmin, toFirestoreFields } from '../api/_lib/firebaseAdmin.js';
import { validateTheoryQuestionBank } from '../src/utils/theoryUtils.js';

const ROOT = process.cwd();
const INPUT_FILE = path.join(ROOT, 'kmtb_ntsa_question_bank_batch_001.json');
const QUESTION_COLLECTION = 'theoryQuestions';
const BANK_COLLECTION = 'theoryQuestionBanks';
const WRITE_BATCH_SIZE = 400;

async function main() {
  if (!fs.existsSync(INPUT_FILE)) {
    throw new Error(`Question source file not found: ${INPUT_FILE}`);
  }

  const bank = JSON.parse(fs.readFileSync(INPUT_FILE, 'utf8'));
  validateTheoryQuestionBank(bank.questions);
  const { adminDb } = getFirebaseAdmin();
  const questions = bank.questions.map((question) => ({
    ...question,
    active: true,
    batch_id: bank.batch_id,
    bank_name: bank.bank_name
  }));

  for (let offset = 0; offset < questions.length; offset += WRITE_BATCH_SIZE) {
    const writes = questions.slice(offset, offset + WRITE_BATCH_SIZE).map((question) => ({
      update: {
        name: adminDb.docName(QUESTION_COLLECTION, question.id),
        fields: toFirestoreFields(question)
      }
    }));
    await adminDb.commitWrites(writes);
    console.log(`Imported ${Math.min(offset + WRITE_BATCH_SIZE, questions.length)} of ${questions.length} questions.`);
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
          suggested_mock_exam_length: bank.suggested_mock_exam_length,
          official_exam_status: bank.official_exam_status,
          content_note: bank.content_note,
          sources: bank.sources,
          updated_at: new Date().toISOString()
        })
      }
    }
  ]);
  console.log(`Question bank ${bank.batch_id} is available in Firestore.`);
}

main().catch((error) => {
  console.error('Could not seed the Firebase theory question bank:', error);
  process.exitCode = 1;
});
