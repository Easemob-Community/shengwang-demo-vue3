# shengwang-demo-vue3

声网即时通讯 IM Vue3 Demo 是基于 IM SDK 和 Vue3 UIKit 构建的 Web 即时通讯体验项目，覆盖单聊、群聊、消息收发、群组管理和联系人等能力。下载源码构建自己的应用时，使用开发者体验模式，通过自己声网项目的 App ID、用户 ID 和临时用户 Token 登录，无需接入额外登录服务。底层 SDK、UIKit 的现有 npm 包名仍为 `@easemob-community/*`。

安全修复版请使用 `pnpm install --frozen-lockfile`，并保留 `pnpm-workspace.yaml` 和
`patches/`：SDK 的 Zod 3 依赖通过固定补丁限制数组校验开销，版本审计仍会提示该依赖，
需要持续跟踪上游兼容修复。可执行 `node tests/security/zod-budget.mjs` 验证实际 SDK 依赖的补丁。

## ⚡ 快速上手：接入你的声网 IM 项目

使用前请准备 Node.js `>=20.19` 和 pnpm `10.24.0`。登录流程只接受 **32 位 App ID + 用户 ID + 临时用户 Token**；登录页不提供手机号短信验证、AppKey 或私有服务器配置。

### 第一步：创建项目并获取登录凭证

1. 登录[声网控制台](https://console.shengwang.cn/)，创建通用项目，并在「全部产品 → 即时通讯 IM」中启用 IM 服务。
2. 在项目总览的「项目信息」中复制 **App ID**。
3. 在 IM 用户管理中创建至少两个不同用户，获取各自的**临时用户 Token**。临时 Token 有效期为 24 小时；登录客户端时应使用用户 Token，不要使用 App Token。具体步骤见[声网开通 IM 服务文档](https://im.shengwang.cn/docs/product/enable_im.html#_4-%E8%8E%B7%E5%8F%96%E4%B8%B4%E6%97%B6-token)。

### 第二步：安装并启动

```bash
git clone https://github.com/Easemob-Community/shengwang-demo-vue3.git
cd shengwang-demo-vue3
pnpm install
pnpm dev
```

### 第三步：登录

打开终端显示的本地地址（默认 `http://localhost:5173/login`）。先填写 App ID 并点击「应用配置」；页面刷新后，用户 ID、Token 和登录按钮才会解锁。填入同一项目下的用户 ID 和对应的临时用户 Token，点击「立即登录」进入会话页。

建议在两个浏览器分别登录两个不同用户。双方互相添加好友后体验单聊；创建群组并邀请对方后体验群聊。App ID 配置保存在当前浏览器，新的浏览器需重新配置。

当前开发者体验登录不需要额外业务后端；正式上线若需自动验证业务身份、签发与续期用户 Token，应增加业务服务端，并将应用密钥仅保存在服务端。

### 构建与版本

`pnpm build` 会生成静态站点 `dist/`；部署到域名根路径时，服务器需对 Vue Router 的 history 路由配置 `index.html` 回退。当前 Demo 版本为 **0.9.1**，展示值直接读取 `package.json` 的 `version`。后续声网 Demo 发版时，版本号与对应的环信 Demo Vue3 版本保持一致，再执行构建。

> 以下登录后端方案供后续接入参考，当前项目尚未实现业务身份校验、用户 Token 签发或续期接口。

### 进阶：跳过 Demo 登录页，用自有接口登录直达聊天页

如果业务已有账号体系和后端，可以让服务端校验业务用户身份，返回该用户对应的**声网 IM 用户 ID 与用户 Token**；前端使用已配置的 App ID 初始化 IM SDK，登录成功后进入 `/chat`。当前登录页要求先保存 App ID，且只接受 32 位 App ID。

**1. 了解登录态链路（改造前必读）**

- 路由守卫（`src/router/index.ts`）只看 `userStore.token`：有 token 放行 `/chat` 等受保护页，且访问 `/login` 会被自动重定向到 `/chat`；
- 登录态持久化在 sessionStorage（key：`webImAuth`，见 `src/store/modules/user.ts` 的 `persistToStorage()`），刷新页面后由 `src/components/AppInitializer.vue` 自动恢复并用凭证重连 IM SDK；
- IM SDK 的初始化与登录必须在 `EmUIKitProvider` 作用域内通过 `useClient()` 拿到 `init` / `login`（所有路由页面都在 Provider 之下）。

**2. 将手动输入 Token 改为调用业务接口**

在 `src/views/login/index.vue` 中替换手动输入用户 ID 与临时 Token 的部分（或新增登录路由）。下面的 `/api/im/session` **只是待实现接口示例**，并非项目已提供的 API；请求方式和业务鉴权方式以将来的后端设计为准：

```vue
<script setup lang="ts">
import { useClient } from '@easemob-community/uikit-im'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { getDevConfig, isAppId } from '@/config/dev'
import { initUIKit } from '@/utils/uikit'

const router = useRouter()
const userStore = useUserStore()
// 必须在 setup 顶层调用（依赖 Provider 注入），不能放到点击回调里
const { login, init } = useClient()

async function loginWithMyBackend() {
  // 1. 当前页面的 App ID 已保存在开发者配置中；字段名 appKey 为历史兼容命名
  const appId = getDevConfig().appKey.trim()
  if (!isAppId(appId)) throw new Error('请先配置 App ID')

  // 2. 调用未来的业务接口，取得已通过业务身份校验的用户对应的声网 IM 凭证
  const { userId, token } = await fetch('/api/im/session', { method: 'POST' }).then((r) => r.json())

  // 3. 用 App ID 初始化 IM SDK，并使用用户 Token 登录
  await initUIKit(init, { appId })
  await login({ user: userId, accessToken: token })

  // 4. 写入现有 Demo 登录态，供路由守卫和刷新后自动重连使用
  userStore.setToken(token)
  userStore.setUserId(userId)
  userStore.setChatToken(token) // 兼容现有 Store 字段
  userStore.setAccessToken(token) // 兼容现有 Store 字段
  userStore.setLoginMode('dev')
  userStore.persistToStorage()

  // 5. 直达会话页
  await router.push('/chat')
}
</script>
```

**3. 后端侧**：业务服务端负责验证业务用户身份、维护业务用户与声网 IM 用户 ID 的映射，并按需创建 IM 用户；用声网项目的 **App ID 与 App 证书**生成用户 Token，再把 `userId` 和 `token` 下发给对应用户。App 证书只能保存在服务端。具体鉴权和 Token 生成方式见[声网 IM Token 鉴权文档](https://im.shengwang.cn/docs/sdk/server-side/token_authentication.html)。

完成接入后可由业务逻辑登录并进入 `/chat`；刷新页面仍由 `AppInitializer` 使用现有登录态尝试重连。**当前项目在 Token 过期时会清除登录态并返回登录页**，未来后端接入时还需补充从后端获取新 Token、续期或重新登录的逻辑。

### 进阶：接入声网登录后端

当前开发者体验模式由用户手动填写临时用户 Token，无需业务后端。若改为正式的业务账号登录，建议按以下边界接入：

- **服务端**：校验业务登录态，确定用户对应的 IM 用户 ID，按需创建用户，签发用户 Token，并提供 Token 更新能力；App 证书仅存放在服务端。
- **前端**：在登录页请求业务接口返回的 `userId` / `token`，按 App ID 初始化 UIKit 并登录；Token 即将过期时请求新 Token，更新 SDK 会话及本地登录态。声网 Web SDK 的登录和续期流程见[登录文档](https://im.shengwang.cn/docs/document/web/login.html)。

仓库中仍保留 `src/api/user.ts`、`src/api/sms.ts` 和 [`docs/prod-server-apis.md`](docs/prod-server-apis.md) 等原 Demo 的 App Server／短信接口示例。这些不是当前 App ID 登录链路，也不是未来声网登录后端的现成接口规范，不应直接照抄作为新服务实现。

### 关键代码索引

| 文件 | 作用 |
|---|---|
| `src/views/login/index.vue` | 当前登录页：配置 App ID、输入用户 ID 与临时用户 Token、调用 UIKit 登录 |
| `src/config/dev.ts` | App ID 的读取、校验与开发者配置持久化；内部 `appKey` 字段为历史兼容命名 |
| `src/utils/uikit.ts` | IM SDK 统一初始化入口（`initUIKit`） |
| `src/App.vue` | `EmUIKitProvider` 挂载点，只接受已保存的有效 App ID |
| `src/components/AppInitializer.vue` | 刷新后用已持久化的凭证自动重连 IM SDK |
| `src/store/modules/user.ts` | 登录态与用户 ID 的管理，`sessionStorage` 持久化 |
| `src/views/login/components/LoginForm/index.vue` / `LoginDevConfig/index.vue` | 原登录组件，当前登录页已不再引用 |
| `src/api/user.ts` / `src/api/sms.ts` | 原 App Server 与短信接口封装，不属于当前登录链路 |

## 技术栈

- [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 8](https://vite.dev/) 构建
- [Vue Router](https://router.vuejs.org/) 路由
- [Pinia](https://pinia.vuejs.org/) 状态管理
- [VueUse](https://vueuse.org/) 组合式工具库（`useMediaQuery` 等）
- [Vue I18n](https://vue-i18n.intlify.dev/) 多语言（zh-CN / en-US，配置见 `src/locales/`）
- [Axios](https://axios-http.com/) HTTP 请求（已做二次封装，见 `src/api/request.ts`）
- [NProgress](https://ricostacruz.com/nprogress/) 路由进度条
- [Sass](https://sass-lang.com/) 样式预处理
- [Vitest](https://vitest.dev/) 单元测试（`pnpm test`，用例与被测模块同目录 `*.spec.ts`）
- ESLint + Prettier 代码规范
- H5 适配：响应式布局（`useMobileView`，768px 断点切换桌面/H5 双模式，样式直接写 px 不做转换）+ 安全区样式 + eruda 调试面板（仅开发环境且移动端加载）
- 深色模式：CSS 变量 + `useTheme`（浅色 / 深色 / 跟随系统，localStorage 持久化）

## 深色模式

- 颜色一律使用 CSS 变量 `var(--color-*)`，定义在 `src/styles/themes.scss`（`:root` 浅色、`html.dark` 深色），组件内不要写死色值
- 通过 `useTheme()`（`src/composables/useTheme.ts`）切换：`light` / `dark` / `auto`（跟随系统），选择持久化到 localStorage
- 切换时同步 `<html>` 的 `color-scheme` 与 `theme-color` meta（H5 状态栏）
- `index.html` 内置首帧同步脚本（读取 localStorage 中的主题，与 `useTheme` 的 key 一致），避免深色模式下首屏白闪
- 后续 `vue3-uikit` 遵循同一约定：`html.dark` 类 + 同名 CSS 变量，即可与 Demo 联动

## H5 适配说明

- 桌面 / H5 双模式响应式：布局、抽屉及会话/通讯录/设置页通过 `useMobileView`（768px 断点，基于 VueUse `useMediaQuery`）切换布局形态
- 样式统一直接写 **px**，不做 px→vw 转换（曾用 postcss-px-to-viewport，因双模式响应式下会导致桌面优先组件在宽屏被异常放大、且 exclude 白名单覆盖全部文件后转换量为 0，已移除；历史背景见 `.agent/skills/h5-adaptation`）
- 刘海屏 / Home 指示条使用全局工具类 `safe-area-top` / `safe-area-bottom`（`env(safe-area-inset-*)`）
- 开发环境且移动端（按 UA 判断，见 `src/utils/env.ts`）自动加载 eruda 调试面板，PC 与生产构建不加载
- 运行期切换交互/布局逻辑（响应窗口缩放、横竖屏）用 `src/composables/useMobileView.ts`；UA 判断是静态的，仅用于启动期决策
- `index.html` 的 viewport 已配置 `viewport-fit=cover` 并禁用用户缩放

## 环境要求

- Node.js >= 20.19
- pnpm 10+

## 常用命令

```bash
pnpm install     # 安装依赖
pnpm dev         # 启动开发服务器（默认 5173 端口）
pnpm build       # 类型检查 + 生产构建
pnpm preview     # 预览生产构建产物
pnpm test        # 运行单元测试（Vitest，一次执行）
pnpm test:watch  # 运行单元测试（watch 模式）
pnpm lint        # ESLint 检查
pnpm lint:fix    # ESLint 自动修复
pnpm format      # Prettier 格式化
```

## 目录结构

```
├── index.html
├── vite.config.ts          # alias @、dev server proxy、环境变量加载
├── vitest.config.ts        # Vitest 单元测试配置（happy-dom 环境、@ 别名）
├── .env.development        # 开发环境变量（VITE_API_BASE_URL 等）
├── .env.production         # 生产环境变量
└── src/
    ├── main.ts             # 入口，挂载 pinia / router
    ├── App.vue
    ├── api/                # axios 封装与接口模块
    ├── router/             # 路由表 + 全局守卫（nprogress、登录态校验、页面标题）
    ├── store/              # Pinia store
    ├── layout/             # 主布局
    ├── views/              # 页面（login / chat / contacts / 404）
    ├── components/         # 公共组件
    ├── composables/        # 组合式函数
    ├── utils/              # 工具函数
    ├── styles/             # 全局样式与变量
    └── types/              # 共享业务类型（ApiResult / PageQuery / PageResult / LoginResult）
```

## 开发说明

- 路径别名：`@` 指向 `src/`
- 开发环境接口代理：`/api` -> `VITE_PROXY_TARGET`（见 `vite.config.ts`）；当前手动 Token 登录不调用业务 `/api`。未来接入声网登录后端后，生产环境才需由部署侧将实际业务接口路径代理到后端服务
- HTTP 封装：`src/api/request.ts` 的 `http.get<T> / http.post<T> / http.put<T> / http.delete<T>` 已做统一拆包与类型声明（自动注入 token、401 统一跳转登录）；共享类型见 `src/types/index.d.ts`
- 登录态链路：路由守卫 `meta.requiresAuth` 控制页面访问，未登录跳 `/login` 并携带 `redirect` 回跳；登录成功后 `useUserStore().setToken(...)` 即放行
- 自研 `vue3-uikit` 本地联调时，可在 `vite.config.ts` 的 `resolve.alias` 中指向其源码目录
- 当前登录只使用 App ID、用户 ID 与用户 Token。未来部署登录后端时，将 App 证书等签发凭据放在服务端环境配置中，不写入前端 `VITE_*` 变量；仓库中的 `.env.production.local.example`、`src/config/captcha.ts` 和短信配置属于保留的旧示例，不是当前登录流程的配置步骤
