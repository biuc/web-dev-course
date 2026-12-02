import { shallowRef } from 'vue'

export const pendingConfirmation = shallowRef(null)

export function confirmAction(options) {
  if (pendingConfirmation.value) return Promise.resolve(false)
  return new Promise((resolve) => { pendingConfirmation.value = { ...options, resolve } })
}

export function settleConfirmation(answer) {
  const current = pendingConfirmation.value
  pendingConfirmation.value = null
  current?.resolve(answer)
}
