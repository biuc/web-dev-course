import { useRouter } from 'vue-router'
import { useStudy } from '../stores/study.js'
import { confirmAction } from '../stores/confirmation.js'

export function useLaunch() {
  const router = useRouter()
  const { active, start } = useStudy()
  async function launch(bank, mode) {
    if (active.value && active.value.bankId === bank.id && active.value.mode === mode) {
      return router.push({ name: 'session', params: { id: active.value.id } })
    }
    if (active.value && !(await confirmAction({
      title: '开始新的练习？', message: `「${active.value.bankTitle}」尚未交卷。开始新的练习会替换当前未交卷的进度。`, label: '开始新练习',
    }))) return
    const session = start(bank, mode)
    if (session) return router.push({ name: 'session', params: { id: session.id } })
  }
  return { launch }
}
