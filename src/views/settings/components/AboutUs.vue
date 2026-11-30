<script setup lang="ts">
import { useI18n } from 'vue-i18n'

import { DEMO_VERSION, SDK_VERSION, UIKIT_VERSION } from '@/config/version'

defineOptions({ name: 'AboutUs' })

const { t } = useI18n()

const versionInfo = [
  { label: t('settings.about.sdkVersion'), value: SDK_VERSION },
  { label: t('settings.about.uikitVersion'), value: UIKIT_VERSION },
  { label: t('settings.about.demoVersion'), value: DEMO_VERSION },
]

/** 官网联系行 */
const contactList = [
  {
    label: t('settings.about.website'),
    value: 'www.shengwang.cn',
    href: 'https://www.shengwang.cn/',
    underline: true,
  },
]

const footerLinks = [
  { label: t('settings.about.privacyPolicy'), href: 'https://www.easemob.com/protocol' },
  { label: t('settings.about.termsOfService'), href: 'https://www.shengwang.cn/terms-of-service/' },
  { label: t('settings.about.thirdPartyInfo'), href: 'https://www.easemob.com/importsdklist' },
  {
    label: t('settings.about.personalInfoCollection'),
    href: 'https://www.easemob.com/news/privacy',
  },
]
</script>

<template>
  <div class="about-us">
    <div class="about-us__header">
      <span class="about-us__title">{{ t('settings.about.title') }}</span>
    </div>

    <div class="about-us__body">
      <!-- 品牌横幅：声网 IM 配图、标题和控制台入口 -->
      <div class="about-us__banner">
        <img
          class="about-us__banner-illustration"
          src="/login-assets/shengwang-im.png"
          alt=""
          aria-hidden="true"
        />
        <div class="about-us__banner-content">
          <div class="about-us__banner-title" :aria-label="t('settings.about.bannerAlt')">
            <strong>{{ t('settings.about.bannerTitle') }}</strong>
            <span>{{ t('settings.about.bannerTagline') }}</span>
          </div>
          <p class="about-us__banner-slogan">{{ t('settings.about.bannerSlogan') }}</p>
          <!-- 新开声网控制台 -->
          <a
            class="about-us__register-btn"
            href="https://console.shengwang.cn/"
            target="_blank"
            rel="noopener noreferrer"
          >
            {{ t('settings.about.registerButton') }}
          </a>
        </div>
      </div>

      <!-- 内容栏：设计稿为 520px 宽居中文本栏，窄屏下自适应 -->
      <div class="about-us__content">
        <div class="about-us__intro">
          <p class="about-us__welcome">{{ t('settings.about.welcome') }}</p>
          <div class="about-us__brand">
            <img
              class="about-us__logo"
              src="/login-assets/shengwang-logo.svg"
              :alt="t('login.brandName')"
            />
            <span>{{ t('login.brandProduct') }}</span>
          </div>
          <p class="about-us__desc">{{ t('settings.about.description') }}</p>

          <div class="about-us__versions">
            <template v-for="(item, index) in versionInfo" :key="item.label">
              <span class="about-us__version-item">{{ item.label }}：{{ item.value }}</span>
              <span v-if="index < versionInfo.length - 1" class="about-us__version-divider">|</span>
            </template>
          </div>
        </div>

        <div class="about-us__links">
          <a
            v-for="item in contactList"
            :key="item.label"
            class="about-us__link-row"
            :href="item.href"
            :target="item.href.startsWith('tel:') ? undefined : '_blank'"
            rel="noopener noreferrer"
          >
            <span class="about-us__link-label">{{ item.label }}</span>
            <span
              class="about-us__link-value"
              :class="{ 'about-us__link-value--underline': item.underline }"
            >
              {{ item.value }}
            </span>
          </a>
        </div>
      </div>
    </div>

    <!-- 页脚（隐私政策 / 服务条款等 + 版权）固定在面板底部，不随正文滚动 -->
    <div class="about-us__footer">
      <div class="about-us__footer-links">
        <a
          v-for="item in footerLinks"
          :key="item.label"
          class="about-us__footer-link"
          :href="item.href"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ item.label }}
        </a>
      </div>
      <p class="about-us__copyright">{{ t('settings.about.copyright') }}</p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.about-us {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--color-bg);

  /* 顶栏：60px + 18px 标题，无底部分割线（与账户信息 / 通用设置面板头部统一） */
  &__header {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    height: 60px;
    padding: 0 16px;
    box-sizing: border-box;
  }

  &__title {
    font-size: calc(18px * var(--demo-font-scale, 1));
    font-weight: 500;
    color: var(--color-text);
  }

  &__body {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 16px;
  }

  /* 横幅以容器宽度缩放，窄屏隐藏次要文案 */
  &__banner {
    position: relative;
    width: 100%;
    aspect-ratio: 796 / 188;
    overflow: hidden;
    border-radius: 12px;
    background: linear-gradient(180deg, #2b94e1 1.6%, #874dd7 103%);
    container-type: inline-size;
  }

  &__banner-illustration {
    position: absolute;
    right: 0;
    top: 0;
    width: 48cqw;
    height: 23.62cqw;
    object-fit: contain;
    object-position: right center;
    pointer-events: none;
  }

  /* 文案区固定在左侧，避开右侧 IM 配图 */
  &__banner-content {
    position: absolute;
    left: 3.39cqw;
    top: 3.2cqw;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.6cqw;
    width: 48cqw;
  }

  &__banner-title {
    display: flex;
    flex-direction: column;
    gap: 0.45cqw;
    margin: 0.8cqw 0;
    color: #fff;

    strong {
      font-size: clamp(15px, 3cqw, 26px);
      line-height: 1.25;
    }

    span {
      font-size: clamp(10px, 1.6cqw, 14px);
      line-height: 1.4;
    }
  }

  @container (max-width: 500px) {
    &__banner-title span,
    &__banner-slogan {
      display: none;
    }
  }

  &__banner-slogan {
    margin: 0;
    font-size: clamp(10px, 1.76cqw, 15px);
    font-weight: 700;
    line-height: 1.6;
    color: #fff;
    letter-spacing: -0.3px;
    white-space: nowrap;
  }

  /* 「即刻接入」胶囊按钮：青色渐变白字，压在 banner 渐变底上故用固定色值，不随主题切换 */
  &__register-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0.75cqw 3.015cqw;
    font-size: clamp(10px, 1.76cqw, 15px);
    font-weight: 700;
    line-height: 1.714;
    color: #fff;
    letter-spacing: -0.2px;
    text-decoration: none;
    white-space: nowrap;
    background-color: #35aefd;
    background-image: linear-gradient(102.39deg, #00c4ff 0%, #0099ff 100%);
    border-radius: 100px;
    transition: filter 0.15s;

    &:hover {
      filter: brightness(1.06);
    }
  }

  /* 内容栏：设计稿为 520px 宽居中文本栏，与 banner 间距 20px（较设计稿 29px 收紧，矮屏下保证官网联系行首屏可见） */
  &__content {
    max-width: 520px;
    margin: 20px auto 0;
    text-align: left;
  }

  &__intro {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding-left: 14px;
  }

  &__welcome {
    margin: 0;
    font-size: calc(16px * var(--demo-font-scale, 1));
    font-weight: 500;
    letter-spacing: 0.64px;
    color: var(--color-text-secondary);
  }

  &__brand {
    display: flex;
    align-items: center;
    gap: 10px;
    color: var(--color-text);
    font-size: calc(16px * var(--demo-font-scale, 1));
    font-weight: 600;
  }

  &__logo {
    display: block;
    width: 90px;
    max-width: 100%;
    height: auto;
    filter: brightness(0);

    html.dark & {
      filter: none;
    }
  }

  &__desc {
    margin: 0;
    font-size: calc(14px * var(--demo-font-scale, 1));
    color: var(--color-text-tertiary);
  }

  &__versions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    font-size: calc(14px * var(--demo-font-scale, 1));
    color: var(--color-text-tertiary);
  }

  &__version-item {
    white-space: nowrap;
  }

  &__version-divider {
    font-size: calc(12px * var(--demo-font-scale, 1));
  }

  &__links {
    margin-top: 8px;
  }

  /* 联系行：高 54px，左侧缩进 14px 的底部分隔线（设计稿 list_item/normal/onlight） */
  &__link-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 54px;
    padding-right: 12px;
    margin-left: 14px;
    box-sizing: border-box;
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid var(--color-border);
  }

  &__link-label {
    font-size: calc(14px * var(--demo-font-scale, 1));
    font-weight: 500;
    color: var(--color-text);
  }

  &__link-value {
    font-size: calc(14px * var(--demo-font-scale, 1));
    font-weight: 500;
    color: var(--color-primary);

    &--underline {
      text-decoration: underline;
    }
  }

  &__footer {
    flex-shrink: 0;
    padding: 16px 16px 24px;
    text-align: center;
  }

  &__footer-links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 16px;
    max-width: 518px;
    margin: 0 auto;
  }

  &__footer-link {
    flex: 1 1 0;
    min-width: fit-content;
    padding: 10px 0;
    font-size: calc(12px * var(--demo-font-scale, 1));
    font-weight: 500;
    color: var(--color-primary);
    text-decoration: none;
    white-space: nowrap;

    &:hover {
      text-decoration: underline;
    }
  }

  &__copyright {
    margin: 12px 0 0;
    font-size: calc(12px * var(--demo-font-scale, 1));
    color: var(--color-text-tertiary);
  }
}
</style>
