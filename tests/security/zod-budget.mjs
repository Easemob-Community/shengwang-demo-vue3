/** 验证 SDK 实际解析到的 Zod 的 ESM/CJS 入口都带安全预算，禁止仅修改未被使用的副本。 */
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'

const adapterRequire = createRequire(import.meta.resolve('@easemob-community/uikit-sdk-websdk5'))
const sdkRequire = createRequire(adapterRequire.resolve('easemob-websdk'))
const cjsPath = sdkRequire.resolve('zod')
const implementations = [
  ['CJS', sdkRequire('zod').z],
  ['ESM', (await import(pathToFileURL(cjsPath.replace(/index\.cjs$/, 'index.js')).href)).z],
]

for (const [entry, z] of implementations) {
  let visits = 0
  const item = z.string().superRefine(() => visits++)
  const oversized = new Array(1_000_000).fill('x')
  const result = z.array(item).safeParse(oversized)
  assert.equal(result.success, false)
  assert.equal(visits, 0, '应在逐项校验与结果分配前拒绝大数组')
  assert.equal(result.error.issues.length, 1)
  assert.equal((await z.array(item).safeParseAsync(oversized)).success, false)
  assert.equal(visits, 0)

  const nested = z.array(z.array(z.string()))
  assert.equal(nested.safeParse(Array.from({ length: 2048 }, () => ['a', 'b'])).success, false)
  assert.equal(z.array(z.string()).safeParse(Array(4096).fill('x')).success, true)
  assert.equal(z.array(z.string()).safeParse(['正常消息']).success, true)
  assert.equal(z.array(z.string()).safeParse([1]).success, false)
  // 验证不同请求预算独立，且 SDK 常用的 Zod 3 API 保持兼容。
  const schema = z.object({ ext: z.record(z.unknown()), recipients: z.array(z.string()).max(400) })
  assert.equal(schema.safeParse({ ext: { text: '你好' }, recipients: ['friend'] }).success, true)
  assert.equal(schema.safeParse({ ext: {}, recipients: Array(401).fill('x') }).success, false)
  console.log(`${entry}: 大数组同步/异步拦截、嵌套预算、普通输入与 SDK API 检查通过`)
}
