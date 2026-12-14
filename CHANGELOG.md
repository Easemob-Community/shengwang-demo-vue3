# Changelog

本项目的所有重要变更均记录在此文件中。

格式基于 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，
版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)。新增条目遵循以下分类：

- `新增`：新功能、新组件、新页面
- `修复`：Bug 修复
- `变更`：行为变化、重构、依赖调整
- `文档`：文档与注释的增补

## [Unreleased]

### 新增

- 官网构建可选启用声网账号 SSO 在线体验，支持 AppKey 体验账号、刷新恢复、Token 续期与退出；源码默认保留开发者 AppID 登录
- 联系人仅通过用户 ID 添加，SSO 会话、账号隔离与错误恢复补充测试

### 修复

- 升级命中高危告警的前端与构建依赖，限制 Markdown 富文本解析长度与行数
- 为 SDK 使用的 Zod 3 添加固定哈希的数组校验预算补丁和 ESM/CJS 回归；官方版本告警仍保留跟踪

## [0.9.1] - 2026-11-26

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.14.0`、`@easemob-community/uikit-sdk-websdk5` 至 `^1.7.0`（传递依赖 `uikit-core` 升至 2.14.0、`uikit-sdk-contract` 升至 1.6.0、`easemob-websdk` 升至 5.2.1）


## [0.9.0] - 2026-11-23

### 新增

- 开发者登录支持 32 位 AppID，自动区分 AppKey / AppID 初始化 UIKit，并兼容 Provider 与刷新自动重连；AppID 模式按 SDK 约束禁用私有服务器
- 开发者模式开关支持随配置持久化及存储迁移，保存配置刷新后仍保持开发者模式；默认手机号登录与开发者登录的 SDK 配置相互隔离，私有服务器地址增加完整协议校验


## [0.8.0] - 2026-11-12

### 新增

- UIKit 特性控制台「聊天 → 消息列表」新增置顶消息横幅与群公告横幅开关，默认显示且支持一键重置

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.13.0`（传递依赖 `uikit-core` 同步升至 2.13.0）

### 修复

- H5 主布局改用 UIKit Provider 提供的真实可视视口高度，并保留页面缩放补偿及 dvh/vh 回退，减少浏览器底栏与软键盘变化时的底部遮挡


## [0.7.1] - 2026-11-10

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.12.1`、`@easemob-community/uikit-sdk-websdk5` 至 `^1.6.2`，传递依赖 `uikit-sdk-contract` 同步升至 1.5.1


## [0.7.0] - 2026-11-06

### 新增

- GIF 动画表情消息采用 `ext.isSticker + ext.stickerCode` 业务协议：13 个环信表情支持中英文会话摘要，历史、未知或异常编码按当前语言兜底；语言切换及快照恢复时仅重算现有会话摘要，保留草稿、免打扰、名称、头像和本地独有会话
- UIKit 特性控制台「聊天 → 输入框功能」新增复合消息开关，默认开启且重置后恢复开启；PC simple/rich 可编辑和发送复合消息，关闭后恢复普通分开发送，H5 保留接收渲染

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.12.0`、`@easemob-community/uikit-sdk-websdk5` 至 `^1.6.0`（uikit-core 2.12.0、sdk-contract 1.5.0），传递依赖 `easemob-websdk` 升至 5.2.0；移除本地 sticker tgz 与 contract override，统一使用 npm registry 正式产物

### 文档

- 新增 GIF 动画表情消息协议与 Demo 快速上手指南，覆盖单聊、群聊、AppKey/token 配置和常见问题


## [0.6.4] - 2026-10-09

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.11.0`（uikit-core 2.11.0、uikit-sdk-websdk5 ^1.5.0、sdk-contract 1.4.0）：支持 SDK 5.1+ 的 App ID 模式（Provider / init config 新增 `appId`，与 `appKey` 二选一，经 DNSConfig 解析、不可配固定 serverUrls，webim4 / SDK 4.x 不支持）；`sdkConfig` 新增 `loginTimeoutMs` 登录超时可配（SDK 5.1.2+，缺省走 SDK 默认 30s）


## [0.6.3] - 2026-10-08

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.10.0`（uikit-core 2.10.0）：H5 长按消息操作面板（ActionSheet）支持高频操作网格分区（`gridActionTypes`，默认引用/复制/转发/下载收拢到顶部图标网格，传 `[]` 关闭）；EmActionSheet 新增 `expandable` 半屏/展开双档拖拽（drag handle 上拉 50dvh→78dvh 吸附）；H5 点击消息区空白时失焦输入框并收起软键盘/表情面板（message-input / h5-input 暴露 `blur()`）


## [0.6.2] - 2026-09-28

### 修复

- H5 设置页「设置」标题栏因根节点横向 flex 被挤成与菜单列表并排的一列（标题与首个 cell 同行、header 高度失效），改为纵向布局；头部对齐通讯录 UIKit contact-list 头部（56px 高、标题居左、字号字重走 UIKit token）
- H5 设置页「UIKit 特性开关」入口由菜单上方独立区域（带分割线）移入菜单列表末尾，与账户信息/通用/关于我们同一容器
- 登录页底部版权与版本号信息窄屏折行错乱（单行 flex 无 wrap 导致文本在项内截断折行）：基础布局补 `flex-wrap` 且版权文本不换行，H5 下改纵向两行居中堆叠并隐藏竖线分隔符
- 路由切换（H5 底部 tabbar / PC 侧边栏导航）时自动收起设置抽屉，避免抽屉跨页面残留罩在无关页面上


## [0.6.1] - 2026-09-28

### 文档

- README 新增「快速上手：接入你自己的环信应用」章节：换自有 AppKey 的两种方式（`VITE_APP_KEY` 环境变量 / 登录页开发者配置面板）、控制台创建用户（注册）与开发者模式 userId + token 登录指引、跳过 Demo 登录页用自有接口静默登录直达 `/chat` 的改造示例，以及自建 App Server 对接点索引


## [0.6.0] - 2026-09-28

### 新增

- H5 底部 tabbar 补充「设置」tab（路由 `/settings`），设置页顶部新增「特性控制台」入口（console 图标 + 诱导红点，点击打开设置抽屉，H5 占满主区）；此前 H5 下无任何路径可达设置页与特性控制台
- H5 会话聊天态自动隐藏底部 tabbar（`useMobileTabbar` 模块级共享状态，聊天页 watch `hasCurrentConversation` + `isMobileView` 驱动，卸载兜底复位），避免顶起表情面板与输入区

### 修复

- H5 布局裸 `100vh` 补 `100dvh` 双声明兜底（layout 与登录页共 4 处），消除移动浏览器地址栏场景的高度误差（对齐 UIKit D55 口径）

### 变更

- 升级 `@easemob-community/uikit-im` 至 `^3.9.0`（uikit-core 2.9.0）：EmModal H5 footer 等宽铺满且按钮翻转为「取消左/确认右」、语义类弹窗 H5 保持居中、弹层高度补 dvh 兜底；选人弹窗 H5 全屏化（已选成员顶部头像横条、单通栏计数确认键、字母索引条触摸滑动扫字）；会话信息抽屉 H5 全屏接管消除双层 header；备注弹窗迁移 EmModal


## [0.5.1] - 2026-09-28

### 变更

- 百度统计事件埋点由 `_trackEvent` 改为「虚拟页面」pageview 上报（`/event/<category>/<action>[/<label>]`，label 中 `/` `?` `#` 空白等字符替换为 `-` 并截断）：因百度统计 2024-02 起「事件分析」报表转为付费功能，免费版需在「受访页面」报表按 `/event/` 前缀过滤查看事件数据


## [0.5.0] - 2026-09-28

### 新增

- 接入百度统计：生产构建运行时注入 `hm.baidu.com` 统计脚本（`import.meta.env.PROD` 守卫，开发环境不计入统计）；站点 ID 为公开信息，硬编码于 `src/utils/analytics.ts`；CSP `script-src` 常驻加白 `hm.baidu.com`
- 百度统计细化埋点（全部经 `src/utils/analytics.ts` 的 `trackPageview` / `trackEvent`，仅生产上报、脚本被拦截时静默跳过）：
  - SPA 路由切换 pageview 上报（`router.afterEach`，跳过初始导航避免与 hm.js 自动上报重复计数，按 `to.path` 聚合避免 query 拆散统计）
  - 登录漏斗：`login` 域 `submit` / `success` / `fail` 事件，label 区分 `dev` / `phone` 模式；表单校验失败也记 `fail`（label 为固定枚举如 `dev:empty-field` / `phone:not-agreed`），请求失败的 label 附带截断的错误摘要
  - 核心功能触达：每会话首次发送消息（`chat/send-message`，label 为消息类型，带 10s 新鲜度守卫避免漫游历史误报）、AI mock 流式应答触发（`chat/ai-reply`）、添加联系人成功（`contacts/add-contact`）、创建群组成功（`contacts/create-group`）

### 变更

- uikit-im 升级至 3.8.0


## [0.4.2] - 2026-09-22

### 修复

- 会话 / 通讯录 / 设置侧边栏默认宽度未与设置对齐：无拖拽记忆时走 UIKit fluid 弹性基准（clamp(240px, 25%, 480px)），宽窗口下可达 480px；改为按 `DEMO_SIDEBAR_CONFIG.defaultWidth`（360px）定宽渲染，拖拽后仍持久化

### 变更

- 首屏体积优化：pinyin-pro 完整词典（约 280KB）移出首屏关键链——拼音适配器改为应用挂载后动态 import 再注册（UIKit 调用时才读取 adapter，无注册时机要求），注册前自动降级为字符串匹配，注册后拼音搜索 / 分组恢复
- markdown-it（约 110KB）移出 chat 路由 chunk：改为首个 AI markdown 流式气泡挂载时动态加载，实例就绪前展示原始文本兜底，不使用 AI 对话则不下载
- 首屏预载链体积：上述两项优化后，预载链 brotli 后由约 700KB 降至约 580KB

### 文档

- 发版流程补充「合入 main」步骤：release 提交推送 dev 后须快进合入 main 并推送（release skill 与 `scripts/release.mjs` 完成提示同步更新）
- 发版流程补充「重新构建再部署」说明：`pnpm release` 的全量检查构建发生在版本号提升之前，dist 内版本号会落后一个版本，部署前需重新 `pnpm build`


## [0.4.1] - 2026-09-22

### 修复

- 404 页面补全样式：原为无样式占位（浏览器默认排版），改为整页居中布局——大号 404、标题文案与主色「返回首页」按钮，适配深色模式与字号缩放

### 变更

- 构建产物预压缩：`vite.config.ts` 新增 `demo-build-compression` 插件，构建时为 js/css/html 等文本资源生成同名 `.gz`（gzip level 9）与 `.br`（brotli q11）文件，静态服务器开启 `gzip_static` / `brotli_static` 后可直接返回（nginx 参考配置见 AGENTS.md 部署小节）


## [0.4.0] - 2026-09-22

### 新增

- 页面缩放档位：外观面板新增「页面缩放」（复刻浏览器缩放，照抄 Chrome 档位 25%–500%），整页文字 / 图片 / 布局同比例缩放并持久化（`usePageZoom`）；满铺高度按缩放系数补偿，任何档位始终铺满视口
- 新版本检测提示：轮询部署后 index.html 的 ETag/Last-Modified 指纹，检测到新构建后弹不可关闭弹窗引导刷新（`useCheckUpdates` + `CheckUpdates`，挂载于 AppLayout）
- 添加联系人支持手机号或用户 ID：自定义添加联系人弹窗（`AddContactModal` + `useContactAdd`，替换 `useContactSearch`），手机号经 App Server 解析为用户 ID，前置拦截「添加自己 / 已是好友」，并覆盖 UIKit 内置弹窗文案（`uikit-locale.ts`）
- 自动登录加载与失败态：刷新后自动登录期间全屏 loading，失败展示错误详情与「重新登录」入口（AppInitializer）
- 特性抽屉新增外观档位：头像形状（圆形/方形）、组件圆角（圆润/方正，联动 Demo 卡片圆角与按钮胶囊化让步）、Header 分隔线、按钮波纹，Hover 风格补充「方正」档
- 特性抽屉新增会话未读徽标开关：数字/红点模式、信息区行尾/头像角标归位、角标位置（`EmConversationContainer` 的 unreadMode / unreadPlacement / badgePlacement）
- 聊天区防诈骗提示条：基于 `EmChatContainer` `#notice` 插槽（im 3.7.9）挂载 `AntiFraudBanner`，位于聊天 header 与消息列表之间，PC / H5 均已接入；「点我举报」为成功 toast，关闭仅对当前会话生效、切换会话重新展示

### 修复

- 新版本检测改用 GET 请求，规避部分 CDN / 网关拦截 HEAD 返回 403

### 变更

- uikit tgz 刷新至 core 2.8.6 / im 3.7.9 / sdk-contract 1.3.1 / websdk5 1.3.3
- uikit 依赖从本地 tgz 切换至 npm registry（`@easemob-community` 组织）：直接依赖收敛为 `@easemob-community/uikit-im` ^3.7.11 与 `@easemob-community/uikit-sdk-websdk5` ^1.3.4，业务 import 统一走 uikit-im 主入口；新增 `.npmrc` 固定 scope 指向官方 registry，本地 tgz 联调降级为备选方式
- 已读回执因正式 Prod 集群问题默认关闭：Provider 新增 `enableReadReceipt` 总开关（`DEMO_PROVIDER_CONFIG.enableReadReceipt: false`，关闭后不发消息级回执且不展示己方消息已读状态），「聊天」面板群已读回执开关同步默认 false；Prod 恢复后把两处改回 true 即可
- 特性广告弹层与关于我们 banner 对齐设计稿：弹层箭头改为切图、标题改为内联 SVG 艺术字（fill 随主题变量）、人物形象改为容器级定位；关于我们 banner 加高至 796:223 并新增「即刻接入」注册按钮
- 设置各子面板头部对齐 UIKit 会话列表头部（48px、无底线），关于我们注册链接补充 utm 参数
- 导航与工具图标统一迁移至 UIKit EmIcon（聚焦面性 / 常态线性），移除自维护 SVG 图标组件
- 全面对齐新设计稿：主题色与弱文字色、按钮胶囊化（999px）、设置页与关于我们改造、头像在线状态点 8px + 2px 白边
- 会话 / 通讯录 / 设置侧边栏容器默认宽度由 400px 调整为 360px（`DEMO_SIDEBAR_CONFIG.defaultWidth`）


## [0.3.0] - 2026-09-15

UIKit 接入后的首轮结构优化：消除复制样板、拆分巨型组件、测试体系独立成目录，并建立提交规范与自动打版流程。

### 新增

- 组合式函数：`useSidebarWidth`（侧边栏宽度持久化）、`usePresenceSubscription`（presence 订阅/退订）、`initUIKit`（`src/utils/uikit.ts`，统一 SDK 初始化入口）
- 颜色工具 `src/utils/color.ts`（hsl/rgb/hsb/hex 互转纯函数）与取色器组件组 `src/components/settings/color-picker/`（2D 饱和度面板、色相条、明度条、取色器容器）
- `src/composables/demo-settings/`：useDemoSettings 按域拆分为 chat / conversation / contacts / notice / logger / ai / provider 七个单域单例 composable
- 账户信息子组件组 `src/views/settings/components/account/`（ProfileDisplay / ProfileEditor / AvatarSection / DangerZone）
- 单元测试独立目录 `tests/unit/`（与 `src/` 镜像，导入用 `@/` 别名）与项目 skill `unit-testing`（改被测模块必须同步更新测试的硬性约束）
- 提交规范与打版流程：skill `release` + `scripts/release.mjs`（`pnpm release <major|minor|patch>`：全量检查 → 升版本 → 归档 CHANGELOG → 提交打 tag）

### 变更

- **拆分巨型组件**：SettingsAppearancePanel 1420 → 838 行（颜色工具与取色器外移）、AccountInfo 726 → 85 行（薄编排层 + 四个子组件）
- **消除复制样板**：三处侧边栏宽度持久化逻辑收敛为 `useSidebarWidth`；ContactCard/AccountInfo 的 presence 订阅样板收敛为 `usePresenceSubscription`；AppInitializer/LoginForm 的 init 断言收敛为 `initUIKit`；SettingsDrawer 的 PC/H5 重复面板链收敛为动态组件
- **测试迁移**：16 个 spec 从 src/ 迁至 `tests/unit/` 镜像目录，`vitest.config.ts` 只扫 tests/，`tsconfig.app.json` 纳入 tests 保持类型检查
- 开发者配置移除 `useCustomServer` 开关，私有服务器（imServer/restServer）字段仅在开启 `usePrivateServer` 时显示

### 修复

- 修复 AppInitializer 初始化 IM SDK 未 `await` 的潜在时序问题

### 文档

- AGENTS.md 同步目录结构（tests/unit、composables、utils 实际内容）、Skills 列表新增 `unit-testing` 与 `release`


## [0.2.0] - 2026-08-28

预生产发布阶段：在 0.1.0 脚手架基础上完成账户信息、消息通知、GIF 表情包、UIKIT 特性开关等核心 Demo 能力。

### 新增

- 特性设置抽屉：layout 主区右侧滑出（挤占式布局，H5 占满主区），含外观面板（主题模式、主题色取色器、颜色微调、组件风格、一键重置），接入 UIKit `useTheme`
- 特性诱导展示：navbar 特性图标诱导红点 + 右侧广告弹层，登录成功重置展示、关闭后下次登录再展示
- 短信验证码登录链路：`src/api/sms.ts` 接口封装（登录 v2 / 注册重置 / 图片验证码三条链路，独立 axios 实例 + AES-GCM 加密）、`useSmsCode` 发送与倒计时组合式函数、登录页接入
- 设置页 `src/views/settings/`（账号信息 / 通用设置 / 关于我们）
- 账户信息页：昵称 / 签名编辑、ID 复制、头像上传与裁剪、`AvatarCropperModal` 组件、在线状态展示、账户注销
- 设置 - 通用：消息通知总开关（与 UIKit `useNotification` 联动），默认关闭
- 自定义 GIF 表情包：`src/assets/emojis/` 资源与 `stickerPacks` 注入，emoji picker sticker 标签页 4 列等比展示
- 自定义 SVG 图标组件集 `src/components/icons/`

### 变更

- **移除 px→vw 转换**：删除 `postcss-px-to-viewport-8-plugin` 依赖与 `postcss.config.js`，H5 适配回归纯响应式（768px 断点切换 + 固定 px 布局），样式一律直接写 px；约定与历史背景见 `.agent/skills/h5-adaptation`
- uikit 升级：`@easemob-community/uikit-core` 1.3.0 → 1.5.2，`@easemob-community/uikit-im` 2.5.0 → 2.8.2（本地 tgz 方式）
- 消息通知总开关默认状态由开启改为关闭
- 登录页接入短信验证码（含生产环境阿里云验证码 2.0 配置项，见 `.env.production.local.example`）
- 开发者模式相关组合式函数（`useDevMode` / `useUIKitConfig`）完善

### 修复

- 修复特性抽屉外观面板被 postcss px→vw 静默转换导致的桌面端异常放大（字级/尺寸按视口等比放大数倍）
- 修复 emoji picker 的 4 列 grid 样式误作用于「常用」普通 emoji 标签页，改为仅 sticker（GIF）标签页生效

### 文档

- 新增 `CHANGELOG.md`（本文件）
- 新增「短信验证码接口接入文档.md」
- README / AGENTS.md / `h5-adaptation` skill 同步更新为新的 H5 适配约定

## [0.1.0] - 2026-08-26

脚手架与基础能力阶段（2026-07-29 ～ 2026-08-26），涵盖仓库初始化至开发者模式完善的 13 个提交。

### 新增

- 项目脚手架：Vue 3 + TypeScript + Vite + Vue Router + Pinia + Axios + Sass + Vitest + ESLint/Prettier，主布局壳、路由守卫与 AGENTS.md / skills 骨架（2026-08-24）
- 多语言（vue-i18n，zh-CN / en-US）与深色模式（`themes.scss` CSS 变量 + `useTheme`，light / dark / auto，localStorage 持久化）（2026-08-24）
- 登录页：组件化拆分（LoginHero / LoginForm / LoginCaptcha / LoginDevConfig），复刻 Figma 视觉，接入多语言与动态版本号（`src/config/version.ts`）（2026-08-25）
- uikit（vue3-uikit）接入：本地 tgz 方式（`file:` 依赖 + `pnpm.overrides`），会话 / 通讯录页接入会话列表与联系人列表，provider 开启 `enable-presence` 展示侧边栏在线状态（2026-08-25）
- 开发者模式：dev 环境配置 appKey、支持 userId / token 直登；`useDevMode` / `useUIKitConfig` 统一触发与配置持久化开关（2026-08-25 ～ 08-26）
- 单元测试体系（Vitest + happy-dom）：axios 封装、user store、captcha、config 等模块用例
- 项目 skills：`dark-mode` / `h5-adaptation` / `i18n` / `uikit-tgz-integration`

### 变更

- axios 二次封装完善：token 自动注入、HTTP 401 统一跳转登录（redirect 防抖）、按 `{ code, message, data }` 拆包并类型化 `http.get/post/put/delete`（2026-08-24）
- 路由守卫：`requiresAuth` 登录态校验、页面标题 i18n、NProgress（2026-08-24）
- 滑块验证（阿里云验证码 2.0）配置准备：`src/config/captcha.ts` + `.env.production.local.example`，请求层与配置模块补单测（2026-08-24）
- 登录页、布局壳、会话 / 通讯录 / 设置页加入 postcss px→vw 的 exclude（桌面优先固定像素布局不参与转换；该机制后续已在 Unreleased 中整体移除）（2026-08-25）
- uikit 主题联动：UIKit Provider 传入主题配置、优化布局容器（2026-08-25）

### 修复

- 让开发者配置中的 appKey 真正传入 UIKit 并修正登录参数（2026-08-25）

### 文档

- README / AGENTS.md 随各里程碑持续更新
