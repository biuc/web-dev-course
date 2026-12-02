<script setup>
defineProps({ title: { type: String, required: true } })
</script>

<template>
  <header class="page-heading">
    <div>
      <h1>{{ title }}</h1>
      <p v-if="$slots.meta" class="heading-meta"><slot name="meta" /></p>
    </div>
    <div v-if="$slots.actions" class="heading-actions"><slot name="actions" /></div>
  </header>
</template>
