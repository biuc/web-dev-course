import { AnnotationMode, getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf.mjs'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'
import { maxImportLength } from './questions.js'

GlobalWorkerOptions.workerSrc = workerUrl
const maxExtractPages = 40

export function openPdf(buffer) {
  const assets = new URL(`${import.meta.env.BASE_URL}vendor/pdf/`, document.baseURI).href
  return getDocument({
    data: buffer, isEvalSupported: false, enableXfa: false, maxImageSize: 20_000_000,
    cMapUrl: `${assets}cmaps/`, cMapPacked: true, standardFontDataUrl: `${assets}standard_fonts/`,
    wasmUrl: `${assets}wasm/`, iccUrl: `${assets}iccs/`,
  })
}

function pageLines(items) {
  const lines = []
  let line = ''
  let previous
  for (const item of items) {
    if (typeof item.str !== 'string') continue
    const [, , , , x, y] = item.transform
    if (previous && Math.abs(y - previous.y) > Math.max(2, previous.height * 0.6) && line.trim()) {
      lines.push(line.trim())
      line = ''
    }
    if (line && previous && x - previous.end > Math.max(1.5, item.height * 0.17) && !/\s$/.test(line) && !/^\s/.test(item.str)) line += ' '
    line += item.str
    previous = { y, end: x + item.width, height: item.height }
    if (item.hasEOL) {
      if (line.trim()) lines.push(line.trim())
      line = ''
      previous = undefined
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines.join('\n')
}

export async function extractPdf(pdf, onProgress) {
  let text = ''
  const limit = Math.min(pdf.numPages, maxExtractPages)
  let clipped = pdf.numPages > limit
  for (let pageNumber = 1; pageNumber <= limit; pageNumber++) {
    const page = await pdf.getPage(pageNumber)
    text += `${text ? '\n\n' : ''}${pageLines((await page.getTextContent()).items)}`
    onProgress?.(pageNumber / limit)
    if (text.length > maxImportLength) { clipped = true; break }
  }
  return { text: text.slice(0, maxImportLength).trim(), clipped }
}

export function renderPdfPage(page, canvas, maxEdge) {
  const source = page.getViewport({ scale: 1 })
  const viewport = page.getViewport({ scale: Math.min(3, maxEdge / Math.max(source.width, source.height)) })
  canvas.width = Math.ceil(viewport.width)
  canvas.height = Math.ceil(viewport.height)
  return page.render({ canvas, viewport, annotationMode: AnnotationMode.DISABLE })
}
