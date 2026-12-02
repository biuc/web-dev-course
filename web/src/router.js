import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', meta: { title: '学习工作台' }, component: () => import('./views/HomeView.vue') },
  { path: '/banks', name: 'banks', meta: { title: '练习题库' }, component: () => import('./views/BanksView.vue') },
  { path: '/banks/new', name: 'new-bank', meta: { title: '新建题库', section: 'banks' }, component: () => import('./views/BankEditor.vue') },
  { path: '/banks/:id', name: 'bank', meta: { title: '题库详情', section: 'banks' }, component: () => import('./views/BankView.vue') },
  { path: '/banks/:id/edit', name: 'edit-bank', meta: { title: '编辑题库', section: 'banks' }, component: () => import('./views/BankEditor.vue') },
  { path: '/session/:id', name: 'session', meta: { title: '答题', section: 'banks' }, component: () => import('./views/SessionView.vue') },
  { path: '/results/:id', name: 'result', meta: { title: '答题结果', section: 'history' }, component: () => import('./views/ResultView.vue') },
  { path: '/materials', name: 'materials', meta: { title: '学习资料' }, component: () => import('./views/MaterialsView.vue') },
  { path: '/import', name: 'import', meta: { title: '导入题目', section: 'materials' }, component: () => import('./views/ImportView.vue') },
  { path: '/mistakes', name: 'mistakes', meta: { title: '错题本' }, component: () => import('./views/MistakesView.vue') },
  { path: '/history', name: 'history', meta: { title: '练习记录' }, component: () => import('./views/HistoryView.vue') },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL), routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.path === from.path) return
    document.querySelector('.workspace')?.scrollTo(0, 0)
    return savedPosition ?? { top: 0 }
  },
})
router.afterEach((to) => { document.title = `识题 · ${to.meta.title}` })

export default router
