export const optionLetters = 'ABCDEFGH'
export const questionTypes = { single: '单选题', multiple: '多选题', boolean: '判断题' }
export const maxBankQuestions = 100
export const maxImportLength = 180000

export function newId(prefix) {
  const values = globalThis.crypto.getRandomValues(new Uint32Array(3))
  return `${prefix}-${Array.from(values, (value) => value.toString(36)).join('')}`
}

export function emptyQuestion(stem = '') {
  return { stem, type: 'single', options: ['', '', '', ''], answers: [], explanation: '' }
}

const clean = (value) => (typeof value === 'string' ? value.trim() : '')

export function validateQuestion(input) {
  const stem = clean(input?.stem)
  const explanation = clean(input?.explanation)
  const type = input?.type ?? (input?.answers?.length > 1 ? 'multiple' : 'single')
  if (!Object.hasOwn(questionTypes, type)) throw new Error('题型应为 single、multiple 或 boolean。')
  if (!stem || stem.length > 2000) throw new Error('题干须为 1–2000 个字。')
  if (explanation.length > 2000) throw new Error('解析不能超过 2000 个字。')

  const options = type === 'boolean' ? ['正确', '错误'] : (input.options ?? []).map(clean)
  if (options.length < 2 || options.length > 8 || options.some((item) => !item || item.length > 500)) {
    throw new Error('请填写 2–8 个选项，每项不超过 500 个字。')
  }
  if (new Set(options).size !== options.length) throw new Error('选项文字不能重复。')

  const answers = [...new Set(Array.isArray(input.answers) ? input.answers : [])].sort((a, b) => a - b)
  if (answers.some((item) => !Number.isInteger(item) || item < 0 || item >= options.length)) {
    throw new Error('正确答案没有对应的选项。')
  }
  if (type === 'multiple' ? answers.length < 2 : answers.length !== 1) {
    throw new Error(type === 'multiple' ? '多选题至少需要两个正确答案。' : '请选择一个正确答案。')
  }
  return { stem, type, options, answers, explanation }
}

function answerTokens(value) {
  const raw = (Array.isArray(value) ? value.join(',') : clean(value)).normalize('NFKC').toUpperCase()
  const named = { 正确: 'A', 错误: 'B', 对: 'A', 错: 'B', 是: 'A', 否: 'B', TRUE: 'A', FALSE: 'B', '√': 'A', '×': 'B' }
  if (Object.hasOwn(named, raw)) return { letters: [named[raw]], boolean: true }
  const letters = raw.replace(/[\s,，、;；/|+()【】.。]/g, '')
  if (!/^[A-H]+$/.test(letters)) throw new Error('答案须为选项字母（如 A 或 A,C），或“正确 / 错误”。')
  return { letters: [...new Set(letters)], boolean: false }
}

function parseBlock(block) {
  if (!block.answer) throw new Error('未找到答案。')
  const { letters, boolean } = answerTokens(block.answer)
  if (block.options.length === 0 && boolean) {
    return validateQuestion({ ...block, type: 'boolean', answers: [optionLetters.indexOf(letters[0])] })
  }
  const expected = optionLetters.slice(0, block.options.length)
  if (block.options.map(({ label }) => label).join('') !== expected) {
    throw new Error('选项须从 A 开始按顺序排列，不能缺号或重复。')
  }
  return validateQuestion({
    stem: block.stem,
    options: block.options.map(({ value }) => value),
    answers: letters.map((letter) => optionLetters.indexOf(letter)),
    explanation: block.explanation,
  })
}

function parseTextBlocks(text) {
  const blocks = []
  let block
  let field

  const flush = () => {
    if (block) blocks.push(block)
    block = undefined
  }

  text.split(/\r\n?|\n/).forEach((rawLine, index) => {
    const line = rawLine.trim().replace(/^#{1,6}\s+/, '')
    if (!line) return
    const stem = line.match(/^(?:(?:Q\s*)?[\d０-９]{1,4}\s*[.．、)）:：]\s*|第\s*[\d０-９]{1,4}\s*题\s*[:：.、]?\s*|(?:题目|Question)\s*[:：]\s*)(.+)$/i)
    const option = line.match(/^([A-HＡ-Ｈa-hａ-ｈ])\s*[.．、)）:：]\s*(.*)$/)
    const answer = line.match(/^(?:【(?:正确答案|参考答案|答案)】\s*[:：]?|(?:正确答案|参考答案|答案|Answer)\s*[:：])\s*(.*)$/i)
    const explanation = line.match(/^(?:【(?:答案解析|解析|解释)】\s*[:：]?|(?:答案解析|解析|解释|Explanation)\s*[:：])\s*(.*)$/i)

    if (stem) {
      flush()
      block = { line: index + 1, stem: stem[1], options: [], explanation: '', answer: '' }
      field = 'stem'
    } else if (block && answer) {
      block.answer = answer[1]
      field = 'answer'
    } else if (block && explanation) {
      block.explanation = explanation[1]
      field = 'explanation'
    } else if (block && option) {
      block.options.push({ label: option[1].normalize('NFKC').toUpperCase(), value: option[2] })
      field = 'option'
    } else if (block && field === 'option') {
      block.options.at(-1).value += `\n${line}`
    } else if (block && field === 'answer' && !block.answer) {
      block.answer = line
    } else if (block && (field === 'stem' || field === 'explanation')) {
      block[field] += `\n${line}`
    }
  })
  flush()
  return blocks
}

export function parseQuestionImport(text) {
  const source = clean(text).replace(/^\uFEFF/, '')
  if (!source) return { title: '', questions: [], issues: ['没有可解析的题目文字。'] }
  if (source.length > maxImportLength) return { title: '', questions: [], issues: ['单次导入的文本过长，请分批导入。'] }

  const isJson = /^[\[{]/.test(source)
  let title = ''
  let entries
  if (isJson) {
    try {
      const data = JSON.parse(source)
      entries = Array.isArray(data) ? data : data?.questions
      title = clean(data?.title).slice(0, 80)
      if (!Array.isArray(entries)) throw new Error()
    } catch {
      return { title, questions: [], issues: ['JSON 格式不正确，须包含 questions 数组。'] }
    }
  } else {
    entries = parseTextBlocks(source)
  }

  const questions = []
  const issues = []
  if (!entries.length) issues.push('没有识别出编号题目。可以编辑文本，或将内容用作自建题目的题干。')
  if (entries.length > maxBankQuestions) issues.push(`单个题库最多 ${maxBankQuestions} 题，请分批导入。`)

  entries.slice(0, maxBankQuestions).forEach((item, index) => {
    try {
      if (!isJson) {
        questions.push(parseBlock(item))
      } else {
        if (!item || typeof item !== 'object') throw new Error('题目须为 JSON 对象。')
        let answers = item.answers
        if (item.answer != null && answers == null) {
          answers = answerTokens(item.answer).letters.map((letter) => optionLetters.indexOf(letter))
        }
        if (item.options != null && !Array.isArray(item.options)) throw new Error('options 须为数组。')
        questions.push(validateQuestion({ ...item, answers }))
      }
    } catch (error) {
      issues.push(`${isJson ? `第 ${index + 1} 题` : `第 ${item.line} 行`}：${error.message}`)
    }
  })
  return { title, questions, issues }
}
