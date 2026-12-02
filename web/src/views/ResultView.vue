<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ArrowLeft, RotateCcw } from 'lucide-vue-next'
import EmptyState from '../components/EmptyState.vue'
import PageHeading from '../components/PageHeading.vue'
import QuestionOptions from '../components/QuestionOptions.vue'
import { useLaunch } from '../composables/useLaunch.js'
import { formatDate, formatDuration } from '../domain/format.js'
import { checkAnswer, modeLabels } from '../domain/quiz.js'
import { questionTypes } from '../domain/questions.js'
import { useStudy } from '../stores/study.js'

const route = useRoute()
const { results } = useStudy()
const { launch } = useLaunch()
const result = computed(() => results.value.find((item) => item.id === route.params.id))
const filter = ref('all')
const filters = [{ key: 'all', label: '全部' }, { key: 'wrong', label: '答错' }, { key: 'empty', label: '未答' }]
const rows = computed(() => result.value?.questions.map((question, index) => {
  const selected = result.value.responses[question.id] ?? []
  return { question, index, selected, status: !selected.length ? 'empty' : checkAnswer(question, selected) ? 'correct' : 'wrong' }
}) ?? [])
const visible = computed(() => rows.value.filter((row) => filter.value === 'all' || filter.value === row.status))
const statusLabels = { correct: '答对', wrong: '答错', empty: '未答' }
</script>

<template>
  <RouterLink :to="{ name: 'history' }" class="back-link"><ArrowLeft :size="17" aria-hidden="true" />练习记录</RouterLink>
  <template v-if="result">
    <PageHeading title="答题结果">
      <template #meta>{{ result.bankTitle }} · {{ modeLabels[result.mode] }} · {{ formatDate(result.endedAt) }} · {{ formatDuration(result.endedAt - result.startedAt) }}</template>
      <template #actions><button type="button" class="button button-outline" @click="launch({ id: result.bankId, title: result.bankTitle, questions: result.questions }, result.mode)"><RotateCcw :size="17" aria-hidden="true" />再做一次</button></template>
    </PageHeading>
    <div class="score-summary">
      <div class="score-total"><strong>{{ result.score }}</strong><span>得分 / 100</span></div>
      <div><strong>{{ result.correct }}</strong><span>答对</span></div>
      <div :class="{ 'score-errors': result.incorrect > 0 }"><strong>{{ result.incorrect }}</strong><span>答错</span></div>
      <div><strong>{{ result.unanswered }}</strong><span>未答</span></div>
    </div>
    <section class="content-section">
      <div class="section-heading"><h2>试题解析</h2><div class="segments" aria-label="答题结果筛选"><button v-for="item in filters" :key="item.key" type="button" :aria-pressed="filter === item.key" @click="filter = item.key">{{ item.label }}</button></div></div>
      <div v-if="visible.length" class="detail-stack">
        <details v-for="row in visible" :key="row.question.id" class="review-item" :open="visible.length === 1 || (filter === 'all' && row.index === 0)">
          <summary><span class="list-index">{{ row.index + 1 }}</span><span class="list-stem">{{ row.question.stem }}</span><span class="tag" :data-status="row.status">{{ statusLabels[row.status] }}</span></summary>
          <div class="review-body"><p class="muted">{{ questionTypes[row.question.type] }}</p><QuestionOptions :question="row.question" :selected="row.selected" show-answer /><div v-if="row.question.explanation" class="explanation"><strong>解析</strong><p>{{ row.question.explanation }}</p></div></div>
        </details>
      </div>
      <EmptyState v-else :title="filter === 'wrong' ? '没有答错的题目' : '没有未答的题目'" />
    </section>
  </template>
  <EmptyState v-else title="未找到答题结果" />
</template>
