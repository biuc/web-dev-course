<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, ArrowLeft, ArrowUp, ChevronDown, ChevronRight, Plus, Save, Trash2 } from 'lucide-vue-next'
import EmptyState from '../components/EmptyState.vue'
import PageHeading from '../components/PageHeading.vue'
import QuestionEditor from '../components/QuestionEditor.vue'
import { emptyQuestion, maxBankQuestions, newId, questionTypes, validateQuestion } from '../domain/questions.js'
import { editorDraft } from '../stores/importDraft.js'
import { useStudy } from '../stores/study.js'

const route = useRoute()
const router = useRouter()
const { banks, saveBank } = useStudy()
const editing = route.name === 'edit-bank'
const original = editing ? banks.value.find((item) => item.id === route.params.id && !item.builtIn) : null
const draft = !editing ? editorDraft.value : null
editorDraft.value = null
const title = ref(original?.title ?? draft?.title ?? '')
const description = ref(original?.description ?? '')
const source = original?.source ?? draft?.source ?? ''
const wrap = (item) => ({ ...item, options: [...item.options], answers: [...item.answers], key: newId('editor') })
const questions = ref((original?.questions ?? draft?.questions ?? [emptyQuestion()]).map(wrap))
const expanded = ref(questions.value[0]?.key ?? '')
const error = ref('')
const back = computed(() => original ? { name: 'bank', params: { id: original.id } } : { name: 'banks' })

function add() {
  if (questions.value.length >= maxBankQuestions) return
  const question = wrap(emptyQuestion())
  questions.value.push(question)
  expanded.value = question.key
}

function move(index, offset) {
  const position = index + offset
  if (position < 0 || position >= questions.value.length) return
  const [item] = questions.value.splice(index, 1)
  questions.value.splice(position, 0, item)
}

function submit() {
  error.value = ''
  for (const [index, item] of questions.value.entries()) {
    try { validateQuestion(item) } catch (exception) {
      expanded.value = item.key
      error.value = `第 ${index + 1} 题：${exception.message}`
      return
    }
  }
  try {
    const bank = saveBank({ id: original?.id, title: title.value, description: description.value, source, questions: questions.value })
    router.replace({ name: 'bank', params: { id: bank.id } })
  } catch (exception) {
    error.value = exception.message
  }
}
</script>

<template>
  <RouterLink :to="back" class="back-link"><ArrowLeft :size="17" aria-hidden="true" />{{ original ? '题库详情' : '练习题库' }}</RouterLink>
  <PageHeading :title="editing ? '编辑题库' : '新建题库'"><template v-if="source" #meta>{{ source }}</template></PageHeading>
  <EmptyState v-if="editing && !original" title="没有可编辑的题库" />
  <form v-else class="bank-editor" @submit.prevent="submit">
    <div class="editor-panel panel-body editor-metadata">
      <label class="field"><span>题库名称</span><input v-model="title" type="text" maxlength="80" required placeholder="例如：JavaScript 基础" /></label>
      <label class="field"><span>简短说明 <small>可选</small></span><input v-model="description" type="text" maxlength="100" placeholder="例如：数组、模块与浏览器事件" /></label>
    </div>
    <section class="content-section">
      <div class="section-heading"><div><h2>题目</h2><p class="heading-meta">{{ questions.length }} / {{ maxBankQuestions }} 题</p></div><button type="button" class="button button-outline" :disabled="questions.length >= maxBankQuestions" @click="add"><Plus :size="17" aria-hidden="true" />添加题目</button></div>
      <EmptyState v-if="!questions.length" title="当前题库没有题目" />
      <div v-else class="detail-stack">
        <section v-for="(item, index) in questions" :key="item.key" class="editor-question">
          <div class="editor-question-head">
            <button type="button" class="editor-toggle" :aria-expanded="expanded === item.key" @click="expanded = expanded === item.key ? '' : item.key"><component :is="expanded === item.key ? ChevronDown : ChevronRight" :size="17" aria-hidden="true" /><span class="list-index">{{ index + 1 }}</span><strong>{{ item.stem.trim() || '未命名题目' }}</strong><span class="tag">{{ questionTypes[item.type] }}</span></button>
            <div class="inline-tools"><button type="button" class="icon-button" :disabled="index === 0" aria-label="上移题目" title="上移题目" @click="move(index, -1)"><ArrowUp :size="16" /></button><button type="button" class="icon-button" :disabled="index === questions.length - 1" aria-label="下移题目" title="下移题目" @click="move(index, 1)"><ArrowDown :size="16" /></button><button type="button" class="icon-button danger-ink" aria-label="移除题目" title="移除题目" @click="questions.splice(index, 1)"><Trash2 :size="16" /></button></div>
          </div>
          <QuestionEditor v-if="expanded === item.key" v-model="questions[index]" />
        </section>
      </div>
    </section>
    <p v-if="error" class="notice notice-warning" role="alert">{{ error }}</p>
    <div class="form-actions editor-submit"><button class="button button-primary" type="submit"><Save :size="17" aria-hidden="true" />保存题库</button><RouterLink :to="back" class="button button-outline">取消</RouterLink></div>
  </form>
</template>
