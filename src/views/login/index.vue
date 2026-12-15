<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import { useClient } from '@easemob-community/uikit-im'

import { getDevConfig, isAppId, setDevConfig } from '@/config/dev'
import { useFeaturePromo } from '@/composables/useFeaturePromo'
import { useUserStore } from '@/store/modules/user'
import { trackEvent } from '@/utils/analytics'
import { initUIKit } from '@/utils/uikit'
import { DEMO_VERSION, SDK_VERSION, UIKIT_VERSION } from '@/config/version'
import { ssoEnabled, startSsoLogin } from '@/api/sso'
import { ssoStartupFailed } from '@/composables/useSsoSession'

defineOptions({ name: 'LoginPage' })

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const developerMode = ref(!ssoEnabled)
function retrySso() {
  window.location.reload()
}
const userStore = useUserStore()
// useClient 依赖 Provider 注入，必须在 setup 中调用。
const { login, init } = useClient()

const initialConfig = getDevConfig()
if (
  initialConfig.devToken ||
  initialConfig.usePrivateServer ||
  initialConfig.imServer ||
  initialConfig.restServer
) {
  setDevConfig({
    ...initialConfig,
    devToken: '',
    usePrivateServer: false,
    imServer: '',
    restServer: '',
  })
}
const initialAppId = isAppId(initialConfig.appKey) ? initialConfig.appKey.trim() : ''
const appId = ref(initialAppId)
const savedAppId = ref(initialAppId)
const userId = ref(initialConfig.devUserId)
const token = ref('')
const showToken = ref(false)
const loginLoading = ref(false)
const configError = ref('')
const loginError = ref('')
const appIdReady = computed(() => isAppId(appId.value) && appId.value.trim() === savedAppId.value)

function clearAppIdErrors() {
  configError.value = ''
  loginError.value = ''
}

function saveAppId() {
  const value = appId.value.trim()
  configError.value = ''
  loginError.value = ''
  if (!isAppId(value)) {
    configError.value = t('login.appIdInvalid')
    return
  }
  // 沿用旧存储字段，清除可能残留的 AppKey、私有服务器和 Token 配置。
  setDevConfig({
    ...getDevConfig(),
    appKey: value,
    imServer: '',
    restServer: '',
    usePrivateServer: false,
    devUserId: '',
    devToken: '',
  })
  savedAppId.value = value
  // Provider 在挂载时读取 AppID，刷新后以新项目重新创建 SDK。
  window.location.reload()
}

async function handleLogin() {
  loginError.value = ''
  if (!appIdReady.value) {
    loginError.value = t('login.appIdSaveFirst')
    return
  }
  const currentUserId = userId.value.trim()
  const currentToken = token.value.trim()
  if (!currentUserId || !currentToken) {
    loginError.value = t('login.errorDevRequired')
    return
  }
  loginLoading.value = true
  trackEvent('login', 'submit', 'dev')
  try {
    await initUIKit(init, { appId: savedAppId.value })
    await login({ user: currentUserId, accessToken: currentToken })
    userStore.setToken(currentToken)
    userStore.setUserId(currentUserId)
    userStore.setChatToken(currentToken)
    userStore.setAccessToken(currentToken)
    userStore.setLoginMode('dev')
    userStore.persistToStorage()
    useFeaturePromo().resetOnLogin()
    // 只记住用户 ID；临时 Token 不持久化在开发者配置中。
    setDevConfig({ ...getDevConfig(), devUserId: currentUserId, devToken: '' })
    trackEvent('login', 'success', 'dev')
    await router.push('/chat')
  } catch (error) {
    const message = error instanceof Error ? error.message : t('login.errorLoginFailed')
    trackEvent('login', 'fail', `dev:${message.slice(0, 60)}`)
    loginError.value = message
  } finally {
    loginLoading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-page__glow" aria-hidden="true" />
    <header class="login-page__header">
      <a
        class="login-page__brand"
        href="https://www.shengwang.cn/"
        target="_blank"
        rel="noopener noreferrer"
      >
        <img src="/login-assets/shengwang-logo.svg" :alt="$t('login.brandName')" />
        <span class="login-page__brand-divider" />
        <span>{{ $t('login.brandProduct') }}</span>
      </a>
      <a
        class="login-page__header-link"
        href="https://im.shengwang.cn/docs/product/enable_im.html"
        target="_blank"
        rel="noopener noreferrer"
      >
        {{ $t('login.viewDocs') }} <span aria-hidden="true">↗</span>
      </a>
    </header>

    <main class="login-page__main">
      <section class="login-page__login-card" :aria-label="$t('login.cardTitle')">
        <div class="login-page__modes" role="group" :aria-label="$t('login.modeLabel')">
          <button type="button" :aria-pressed="!developerMode" @click="developerMode = false">
            {{ $t('login.ssoMode') }}
          </button>
          <button type="button" :aria-pressed="developerMode" @click="developerMode = true">
            {{ $t('login.developerMode') }}
          </button>
        </div>
        <div v-if="!developerMode" class="login-page__sso">
          <h1>{{ $t('login.ssoTitle') }}</h1>
          <p>{{ $t('login.ssoDescription') }}</p>
          <p v-if="!ssoEnabled">{{ $t('login.ssoNotConfigured') }}</p>
          <p
            v-if="route.query.sso_error || ssoStartupFailed"
            class="login-page__error"
            role="alert"
          >
            {{ $t('login.ssoFailed') }}
          </p>
          <button
            type="button"
            class="login-page__submit"
            :disabled="!ssoEnabled"
            @click="startSsoLogin"
          >
            {{ $t('login.ssoLogin') }}
          </button>
          <button v-if="ssoStartupFailed" type="button" @click="retrySso">
            {{ $t('login.ssoRetry') }}
          </button>
        </div>
        <template v-else>
          <div class="login-page__eyebrow"><span />{{ $t('login.developerMode') }}</div>
          <h1>{{ $t('login.cardTitle') }}</h1>
          <p class="login-page__intro">{{ $t('login.cardDescription') }}</p>

          <div class="login-page__section-label"><span>01</span>{{ $t('login.appConfig') }}</div>
          <div class="login-page__field">
            <label for="login-app-id">App ID</label>
            <div class="login-page__app-id-row">
              <input
                id="login-app-id"
                v-model="appId"
                type="text"
                autocomplete="off"
                autocapitalize="none"
                spellcheck="false"
                maxlength="32"
                :placeholder="$t('login.appIdPlaceholder')"
                :aria-invalid="Boolean(configError)"
                @input="clearAppIdErrors"
              />
              <button
                type="button"
                class="login-page__save-button"
                :disabled="appIdReady"
                @click="saveAppId"
              >
                {{ appIdReady ? $t('login.configured') : $t('login.applyAppId') }}
              </button>
            </div>
            <p v-if="configError" class="login-page__error" role="alert">{{ configError }}</p>
            <p v-else class="login-page__field-hint">{{ $t('login.appIdHint') }}</p>
          </div>

          <div class="login-page__section-label login-page__section-label--login">
            <span>02</span>{{ $t('login.loginConfig') }}
          </div>
          <p v-if="!appIdReady" class="login-page__login-lock" role="status">
            {{ $t('login.configureAppIdFirst') }}
          </p>
          <form
            class="login-page__form"
            :class="{ 'login-page__form--locked': !appIdReady }"
            @submit.prevent="handleLogin"
          >
            <div class="login-page__field">
              <label for="login-user-id">{{ $t('login.userIdLabel') }}</label>
              <input
                id="login-user-id"
                v-model="userId"
                type="text"
                autocomplete="username"
                :disabled="!appIdReady || loginLoading"
                :placeholder="$t('login.devUserIdPlaceholder')"
              />
            </div>
            <div class="login-page__field">
              <label for="login-token">{{ $t('login.tokenLabel') }}</label>
              <div class="login-page__token-wrap">
                <input
                  id="login-token"
                  v-model="token"
                  :type="showToken ? 'text' : 'password'"
                  autocomplete="off"
                  spellcheck="false"
                  :disabled="!appIdReady || loginLoading"
                  :placeholder="$t('login.devTokenPlaceholder')"
                />
                <button
                  type="button"
                  class="login-page__token-toggle"
                  :disabled="!appIdReady || loginLoading"
                  @click="showToken = !showToken"
                >
                  {{ showToken ? $t('login.hideToken') : $t('login.showToken') }}
                </button>
              </div>
            </div>
            <p v-if="loginError" class="login-page__error" role="alert">{{ loginError }}</p>
            <button
              class="login-page__submit"
              :class="{ 'login-page__submit--loading': loginLoading }"
              type="submit"
              :disabled="!appIdReady || loginLoading"
            >
              {{ loginLoading ? $t('login.loggingIn') : $t('login.login') }}
              <span aria-hidden="true">→</span>
            </button>
          </form>
          <p class="login-page__token-note">{{ $t('login.tokenNote') }}</p>
        </template>
      </section>

      <aside v-if="developerMode" class="login-page__guide" :aria-label="$t('login.guideTitle')">
        <span class="login-page__guide-kicker">QUICK START · IM</span>
        <h2>{{ $t('login.guideTitle') }}</h2>
        <p class="login-page__guide-intro">{{ $t('login.guideDescription') }}</p>
        <div class="login-page__visual">
          <img src="/login-assets/shengwang-im.png" :alt="$t('login.imImageAlt')" />
          <span class="login-page__visual-badge"><span />{{ $t('login.imImageBadge') }}</span>
        </div>
        <ol class="login-page__steps">
          <li>
            <span>01</span>
            <div>
              <strong>{{ $t('login.stepOneTitle') }}</strong>
              <p>{{ $t('login.stepOneText') }}</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>{{ $t('login.stepTwoTitle') }}</strong>
              <p>{{ $t('login.stepTwoText') }}</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>{{ $t('login.stepThreeTitle') }}</strong>
              <p>{{ $t('login.stepThreeText') }}</p>
            </div>
          </li>
        </ol>
        <div class="login-page__experience-tip">
          <strong>{{ $t('login.experienceTipTitle') }}</strong>
          <p>{{ $t('login.experienceTipText') }}</p>
        </div>
        <div class="login-page__guide-actions">
          <a
            class="login-page__console-link"
            href="https://console.shengwang.cn/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ $t('login.openConsole') }} <span aria-hidden="true">↗</span>
          </a>
          <a
            class="login-page__docs-link"
            href="https://im.shengwang.cn/docs/product/enable_im.html#_4-%E8%8E%B7%E5%8F%96%E4%B8%B4%E6%97%B6-token"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ $t('login.fullGuide') }} <span aria-hidden="true">→</span>
          </a>
        </div>
      </aside>
      <aside v-else class="login-page__guide" :aria-label="$t('login.ssoGuideTitle')">
        <span class="login-page__guide-kicker">QUICK START · IM</span>
        <h2>{{ $t('login.ssoGuideTitle') }}</h2>
        <p class="login-page__guide-intro">{{ $t('login.ssoGuideDescription') }}</p>
        <div class="login-page__visual">
          <img src="/login-assets/shengwang-im.png" :alt="$t('login.imImageAlt')" />
          <span class="login-page__visual-badge"><span />{{ $t('login.imImageBadge') }}</span>
        </div>
        <ol class="login-page__steps">
          <li>
            <span>01</span>
            <div>
              <strong>{{ $t('login.ssoStepOne') }}</strong>
              <p>{{ $t('login.ssoStepOneText') }}</p>
            </div>
          </li>
          <li>
            <span>02</span>
            <div>
              <strong>{{ $t('login.ssoStepTwo') }}</strong>
              <p>{{ $t('login.ssoStepTwoText') }}</p>
            </div>
          </li>
          <li>
            <span>03</span>
            <div>
              <strong>{{ $t('login.ssoStepThree') }}</strong>
              <p>{{ $t('login.ssoStepThreeText') }}</p>
            </div>
          </li>
        </ol>
        <div class="login-page__experience-tip">
          <strong>{{ $t('login.ssoTipTitle') }}</strong>
          <p>{{ $t('login.ssoTipText') }}</p>
        </div>
        <div class="login-page__guide-actions">
          <a
            class="login-page__docs-link"
            href="https://im.shengwang.cn/docs/product/enable_im.html"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ $t('login.viewDocs') }} <span aria-hidden="true">→</span>
          </a>
        </div>
      </aside>
    </main>

    <footer class="login-page__footer">
      <span>{{ $t('login.footer.copyright') }}</span>
      <span>{{
        $t('login.footer.sdkVersion', {
          sdkVersion: SDK_VERSION,
          uikitVersion: UIKIT_VERSION,
          demoVersion: DEMO_VERSION,
        })
      }}</span>
    </footer>
  </div>
</template>

<style src="./login.scss" scoped lang="scss"></style>
