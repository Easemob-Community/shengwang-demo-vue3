<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useClient } from '@easemob-community/uikit-im'

import type { SDKInitConfig } from '@/config/dev'
import { useUserStore } from '@/store/modules/user'
import { initUIKit } from '@/utils/uikit'
import { useNewMessageNotice } from '@/composables/useNewMessageNotice'
import { getSsoCredentials } from '@/api/sso'

interface Props {
  /** 与当前登录模式一致的 SDK 配置，由外层 App.vue 传入 */
  sdkConfig: SDKInitConfig
}

const props = defineProps<Props>()

defineOptions({ name: 'AppInitializer' })

const { t } = useI18n()
const { login, logout, init: initClient } = useClient()
const userStore = useUserStore()
const router = useRouter()

// 页面在后台时收到新消息，标签页标题闪烁提示（依赖 Provider 作用域，需在 useClient 同一上下文）
useNewMessageNotice()

/** 是否存在可自动登录的凭证（刷新页面后由 user store 从 sessionStorage 恢复） */
const hasCredentials = Boolean(
  userStore.token && userStore.userId && (props.sdkConfig.appKey || props.sdkConfig.appId),
)

/** 自动登录进行中：全屏 loading，避免未连接态下渲染聊天容器（对齐 uikit demo 的 auto-login-loading） */
const autoLoggingIn = ref(false)
let renewal: Promise<void> | null = null
let timer: ReturnType<typeof setTimeout> | undefined
let disposed = false

function armRenewal() {
  clearTimeout(timer)
  if (userStore.loginMode === 'sso' && !disposed) {
    timer = setTimeout(
      () => void renewSession(),
      Math.max(1000, userStore.tokenExpiresAt - Date.now() - 60000),
    )
  }
}

/** 当前 UIKit adapter 未暴露 renewToken；仅重连 SDK，不执行 UIKit 全量 logout。 */
function renewSession(): Promise<void> {
  if (renewal) return renewal
  if (userStore.loginMode !== 'sso' || disposed) return Promise.resolve()
  const expectedUserId = userStore.userId
  renewal = (async () => {
    autoLoggingIn.value = true
    try {
      const credentials = await getSsoCredentials()
      if (disposed || userStore.loginMode !== 'sso' || userStore.userId !== expectedUserId) return
      if (
        !credentials ||
        credentials.userId !== userStore.userId ||
        credentials.appKey !== userStore.ssoAppKey
      ) {
        throw new Error('SSO session changed')
      }
      if (disposed || userStore.loginMode !== 'sso') return
      await logout()
      // 退出或切换账号后，不能再用延迟返回的凭据重新连接。
      if (disposed || userStore.loginMode !== 'sso') return
      userStore.setSsoCredentials(credentials)
      await login({ user: credentials.userId, accessToken: credentials.imToken })
      armRenewal()
    } catch {
      if (disposed || userStore.loginMode !== 'sso' || userStore.userId !== expectedUserId) return
      clearTimeout(timer)
      try {
        await logout()
      } catch {
        // 会话已失效时仍必须清理本地状态。
      }
      if (disposed || userStore.loginMode !== 'sso' || userStore.userId !== expectedUserId) return
      userStore.reset()
      await router.replace('/login?sso_error=session')
    } finally {
      autoLoggingIn.value = false
      renewal = null
    }
  })()
  return renewal
}

defineExpose({ renewSession })
onUnmounted(() => {
  disposed = true
  clearTimeout(timer)
})

async function autoLoginToSDK() {
  if (!hasCredentials) return
  autoLoggingIn.value = true
  try {
    await initUIKit(initClient, props.sdkConfig)
    await login({ user: userStore.userId, accessToken: userStore.token })
    armRenewal()
  } catch (err) {
    // 凭证或服务配置已失效：清除登录态回登录页，避免卡在无法恢复的错误态
    console.error('[AppInitializer] 自动登录 IM SDK 失败，返回登录页', err)
    userStore.reset()
    router.replace('/login')
  } finally {
    autoLoggingIn.value = false
  }
}

onMounted(autoLoginToSDK)
</script>

<template>
  <!-- 自动登录进行中：全屏 loading，登录成功后再渲染页面内容 -->
  <div v-if="autoLoggingIn" class="app-initializer__loading">
    <div class="app-initializer__spinner" />
    <span class="app-initializer__loading-text">{{ t('autoLogin.loading') }}</span>
  </div>
  <!-- 自动登录失败时清除登录态直接返回登录页，无中间错误态 -->
  <slot v-else />
</template>

<style scoped lang="scss">
.app-initializer__loading {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  background-color: var(--color-bg);
}

.app-initializer__spinner {
  width: 32px;
  height: 32px;
  box-sizing: border-box;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: app-initializer-spin 0.8s linear infinite;
}

@keyframes app-initializer-spin {
  to {
    transform: rotate(360deg);
  }
}

.app-initializer__loading-text {
  font-size: calc(14px * var(--demo-font-scale, 1));
  color: var(--color-text-secondary);
}
</style>
