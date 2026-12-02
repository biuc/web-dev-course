<script setup>
import { onMounted, ref } from 'vue'
import { X } from 'lucide-vue-next'

defineProps({ title: { type: String, required: true } })
const emit = defineEmits(['close'])
const dialog = ref(null)
onMounted(() => dialog.value.showModal())
</script>

<template>
  <Teleport to="body">
    <dialog ref="dialog" class="modal" :aria-label="title" @cancel.prevent="emit('close')" @click.self="emit('close')">
      <div class="modal-inner">
        <header class="modal-head"><h2>{{ title }}</h2><button class="icon-button" type="button" aria-label="关闭" title="关闭" @click="emit('close')"><X :size="20" /></button></header>
        <slot />
      </div>
    </dialog>
  </Teleport>
</template>
