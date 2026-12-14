import MockAdapter from 'axios-mock-adapter'
import { afterEach, describe, expect, it } from 'vitest'
import { getSsoCredentials, logoutSso, ssoRequest } from '@/api/sso'

const mock = new MockAdapter(ssoRequest)
afterEach(() => mock.reset())

describe('SSO 会话 API', () => {
  it('未登录时不领取 IM Token', async () => {
    mock.onGet('/session').reply(401)
    expect(await getSsoCredentials()).toBeNull()
    expect(mock.history.post).toHaveLength(0)
  })
  it('使用 Cookie 会话获取 CSRF，再领取服务端选定账号的凭据', async () => {
    const credentials = {
      appKey: 'testorg#testapp',
      userId: 'im_demo',
      imToken: 'user-token',
      expiresAt: Date.now() + 3600000,
      groupId: '123',
    }
    mock.onGet('/session').reply(200, { csrfToken: 'csrf' })
    mock.onPost('/im-token').reply((config) => {
      expect(config.headers?.['X-CSRF-Token']).toBe('csrf')
      expect(config.headers?.Authorization).toBeUndefined()
      expect(JSON.parse(config.data)).toEqual({})
      return [200, credentials]
    })
    expect(await getSsoCredentials()).toEqual(credentials)
    mock.onPost('/logout').reply(200, { ok: true })
    await logoutSso()
    expect(mock.history.post[1]?.headers?.['X-CSRF-Token']).toBe('csrf')
  })
  it('网络错误和伪造或过期凭据不能当成登录成功', async () => {
    mock.onGet('/session').reply(200, { csrfToken: 'csrf' })
    mock.onPost('/im-token').reply(200, { appKey: 'bad', userId: 'x', imToken: 'x', expiresAt: 1 })
    await expect(getSsoCredentials()).rejects.toThrow()
    mock.onGet('/session').reply(502)
    await expect(getSsoCredentials()).rejects.toThrow()
  })
  it('拒绝旧 AppID 响应和包含额外路径的 AppKey', async () => {
    mock.onGet('/session').reply(200, { csrfToken: 'csrf' })
    const credentials = { userId: 'user123456', imToken: 'token', expiresAt: Date.now() + 3600000 }
    for (const identity of [{ appId: 'a'.repeat(32) }, { appKey: 'org#app/path' }]) {
      mock.onPost('/im-token').reply(200, { ...credentials, ...identity })
      await expect(getSsoCredentials()).rejects.toThrow('Invalid SSO IM credentials')
    }
  })
})
