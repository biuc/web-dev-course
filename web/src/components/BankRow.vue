<script setup>
import { ChevronRight, LibraryBig } from 'lucide-vue-next'

defineProps({ bank: { type: Object, required: true }, chapter: Number })
</script>

<template>
  <RouterLink class="bank-row" :to="{ name: 'bank', params: { id: bank.id } }">
    <span v-if="chapter" class="bank-number" aria-hidden="true">{{ String(chapter).padStart(2, '0') }}</span>
    <LibraryBig v-else :size="18" class="bank-symbol" aria-hidden="true" />
    <span class="bank-name"><strong>{{ bank.title }}</strong><small v-if="bank.subtitle || bank.description || bank.source">{{ bank.subtitle || bank.description || bank.source }}</small></span>
    <span class="bank-count">{{ bank.questions.length }} 题</span>
    <ChevronRight :size="17" class="bank-arrow" aria-hidden="true" />
  </RouterLink>
</template>
