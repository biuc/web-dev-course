import mammoth from 'mammoth/mammoth.browser.js'
import DOMPurify from 'dompurify'

const tags = ['p', 'br', 'strong', 'em', 'b', 'i', 'u', 's', 'sub', 'sup', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'img']
const isEmbeddedImage = /^data:image\/(?:png|jpeg|gif|webp);base64,/i

export async function inspectDocx(blob) {
  const arrayBuffer = await blob.arrayBuffer()
  const [document, raw] = await Promise.all([
    mammoth.convertToHtml({ arrayBuffer }, { externalFileAccess: false, includeEmbeddedStyleMap: false,
      convertImage: mammoth.images.imgElement(async (image) => isEmbeddedImage.test(`data:${image.contentType};base64,`)
        ? { src: `data:${image.contentType};base64,${await image.read('base64')}` } : {}),
    }),
    mammoth.extractRawText({ arrayBuffer }),
  ])
  const sanitized = DOMPurify.sanitize(document.value, { ALLOWED_TAGS: tags, ALLOWED_ATTR: ['src', 'alt', 'colspan', 'rowspan', 'start'], ALLOW_ARIA_ATTR: false, ALLOW_DATA_ATTR: false, RETURN_DOM_FRAGMENT: true })
  for (const image of sanitized.querySelectorAll('img')) {
    if (!isEmbeddedImage.test(image.getAttribute('src') ?? '')) image.remove()
  }
  const template = globalThis.document.createElement('template')
  template.content.append(sanitized)
  return { html: template.innerHTML, text: raw.value }
}
