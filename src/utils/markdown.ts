interface MarkdownParser {
  render(content: string): string
  utils: { escapeHtml(content: string): string }
}

/** 流式内容超过预算时仅展示有限纯文本，避免同步富文本解析阻塞聊天主线程。 */
export const MARKDOWN_MAX_LENGTH = 32_768
export const MARKDOWN_MAX_LINES = 1_000

export function renderSafeMarkdown(parser: MarkdownParser, content: string): string {
  const bounded = content.slice(0, MARKDOWN_MAX_LENGTH)
  const lines = bounded.split(/\r\n|\r|\n/)
  const tooLarge = content.length > MARKDOWN_MAX_LENGTH || lines.length > MARKDOWN_MAX_LINES
  const preview = lines.slice(0, MARKDOWN_MAX_LINES).join('\n')
  const plainText = () =>
    `<p>${parser.utils.escapeHtml(preview).replace(/\n/g, '<br>')}${tooLarge ? '…' : ''}</p>`

  if (tooLarge) return plainText()
  try {
    return parser.render(content)
  } catch {
    // 畸形消息或解析器异常时降级，不能影响其他会话与消息的渲染。
    return plainText()
  }
}
