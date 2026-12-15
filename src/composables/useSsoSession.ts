import { ref } from 'vue'
import { getSsoCredentials, ssoEnabled } from '@/api/sso'
import { useUserStore } from '@/store/modules/user'

/** 启动期错误由登录页展示，允许保留 Cookie 后重试初始化。 */
export const ssoStartupFailed = ref(false)

export async function restoreSsoSession(): Promise<void> {
  const store = useUserStore()
  if (!ssoEnabled || (store.loginMode === 'dev' && store.token)) return
  ssoStartupFailed.value = false
  try {
    const credentials = await getSsoCredentials()
    if (credentials) store.setSsoCredentials(credentials)
  } catch {
    ssoStartupFailed.value = true
  }
}
