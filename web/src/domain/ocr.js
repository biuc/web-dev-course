import { createWorker, OEM, PSM } from 'tesseract.js'

async function normalizeImage(blob) {
  const url = URL.createObjectURL(blob)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 2600 / Math.max(image.naturalWidth, image.naturalHeight))
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function recognizeText(source, onProgress, signal) {
  if (signal?.aborted) throw signal.reason
  const assets = new URL(`${import.meta.env.BASE_URL}vendor/ocr/`, document.baseURI).href
  let worker
  let timeoutId
  let abort
  let expired = false
  let reportFailure
  const deadline = new Promise((_, reject) => {
    reportFailure = (error) => { expired = true; reject(error) }
    timeoutId = setTimeout(() => reportFailure(new Error('识别超时')), 90000)
    abort = () => reportFailure(signal.reason)
    signal?.addEventListener('abort', abort, { once: true })
  })
  const task = async () => {
    const image = source instanceof Blob ? await normalizeImage(source) : source
    if (expired) return ''
    worker = await createWorker(['chi_sim', 'eng'], OEM.LSTM_ONLY, {
      corePath: `${assets}tesseract-core-lstm.wasm.js`, workerPath: `${assets}worker.min.js`,
      langPath: assets, workerBlobURL: false, errorHandler: reportFailure,
      logger(message) {
        if (!expired) onProgress?.(message.status === 'recognizing text' ? 0.2 + message.progress * 0.8 : 0.12)
      },
    })
    if (expired) { await worker.terminate(); return '' }
    await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, user_defined_dpi: '300', preserve_interword_spaces: '1' })
    const { data } = await worker.recognize(image)
    return data.text.replace(/([\p{Script=Han}])[ \t]+(?=[\p{Script=Han}])/gu, '$1').trim()
  }
  try {
    return await Promise.race([task(), deadline])
  } finally {
    clearTimeout(timeoutId)
    signal?.removeEventListener('abort', abort)
    if (worker) await worker.terminate()
  }
}
