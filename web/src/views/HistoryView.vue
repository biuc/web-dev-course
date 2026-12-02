<script setup>
import { computed, ref } from 'vue'
import { useStudy } from '../stores/study.js'
import { confirmAction } from '../stores/confirmation.js'
import PageHeading from '../components/PageHeading.vue'
import ResultRows from '../components/ResultRows.vue'

const { results, removeResult } = useStudy()
const scope = ref('all')
const scopes = [{ key: 'all', label: '全部' }, { key: 'practice', label: '专题' }, { key: 'test', label: '测试' }, { key: 'review', label: '重练' }]
const visible = computed(() => results.value.filter((result) => scope.value === 'all' || result.mode === scope.value))

async function remove(item) {
  if (await confirmAction({ title: '删除练习记录？', message: `这次「${item.bankTitle}」的答题结果将被删除，错题本不受影响。`, label: '删除记录', danger: true })) removeResult(item.id)
}
</script>

<template>
  <PageHeading title="练习记录"><template #meta>{{ results.length }} 次已完成练习</template></PageHeading>
  <div class="list-tools"><div class="segments" aria-label="练习记录筛选"><button v-for="item in scopes" :key="item.key" type="button" :aria-pressed="scope === item.key" @click="scope = item.key">{{ item.label }}</button></div></div>
  <ResultRows :items="visible" removable @remove="remove" />
</template>
