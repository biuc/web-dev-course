import assert from 'node:assert/strict'
import test from 'node:test'
import { parseQuestionImport, validateQuestion, maxImportLength } from '../../src/domain/questions.js'
import { importExample } from '../../src/data/importExample.js'

test('the text template converts to one question of each supported type in source order', () => {
  const result = parseQuestionImport(importExample)
  assert.deepEqual(result.issues, [])
  assert.deepEqual(result.questions.map(({ type }) => type), ['single', 'multiple', 'boolean'])
  assert.deepEqual(result.questions.map(({ answers }) => answers), [[0], [0, 2], [0]])
  assert.equal(result.questions[0].options[0], '<main>')
})

test('full-width options, multiline content, invalid numbering, and absent answers', () => {
  const result = parseQuestionImport([
    '１．题干', '第二行', 'Ａ．甲', '续行', 'Ｂ．乙', '【答案】Ｂ。', '【解析】第一行', '第二行',
    '２．没有答案', 'A. 甲', 'B. 乙',
    '３．缺少 B', 'A. 甲', 'C. 乙', '答案：A',
  ].join('\n'))
  assert.deepEqual(result.questions.map(({ stem, options, answers, explanation }) => [stem, options, answers, explanation]), [
    ['题干\n第二行', ['甲\n续行', '乙'], [1], '第一行\n第二行'],
  ])
  assert.deepEqual(result.issues, ['第 9 行：未找到答案。', '第 12 行：选项须从 A 开始按顺序排列，不能缺号或重复。'])
})

test('JSON imports preserve explicit order, accept answer letters, and reject malformed entries', () => {
  const result = parseQuestionImport(JSON.stringify({ title: '题库', questions: [
    { stem: '判断', type: 'boolean', answer: '错误' },
    { stem: '选择', options: ['甲', '乙', '丙'], answer: ['A', 'C'] },
    { stem: '无效', options: 42, answer: 'A' },
    { stem: '无效', options: ['甲', '乙'], answers: [3] },
  ] }))
  assert.equal(result.title, '题库')
  assert.deepEqual(result.questions.map(({ answers }) => answers), [[1], [0, 2]])
  assert.equal(result.issues.length, 2)
  assert.equal(parseQuestionImport('{test}').questions.length, 0)
})

test('unstructured prose and oversized sources do not produce fabricated questions', () => {
  for (const source of ['这是笔记，不包含题目。', 'x'.repeat(maxImportLength + 1), '']) {
    const result = parseQuestionImport(source)
    assert.equal(result.questions.length, 0)
    assert.ok(result.issues.length)
  }
})

test('question validation rejects duplicate choices and incomplete answers', () => {
  assert.throws(() => validateQuestion({ stem: '问题', options: ['相同', '相同'], answers: [0] }), /选项文字不能重复/)
  assert.throws(() => validateQuestion({ stem: '多选', type: 'multiple', options: ['甲', '乙'], answers: [0] }), /至少需要两个/)
  assert.throws(() => validateQuestion({ stem: '单选', type: 'single', options: ['甲', '乙'], answers: [] }), /请选择/)
})
