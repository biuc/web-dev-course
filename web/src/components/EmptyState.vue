<script setup>
import { Inbox } from 'lucide-vue-next'
defineProps({ title: { type: String, required: true }, detail: String })
</script>

<template>
  <div class="empty-state">
    <div class="empty-icon"><slot name="icon"><Inbox :size="23" aria-hidden="true" /></slot></div>
    <strong>{{ title }}</strong>
    <p v-if="detail">{{ detail }}</p>
    <slot />
  </div>
</template>
