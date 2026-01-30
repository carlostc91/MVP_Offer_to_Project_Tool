export type OfficeRegion = 'LATAM' | 'Europe' | 'Middle East' | 'North America' | 'GCC'

export type ServicePillar = 'Digital' | 'Engineering' | 'Strategy'

export type DocumentType =
  | 'Offer'
  | 'Reference Page & Case Study'
  | 'Project Information'
  | 'Supplier Information'

export interface OfferMetadata {
  gid: string
  miebachOffice: string
  officeRegion: OfficeRegion
  creationDate: string
  offerYear: string
  customerName: string
  customerIndustry: string
  customerSegment?: string
  customerCountry: string
  servicePillar: ServicePillar
  serviceLine: string
  offerName: string
  projectType: string
  billingPartner: string
  projectManager?: string
}

export interface ProjectMetadata extends OfferMetadata {
  startingDate: string
  projectYear: string
  projectManager: string
  projectTeam: string[]
  additionalKeywords?: string
}

export interface Offer {
  id: string
  metadata: OfferMetadata
  status: 'offer' | 'won' | 'project' | 'closed'
  createdAt: string
}

export interface Project {
  id: string
  offerId: string
  metadata: ProjectMetadata
  folderStructure: string[]
  status: 'active' | 'closed'
  createdAt: string
}

export const FOLDER_DOCUMENT_TYPES: Record<string, DocumentType> = {
  'Offer Folder': 'Offer',
  'Reference Page & Case Study': 'Reference Page & Case Study',
  'Project Summary Anonymized': 'Project Information',
  'Suppliers Information': 'Supplier Information',
  'KM Files': 'Project Information',
}

export const COMMON_PROJECT_FOLDERS = [
  'Offer Folder',
  'Kick Off',
  'Meeting Minutes',
  'Reference Page & Case Study',
  'Project Summary Anonymized',
  'Suppliers Information',
  'KM Files',
] as const
