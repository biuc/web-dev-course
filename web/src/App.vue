<script setup>
import { Files, History, House, LibraryBig, ListX, Upload } from 'lucide-vue-next'
import { useRoute } from 'vue-router'
import ConfirmDialog from './components/ConfirmDialog.vue'
import { useStudy } from './stores/study.js'

const route = useRoute()
const { storageWarning } = useStudy()
const mark = `${import.meta.env.BASE_URL}mark.svg`
const links = [
  { name: 'home', label: '学习工作台', text: '工作台', icon: House },
  { name: 'banks', label: '练习题库', text: '题库', icon: LibraryBig },
  { name: 'materials', label: '学习资料', text: '资料', icon: Files },
  { name: 'mistakes', label: '错题本', text: '错题本', icon: ListX },
  { name: 'history', label: '练习记录', text: '练习记录', icon: History },
]
const isCurrent = (link) => (route.meta.section ?? route.name) === link.name
</script>

<template>
  <a class="skip-link" href="#main-content" @click.prevent="$refs.main.focus()">跳到正文</a>
  <div class="shell">
    <header class="topbar">
      <div class="topbar-inner">
        <RouterLink :to="{ name: 'home' }" class="brand" aria-label="识题工作台">
          <img :src="mark" width="34" height="34" alt="" />
          <strong>识题</strong>
        </RouterLink>
        <nav class="desktop-nav" aria-label="主导航">
          <RouterLink v-for="link in links" :key="link.name" :to="{ name: link.name }" :aria-label="link.label"
            :class="{ 'is-active': isCurrent(link) }">{{ link.text }}</RouterLink>
        </nav>
        <RouterLink :to="{ name: 'materials', query: { add: '1' } }" class="button header-upload"><Upload :size="16" aria-hidden="true" />上传资料</RouterLink>
      </div>
    </header>

    <div class="workspace">
      <main id="main-content" ref="main" class="main-content" tabindex="-1">
        <p v-if="storageWarning" class="notice notice-warning" role="status">{{ storageWarning }}</p>
        <RouterView v-slot="{ Component }"><component :is="Component" :key="route.name === 'materials' ? route.name : route.path" /></RouterView>
      </main>
    </div>

    <nav class="mobile-nav" aria-label="主导航">
      <RouterLink v-for="link in links" :key="link.name" :to="{ name: link.name }" :aria-label="link.label"
        :class="{ 'is-active': isCurrent(link) }">
        <component :is="link.icon" :size="19" :stroke-width="1.8" aria-hidden="true" />
        <span>{{ link.text }}</span>
      </RouterLink>
    </nav>
  </div>
  <ConfirmDialog />
</template>
