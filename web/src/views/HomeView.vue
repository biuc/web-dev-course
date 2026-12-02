<script setup>
import { ArrowRight, BookOpen, ChevronRight, Clock3 } from 'lucide-vue-next'
import { computed } from 'vue'
import { useStudy } from '../stores/study.js'
import { useLaunch } from '../composables/useLaunch.js'
import { builtInBanks, featuredBank } from '../data/banks.js'
import BankRow from '../components/BankRow.vue'
import PageHeading from '../components/PageHeading.vue'
import ResultRows from '../components/ResultRows.vue'

const { active, mistakes, results, stats } = useStudy()
const { launch } = useLaunch()
const chapterByQuestion = new Map(builtInBanks.flatMap((bank) => bank.questions.map((item) => [item.id, bank])))
const outline = []
for (const [index, question] of featuredBank.questions.entries()) {
  const chapter = chapterByQuestion.get(question.id)
  if (!chapter) continue
  if (outline.at(-1)?.bank !== chapter) outline.push({ bank: chapter, numbers: [] })
  outline.at(-1).numbers.push(index + 1)
}
const questionTotal = builtInBanks.reduce((total, bank) => total + bank.questions.length, 0)
const metrics = computed(() => [
  { label: '完成练习', value: results.value.length, unit: '次' },
  { label: '累计答题', value: stats.value.answered, unit: '题' },
  { label: '答题正确率', value: stats.value.answered ? `${Math.round(stats.value.correct / stats.value.answered * 100)}%` : '暂无' },
  { label: '待复习错题', value: mistakes.value.length, unit: '题' },
])
const resumeCount = computed(() => active.value?.questions.filter((question) => active.value.responses[question.id]?.length).length ?? 0)
const resumingFeatured = computed(() => active.value?.bankId === featuredBank.id && active.value.mode === 'test')
</script>

<template>
  <PageHeading class="workbook-heading" title="Web 前端练习册">
    <template #meta>{{ builtInBanks.length }} 个专题、{{ questionTotal }} 道练习题</template>
  </PageHeading>

  <RouterLink v-if="active" class="resume-row" :to="{ name: 'session', params: { id: active.id } }">
    <Clock3 :size="19" aria-hidden="true" />
    <span class="resume-title"><strong>{{ active.bankTitle }}</strong><small>已答 {{ resumeCount }} / {{ active.questions.length }} 题</small></span>
    <span class="text-link">继续答题 <ArrowRight :size="16" aria-hidden="true" /></span>
  </RouterLink>

  <section class="exam-entry" aria-labelledby="exam-title">
    <div class="exam-intro">
      <h2 id="exam-title">{{ featuredBank.title }}</h2>
      <p>{{ featuredBank.questions.length }} 道题，按固定顺序作答</p>
      <button type="button" class="button button-primary" @click="launch(featuredBank, 'test')">
        {{ resumingFeatured ? '继续测试' : '开始测试' }} <ArrowRight :size="17" aria-hidden="true" />
      </button>
    </div>
    <div class="exam-outline" aria-labelledby="outline-title">
      <h3 id="outline-title">试卷目录</h3>
      <ol class="outline-chapters">
        <li v-for="(chapter, index) in outline" :key="`${chapter.bank.id}-${index}`">
          <span>{{ chapter.bank.title }}</span>
          <ol class="outline-numbers" :aria-label="`${chapter.bank.title}题号`">
            <li v-for="number in chapter.numbers" :key="number" class="paper-index">{{ String(number).padStart(2, '0') }}</li>
          </ol>
        </li>
      </ol>
    </div>
  </section>

  <div class="study-layout">
    <section aria-labelledby="featured-banks">
      <div class="section-heading"><h2 id="featured-banks">专题练习</h2><RouterLink :to="{ name: 'banks' }" class="text-link">全部题库 <ChevronRight :size="16" aria-hidden="true" /></RouterLink></div>
      <ol class="bank-index chapter-index" role="list"><li v-for="(bank, index) in builtInBanks" :key="bank.id"><BankRow :bank="bank" :chapter="index + 1" /></li></ol>
    </section>

    <aside class="study-log" aria-label="学习记录概览">
      <section aria-labelledby="study-totals-title">
        <div class="section-heading"><h2 id="study-totals-title">练习统计</h2></div>
        <dl class="study-totals">
          <div v-for="item in metrics" :key="item.label"><dt>{{ item.label }}</dt><dd>{{ item.value }} <small v-if="item.unit">{{ item.unit }}</small></dd></div>
        </dl>
      </section>
      <section class="content-section" aria-labelledby="recent-results">
        <div class="section-heading"><h2 id="recent-results">最近练习</h2><RouterLink :to="{ name: 'history' }" class="text-link">全部记录 <ChevronRight :size="15" aria-hidden="true" /></RouterLink></div>
        <ResultRows v-if="results.length" :items="results.slice(0, 3)" />
        <p v-else class="study-empty"><BookOpen :size="18" aria-hidden="true" />暂无练习记录</p>
      </section>
    </aside>
  </div>
</template>
