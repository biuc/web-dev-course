<script setup>
import { CirclePlus, X } from 'lucide-vue-next'
import { optionLetters, questionTypes } from '../domain/questions.js'

const question = defineModel({ type: Object, required: true })

function changeType(type) {
  const prior = question.value.type
  question.value.type = type
  if (type === 'boolean' || prior === 'boolean') {
    question.value.options = type === 'boolean' ? ['正确', '错误'] : ['', '', '', '']
    question.value.answers = []
  } else if (type === 'single') {
    question.value.answers = question.value.answers.slice(0, 1)
  }
}

function toggleAnswer(index) {
  const { type, answers } = question.value
  question.value.answers = type !== 'multiple' ? [index] : answers.includes(index) ? answers.filter((item) => item !== index) : [...answers, index]
}

function removeOption(index) {
  question.value.options.splice(index, 1)
  question.value.answers = question.value.answers.filter((item) => item !== index).map((item) => item > index ? item - 1 : item)
}
</script>

<template>
  <div class="question-editor">
    <label class="field question-type"><span>题型</span><select :value="question.type" @change="changeType($event.target.value)"><option v-for="(label, value) in questionTypes" :key="value" :value="value">{{ label }}</option></select></label>
    <label class="field"><span>题干</span><textarea v-model="question.stem" rows="3" maxlength="2000" placeholder="输入题目内容"></textarea></label>
    <fieldset class="field editor-options">
      <legend>选项和正确答案</legend>
      <div v-for="(option, index) in question.options" :key="index" class="editor-option">
        <label class="answer-control"><input :type="question.type === 'multiple' ? 'checkbox' : 'radio'" :name="`answer-${question.key}`" :checked="question.answers.includes(index)" :aria-label="`设 ${optionLetters[index]} 为正确答案`" @change="toggleAnswer(index)" /><span>{{ optionLetters[index] }}</span></label>
        <span v-if="question.type === 'boolean'" class="boolean-label">{{ option }}</span>
        <input v-else v-model="question.options[index]" type="text" maxlength="500" :aria-label="`选项 ${optionLetters[index]}`" :placeholder="`选项 ${optionLetters[index]}`" />
        <button v-if="question.type !== 'boolean' && question.options.length > 2" type="button" class="icon-button" :aria-label="`移除选项 ${optionLetters[index]}`" :title="`移除选项 ${optionLetters[index]}`" @click="removeOption(index)"><X :size="16" /></button>
      </div>
      <button v-if="question.type !== 'boolean' && question.options.length < 8" type="button" class="button button-small button-outline add-option" @click="question.options.push('')"><CirclePlus :size="15" aria-hidden="true" />添加选项</button>
    </fieldset>
    <label class="field"><span>答案解析 <small>可选</small></span><textarea v-model="question.explanation" rows="2" maxlength="2000" placeholder="输入答案解析"></textarea></label>
  </div>
</template>
