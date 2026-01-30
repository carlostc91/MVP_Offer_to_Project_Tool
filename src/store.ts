import type { Offer, Project, OfferMetadata, ProjectMetadata } from './types'
import { generateGID, getRegionByOfficeId } from './data'

const OFFERS_KEY = 'miebach-offers'
const PROJECTS_KEY = 'miebach-projects'
const GID_SEQUENCE_KEY = 'miebach-gid-sequence'

function loadOffers(): Offer[] {
  try {
    const s = localStorage.getItem(OFFERS_KEY)
    return s ? JSON.parse(s) : []
  } catch {
    return []
  }
}

function saveOffers(offers: Offer[]) {
  localStorage.setItem(OFFERS_KEY, JSON.stringify(offers))
}

function loadProjects(): Project[] {
  try {
    const s = localStorage.getItem(PROJECTS_KEY)
    return s ? JSON.parse(s) : []
  } catch {
    return []
  }
}

function saveProjects(projects: Project[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

function nextGIDSequence(officeId: string, offerYear: string): number {
  const key = `${GID_SEQUENCE_KEY}-${officeId}-${offerYear}`
  const current = parseInt(localStorage.getItem(key) ?? '0', 10)
  const next = current + 1
  localStorage.setItem(key, String(next))
  return next
}

export function createOffer(metadata: Omit<OfferMetadata, 'gid' | 'officeRegion' | 'offerYear'>): Offer {
  const officeRegion = getRegionByOfficeId(metadata.miebachOffice)
  const offerYear = metadata.creationDate ? String(new Date(metadata.creationDate).getFullYear()) : ''
  const sequence = nextGIDSequence(metadata.miebachOffice, offerYear)
  const gid = generateGID(metadata.miebachOffice, offerYear, sequence)

  const fullMetadata: OfferMetadata = {
    ...metadata,
    gid,
    officeRegion,
    offerYear,
  }

  const offer: Offer = {
    id: crypto.randomUUID(),
    metadata: fullMetadata,
    status: 'offer',
    createdAt: new Date().toISOString(),
  }

  const offers = loadOffers()
  offers.push(offer)
  saveOffers(offers)
  return offer
}

export function getOffers(): Offer[] {
  return loadOffers()
}

export function getOfferById(id: string): Offer | undefined {
  return loadOffers().find(o => o.id === id)
}

export function setOfferWon(offerId: string) {
  const offers = loadOffers()
  const i = offers.findIndex(o => o.id === offerId)
  if (i >= 0) {
    offers[i].status = 'won'
    saveOffers(offers)
  }
}

export function createProject(
  offerId: string,
  extra: {
    startingDate: string
    projectYear: string
    projectManager: string
    projectTeam: string[]
    additionalKeywords?: string
  }
): Project {
  const offer = getOfferById(offerId)
  if (!offer) throw new Error('Offer not found')

  const metadata: ProjectMetadata = {
    ...offer.metadata,
    ...extra,
  }

  const folderStructure = getProjectFolderStructure(offer.metadata.servicePillar)

  const project: Project = {
    id: crypto.randomUUID(),
    offerId,
    metadata,
    folderStructure,
    status: 'active',
    createdAt: new Date().toISOString(),
  }

  const projects = loadProjects()
  projects.push(project)

  const offers = loadOffers()
  const oi = offers.findIndex(o => o.id === offerId)
  if (oi >= 0) offers[oi].status = 'project'
  saveOffers(offers)
  saveProjects(projects)
  return project
}

export function getProjects(): Project[] {
  return loadProjects()
}

export function getProjectById(projectId: string): Project | undefined {
  return loadProjects().find(p => p.id === projectId)
}

export function getProjectByOfferId(offerId: string): Project | undefined {
  return loadProjects().find(p => p.offerId === offerId)
}

export function closeProject(projectId: string) {
  const projects = loadProjects()
  const i = projects.findIndex(p => p.id === projectId)
  if (i >= 0) {
    projects[i].status = 'closed'
    saveProjects(projects)
  }
  const proj = projects[i]
  if (proj) {
    const offers = loadOffers()
    const oi = offers.findIndex(o => o.id === proj.offerId)
    if (oi >= 0) {
      offers[oi].status = 'closed'
      saveOffers(offers)
    }
  }
}

function getProjectFolderStructure(servicePillar: string): string[] {
  const common = [
    'Offer Folder',
    'Kick Off',
    'Meeting Minutes',
    'Reference Page & Case Study',
    'Project Summary Anonymized',
    'Suppliers Information',
    'KM Files',
  ]
  if (servicePillar === 'Digital') {
    return [...common, 'Digital Deliverables', 'Technical Documentation']
  }
  if (servicePillar === 'Engineering') {
    return [...common, 'Design Documents', 'CAD & Layouts', 'Equipment Specs']
  }
  if (servicePillar === 'Strategy') {
    return [...common, 'Strategy Deck', 'Executive Summary', 'Roadmap']
  }
  return [...common]
}
