import { mergeLocaleMessages } from '@easemob-community/uikit-im'

/**
 * 覆盖 UIKit 内置文案，对齐 Demo 业务约定。
 *
 * 「添加联系人」只接受 IM 用户 ID，不提供手机号查询能力。
 * 注意只覆盖被该弹窗单点使用的 key（contact.userId / contact.addContactPlaceholder），
 * 勿覆盖 conversation.addContact 等被会话菜单复用的 key。
 */
export function applyUIKitLocaleOverrides(): void {
  mergeLocaleMessages('zh-CN', {
    'contact.userId': '用户 ID',
    'contact.addContactPlaceholder': '请输入用户 ID',
  })
  mergeLocaleMessages('en', {
    'contact.userId': 'User ID',
    'contact.addContactPlaceholder': 'Enter user ID',
  })
}
