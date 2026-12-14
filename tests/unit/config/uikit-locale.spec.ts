import { describe, expect, it, vi } from 'vitest'
import { applyUIKitLocaleOverrides } from '@/config/uikit-locale'

const mocks = vi.hoisted(() => ({ merge: vi.fn() }))
vi.mock('@easemob-community/uikit-im', () => ({ mergeLocaleMessages: mocks.merge }))
describe('联系人输入文案', () => {
  it('中英文只展示用户 ID，不再引导手机号添加', () => {
    applyUIKitLocaleOverrides()
    expect(mocks.merge).toHaveBeenCalledWith('zh-CN', {
      'contact.userId': '用户 ID',
      'contact.addContactPlaceholder': '请输入用户 ID',
    })
    expect(mocks.merge).toHaveBeenCalledWith('en', {
      'contact.userId': 'User ID',
      'contact.addContactPlaceholder': 'Enter user ID',
    })
  })
})
