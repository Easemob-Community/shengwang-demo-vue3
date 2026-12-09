import { useContact, useUIKit } from '@easemob-community/uikit-im'

import i18n from '@/locales'

/**
 * 添加联系人：只按 IM 用户 ID 调用 SDK，不再查询手机号映射。
 * - addContactWithCheck：直接按环信 userId 添加，SDK 查无此用户（error.type === 204）
 *   时映射为「用户不存在」。
 *
 * 错误统一以抛错形式交给弹窗在错误区域展示。
 */
export function useContactAdd() {
  const { stores } = useUIKit()
  const { contactList, addContact } = useContact()

  /** 是否已是好友（UIKit 通讯录列表以 userId 为唯一标识） */
  function isAlreadyFriend(userId: string): boolean {
    return contactList.value.some((contact) => contact.userId === userId)
  }

  /** 添加前置检查：已是好友前置拦截，SDK 用户不存在错误做文案映射 */
  async function addContactWithCheck(userId: string, message?: string): Promise<void> {
    if (isAlreadyFriend(userId)) {
      throw new Error(i18n.global.t('contacts.alreadyFriend'))
    }
    try {
      await addContact(userId, message)
    } catch (error) {
      // SDK 查无此用户时 error.type 为 204
      if ((error as { type?: number })?.type === 204) {
        throw new Error(i18n.global.t('contacts.userNotExist'), { cause: error })
      }
      throw error
    }
  }

  /** 用户 ID 可以是数字字符串，不对数字 ID 进行手机号解析。 */
  async function addByKeyword(keyword: string, message?: string): Promise<void> {
    const target = keyword.trim()
    if (!target) {
      throw new Error(i18n.global.t('contacts.addContact.errorRequired'))
    }
    const userId = target
    if (userId === stores.client.currentUser) {
      throw new Error(i18n.global.t('contacts.addSelfError'))
    }
    await addContactWithCheck(userId, message || undefined)
  }

  return { addByKeyword, addContactWithCheck, isAlreadyFriend }
}
