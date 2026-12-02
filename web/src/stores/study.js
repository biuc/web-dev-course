import { computed, ref } from 'vue'
import { builtInBanks } from '../data/banks.js'
import { maxBankQuestions, newId, validateQuestion } from '../domain/questions.js'
import { summarize, updateMistakes } from '../domain/quiz.js'

const stateKey = 'shiti.study.v1'
const snapshot = (value) => JSON.parse(JSON.stringify(value))
const initialState = () => ({ customBanks: [], active: null, results: [], mistakes: [] })
const storageWarning = ref('')

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey)
    if (!raw) return initialState()
    const saved = JSON.parse(raw)
    if (!Array.isArray(saved.customBanks) || !Array.isArray(saved.results) || !Array.isArray(saved.mistakes)) {
      throw new Error('Invalid saved state')
    }
    if (saved.active && (!saved.active.questions?.length || !saved.active.responses || !saved.active.checked)) {
      throw new Error('Invalid saved session')
    }
    return saved
  } catch {
    storageWarning.value = '无法读取浏览器中的学习记录。'
    return initialState()
  }
}

const state = ref(loadState())
const banks = computed(() => [...builtInBanks, ...state.value.customBanks])
const active = computed(() => state.value.active)
const results = computed(() => state.value.results)
const mistakes = computed(() => state.value.mistakes)
const stats = computed(() => results.value.reduce((total, item) => ({
  answered: total.answered + item.correct + item.incorrect,
  correct: total.correct + item.correct,
}), { answered: 0, correct: 0 }))

function persist() {
  try {
    localStorage.setItem(stateKey, JSON.stringify(state.value))
    storageWarning.value = ''
  } catch {
    storageWarning.value = '浏览器未能保存最新学习数据。关闭页面前可尝试释放本地存储空间。'
  }
}

function saveBank({ id, title, description = '', source = '', questions }) {
  const name = title.trim()
  if (!name || name.length > 80) throw new Error('题库名称须为 1–80 个字。')
  if (questions.length > maxBankQuestions) throw new Error(`单个题库最多 ${maxBankQuestions} 题。`)
  const existing = id ? state.value.customBanks.findIndex((bank) => bank.id === id) : -1
  if (id && existing === -1) throw new Error('未找到可编辑的题库。')
  const bank = {
    id: id ?? newId('bank'), title: name, description: description.trim(), source, theme: 'custom',
    questions: questions.map((item) => ({ ...validateQuestion(item), id: item.id ?? newId('q') })),
  }
  if (existing < 0) state.value.customBanks.push(bank)
  else state.value.customBanks.splice(existing, 1, bank)
  persist()
  return bank
}

function removeBank(id) {
  state.value.customBanks = state.value.customBanks.filter((bank) => bank.id !== id)
  persist()
}

function start(bank, mode) {
  if (!bank.questions.length) return null
  const session = {
    id: newId('run'), bankId: bank.id, bankTitle: bank.title, mode, startedAt: Date.now(),
    questions: snapshot(bank.questions), responses: {}, checked: {}, index: 0,
  }
  state.value.active = session
  persist()
  return session
}

function goToQuestion(index) {
  if (!active.value || index < 0 || index >= active.value.questions.length) return
  active.value.index = index
  persist()
}

function selectAnswer(questionId, choice) {
  const session = active.value
  const question = session?.questions[session.index]
  if (!question || question.id !== questionId || session.checked[questionId] ||
      !Number.isInteger(choice) || choice < 0 || choice >= question.options.length) return
  const selected = session.responses[questionId] ?? []
  session.responses[questionId] = question.type !== 'multiple' ? [choice]
    : selected.includes(choice) ? selected.filter((item) => item !== choice) : [...selected, choice]
  persist()
}

function reveal(questionId) {
  if (!active.value || active.value.mode === 'test' || !active.value.responses[questionId]?.length) return
  active.value.checked[questionId] = true
  persist()
}

function finish(id) {
  if (!active.value || active.value.id !== id) return null
  const item = summarize(snapshot(active.value))
  state.value.results.unshift(item)
  state.value.mistakes = updateMistakes(state.value.mistakes, item)
  state.value.active = null
  persist()
  return item
}

function removeResult(id) {
  state.value.results = state.value.results.filter((item) => item.id !== id)
  persist()
}

function removeMistake(id) {
  state.value.mistakes = state.value.mistakes.filter(({ question }) => question.id !== id)
  persist()
}

export function useStudy() {
  return {
    banks, active, results, mistakes, stats, storageWarning, saveBank, removeBank,
    start, goToQuestion, selectAnswer, reveal, finish, removeResult, removeMistake,
  }
}
