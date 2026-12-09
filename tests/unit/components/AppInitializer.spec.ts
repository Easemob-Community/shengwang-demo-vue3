import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, nextTick, type App } from 'vue'

import AppInitializer from '@/components/AppInitializer.vue'
import i18n from '@/locales'

const mocks = vi.hoisted(() => ({
  init: vi.fn(),
  initUIKit: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  credentials: vi.fn(),
  replace: vi.fn(),
  userStore: {
    token: 'token',
    userId: 'hfp',
    loginMode: 'dev',
    ssoAppKey: '',
    tokenExpiresAt: 0,
    setSsoCredentials: vi.fn(),
    reset: vi.fn(),
  },
}))

vi.mock('@easemob-community/uikit-im', () => ({
  useClient: () => ({ init: mocks.init, login: mocks.login, logout: mocks.logout }),
}))
vi.mock('@/api/sso', () => ({ getSsoCredentials: mocks.credentials }))

vi.mock('@/utils/uikit', () => ({
  initUIKit: mocks.initUIKit,
}))

vi.mock('@/composables/useNewMessageNotice', () => ({
  useNewMessageNotice: vi.fn(),
}))

vi.mock('@/store/modules/user', () => ({
  useUserStore: () => mocks.userStore,
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({ replace: mocks.replace }),
}))

describe('AppInitializer', () => {
  let app: App<Element> | null = null
  let container: HTMLDivElement | null = null
  function mount(sdkConfig: { appId?: string; appKey?: string }) {
    container = document.createElement('div')
    document.body.appendChild(container)
    app = createApp(AppInitializer, { sdkConfig })
    app.use(i18n)
    return app.mount(container)
  }

  beforeEach(() => {
    vi.clearAllMocks()
    mocks.userStore.token = 'token'
    mocks.userStore.userId = 'hfp'
    mocks.userStore.loginMode = 'dev'
    mocks.initUIKit.mockResolvedValue(undefined)
    mocks.login.mockResolvedValue(undefined)
  })

  afterEach(() => {
    app?.unmount()
    container?.remove()
    app = null
    container = null
  })

  it('AppID 配置下使用已保存凭据自动登录', async () => {
    const sdkConfig = { appId: 'fdde6bc4ae6841a9b874be1b7ad0a8ff' }
    mount(sdkConfig)
    await nextTick()
    await vi.waitFor(() => expect(mocks.login).toHaveBeenCalledTimes(1))

    expect(mocks.initUIKit).toHaveBeenCalledWith(mocks.init, sdkConfig)
    expect(mocks.login).toHaveBeenCalledWith({ user: 'hfp', accessToken: 'token' })
    expect(mocks.userStore.reset).not.toHaveBeenCalled()
  })

  it('SSO 同时触发续期只领取一次凭据，失败后清理并跳登录页', async () => {
    mocks.userStore.loginMode = 'sso'
    mocks.userStore.ssoAppKey = 'testorg#testapp'
    mocks.userStore.tokenExpiresAt = Date.now() + 3600000
    const instance = mount({ appKey: mocks.userStore.ssoAppKey }) as unknown as {
      renewSession: () => Promise<void>
    }
    await vi.waitFor(() => expect(mocks.login).toHaveBeenCalledTimes(1))
    mocks.credentials.mockResolvedValueOnce({
      appKey: mocks.userStore.ssoAppKey,
      userId: 'hfp',
      imToken: 'new-token',
      expiresAt: Date.now() + 3600000,
    })
    await Promise.all([instance.renewSession(), instance.renewSession()])
    expect(mocks.credentials).toHaveBeenCalledTimes(1)
    expect(mocks.logout).toHaveBeenCalledTimes(1)
    expect(mocks.login).toHaveBeenLastCalledWith({ user: 'hfp', accessToken: 'new-token' })
    mocks.credentials.mockResolvedValueOnce(null)
    await instance.renewSession()
    expect(mocks.userStore.reset).toHaveBeenCalledTimes(1)
    expect(mocks.replace).toHaveBeenCalledWith('/login?sso_error=session')
  })
  it('退出或切换模式后，延迟的续期失败不会清除新登录态', async () => {
    mocks.userStore.loginMode = 'sso'
    mocks.userStore.tokenExpiresAt = Date.now() + 3600000
    const instance = mount({ appKey: 'testorg#testapp' }) as unknown as {
      renewSession: () => Promise<void>
    }
    await vi.waitFor(() => expect(mocks.login).toHaveBeenCalledTimes(1))
    let rejectRequest: (error: Error) => void = () => {}
    mocks.credentials.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectRequest = reject
        }),
    )
    const renewal = instance.renewSession()
    mocks.userStore.loginMode = 'dev'
    rejectRequest(new Error('late failure'))
    await renewal
    expect(mocks.userStore.reset).not.toHaveBeenCalled()
    expect(mocks.replace).not.toHaveBeenCalled()
  })
})
