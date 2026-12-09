import { defineStore } from 'pinia'
import type { SsoImCredentials } from '@/api/sso'

/** 登录凭证在 sessionStorage 中的 key，与 React Demo 保持一致 */
const WEB_IM_AUTH_KEY = 'webImAuth'

interface UserState {
  token: string
  userId: string
  nickname: string
  /** 登录手机号，注销账户时使用 */
  phoneNumber: string
  /** IM 登录返回的 chatToken，注销账户鉴权使用 */
  chatToken: string
  /** SDK 登录后的 accessToken，用于头像上传等 REST 接口鉴权 */
  accessToken: string
  /** 登录模式：dev 为开发者模式，phone 为手机号模式 */
  loginMode: 'dev' | 'phone' | 'sso' | ''
  ssoAppKey: string
  tokenExpiresAt: number
}

/** 从 sessionStorage 恢复登录凭证 */
function readAuthFromStorage(): Partial<UserState> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = sessionStorage.getItem(WEB_IM_AUTH_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Partial<UserState>
    if (parsed.loginMode === 'sso') return {}
    return parsed
  } catch {
    return {}
  }
}

/** 用户信息占位，登录/IM 初始化逻辑后续补充 */
export const useUserStore = defineStore('user', {
  state: (): UserState => {
    const persisted = readAuthFromStorage()
    return {
      token: persisted.token ?? '',
      userId: persisted.userId ?? '',
      nickname: persisted.nickname ?? '',
      phoneNumber: persisted.phoneNumber ?? '',
      chatToken: persisted.chatToken ?? '',
      accessToken: persisted.accessToken ?? '',
      loginMode: (persisted.loginMode as UserState['loginMode']) ?? '',
      ssoAppKey: '',
      tokenExpiresAt: 0,
    }
  },
  actions: {
    /** SSO 用户 Token 仅存内存，刷新时通过服务端会话重新获取。 */
    setSsoCredentials(credentials: SsoImCredentials) {
      sessionStorage.removeItem(WEB_IM_AUTH_KEY)
      this.$reset()
      this.loginMode = 'sso'
      this.ssoAppKey = credentials.appKey
      this.userId = credentials.userId
      this.token = credentials.imToken
      this.tokenExpiresAt = credentials.expiresAt
    },
    setToken(token: string) {
      this.token = token
    },
    setUserId(userId: string) {
      this.userId = userId
    },
    setNickname(nickname: string) {
      this.nickname = nickname
    },
    setPhoneNumber(phoneNumber: string) {
      this.phoneNumber = phoneNumber
    },
    setChatToken(token: string) {
      this.chatToken = token
    },
    setAccessToken(token: string) {
      this.accessToken = token
    },
    setLoginMode(mode: UserState['loginMode']) {
      this.loginMode = mode
    },
    /** 将当前登录态持久化到 sessionStorage */
    persistToStorage() {
      if (typeof window === 'undefined') return
      if (this.loginMode === 'sso') return
      const payload: Partial<UserState> = {
        token: this.token,
        userId: this.userId,
        nickname: this.nickname,
        phoneNumber: this.phoneNumber,
        chatToken: this.chatToken,
        accessToken: this.accessToken,
        loginMode: this.loginMode,
      }
      sessionStorage.setItem(WEB_IM_AUTH_KEY, JSON.stringify(payload))
    },
    /** 从 sessionStorage 恢复登录态 */
    restoreFromStorage() {
      if (this.loginMode === 'sso') return
      const persisted = readAuthFromStorage()
      this.token = persisted.token ?? ''
      this.userId = persisted.userId ?? ''
      this.nickname = persisted.nickname ?? ''
      this.phoneNumber = persisted.phoneNumber ?? ''
      this.chatToken = persisted.chatToken ?? ''
      this.accessToken = persisted.accessToken ?? ''
      this.loginMode = (persisted.loginMode as UserState['loginMode']) ?? ''
    },
    reset() {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(WEB_IM_AUTH_KEY)
      }
      this.$reset()
    },
  },
})
