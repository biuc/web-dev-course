import { test, expect } from '@playwright/test'
import { fileURLToPath } from 'node:url'
import { importExample } from '../../src/data/importExample.js'

async function upload(page, files) {
  await page.getByRole('button', { name: '添加文件', exact: true }).click()
  await page.locator('input[type=file]').setInputFiles(files)
  await expect(page.getByRole('dialog', { name: '添加学习资料' })).toHaveCount(0)
}

function selectFile(page, name) {
  return page.getByRole('region', { name: '文件列表' }).getByRole('button', { name: new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click()
}

function questionImage(page, lines) {
  return page.evaluate((rows) => {
    const canvas = document.createElement('canvas')
    canvas.width = 1350
    canvas.height = 585
    const drawing = canvas.getContext('2d')
    drawing.fillStyle = '#fff'
    drawing.fillRect(0, 0, canvas.width, canvas.height)
    drawing.font = '40px "Microsoft YaHei", "Noto Sans SC", Arial'
    drawing.fillStyle = '#000'
    rows.forEach((line, index) => drawing.fillText(line, 52, 105 + index * 88))
    return canvas.toDataURL('image/png')
  }, lines)
}

async function downloadText(page, button) {
  const event = page.waitForEvent('download')
  await page.getByRole('button', { name: button, exact: true }).first().click()
  const download = await event
  const blocks = []
  for await (const chunk of await download.createReadStream()) blocks.push(chunk)
  return Buffer.concat(blocks)
}

test('preserves text and unknown originals, imports questions and reorders the custom bank', async ({ page }, testInfo) => {
  const file = { name: '前端题库.txt', mimeType: 'text/plain', buffer: Buffer.from(`${importExample}\n\n4. 缺答案\nA. 甲\nB. 乙`) }
  const unknown = { name: '原件.bin', mimeType: 'application/octet-stream', buffer: Buffer.from([0, 14, 7, 255]) }
  await page.goto('/#/materials')
  await upload(page, [file, unknown])
  await expect(page.getByText('已保存 2 个文件。')).toBeVisible()
  await expect(page.locator('.plain-preview')).toContainText('HTML 中表示主要内容的元素是？')
  await expect(await downloadText(page, '下载原文件')).toEqual(file.buffer)
  await selectFile(page, unknown.name)
  await expect(page.getByText('此格式没有在线预览')).toBeVisible()
  await expect(await downloadText(page, '下载原文件')).toEqual(unknown.buffer)
  await page.reload()
  await selectFile(page, file.name)
  await page.getByRole('button', { name: '转为题目' }).click()
  await expect(page.getByText('已选 3 / 3 题')).toBeVisible()
  await expect(page.getByText('未找到答案。', { exact: false })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('import.png'), fullPage: true, animations: 'disabled' })
  await page.getByRole('checkbox', { name: '导入第 3 题' }).uncheck()
  await page.getByRole('button', { name: '保存为题库' }).click()
  await expect(page.getByRole('heading', { name: '前端题库', exact: true })).toBeVisible()
  await expect(page.locator('.question-list li')).toHaveCount(2)
  await page.getByRole('link', { name: '编辑', exact: true }).click()
  await page.getByRole('button', { name: '上移题目', exact: true }).nth(1).click()
  await page.getByRole('button', { name: '保存题库' }).click()
  await expect(page.locator('.question-list li').first()).toContainText('下列哪些属性属于 CSS Flex 布局？')
  const exported = JSON.parse((await downloadText(page, '导出题库')).toString())
  expect(exported.questions[0].answers).toEqual([0, 2])
  await page.getByRole('button', { name: '开始测试', exact: true }).click()
  await expect(page.locator('.question-title')).toHaveText('下列哪些属性属于 CSS Flex 布局？')
})

test('plain notes can be edited into a question without invented answers', async ({ page }) => {
  await page.goto('/#/import')
  await page.getByRole('textbox', { name: '题目文本' }).fill('浏览器使用 CSS 控制页面样式。')
  await page.getByRole('button', { name: '解析题目' }).click()
  await expect(page.getByText('没有可导入的题目')).toBeVisible()
  await page.getByRole('button', { name: '用作题干' }).click()
  await expect(page.getByRole('textbox', { name: '题干' })).toHaveValue('浏览器使用 CSS 控制页面样式。')
  await page.getByRole('textbox', { name: '题库名称' }).fill('从笔记出题')
  await page.getByRole('combobox', { name: '题型' }).selectOption('boolean')
  await page.getByRole('radio', { name: '设 A 为正确答案' }).check()
  await page.getByRole('button', { name: '保存题库' }).click()
  await expect(page.getByRole('heading', { name: '从笔记出题', exact: true })).toBeVisible()
  await expect(page.locator('.question-list li')).toContainText('判断题')
})

test('Word preview renders document paragraphs, then exports raw text to the editor', async ({ page }, testInfo) => {
  const handbook = fileURLToPath(new URL('../../../docs/Web开发实践师生指导手册.docx', import.meta.url))
  await page.goto('/#/materials')
  await upload(page, handbook)
  await expect(page.locator('.document-preview')).toContainText('课程设计实践活动师生指导手册')
  await expect(page.locator('.document-preview table').first()).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('word-preview.png'), fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: '文字', exact: true }).click()
  await expect(page.locator('.plain-preview')).toContainText('实践活动师生指导手册')
  await page.getByRole('button', { name: '转为题目', exact: true }).click()
  expect(await page.getByRole('textbox', { name: '题目文本' }).inputValue()).toContain('课程设计实践活动师生指导手册')
})

test('PDF preview renders visible pixels, supports pagination and extracts ordered questions', async ({ page, context }, testInfo) => {
  const writer = await context.newPage()
  await writer.setContent('<style>p { margin: 8px 0; } section + section { break-before: page; }</style><section><p>1. Which is a markup language?</p><p>A. HTML</p><p>B. CSS</p><p>Answer: A</p></section><section><p>2. CSS controls styling.</p><p>Answer: true</p></section>')
  const buffer = await writer.pdf({ format: 'A4' })
  await writer.close()
  await page.goto('/#/materials')
  await upload(page, { name: '试题.pdf', mimeType: 'application/pdf', buffer })
  const canvas = page.getByRole('img', { name: 'PDF 第 1 页预览' })
  await expect(canvas).toBeVisible()
  expect(await canvas.evaluate((item) => {
    const pixels = item.getContext('2d').getImageData(0, 0, item.width, item.height).data
    let count = 0
    for (let offset = 0; offset < pixels.length; offset += 16) if (pixels[offset] < 160 && pixels[offset + 3] > 0) count += 1
    return count
  })).toBeGreaterThan(35)
  await page.getByRole('button', { name: '下一页' }).click()
  await expect(page.getByRole('img', { name: 'PDF 第 2 页预览' })).toBeVisible()
  await page.screenshot({ path: testInfo.outputPath('pdf-preview.png'), fullPage: true, animations: 'disabled' })
  await page.getByRole('button', { name: '提取文字' }).click()
  await expect(page.locator('.plain-preview')).toContainText('Which is a markup language?')
  await page.getByRole('button', { name: '转为题目' }).click()
  await expect(page.getByText('已选 2 / 2 题')).toBeVisible()
})

test('runs image OCR on-device and converts recognized text after refresh', async ({ page }, testInfo) => {
  test.setTimeout(120000)
  await page.goto('/#/materials')
  const external = []
  page.on('request', (request) => { if (/^https?:/.test(request.url()) && !request.url().startsWith(new URL(page.url()).origin)) external.push(request.url()) })
  const image = await questionImage(page, ['1. Which language describes the structure of a web page?', 'A. HTML', 'B. Python', 'Answer: A', '解析：HTML 描述网页结构。'])
  await upload(page, { name: '网页试题.png', mimeType: 'image/png', buffer: Buffer.from(image.split(',')[1], 'base64') })
  await expect(page.getByRole('img', { name: '网页试题.png' })).toBeVisible()
  await page.getByRole('button', { name: '识别文字' }).click()
  await expect(page.locator('.plain-preview')).toContainText('HTML', { timeout: 100000 })
  await expect(page.locator('.plain-preview')).toContainText('解析')
  expect(external).toEqual([])
  await page.screenshot({ path: testInfo.outputPath('image-ocr.png'), fullPage: true, animations: 'disabled' })
  await page.reload()
  await page.getByRole('button', { name: '转为题目' }).click()
  await expect(page.getByText('已选 1 / 1 题')).toBeVisible()
})

test('an image-only PDF can use OCR when it has no text layer', async ({ page, context }) => {
  test.setTimeout(120000)
  await page.goto('/#/materials')
  const image = await questionImage(page, ['1. Which is a markup language?', 'A. JavaScript', 'B. HTML', 'Answer: B'])
  const writer = await context.newPage()
  await writer.setContent(`<style>@page { margin: 20mm; } body { margin: 0; } img { display: block; width: 100%; }</style><img src="${image}">`)
  await writer.locator('img').evaluate((item) => item.decode())
  const buffer = await writer.pdf({ format: 'A4' })
  await writer.close()
  await upload(page, { name: '扫描题库.pdf', mimeType: 'application/pdf', buffer })
  await page.getByRole('button', { name: '提取文字', exact: true }).click()
  await expect(page.getByText('未找到可选文字。', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: '识别当前页', exact: true }).click()
  await expect(page.locator('.plain-preview')).toContainText('Which is a markup language?', { timeout: 100000 })
  await page.getByRole('button', { name: '转为题目', exact: true }).click()
  await expect(page.getByText('已选 1 / 1 题')).toBeVisible()
  await page.getByRole('textbox', { name: '题库名称' }).fill('扫描导入')
  await page.getByRole('button', { name: '保存为题库' }).click()
  await expect(page.getByRole('heading', { name: '扫描导入', exact: true })).toBeVisible()
})
