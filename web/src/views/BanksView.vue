<script setup>
import { computed, ref } from 'vue'
import { ClipboardCheck, Plus, Search } from 'lucide-vue-next'
import PageHeading from '../components/PageHeading.vue'
import EmptyState from '../components/EmptyState.vue'
import BankRow from '../components/BankRow.vue'
import { useStudy } from '../stores/study.js'
import { useLaunch } from '../composables/useLaunch.js'
import { featuredBank } from '../data/banks.js'

const { banks } = useStudy()
const { launch } = useLaunch()
const scope = ref('all')
const search = ref('')
const scopes = [{ key: 'all', label: '全部' }, { key: 'builtIn', label: '内置' }, { key: 'custom', label: '自建' }]
const visible = computed(() => banks.value.filter((bank) =>
  (scope.value === 'all' || Boolean(bank.builtIn) === (scope.value === 'builtIn')) &&
  `${bank.title} ${bank.subtitle ?? ''} ${bank.source ?? ''}`.toLowerCase().includes(search.value.toLowerCase().trim())))
</script>

<template>
  <PageHeading title="练习题库">
    <template #meta>{{ banks.length }} 个题库 · {{ banks.reduce((sum, bank) => sum + bank.questions.length, 0) }} 道题</template>
    <template #actions><RouterLink :to="{ name: 'new-bank' }" class="button button-primary"><Plus :size="18" aria-hidden="true" />新建题库</RouterLink></template>
  </PageHeading>
  <div class="list-tools">
    <div class="segments" aria-label="题库类型"><button v-for="item in scopes" :key="item.key" type="button" :aria-pressed="scope === item.key" @click="scope = item.key">{{ item.label }}</button></div>
    <label class="search-field"><Search :size="18" aria-hidden="true" /><input v-model="search" type="search" placeholder="搜索题库" aria-label="搜索题库" /></label>
  </div>
  <ul v-if="visible.length" class="bank-index"><li v-for="bank in visible" :key="bank.id"><BankRow :bank="bank" /></li></ul>
  <EmptyState v-else :title="search.trim() ? '没有匹配的题库' : '暂无自建题库'">
    <RouterLink v-if="!search.trim()" :to="{ name: 'new-bank' }" class="text-link">新建题库</RouterLink>
  </EmptyState>
  <div class="mode-row section-gap">
    <ClipboardCheck class="mode-icon" :size="21" aria-hidden="true" />
    <div><h2>{{ featuredBank.title }}</h2><p>{{ featuredBank.questions.length }} 道题 · 固定顺序</p></div>
    <button type="button" class="button button-outline" @click="launch(featuredBank, 'test')">开始测试</button>
  </div>
</template>
