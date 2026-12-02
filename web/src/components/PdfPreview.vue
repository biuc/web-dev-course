<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import { openPdf, renderPdfPage } from '../domain/pdf.js'

const props = defineProps({ blob: { type: Blob, required: true } })
const emit = defineEmits(['ready', 'page', 'failed'])
const pdf = shallowRef(null)
const page = ref(1)
const canvas = ref(null)
const loading = ref(true)
const error = ref('')
let loadingTask
let closed = false

onMounted(async () => {
  try {
    const buffer = await props.blob.arrayBuffer()
    if (closed) return
    loadingTask = openPdf(buffer)
    const document = await loadingTask.promise
    if (closed) return
    pdf.value = document
    emit('ready', document)
  } catch (err) {
    if (!closed) {
      loading.value = false
      error.value = err.name === 'PasswordException' ? '此 PDF 需要密码，不能预览。' : '无法打开 PDF，请检查文件或下载原件。'
      emit('failed', error.value)
    }
  }
})

watch([pdf, page], async ([document, number], _, onCleanup) => {
  if (!document) return
  let stale = false
  let renderTask
  onCleanup(() => { stale = true; renderTask?.cancel() })
  emit('page', number)
  loading.value = true
  error.value = ''
  try {
    const current = await document.getPage(number)
    await nextTick()
    if (stale || !canvas.value) return
    renderTask = renderPdfPage(current, canvas.value, 1400)
    await renderTask.promise
  } catch (err) {
    if (!stale && err.name !== 'RenderingCancelledException') error.value = '此页无法渲染。'
  } finally {
    if (!stale) loading.value = false
  }
})

onBeforeUnmount(() => { closed = true; loadingTask?.destroy().catch(() => {}) })
</script>

<template>
  <div class="pdf-preview">
    <div v-if="pdf" class="pdf-controls" aria-label="PDF 分页">
      <button type="button" class="icon-button" aria-label="上一页" title="上一页" :disabled="page === 1" @click="page--"><ChevronLeft :size="20" /></button>
      <span>第 {{ page }} / {{ pdf.numPages }} 页</span>
      <button type="button" class="icon-button" aria-label="下一页" title="下一页" :disabled="page === pdf.numPages" @click="page++"><ChevronRight :size="20" /></button>
    </div>
    <p v-if="loading" class="file-status" role="status">正在加载 PDF…</p>
    <p v-if="error" class="file-status" role="alert">{{ error }}</p>
    <canvas v-if="pdf" v-show="!error && !loading" ref="canvas" :aria-label="`PDF 第 ${page} 页预览`" role="img"></canvas>
  </div>
</template>
