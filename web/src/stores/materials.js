import { openDB } from 'idb'
import { classifyMaterial, maxFileSize } from '../domain/materialTypes.js'
import { newId } from '../domain/questions.js'

let connection
function database() {
  connection ??= openDB('shiti.files', 1, {
    upgrade(db) { db.createObjectStore('materials', { keyPath: 'id' }) },
    terminated() { connection = undefined },
  }).catch((error) => { connection = undefined; throw error })
  return connection
}

export async function listMaterials() {
  const db = await database()
  return (await db.getAll('materials')).sort((a, b) => b.addedAt - a.addedAt)
}

export async function addMaterial(file) {
  if (!file.size) throw new Error('空文件未保存。')
  if (file.size > maxFileSize) throw new Error('单个文件不能超过 40 MB。')
  const db = await database()
  const record = {
    id: newId('file'), name: file.name, size: file.size, ...classifyMaterial(file.name),
    addedAt: Date.now(), blob: file, extracted: null,
  }
  await db.add('materials', record)
  return record
}

export async function saveExtraction(id, text, clipped = false) {
  const db = await database()
  const tx = db.transaction('materials', 'readwrite')
  const item = await tx.store.get(id)
  if (item) await tx.store.put({ ...item, extracted: { text, clipped } })
  await tx.done
}

export async function removeMaterial(id) {
  await (await database()).delete('materials', id)
}
