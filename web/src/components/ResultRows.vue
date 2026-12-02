<script setup>
import { ChevronRight, History, Trash2 } from 'lucide-vue-next'
import { formatDate } from '../domain/format.js'
import { modeLabels } from '../domain/quiz.js'
import EmptyState from './EmptyState.vue'

defineProps({ items: { type: Array, required: true }, removable: Boolean })
defineEmits(['remove'])
</script>

<template>
  <div v-if="items.length" class="record-list">
    <div v-for="item in items" :key="item.id" class="record-row">
      <RouterLink class="record-link" :to="{ name: 'result', params: { id: item.id } }">
        <span class="record-name"><strong>{{ item.bankTitle }}</strong><small>{{ modeLabels[item.mode] }} · {{ formatDate(item.endedAt) }}</small></span>
        <span class="record-score">{{ item.score }} <small>分</small></span>
        <ChevronRight :size="16" class="muted" aria-hidden="true" />
      </RouterLink>
      <button v-if="removable" type="button" class="icon-button danger-ink" aria-label="删除记录" title="删除记录" @click="$emit('remove', item)"><Trash2 :size="16" /></button>
    </div>
  </div>
  <EmptyState v-else title="暂无练习记录">
    <template #icon><History :size="22" aria-hidden="true" /></template>
    <RouterLink :to="{ name: 'banks' }" class="text-link">浏览练习题库 <ChevronRight :size="15" aria-hidden="true" /></RouterLink>
  </EmptyState>
</template>
