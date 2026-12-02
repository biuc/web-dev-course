<script setup>
import { Check, X } from 'lucide-vue-next'
import { optionLetters } from '../domain/questions.js'

defineProps({ question: { type: Object, required: true }, selected: { type: Array, default: () => [] }, showAnswer: Boolean })
defineEmits(['select'])
</script>

<template>
  <div v-if="showAnswer" class="options options-static" aria-label="选项与答案">
    <div v-for="(option, index) in question.options" :key="index" class="option" :class="{ correct: question.answers.includes(index), incorrect: selected.includes(index) && !question.answers.includes(index) }">
      <span v-if="question.answers.includes(index)" class="option-mark" aria-label="正确答案" title="正确答案"><Check :size="19" /></span>
      <span v-else-if="selected.includes(index)" class="option-mark" aria-label="已选错误答案" title="已选错误答案"><X :size="19" /></span>
      <span class="option-letter">{{ optionLetters[index] }}</span><span class="option-text">{{ option }}</span>
      <span v-if="selected.includes(index) && question.answers.includes(index)" class="sr-only">你的答案</span>
    </div>
  </div>
  <fieldset v-else class="options">
    <legend class="sr-only">选择答案</legend>
    <label v-for="(option, index) in question.options" :key="index" class="option option-pick" :class="{ selected: selected.includes(index) }">
      <input :type="question.type === 'multiple' ? 'checkbox' : 'radio'" :name="question.id" :checked="selected.includes(index)" @change="$emit('select', index)" />
      <span class="option-letter" aria-hidden="true">{{ optionLetters[index] }}</span><span class="option-text">{{ option }}</span>
    </label>
  </fieldset>
</template>
