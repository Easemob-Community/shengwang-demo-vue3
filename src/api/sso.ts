import axios from 'axios'

/** SSO 会话接口使用同源 HttpOnly Cookie，独立于 IM Bearer 请求封装。 */
export const ssoRequest = axios.create({ baseURL: '/api/auth', timeout: 30000 })
export const ssoEnabled = import.meta.env.VITE_SSO_ENABLED === 'true'

export interface SsoImCredentials {
  appKey: string
  userId: string
  imToken: string
  expiresAt: number
  groupId: string
}

let csrfToken = ''

export async function getSsoCredentials(): Promise<SsoImCredentials | null> {
  try {
    const session = await ssoRequest.get<{ csrfToken: string }>('/session')
    csrfToken = session.data.csrfToken
  } catch (error) {
    csrfToken = ''
    if (axios.isAxiosError(error) && error.response?.status === 401) return null
    throw error
  }
  const { data } = await ssoRequest.post<SsoImCredentials>(
    '/im-token',
    {},
    { headers: { 'X-CSRF-Token': csrfToken } },
  )
  if (
    !/^[a-z\d_-]{1,64}#[a-z\d_-]{1,64}$/i.test(data.appKey) ||
    !/^[a-z\d_.-]{1,64}$/.test(data.userId) ||
    !data.imToken ||
    !Number.isFinite(data.expiresAt) ||
    data.expiresAt <= Date.now()
  ) {
    throw new Error('Invalid SSO IM credentials')
  }
  return data
}

export async function logoutSso(): Promise<void> {
  try {
    await ssoRequest.post('/logout', {}, { headers: { 'X-CSRF-Token': csrfToken } })
    csrfToken = ''
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      csrfToken = ''
      return
    }
    throw error
  }
}

export function startSsoLogin() {
  // 用户显式选择 SSO 后清除旧开发者登录态，避免回调回来又恢复旧 AppID。
  sessionStorage.removeItem('webImAuth')
  window.location.assign('/api/auth/start')
}
