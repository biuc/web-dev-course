<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { File, FileAudio, FileImage, FileText, Files, FileVideo, Import, Search, Upload } from 'lucide-vue-next'
import EmptyState from '../components/EmptyState.vue'
import PageHeading from '../components/PageHeading.vue'
import MaterialPreview from '../components/MaterialPreview.vue'
import ModalDialog from '../components/ModalDialog.vue'
import { addMaterial, listMaterials, removeMaterial } from '../stores/materials.js'
import { confirmAction } from '../stores/confirmation.js'
import { importDraft } from '../stores/importDraft.js'
import { formatSize } from '../domain/format.js'
import { materialKinds } from '../domain/materialTypes.js'

const route = useRoute()
const router = useRouter()
const records = ref([])
const selectedId = ref('')
const filter = ref('all')
const search = ref('')
const input = ref(null)
const loading = ref(true)
const saving = ref(false)
const dragging = ref(false)
const error = ref('')
const report = ref('')
const fileIcons = { docx: FileText, text: FileText, pdf: FileText, image: FileImage, audio: FileAudio, video: FileVideo, other: File }
const uploadOpen = computed(() => route.query.add === '1')
const visible = computed(() => records.value.filter((item) => (filter.value === 'all' || item.kind === filter.value) && item.name.toLowerCase().includes(search.value.trim().toLowerCase())))
const selected = computed(() => visible.value.find((item) => item.id === selectedId.value) ?? visible.value[0])
const totalSize = computed(() => records.value.reduce((total, item) => total + item.size, 0))

onMounted(async () => {
  try {
    const items = await listMaterials()
    const seen = new Set(records.value.map(({ id }) => id))
    records.value = [...records.value, ...items.filter(({ id }) => !seen.has(id))]
  } catch {
    error.value = '无法读取浏览器资料库。'
  } finally {
    loading.value = false
  }
})

function openUpload() {
  router.replace({ name: 'materials', query: { add: '1' } })
}

function closeUpload() {
  if (!saving.value) router.replace({ name: 'materials' })
}

async function upload(items) {
  if (!items?.length || saving.value) return
  saving.value = true
  dragging.value = false
  error.value = ''
  report.value = ''
  const saved = []
  const issues = []
  for (const file of items) {
    try {
      saved.push(await addMaterial(file))
    } catch (exception) {
      const reason = exception.name === 'QuotaExceededError' ? '浏览器空间不足。' : exception instanceof DOMException ? '无法写入浏览器资料库。' : exception.message
      issues.push(`${file.name}：${reason}`)
    }
  }
  if (saved.length) {
    records.value.unshift(...saved)
    filter.value = 'all'
    search.value = ''
    selectedId.value = saved[0].id
    report.value = `已保存 ${saved.length} 个文件。`
  }
  error.value = issues.join('\n')
  saving.value = false
  if (input.value) input.value.value = ''
  if (saved.length) closeUpload()
}

function extracted(value) {
  if (selected.value) selected.value.extracted = value
}

function convert(text) {
  if (!selected.value) return
  importDraft.value = { text, source: selected.value.name }
  router.push({ name: 'import' })
}

function blankImport() {
  importDraft.value = null
  router.push({ name: 'import' })
}

async function remove(item) {
  if (!(await confirmAction({ title: '删除资料？', message: `「${item.name}」的原文件和提取文字将从浏览器移除，已创建的题库不受影响。`, label: '删除资料', danger: true }))) return
  try {
    await removeMaterial(item.id)
    records.value = records.value.filter(({ id }) => id !== item.id)
    error.value = ''
    report.value = '资料已删除。'
  } catch {
    error.value = '无法删除资料，请稍后重试。'
  }
}
</script>

<template>
  <PageHeading title="学习资料">
    <template #meta>{{ records.length }} 个文件 · {{ formatSize(totalSize) }}</template>
    <template #actions><button type="button" class="button button-outline" @click="blankImport"><Import :size="17" aria-hidden="true" />导入文本</button><button type="button" class="button button-primary" @click="openUpload"><Upload :size="17" aria-hidden="true" />添加文件</button></template>
  </PageHeading>

  <p v-if="!uploadOpen && error" class="notice notice-warning" role="alert">{{ error }}</p>
  <p v-if="report" class="notice notice-good" role="status">{{ report }}</p>
  <div v-if="records.length" class="material-layout">
    <section class="material-sidebar" aria-label="文件列表">
      <div class="material-filters">
        <label class="search-field"><Search :size="17" aria-hidden="true" /><input v-model="search" type="search" placeholder="搜索文件" aria-label="搜索文件" /></label>
        <select v-model="filter" aria-label="资料类型"><option value="all">全部类型</option><option v-for="(name, kind) in materialKinds" :key="kind" :value="kind">{{ name }}</option></select>
      </div>
      <div v-if="visible.length" class="files-list">
        <button v-for="item in visible" :key="item.id" type="button" :aria-pressed="selected?.id === item.id" class="file-row" @click="selectedId = item.id">
          <span class="file-icon" :data-kind="item.kind"><component :is="fileIcons[item.kind]" :size="20" aria-hidden="true" /></span>
          <span class="file-info"><strong>{{ item.name }}</strong><small>{{ materialKinds[item.kind] }} · {{ formatSize(item.size) }}</small></span>
        </button>
      </div>
      <p v-else class="file-status">没有匹配的文件。</p>
    </section>
    <MaterialPreview v-if="selected" :key="selected.id" :record="selected" @convert="convert" @extract="extracted" @remove="remove" />
    <EmptyState v-else title="没有匹配的资料" />
  </div>
  <p v-else-if="loading" class="file-status" role="status">正在读取资料库…</p>
  <EmptyState v-else title="资料库还没有文件" detail="TXT、Markdown、JSON、Word、PDF、图片及音视频">
    <template #icon><Files :size="24" aria-hidden="true" /></template>
    <button type="button" class="button button-outline" @click="openUpload"><Upload :size="17" aria-hidden="true" />选择文件</button>
  </EmptyState>

  <ModalDialog v-if="uploadOpen" title="添加学习资料" @close="closeUpload">
    <div class="dropzone" :class="{ dragging }" @dragover.prevent="dragging = true" @dragleave.prevent.self="dragging = false" @drop.prevent="upload($event.dataTransfer?.files)">
      <span class="empty-icon"><Upload :size="23" aria-hidden="true" /></span>
      <p>{{ saving ? '正在保存文件…' : '拖放文件到此处' }}</p>
      <small>单个文件最大 40 MB</small>
      <input ref="input" type="file" multiple hidden aria-label="选择要上传的文件" @change="upload($event.target.files)" />
      <button type="button" class="button button-primary" :disabled="saving" @click="input?.click()">选择文件</button>
    </div>
    <p v-if="error" class="notice notice-warning" role="alert">{{ error }}</p>
  </ModalDialog>
</template>
