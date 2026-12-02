<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { Download, FileQuestion, ScanText, TextCursorInput, Trash2 } from 'lucide-vue-next'
import { formatDate, formatSize, downloadBlob } from '../domain/format.js'
import { materialKinds, readTextBuffer } from '../domain/materialTypes.js'
import { maxImportLength } from '../domain/questions.js'
import { saveExtraction } from '../stores/materials.js'

const PdfPreview = defineAsyncComponent(() => import('./PdfPreview.vue'))
const props = defineProps({ record: { type: Object, required: true } })
const emit = defineEmits(['convert', 'extract', 'remove'])
const tab = ref('preview')
const text = ref(props.record.extracted?.text ?? '')
const clipped = ref(props.record.extracted?.clipped ?? false)
const html = ref('')
const working = ref(false)
const progress = ref(0)
const problem = ref('')
const previewError = ref('')
const warning = ref('')
const hasRead = ref(Boolean(props.record.extracted))
const pdf = shallowRef(null)
const pdfPage = ref(1)
const supported = ['text', 'docx', 'pdf', 'image'].includes(props.record.kind)
const mediaType = ['image', 'video', 'audio'].includes(props.record.kind)
const mediaUrl = mediaType ? URL.createObjectURL(props.record.blob.slice(0, props.record.size, props.record.mime)) : ''
const abort = new AbortController()
const isReadingPdf = computed(() => props.record.kind === 'pdf' && !pdf.value)

async function setText(value, wasClipped = false) {
  if (abort.signal.aborted) return
  text.value = value.slice(0, maxImportLength)
  clipped.value = wasClipped || value.length > maxImportLength
  hasRead.value = true
  try {
    await saveExtraction(props.record.id, text.value, clipped.value)
    if (!abort.signal.aborted) emit('extract', { text: text.value, clipped: clipped.value })
  } catch {
    if (!abort.signal.aborted) warning.value = '无法缓存提取文字，本次仍可继续使用。'
  }
}

async function previewText() {
  const { blob, kind } = props.record
  if (kind !== 'text' && kind !== 'docx') return
  working.value = true
  try {
    if (kind === 'text') {
      if (!hasRead.value) {
        const limit = 1024 ** 2
        await setText(readTextBuffer(await blob.slice(0, limit).arrayBuffer()), blob.size > limit)
      }
    } else {
      const { inspectDocx } = await import('../domain/docx.js')
      const document = await inspectDocx(blob)
      html.value = document.html
      if (!hasRead.value) await setText(document.text)
    }
  } catch {
    previewError.value = '文件无法预览，请检查格式或下载原件。'
  } finally {
    working.value = false
  }
}

async function extract(method) {
  if (working.value || isReadingPdf.value) return
  problem.value = ''
  working.value = true
  progress.value = 0
  tab.value = 'text'
  const update = (value) => { progress.value = Math.max(progress.value, Math.round(value * 100)) }
  try {
    if (method === 'pdf') {
      const { extractPdf } = await import('../domain/pdf.js')
      const result = await extractPdf(pdf.value, update)
      if (result.text) await setText(result.text, result.clipped)
      else problem.value = '未找到可选文字。如为扫描件，可识别当前页。'
    } else {
      const { recognizeText } = await import('../domain/ocr.js')
      let source = props.record.blob
      if (props.record.kind === 'pdf') {
        const { renderPdfPage } = await import('../domain/pdf.js')
        source = document.createElement('canvas')
        await renderPdfPage(await pdf.value.getPage(pdfPage.value), source, 2400).promise
      }
      const recognized = await recognizeText(source, update, abort.signal)
      if (recognized) await setText(recognized)
      else problem.value = '没有识别到文字。请检查图片清晰度或换一页。'
    }
  } catch {
    if (!abort.signal.aborted) problem.value = '提取失败。可以重试，或复制原文后手动导入。'
  } finally {
    working.value = false
  }
}

onMounted(previewText)
onBeforeUnmount(() => { abort.abort(); if (mediaUrl) URL.revokeObjectURL(mediaUrl) })
</script>

<template>
  <section class="material-detail" aria-label="资料详情">
    <header class="material-detail-head">
      <div><h2>{{ record.name }}</h2><p>{{ materialKinds[record.kind] }} · {{ formatSize(record.size) }} · {{ formatDate(record.addedAt) }}</p></div>
      <div class="detail-actions">
        <button type="button" class="icon-button button-outline" aria-label="下载原文件" title="下载原文件" @click="downloadBlob(record.blob, record.name)"><Download :size="17" /></button>
        <button type="button" class="icon-button button-outline danger-ink" aria-label="删除资料" title="删除资料" @click="emit('remove', record)"><Trash2 :size="17" /></button>
      </div>
    </header>
    <div v-if="supported" class="material-tools">
      <div class="segments" aria-label="资料视图"><button type="button" :aria-pressed="tab === 'preview'" @click="tab = 'preview'">预览</button><button type="button" :aria-pressed="tab === 'text'" @click="tab = 'text'">文字</button></div>
      <div class="detail-actions">
        <button v-if="record.kind === 'pdf'" type="button" class="button button-small button-outline" :disabled="working || isReadingPdf" @click="extract('pdf')"><TextCursorInput :size="16" aria-hidden="true" />提取文字</button>
        <button v-if="record.kind === 'image' || record.kind === 'pdf'" type="button" class="button button-small button-outline" :disabled="working || isReadingPdf" @click="extract('ocr')"><ScanText :size="16" aria-hidden="true" />{{ record.kind === 'pdf' ? '识别当前页' : '识别文字' }}</button>
        <button type="button" class="button button-small button-primary" :disabled="working || !text.trim()" @click="emit('convert', text)">转为题目</button>
      </div>
    </div>

    <div v-show="tab === 'preview'" class="preview-area">
      <PdfPreview v-if="record.kind === 'pdf'" :blob="record.blob" @ready="pdf = $event" @page="pdfPage = $event" @failed="previewError = $event" />
      <p v-else-if="previewError" class="file-status" role="alert">{{ previewError }}</p>
      <div v-else-if="record.kind === 'image'" class="image-stage"><img :src="mediaUrl" :alt="record.name" @error="previewError = '浏览器无法解码此图片，可下载原件。'" /></div>
      <div v-else-if="record.kind === 'audio' || record.kind === 'video'" class="image-stage">
        <audio v-if="record.kind === 'audio'" :src="mediaUrl" aria-label="音频预览" controls preload="metadata" @error="previewError = '浏览器无法播放此音频，可下载原件。'"></audio>
        <video v-else :src="mediaUrl" aria-label="视频预览" controls preload="metadata" @error="previewError = '浏览器无法播放此视频，可下载原件。'"></video>
      </div>
      <p v-else-if="working" class="file-status" role="status">正在读取资料…</p>
      <div v-else-if="record.kind === 'docx' && html" class="document-preview" v-html="html"></div>
      <pre v-else-if="record.kind === 'text' && text" class="plain-preview">{{ text }}</pre>
      <div v-else-if="record.kind === 'other'" class="file-status no-preview"><FileQuestion :size="32" aria-hidden="true" /><strong>此格式没有在线预览</strong><button type="button" class="button button-outline" @click="downloadBlob(record.blob, record.name)"><Download :size="16" aria-hidden="true" />下载原文件</button></div>
      <p v-else class="file-status">没有可显示的内容。</p>
    </div>
    <div v-if="tab === 'text'" class="preview-area" aria-label="提取文字">
      <p v-if="working" class="file-status" role="status">{{ progress ? `正在提取文字 ${progress}%` : '正在处理资料…' }}</p>
      <p v-if="problem" class="file-status" role="alert">{{ problem }}</p>
      <pre v-if="text" class="plain-preview">{{ text }}</pre>
      <p v-else-if="!working && !problem" class="file-status">{{ previewError || (hasRead ? '没有可显示的文字。' : '尚未提取文字。') }}</p>
    </div>
    <p v-if="clipped" class="preview-note">仅显示部分文字；原文件未裁剪。</p>
    <p v-if="warning" class="preview-note" role="status">{{ warning }}</p>
  </section>
</template>
