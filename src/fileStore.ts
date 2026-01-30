/** Simulated file storage for offer/project folders. Replace with SharePoint API when integrating. */

export interface StoredFile {
  id: string
  name: string
  size?: number
  uploadedAt: string
}

const OFFER_FILES_KEY = 'miebach-offer-files'
const PROJECT_FILES_KEY = 'miebach-project-files'

function loadOfferFiles(): Record<string, StoredFile[]> {
  try {
    const s = localStorage.getItem(OFFER_FILES_KEY)
    return s ? JSON.parse(s) : {}
  } catch {
    return {}
  }
}

function saveOfferFiles(data: Record<string, StoredFile[]>) {
  localStorage.setItem(OFFER_FILES_KEY, JSON.stringify(data))
}

function loadProjectFiles(): Record<string, Record<string, StoredFile[]>> {
  try {
    const s = localStorage.getItem(PROJECT_FILES_KEY)
    return s ? JSON.parse(s) : {}
  } catch {
    return {}
  }
}

function saveProjectFiles(data: Record<string, Record<string, StoredFile[]>>) {
  localStorage.setItem(PROJECT_FILES_KEY, JSON.stringify(data))
}

export function getOfferFiles(offerId: string): StoredFile[] {
  const data = loadOfferFiles()
  return data[offerId] ?? []
}

export function addOfferFile(offerId: string, file: { name: string; size?: number }): StoredFile {
  const data = loadOfferFiles()
  const list = data[offerId] ?? []
  const stored: StoredFile = {
    id: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    uploadedAt: new Date().toISOString(),
  }
  list.push(stored)
  data[offerId] = list
  saveOfferFiles(data)
  return stored
}

export function removeOfferFile(offerId: string, fileId: string): void {
  const data = loadOfferFiles()
  const list = (data[offerId] ?? []).filter(f => f.id !== fileId)
  if (list.length) data[offerId] = list
  else delete data[offerId]
  saveOfferFiles(data)
}

export function getProjectFiles(projectId: string, folderName: string): StoredFile[] {
  const data = loadProjectFiles()
  const project = data[projectId] ?? {}
  return project[folderName] ?? []
}

export function addProjectFile(
  projectId: string,
  folderName: string,
  file: { name: string; size?: number }
): StoredFile {
  const data = loadProjectFiles()
  const project = data[projectId] ?? {}
  const list = project[folderName] ?? []
  const stored: StoredFile = {
    id: crypto.randomUUID(),
    name: file.name,
    size: file.size,
    uploadedAt: new Date().toISOString(),
  }
  list.push(stored)
  project[folderName] = list
  data[projectId] = project
  saveProjectFiles(data)
  return stored
}

export function removeProjectFile(projectId: string, folderName: string, fileId: string): void {
  const data = loadProjectFiles()
  const project = data[projectId] ?? {}
  const list = (project[folderName] ?? []).filter(f => f.id !== fileId)
  if (list.length) project[folderName] = list
  else delete project[folderName]
  data[projectId] = project
  saveProjectFiles(data)
}
