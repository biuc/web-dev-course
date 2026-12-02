<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ClipboardList, Download, FileText, ListChecks, Pencil, ScanText } from 'lucide-vue-next'
import PageHeading from '../components/PageHeading.vue'
import EmptyState from '../components/EmptyState.vue'
import QuestionOptions from '../components/QuestionOptions.vue'
import { downloadBlob } from '../domain/format.js'
import { emptyQuestion, maxImportLength, parseQuestionImport, questionTypes } from '../domain/questions.js'
import { importExample } from '../data/importExample.js'
import { editorDraft, importDraft } from '../stores/importDraft.js'
import { useStudy } from '../stores/study.js'

const router = useRouter()
const { saveBank } = useStudy()
const material = importDraft.value
importDraft.value = null
const sourceName = material?.source ?? ''
const text = ref(material?.text ?? '')
const title = ref(sourceName.replace(/\.[^.]+$/, '').slice(0, 80))
const parsed = ref(null)
const selection = ref([])
const editor = ref(null)
const error = ref('')
const ready = computed(() => (parsed.value?.questions ?? []).filter((_, index) => selection.value.includes(index)))

watch(text, () => { parsed.value = null; selection.value = []; error.value = '' }, { flush: 'sync' })

function parse() {
  error.value = ''
  parsed.value = parseQuestionImport(text.value)
  selection.value = parsed.value.questions.map((_, index) => index)
  if (parsed.value.title && !title.value.trim()) title.value = parsed.value.title
}

function example() {
  text.value = importExample
  parse()
}

function toEditor(useText = false) {
  const snippet = editor.value ? text.value.slice(editor.value.selectionStart, editor.value.selectionEnd).trim() : ''
  editorDraft.value = {
    title: title.value, source: sourceName,
    questions: useText ? [emptyQuestion((snippet || text.value.trim()).slice(0, 2000))] : ready.value,
  }
  router.push({ name: 'new-bank' })
}

function save() {
  if (!ready.value.length) return
  try {
    const bank = saveBank({ title: title.value, source: sourceName, questions: ready.value })
    router.replace({ name: 'bank', params: { id: bank.id } })
  } catch (exception) {
    error.value = exception.message
  }
}

if (text.value.trim()) parse()
</script>

<template>
  <RouterLink :to="{ name: 'materials' }" class="back-link"><ArrowLeft :size="17" aria-hidden="true" />学习资料</RouterLink>
  <PageHeading title="导入题目">
    <template #meta>{{ sourceName || '编号题目文本 / JSON 题库' }}</template>
    <template #actions><button type="button" class="button button-outline" @click="downloadBlob(new Blob([importExample], { type: 'text/plain;charset=utf-8' }), '题目导入模板.txt')"><Download :size="17" aria-hidden="true" />下载模板</button></template>
  </PageHeading>
  <div class="import-layout">
    <section class="editor-panel" aria-label="原文">
      <div class="panel-head"><span class="panel-step">01</span><h2>原文</h2><button type="button" class="button button-small button-outline" :disabled="Boolean(text.trim())" @click="example"><FileText :size="16" aria-hidden="true" />填入示例</button></div>
      <div class="panel-body">
        <label class="field"><span>题目文本</span><textarea ref="editor" v-model="text" :maxlength="maxImportLength" rows="14" class="source-editor" placeholder="1. 题干&#10;A. 选项一&#10;B. 选项二&#10;答案：A&#10;解析：…"></textarea></label>
        <div class="form-actions"><button type="button" class="button button-primary" :disabled="!text.trim()" @click="parse"><ScanText :size="17" aria-hidden="true" />解析题目</button><button type="button" class="button button-outline" :disabled="!text.trim()" @click="toEditor(true)"><Pencil :size="16" aria-hidden="true" />用作题干</button></div>
      </div>
    </section>
    <form class="editor-panel" aria-label="解析结果" @submit.prevent="save">
      <div class="panel-head"><span class="panel-step">02</span><h2>解析结果</h2><span v-if="parsed" class="tag tag-accent">已选 {{ ready.length }} / {{ parsed.questions.length }} 题</span></div>
      <div class="panel-body">
        <div v-if="parsed?.issues.length" class="notice notice-warning" role="status">
          <strong>未导入项（{{ parsed.issues.length }}）</strong><ul><li v-for="issue in parsed.issues.slice(0, 10)" :key="issue">{{ issue }}</li></ul><p v-if="parsed.issues.length > 10">另有 {{ parsed.issues.length - 10 }} 项。</p>
        </div>
        <template v-if="parsed?.questions.length">
          <label class="field"><span>题库名称</span><input v-model="title" type="text" required maxlength="80" placeholder="例如：Web 前端专项练习" /></label>
          <div class="candidate-list">
            <div v-for="(question, index) in parsed.questions" :key="index" class="candidate-item">
              <input v-model="selection" type="checkbox" :value="index" :aria-label="`导入第 ${index + 1} 题`" />
              <details><summary><span>{{ question.stem }}</span><span class="tag">{{ questionTypes[question.type] }}</span></summary><div class="candidate-body"><QuestionOptions :question="question" show-answer /><p v-if="question.explanation" class="muted">{{ question.explanation }}</p></div></details>
            </div>
          </div>
          <p v-if="error" class="notice notice-warning" role="alert">{{ error }}</p>
          <div class="form-actions"><button type="submit" class="button button-primary" :disabled="!ready.length"><ListChecks :size="17" aria-hidden="true" />保存为题库</button><button type="button" class="button button-outline" :disabled="!ready.length" @click="toEditor()"><Pencil :size="16" aria-hidden="true" />编辑选中题目</button></div>
        </template>
        <EmptyState v-else :title="parsed ? '没有可导入的题目' : '暂无解析结果'"><template #icon><ClipboardList :size="22" aria-hidden="true" /></template></EmptyState>
      </div>
    </form>
  </div>
</template>
