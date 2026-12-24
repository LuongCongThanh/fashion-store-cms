import { readFileSync } from 'node:fs'

interface IconSet {
  prefix: string
  width: number
  height: number
  icons: Record<string, { body: string }>
}

const lucide = JSON.parse(
  readFileSync(new URL('../../node_modules/@iconify-json/lucide/icons.json', import.meta.url), 'utf8'),
) as IconSet

/** Host mà app hỏi những icon không nằm trong bản build. */
export const ICON_HOST = 'https://api.iconify.design'

/** Trả lời thay `api.iconify.design` từ package đã cài, để ảnh chụp không phụ thuộc mạng. */
export function iconResponse(url: URL) {
  const names = (url.searchParams.get('icons') ?? '').split(',').filter(Boolean)
  const icons: IconSet['icons'] = {}
  const missing: string[] = []
  for (const name of names) {
    const icon = lucide.icons[name]
    if (icon) icons[name] = icon
    else missing.push(name)
  }
  return { prefix: lucide.prefix, width: lucide.width, height: lucide.height, icons, not_found: missing }
}
