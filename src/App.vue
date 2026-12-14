<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { EmUIKitProvider } from '@easemob-community/uikit-im'
import type { UIKitDataSource } from '@easemob-community/uikit-im'

import AppInitializer from '@/components/AppInitializer.vue'
import { DEMO_CUSTOM_CONTACTS } from '@/config/demo'
import { getDevConfig, isAppId, type SDKInitConfig } from '@/config/dev'
import { useDemoSettings } from '@/composables/useDemoSettings'
import { useUIKitConfig } from '@/composables/useUIKitConfig'
import { useUserStore } from '@/store/modules/user'

const userStore = useUserStore()
const router = useRouter()

// 开发者模式使用已保存的 AppID，在线体验使用后端提供的 AppKey。
const configuredAppId = getDevConfig().appKey.trim()
const sdkConfig: SDKInitConfig =
  userStore.loginMode === 'sso'
    ? { appKey: userStore.ssoAppKey }
    : isAppId(configuredAppId)
      ? { appId: configuredAppId }
      : {}
if (
  userStore.token &&
  (!['dev', 'sso'].includes(userStore.loginMode) || !(sdkConfig.appId || sdkConfig.appKey))
) {
  userStore.reset()
  router.replace('/login')
}

/** Token 过期：清理登录态并返回登录页 */
const initializer = ref<InstanceType<typeof AppInitializer> | null>(null)
function handleTokenExpired() {
  if (userStore.loginMode === 'sso') {
    void initializer.value?.renewSession()
    return
  }
  userStore.reset()
  router.replace('/login')
}
function handleTokenWillExpire() {
  if (userStore.loginMode === 'sso') void initializer.value?.renewSession()
}

// UIKit 与 Demo 本体联动：语言（en-US → en）与主题（light/dark）
const { uikitLocale, uikitTheme } = useUIKitConfig()

/* ===== Provider 能力开关（由「UIKit 特性开关 - Provider」面板驱动；已读回执因 Prod 集群问题默认关闭，其余默认开启） =====
 * 注意：这些开关在 Provider 挂载时读取，登录后修改需重新登录（或刷新页面）才能完整生效。
 */
const {
  providerEnableContact,
  providerEnableBlocklist,
  providerEnablePresence,
  providerEnableDraft,
  // 面板标签为 enableMotion，实际映射 Provider 的 enableAtMe
  providerEnableMotion,
  providerEnableTyping,
  providerEnableReadReceipt,
  providerShowNicknameInSingleChat,
  providerShowNicknameInGroupChat,
  providerEnableFetchContacts,
  providerEnableGroup,
  providerEnableUserInfo,
  providerEnableUserInfoSubscription,
  providerFilterBlockedContacts,
  providerEnableToast,
  providerContactFetchMode,
  noticeConfig,
  logCollectionEnabled,
  uikitLogLevel,
  sdkLogLevel,
} = useDemoSettings()

/** 日志持久化配置（由「日志获取」面板驱动） */
const loggerConfig = computed(() => ({
  collectSdkLog: logCollectionEnabled.value,
  uikitLevel: uikitLogLevel.value,
  sdkLevel: sdkLogLevel.value,
}))

/**
 * 自定义数据源：开启后拉取好友走示例接口（返回 Alice / Bob），否则不注入、走 SDK 默认。
 * UIKitDataSource 字段均可选，仅注入 fetchContacts 即可被业务接管。
 */
const providerDataSource = computed<UIKitDataSource | undefined>(() =>
  providerEnableFetchContacts.value
    ? {
        fetchContacts: async () => ({ list: DEMO_CUSTOM_CONTACTS, hasMore: false }),
      }
    : undefined,
)
</script>

<template>
  <EmUIKitProvider
    :app-key="sdkConfig.appKey"
    :app-id="sdkConfig.appId"
    :auto-init="false"
    :on-token-expired="handleTokenExpired"
    :on-token-will-expire="handleTokenWillExpire"
    :locale="uikitLocale"
    :theme="uikitTheme"
    :enable-contact="providerEnableContact"
    :enable-blocklist="providerEnableBlocklist"
    :enable-presence="providerEnablePresence"
    :enable-draft="providerEnableDraft"
    :enable-at-me="providerEnableMotion"
    :enable-typing="providerEnableTyping"
    :enable-read-receipt="providerEnableReadReceipt"
    :show-nickname-in-single-chat="providerShowNicknameInSingleChat"
    :show-nickname-in-group-chat="providerShowNicknameInGroupChat"
    :data-source="providerDataSource"
    :enable-group="providerEnableGroup"
    :enable-user-info="providerEnableUserInfo"
    :enable-user-info-subscription="providerEnableUserInfoSubscription"
    :filter-blocked-contacts="providerFilterBlockedContacts"
    :enable-toast="providerEnableToast"
    :contact-fetch-mode="providerContactFetchMode"
    :notice-config="noticeConfig"
    :logger="loggerConfig"
  >
    <AppInitializer ref="initializer" :sdk-config="sdkConfig">
      <router-view />
    </AppInitializer>
  </EmUIKitProvider>
</template>
