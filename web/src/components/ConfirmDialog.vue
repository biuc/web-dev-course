<script setup>
import { pendingConfirmation, settleConfirmation } from '../stores/confirmation.js'
import ModalDialog from './ModalDialog.vue'
</script>

<template>
  <ModalDialog v-if="pendingConfirmation" :title="pendingConfirmation.title" @close="settleConfirmation(false)">
    <p class="modal-message">{{ pendingConfirmation.message }}</p>
    <div class="dialog-actions">
      <button type="button" class="button button-outline" autofocus @click="settleConfirmation(false)">取消</button>
      <button type="button" class="button" :class="pendingConfirmation.danger ? 'button-danger' : 'button-primary'" @click="settleConfirmation(true)">{{ pendingConfirmation.label ?? '确认' }}</button>
    </div>
  </ModalDialog>
</template>
