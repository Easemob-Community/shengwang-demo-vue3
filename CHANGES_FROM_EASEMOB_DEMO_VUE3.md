# 相对环信 Demo Vue3 的修改记录

基准版本：`Easemob-Community/easemob-demo-vue3` 的提交 `0a695bbd883529093a7ed6ae8dff1a27ffff38cd`。本文记录声网 Demo 改造相对该提交的项目差异，不包含 `node_modules/`、`dist/` 等忽略目录。

截至 2026-11-30，除本文外，本次改造涉及 **13 个已修改文件、3 个新增素材文件**；修改均尚未提交。工作区另有 `短信验证码接口接入文档.md` 的独立格式调整，本文不将其计入声网改造。

## 1. 登录页面与登录行为

| 文件 | 修改内容 |
| --- | --- |
| `src/views/login/index.vue` | 重写登录页，移除原有的手机号短信表单、验证码、开发者模式隐藏开关、AppKey 配置和私有服务器配置入口。页面固定展示 App ID、用户 ID、临时用户 Token；App ID 配置完成前禁用账号输入框和登录按钮，并增加双浏览器体验建议。 |
| `src/views/login/login.scss` | 重写登录页样式：深蓝色背景、左侧登录卡片、右侧产品配图及教程，适配桌面和手机布局；增加未配置状态和体验建议卡片的样式。 |
| `src/App.vue` | UIKit Provider 只读取已保存且符合格式的 App ID。若存在旧手机号登录态，或有登录态但没有有效 App ID，则清除旧登录态并返回登录页。 |

新登录流程如下：

1. 输入 **32 位十六进制 App ID**，点击「应用配置」。页面保存 App ID 后刷新，使 UIKit Provider 用新 App ID 初始化。
2. App ID 未完成配置或被改动后，用户 ID、Token 和登录按钮不可用；页面提示先应用 App ID。完成配置后，输入用户 ID 与**临时用户 Token**，调用 UIKit 的 `init` 和 `login` 登录 IM；成功后写入现有用户 Store、持久化当前登录态并进入 `/chat`。
3. App ID 未保存、格式不正确、用户 ID 或 Token 为空时，在页面显示错误。Token 输入框支持显示与隐藏。
4. 开发者配置沿用原有存储结构；读取旧配置时清除其中残留的私有服务器信息和 `devToken`。登录成功后只将用户 ID 写回开发者配置，**不把 Token 存入该配置**。当前登录态仍按项目原逻辑保存在 `sessionStorage`，供刷新后恢复连接。

页面右侧新增「三步获取登录凭证」：创建项目并开通 IM、复制 App ID、创建用户并获取临时用户 Token；提供[声网控制台](https://console.shengwang.cn/)和[完整教程](https://im.shengwang.cn/docs/product/enable_im.html#_4-%E8%8E%B7%E5%8F%96%E4%B8%B4%E6%97%B6-token)入口。页面同时提示临时用户 Token 有效期为 24 小时，且不能使用 App Token 登录。

开发者体验建议提示用户在两个浏览器分别登录两个不同用户，双方互相添加好友后体验单聊，创建群组并邀请对方后体验群聊。

## 2. 声网品牌与素材

| 文件 | 修改内容 |
| --- | --- |
| `public/login-assets/shengwang-logo.svg` **新增** | 从声网官网提取的字标，供登录页和「关于我们」使用。 |
| `public/login-assets/shengwang-favicon-32.png` **新增** | 取自声网官网的 32×32 蓝色品牌图标，供浏览器标签使用；替换了上一版缩小后不清晰的字标 favicon。 |
| `public/login-assets/shengwang-im.png` **新增** | 声网[即时通讯 IM 产品页](https://www.shengwang.cn/instantmessage/)的配图，供登录页教程和「关于我们」横幅使用。 |
| `index.html` | 浏览器图标改为声网官方 PNG，HTML 标题改为「声网即时通讯 IM Demo」，移除原短信登录用的阿里云验证码脚本标签。 |
| `src/composables/useTheme.ts` | 主题切换时保持声网浏览器图标，不再切换原有 `favicon.ico`／`favicon-dark.ico`。 |
| `src/views/settings/components/AboutUs.vue` | 「关于我们」改用声网 Logo 和 IM 配图；原图片字标改为可翻译的文字标题。官网链接改为 `www.shengwang.cn`，「即刻接入」改为声网控制台。删除原环信客服电话行；调整横幅和 Logo 样式，并在窄容器中隐藏次要横幅文案。 |

「关于我们」的旧版权行带有原品牌备案号，现只显示「Copyright © 2026 声网」；未将原备案号归属到声网。

「关于我们」页脚的四个占位链接已接入用户指定的页面：隐私政策 `https://www.easemob.com/protocol`、服务条款 `https://www.shengwang.cn/terms-of-service/`、第三方信息共享 `https://www.easemob.com/importsdklist`、个人信息收集清单 `https://www.easemob.com/news/privacy`。这些链接在新标签页打开；其中的 `easemob.com` 域名按业务要求保留。

## 3. 其他可见文案和文档入口

| 文件 | 修改内容 |
| --- | --- |
| `src/locales/zh-CN.ts` | 新增登录页、教程和「关于我们」所需中文文案；将应用标题、防诈骗横幅、聊天水印、空状态、服务端搜索提示、「关于我们」、登录相关旧文案中的「环信」改为「声网」；更新「更多」文档入口文案。 |
| `src/locales/en-US.ts` | 同步英文文案，将对应的 Easemob 展示文案改为 Shengwang，并补全新页面所需翻译。 |
| `src/config/demo.ts` | 表情包对用户显示的名称由「环信表情」改为「趣味表情」；「更多」面板的文档配置由原社区 UIKit 文档改为[声网即时通讯文档](https://im.shengwang.cn/docs/)，导出名相应改为 `DEMO_IM_DOCS_CONFIG`。代码中 `import.meta.glob` 的换行仅为格式化结果。 |
| `src/components/settings/SettingsMorePanel.vue` | 改用 `DEMO_IM_DOCS_CONFIG`，并调整文档入口说明。 |
| `tests/unit/config/demo.spec.ts` | 更新表情包显示名的断言，新增声网文档地址的断言。表情包协议 ID `huanxin` 仍保持原值。 |
| `README.md` | 将介绍、快速上手及「进阶」中的登录后端方案改为声网 App ID、用户 ID、用户 Token 流程；说明后端尚未实现、App ID／App 证书在服务端签发 Token、旧短信接口属于历史示例，并更新关键代码索引、开发说明和版本策略。实际使用的 `@easemob-community/*` 包名保持原样。 |
| `package.json` | 包名由 `easemob-demo-vue3` 改为 `shengwang-demo-vue3`；版本保持 `0.9.1`。页面 Demo 版本已通过 `src/config/version.ts` 读取 `package.json.version`，后续与对应环信 Demo 版本号对齐。 |

## 4. 保留的原始内容与边界

- **本次改的是当前可访问的登录页和项目自有界面文案。**旧 `LoginForm`、`LoginDevConfig`、`LoginHero` 组件文件仍在仓库，但新的 `src/views/login/index.vue` 已不再引用它们。因此登录页不会展示短信验证、AppKey 或私有服务器入口。
- `src/api/sms.ts`、`src/api/user.ts`、`src/config/dev.ts` 等原有短信／AppKey／私有服务器相关实现尚未从源码中删除；其他功能仍可能引用其中的工具或接口。本次**未新增业务后端服务**。
- `@easemob-community/*` 包名、实际 SDK 接口域名、表情包协议 ID／资源路径等属于当前依赖和兼容性标识，未做文本替换。
- `docs/`、未被新页面引用的旧登录素材和旧「关于我们」素材仍保留原内容。文档中的 AppKey／短信说明是历史集成参考，不适用于当前主登录页。

## 5. 验证

- `vue-tsc --noEmit -p tsconfig.app.json`：通过。
- `eslint .`：通过。
- `vitest run`：**29 个测试文件、226 项测试通过**。
- `vite build`：通过。
- `git diff --check`（排除独立编辑的 `短信验证码接口接入文档.md`）：通过；该文档自身有尾随空格，不属于本次声网改造。
- 登录页已在本地浏览器检查桌面及手机布局，并验证未配置 App ID 时账号输入框和登录按钮不可用、应用 App ID 后解锁、修改 App ID 后重新锁定。初版预览图保存在项目外的 `/Users/huzirun/Documents/CodeX/outputs/shengwang-login-desktop.jpg` 和 `shengwang-login-mobile.jpg`。未使用真实 App ID／用户 Token 验证 IM 登录，也未以真实账号打开登录后的「关于我们」页面进行目视检查。
