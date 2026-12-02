<script setup>
import { computed, ref } from 'vue'
import { CircleCheck, RotateCcw, Search, Trash2 } from 'lucide-vue-next'
import PageHeading from '../components/PageHeading.vue'
import EmptyState from '../components/EmptyState.vue'
import QuestionOptions from '../components/QuestionOptions.vue'
import { useStudy } from '../stores/study.js'
import { confirmAction } from '../stores/confirmation.js'
import { useLaunch } from '../composables/useLaunch.js'
import { formatDate } from '../domain/format.js'

const { mistakes, active, removeMistake } = useStudy()
const { launch } = useLaunch()
const search = ref('')
const visible = computed(() => mistakes.value.filter(({ question, bankTitle }) => `${question.stem} ${bankTitle}`.toLowerCase().includes(search.value.trim().toLowerCase())))
const review = (items) => launch({ id: items.length === 1 ? `mistake-${items[0].question.id}` : 'mistakes', title: '错题重练', questions: items.map(({ question }) => question) }, 'review')

async function remove(item) {
  if (await confirmAction({ title: '移除这道错题？', message: '原题和练习记录仍会保留。', label: '移除错题', danger: true })) removeMistake(item.question.id)
}
</script>

<template>
  <PageHeading title="错题本">
    <template #meta>{{ mistakes.length }} 道待复习</template>
    <template #actions>
      <RouterLink v-if="active?.mode === 'review'" :to="{ name: 'session', params: { id: active.id } }" class="button button-outline">继续重练</RouterLink>
      <button v-if="visible.length" type="button" class="button button-primary" @click="review(visible)"><RotateCcw :size="17" aria-hidden="true" />{{ search.trim() ? '重练筛选结果' : '开始重练' }}</button>
    </template>
  </PageHeading>
  <div v-if="mistakes.length" class="list-tools"><label class="search-field"><Search :size="18" aria-hidden="true" /><input v-model="search" type="search" placeholder="搜索错题" aria-label="搜索错题" /></label></div>
  <div v-if="visible.length" class="detail-stack">
    <details v-for="item in visible" :key="item.question.id" class="review-item">
      <summary><span class="list-stem">{{ item.question.stem }}</span><span class="tag" data-status="wrong">错 {{ item.count }} 次</span></summary>
      <div class="review-body">
        <p class="muted">{{ item.bankTitle }} · {{ formatDate(item.lastAt) }}</p>
        <QuestionOptions :question="item.question" :selected="item.answer" show-answer />
        <div v-if="item.question.explanation" class="explanation"><strong>解析</strong><p>{{ item.question.explanation }}</p></div>
        <div class="question-actions"><button type="button" class="button button-outline" @click="review([item])"><RotateCcw :size="16" aria-hidden="true" />重练此题</button><button type="button" class="icon-button danger-ink" aria-label="移除错题" title="移除错题" @click="remove(item)"><Trash2 :size="16" /></button></div>
      </div>
    </details>
  </div>
  <EmptyState v-else :title="mistakes.length ? '没有匹配的错题' : '暂时没有错题'">
    <template #icon><CircleCheck :size="22" aria-hidden="true" /></template>
    <RouterLink v-if="!mistakes.length" :to="{ name: 'banks' }" class="text-link">去练习</RouterLink>
  </EmptyState>
</template>
