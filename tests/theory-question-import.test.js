import assert from 'node:assert/strict';
import test from 'node:test';
import { prepareTheoryQuestionBatch } from '../api/_lib/theoryQuestionImport.js';

function question(id, text = `Question ${id}`) {
  const options = {
    A: 'First option',
    B: 'Second option',
    C: 'Third option',
    D: 'Fourth option'
  };
  return {
    id,
    category: 'Road rules',
    question: text,
    options,
    correct_option: 'A',
    correct_answer: options.A,
    explanation: 'This is the correct answer.'
  };
}

function bank(batchId, questions, sources = {}) {
  return {
    batch_id: batchId,
    bank_name: `Question bank ${batchId}`,
    sources,
    questions
  };
}

test('question batch import validates question IDs and rejects IDs from another batch', () => {
  assert.throws(
    () => prepareTheoryQuestionBatch(bank('BATCH-2', [question('bad/id')]), [], null),
    /unsupported characters/
  );
  assert.throws(
    () =>
      prepareTheoryQuestionBatch(
        bank('BATCH-2', [question('Q-1')]),
        [{ id: 'Q-1', data: { batch_id: 'BATCH-1' } }],
        null
      ),
    /already belong to another batch/
  );
});

test('same-batch re-import preserves previews and does not remove omitted active questions', () => {
  const prepared = prepareTheoryQuestionBatch(
    bank('BATCH-1', [question('Q-1', 'Updated question'), question('Q-3')]),
    [
      { id: 'Q-1', data: { batch_id: 'BATCH-1', active: true, isPreview: true } },
      { id: 'Q-2', data: { batch_id: 'BATCH-1', active: true, isPreview: false } }
    ],
    { bank_name: 'Old name', created_date: '2026-01-01' }
  );

  assert.equal(prepared.createdCount, 1);
  assert.equal(prepared.updatedCount, 1);
  assert.equal(prepared.questions[0].isPreview, true);
  assert.equal(prepared.questions[1].isPreview, false);
  assert.equal(prepared.metadata.questions_in_batch, 3);
  assert.equal(prepared.metadata.preview_questions_in_batch, 1);
  assert.equal(prepared.metadata.created_date, '2026-01-01');
});

test('question batch import accepts source metadata as an array', () => {
  const sources = [{ name: 'Kenya Road Safety Manual', url: 'https://example.test/source' }];
  const prepared = prepareTheoryQuestionBatch(
    bank('BATCH-ARRAY', [question('Q-ARRAY')], sources),
    [],
    null
  );

  assert.deepEqual(prepared.metadata.sources, sources);
});

test('question batch import rejects duplicate question IDs and malformed questions', () => {
  assert.throws(
    () => prepareTheoryQuestionBatch(bank('BATCH-1', [question('Q-1'), question('Q-1')]), [], null),
    /invalid or duplicate questions/
  );
  assert.throws(
    () => prepareTheoryQuestionBatch(bank('BATCH-1', [{ ...question('Q-2'), correct_option: 'E' }]), [], null),
    /invalid or duplicate questions/
  );
});
