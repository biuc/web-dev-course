export const maxFileSize = 40 * 1024 ** 2
export const materialKinds = { text: '文本', docx: 'Word', pdf: 'PDF', image: '图片', audio: '音频', video: '视频', other: '其他' }
const imageMimes = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', bmp: 'image/bmp', avif: 'image/avif' }
const audioMimes = { mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg', flac: 'audio/flac', m4a: 'audio/mp4', aac: 'audio/aac' }
const videoMimes = { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4' }
const textExtensions = new Set(['txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'xml', 'html', 'htm', 'css', 'js', 'yaml', 'yml'])

export function classifyMaterial(name) {
  const dot = name.lastIndexOf('.')
  const extension = dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
  if (textExtensions.has(extension)) return { kind: 'text', extension }
  if (extension === 'docx' || extension === 'pdf') return { kind: extension, extension }
  for (const [kind, mimes] of [['image', imageMimes], ['audio', audioMimes], ['video', videoMimes]]) {
    if (Object.hasOwn(mimes, extension)) return { kind, extension, mime: mimes[extension] }
  }
  return { kind: 'other', extension }
}

export function readTextBuffer(buffer) {
  const bytes = new Uint8Array(buffer)
  if (bytes[0] === 255 && bytes[1] === 254) return new TextDecoder('utf-16le').decode(bytes)
  if (bytes[0] === 254 && bytes[1] === 255) return new TextDecoder('utf-16be').decode(bytes)
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes)
  } catch {
    return new TextDecoder('gb18030').decode(bytes)
  }
}
