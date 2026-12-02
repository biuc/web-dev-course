<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, BookOpen, ClipboardCheck, Download, Pencil, Trash2 } from 'lucide-vue-next'
import { useStudy } from '../stores/study.js'
import { useLaunch } from '../composables/useLaunch.js'
import { confirmAction } from '../stores/confirmation.js'
import { downloadBlob } from '../domain/format.js'
import { questionTypes } from '../domain/questions.js'
import PageHeading from '../components/PageHeading.vue'
import EmptyState from '../components/EmptyState.vue'

const route = useRoute()
const router = useRouter()
const { banks, active, removeBank } = useStudy()
const { launch } = useLaunch()
const bank = computed(() => banks.value.find((item) => item.id === route.params.id))
const canResume = (mode) => active.value?.bankId === bank.value?.id && active.value?.mode === mode

function exportBank() {
  const { title, questions } = bank.value
  const text = JSON.stringify({ title, questions: questions.map(({ id, ...question }) => question) }, null, 2)
  downloadBlob(new Blob([text], { type: 'application/json' }), `${title}.json`)
}

async function deleteBank() {
  if (await confirmAction({ title: '删除题库？', message: `「${bank.value.title}」中的题目会删除，已完成的练习记录仍然保留。`, label: '删除题库', danger: true })) {
    removeBank(bank.value.id)
    router.replace({ name: 'banks' })
  }
}
</script>

<template>
  <RouterLink :to="{ name: 'banks' }" class="back-link"><ArrowLeft :size="17" aria-hidden="true" />练习题库</RouterLink>
  <template v-if="bank">
    <PageHeading :title="bank.title">
      <template #meta>{{ bank.builtIn ? '内置专题' : '自建题库' }} · {{ bank.questions.length }} 道题<span v-if="bank.description || bank.subtitle"> · {{ bank.description || bank.subtitle }}</span><span v-if="bank.source"> · {{ bank.source }}</span></template>
      <template #actions>
        <button type="button" class="icon-button button-outline" aria-label="导出题库" title="导出题库" @click="exportBank"><Download :size="18" /></button>
        <RouterLink v-if="!bank.builtIn" :to="{ name: 'edit-bank', params: { id: bank.id } }" class="button button-outline"><Pencil :size="17" aria-hidden="true" />编辑</RouterLink>
        <button v-if="!bank.builtIn" type="button" class="icon-button button-outline danger-ink" aria-label="删除题库" title="删除题库" @click="deleteBank"><Trash2 :size="18" /></button>
      </template>
    </PageHeading>
    <div class="mode-list">
      <div class="mode-row"><BookOpen class="mode-icon" :size="20" aria-hidden="true" /><div><h2>专题练习</h2><p>逐题核对</p></div><button type="button" class="button button-primary" :disabled="!bank.questions.length" @click="launch(bank, 'practice')">{{ canResume('practice') ? '继续练习' : '开始练习' }}</button></div>
      <div class="mode-row"><ClipboardCheck class="mode-icon" :size="20" aria-hidden="true" /><div><h2>顺序测试</h2><p>交卷后判分</p></div><button type="button" class="button button-outline" :disabled="!bank.questions.length" @click="launch(bank, 'test')">{{ canResume('test') ? '继续测试' : '开始测试' }}</button></div>
    </div>
    <section class="content-section">
      <div class="section-heading"><h2>题目目录</h2><span class="muted">{{ bank.questions.length }} 题</span></div>
      <ol v-if="bank.questions.length" class="question-list"><li v-for="(question, index) in bank.questions" :key="question.id"><span class="list-index">{{ String(index + 1).padStart(2, '0') }}</span><span class="list-stem">{{ question.stem }}</span><span class="tag">{{ questionTypes[question.type] }}</span></li></ol>
      <EmptyState v-else title="题库还没有题目"><RouterLink :to="{ name: 'edit-bank', params: { id: bank.id } }" class="text-link">添加题目</RouterLink></EmptyState>
    </section>
  </template>
  <EmptyState v-else title="未找到题库" />
</template>
