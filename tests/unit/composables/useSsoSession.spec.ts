import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useUserStore } from '@/store/modules/user'
import { restoreSsoSession, ssoStartupFailed } from '@/composables/useSsoSession'

const mocks = vi.hoisted(() => ({ get: vi.fn() }))
vi.mock('@/api/sso', () => ({ ssoEnabled: true, getSsoCredentials: mocks.get }))
describe('SSO 启动恢复', () => {
  beforeEach(() => {
    sessionStorage.clear()
    setActivePinia(createPinia())
    mocks.get.mockReset()
  })
  it('优先保留有效开发者模式', async () => {
    const store = useUserStore()
    store.setLoginMode('dev')
    store.setToken('dev-token')
    await restoreSsoSession()
    expect(mocks.get).not.toHaveBeenCalled()
  })
  it('从后端恢复官方应用账号，失败后可重新尝试', async () => {
    mocks.get.mockRejectedValueOnce(new Error('network'))
    await restoreSsoSession()
    expect(ssoStartupFailed.value).toBe(true)
    mocks.get.mockResolvedValue({
      appKey: 'testorg#testapp',
      userId: 'im_demo',
      imToken: 'token',
      expiresAt: Date.now() + 3600000,
    })
    await restoreSsoSession()
    expect(ssoStartupFailed.value).toBe(false)
    expect(useUserStore().loginMode).toBe('sso')
  })
})
