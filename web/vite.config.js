import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { viteStaticCopy } from 'vite-plugin-static-copy'

const ocrAssets = [
  'tesseract.js/dist/worker.min.js',
  'tesseract.js-core/tesseract-core-lstm.wasm.js',
  '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz',
  '@tesseract.js-data/chi_sim/4.0.0_best_int/chi_sim.traineddata.gz',
].map((path) => ({ src: `node_modules/${path}`, dest: 'vendor/ocr', rename: { stripBase: true } }))

export default defineConfig({
  base: './',
  build: { license: { fileName: 'LICENSES.md' } },
  plugins: [vue(), viteStaticCopy({ targets: [
    ...ocrAssets,
    { src: 'node_modules/pdfjs-dist/{cmaps,standard_fonts,wasm,iccs}', dest: 'vendor/pdf', rename: { stripBase: 2 } },
    { src: 'node_modules/pdfjs-dist/LICENSE', dest: 'vendor/pdf', rename: { stripBase: true } },
    { src: 'node_modules/tesseract.js/LICENSE.md', dest: 'vendor/ocr', rename: { stripBase: true } },
    { src: 'node_modules/tesseract.js-core/LICENSE', dest: 'vendor/ocr', rename: { stripBase: true, name: 'LICENSE-core' } },
  ] })],
})
