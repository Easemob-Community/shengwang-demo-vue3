import { describe, expect, it, vi } from 'vitest'
import MarkdownIt from 'markdown-it'
import { MARKDOWN_MAX_LENGTH, MARKDOWN_MAX_LINES, renderSafeMarkdown } from '@/utils/markdown'

const createParser = () => new MarkdownIt({ html: false, linkify: true, breaks: true })

describe('安全 Markdown 渲染', () => {
  it('保留普通 Markdown 与链接，同时转义原始 HTML', () => {
    const html = renderSafeMarkdown(
      createParser(),
      '**你好** https://example.com\n<script>x</script>',
    )
    expect(html).toContain('<strong>你好</strong>')
    expect(html).toContain('href="https://example.com"')
    expect(html).not.toContain('<script>')
    expect(html).toContain('&lt;script&gt;')
  })

  it('超长构造输入直接降级，不进入富文本解析器', () => {
    const parser = createParser()
    const render = vi.spyOn(parser, 'render')
    const html = renderSafeMarkdown(parser, '<img onerror=x>'.repeat(MARKDOWN_MAX_LENGTH))
    expect(render).not.toHaveBeenCalled()
    expect(html).not.toContain('<img')
    expect(html).toContain('&lt;img')
    expect(html).toMatch(/…<\/p>$/)
    expect(html.length).toBeLessThan(MARKDOWN_MAX_LENGTH * 6)
  })

  it.each(['\n', '\r', '\r\n'])('限制 %j 换行的累计流式行数', (separator) => {
    const parser = createParser()
    const render = vi.spyOn(parser, 'render')
    const html = renderSafeMarkdown(
      parser,
      Array(MARKDOWN_MAX_LINES + 1)
        .fill('a@b.co')
        .join(separator),
    )
    expect(render).not.toHaveBeenCalled()
    expect(html.match(/<br>/g)).toHaveLength(MARKDOWN_MAX_LINES - 1)
    expect(html).toMatch(/…<\/p>$/)
  })

  it('解析器异常时安全降级而非抛出错误', () => {
    const parser = createParser()
    vi.spyOn(parser, 'render').mockImplementation(() => {
      throw new Error('invalid markdown')
    })
    expect(renderSafeMarkdown(parser, '<b>x</b>')).toBe('<p>&lt;b&gt;x&lt;/b&gt;</p>')
  })
})
