<script setup>
import { computed, nextTick, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import PageHeading from '../components/PageHeading.vue'
import EmptyState from '../components/EmptyState.vue'
import QuestionOptions from '../components/QuestionOptions.vue'
import { useStudy } from '../stores/study.js'
import { confirmAction } from '../stores/confirmation.js'
import { checkAnswer, modeLabels } from '../domain/quiz.js'
import { questionTypes } from '../domain/questions.js'

const route = useRoute()
const router = useRouter()
const { active, results, goToQuestion, selectAnswer, reveal, finish } = useStudy()
const session = computed(() => active.value?.id === route.params.id ? active.value : null)
const past = computed(() => results.value.some((item) => item.id === route.params.id))
const question = computed(() => session.value?.questions[session.value.index])
const selected = computed(() => session.value?.responses[question.value?.id] ?? [])
const checked = computed(() => Boolean(session.value?.checked[question.value?.id]))
const count = computed(() => session.value?.questions.filter((item) => session.value.responses[item.id]?.length).length ?? 0)
const titleRef = ref(null)

async function go(index) {
  goToQuestion(index)
  await nextTick()
  titleRef.value?.focus({ preventScroll: true })
  titleRef.value?.scrollIntoView({ block: 'nearest' })
}

async function submit() {
  if (!session.value) return
  const id = session.value.id
  const pending = session.value.questions.length - count.value
  const accepted = await confirmAction({ title: '确认交卷？', message: pending ? `还有 ${pending} 道题未答，未答题不计分。` : '交卷后答案不可修改。', label: '交卷' })
  if (!accepted) return
  const result = finish(id)
  if (result) router.replace({ name: 'result', params: { id: result.id } })
}
</script>

<template>
  <RouterLink :to="{ name: 'banks' }" class="back-link"><ArrowLeft :size="17" aria-hidden="true" />练习题库</RouterLink>
  <template v-if="session && question">
    <PageHeading class="session-heading" :title="session.bankTitle">
      <template #meta>{{ modeLabels[session.mode] }}</template>
      <template #actions><button type="button" class="button button-primary" @click="submit">交卷</button></template>
    </PageHeading>
    <div class="quiz-layout">
      <section class="question-panel" :aria-label="`第 ${session.index + 1} 题`">
        <div class="question-main">
          <span class="question-number" aria-hidden="true">{{ String(session.index + 1).padStart(2, '0') }}</span>
          <div class="question-copy">
            <h2 ref="titleRef" class="question-title" tabindex="-1">{{ question.stem }}</h2>
            <p class="question-meta">{{ questionTypes[question.type] }}</p>
          </div>
        </div>
        <QuestionOptions :key="question.id" :question="question" :selected="selected" :show-answer="checked" @select="selectAnswer(question.id, $event)" />
        <div v-if="checked" class="explanation" :class="checkAnswer(question, selected) ? 'is-correct' : 'is-incorrect'" role="status">
          <strong>{{ checkAnswer(question, selected) ? '回答正确' : '回答错误' }}</strong><p v-if="question.explanation">{{ question.explanation }}</p>
        </div>
        <div class="question-actions">
          <button type="button" class="button button-outline" :disabled="session.index === 0" @click="go(session.index - 1)"><ChevronLeft :size="17" aria-hidden="true" />上一题</button>
          <button v-if="session.mode !== 'test' && !checked" type="button" class="button button-primary" :disabled="!selected.length" @click="reveal(question.id)"><Check :size="17" aria-hidden="true" />检查答案</button>
          <button v-if="session.index < session.questions.length - 1" type="button" class="button button-outline" @click="go(session.index + 1)">下一题<ChevronRight :size="17" aria-hidden="true" /></button>
          <button v-else type="button" class="button button-outline" @click="submit">完成<ArrowRight :size="17" aria-hidden="true" /></button>
        </div>
      </section>
      <aside class="answer-map">
        <div class="map-heading"><h2>答题卡</h2><span>已答 {{ count }} / {{ session.questions.length }}</span></div>
        <div class="progress-track" role="progressbar" aria-label="答题进度" :aria-valuemax="session.questions.length" :aria-valuenow="count"><span :style="{ width: `${count / session.questions.length * 100}%` }"></span></div>
        <div class="map-grid">
          <button v-for="(item, index) in session.questions" :key="item.id" class="paper-index" type="button"
            :class="{ answered: session.responses[item.id]?.length, current: session.index === index }"
            :aria-current="session.index === index ? 'step' : undefined"
            :aria-label="`第 ${index + 1} 题，${session.responses[item.id]?.length ? '已答' : '未答'}`" @click="go(index)">
            {{ index + 1 }}<Check v-if="session.responses[item.id]?.length" class="map-check" :size="12" aria-hidden="true" />
          </button>
        </div>
        <div class="map-legend"><span><i></i>未答</span><span><Check :size="13" aria-hidden="true" />已答</span></div>
      </aside>
    </div>
  </template>
  <EmptyState v-else :title="past ? '这场练习已交卷' : '未找到进行中的练习'">
    <RouterLink v-if="past" :to="{ name: 'result', params: { id: route.params.id } }" class="text-link">查看结果</RouterLink>
  </EmptyState>
</template>
