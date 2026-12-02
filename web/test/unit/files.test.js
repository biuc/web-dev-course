import assert from 'node:assert/strict'
import test from 'node:test'
import { classifyMaterial, readTextBuffer } from '../../src/domain/materialTypes.js'

test('known file extensions receive safe native preview types', () => {
  assert.equal(classifyMaterial('题库.DOCX').kind, 'docx')
  assert.equal(classifyMaterial('复习.PDF').kind, 'pdf')
  assert.equal(classifyMaterial('snapshot.JPG').mime, 'image/jpeg')
  assert.equal(classifyMaterial('video.webm').kind, 'video')
  assert.equal(classifyMaterial('index.html').kind, 'text')
  assert.equal(classifyMaterial('question.png.exe').kind, 'other')
  assert.equal(classifyMaterial('vector.svg').kind, 'other')
})

test('text decoding supports UTF-8, UTF-16 BOM and legacy Chinese files', () => {
  assert.equal(readTextBuffer(new TextEncoder().encode('答案：A').buffer), '答案：A')
  assert.equal(readTextBuffer(Uint8Array.from([255, 254, 65, 0]).buffer), 'A')
  assert.equal(readTextBuffer(Uint8Array.from([254, 255, 0, 65]).buffer), 'A')
  assert.equal(readTextBuffer(Uint8Array.from([0xb4, 0xf0, 0xb0, 0xb8]).buffer), '答案')
})
