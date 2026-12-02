import assert from 'node:assert/strict'
import test from 'node:test'
import { builtInBanks, featuredBank } from '../../src/data/banks.js'
import { validateQuestion } from '../../src/domain/questions.js'
import { checkAnswer, summarize, updateMistakes } from '../../src/domain/quiz.js'

test('built-in banks are valid, and the featured test has a fixed order', () => {
  const questions = builtInBanks.flatMap((item) => item.questions)
  assert.equal(questions.length, 24)
  assert.equal(new Set(questions.map(({ id }) => id)).size, 24)
  for (const question of questions) assert.doesNotThrow(() => validateQuestion(question))
  assert.deepEqual(featuredBank.questions.map(({ id }) => id), [
    'html-1', 'html-2', 'html-3', 'css-1', 'css-2', 'css-3', 'js-1', 'js-2', 'js-3', 'vue-1', 'vue-2', 'vue-3',
  ])
})

test('multiple choice is order-insensitive and requires exactly the correct set', () => {
  const question = { answers: [0, 2] }
  assert.equal(checkAnswer(question, [2, 0]), true)
  for (const answer of [[0], [0, 1, 2], [0, 0], [], undefined]) assert.equal(checkAnswer(question, answer), false)
})

test('test results distinguish correct, wrong and unanswered', () => {
  const questions = featuredBank.questions.slice(0, 3)
  const session = { questions, responses: { 'html-1': [0], 'html-2': [2] } }
  const result = summarize(session, 100)
  assert.deepEqual([result.correct, result.incorrect, result.unanswered, result.score, result.endedAt], [1, 1, 1, 33, 100])
})

test('wrong questions accumulate and only successful review removes them', () => {
  const questions = featuredBank.questions.slice(0, 2)
  const result = { bankTitle: 'HTML', mode: 'test', endedAt: 1, questions, responses: { 'html-1': [1] } }
  const first = updateMistakes([], result)
  assert.equal(first.length, 1)
  assert.equal(first[0].question.id, 'html-1')
  const second = updateMistakes(first, { ...result, endedAt: 2 })
  assert.equal(second[0].count, 2)
  const correct = { ...result, responses: { 'html-1': [0] } }
  assert.equal(updateMistakes(second, correct).length, 1)
  assert.deepEqual(updateMistakes(second, { ...correct, mode: 'review' }), [])
})
