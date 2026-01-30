/**
 * SharePoint implementation stub.
 * Copy this file to sharePoint.ts and implement each function using
 * SharePoint REST API or Microsoft Graph. See SHAREPOINT.md for details.
 */

import type { Offer, Project, OfferMetadata, ProjectMetadata } from '../types'
import type { StoredFile } from '../fileStore'

const NOT_IMPL = (name: string) => () => {
  throw new Error(`SharePoint API not implemented: ${name}. Implement in api/sharePoint.ts using REST/Graph.`)
}

export const getOffers: () => Offer[] = NOT_IMPL('getOffers')
export const getOfferById: (id: string) => Offer | undefined = NOT_IMPL('getOfferById')
export const createOffer: (metadata: Omit<OfferMetadata, 'gid' | 'officeRegion' | 'offerYear'>) => Offer = NOT_IMPL('createOffer')
export const setOfferWon: (offerId: string) => void = NOT_IMPL('setOfferWon')

export const getProjects: () => Project[] = NOT_IMPL('getProjects')
export const getProjectById: (id: string) => Project | undefined = NOT_IMPL('getProjectById')
export const getProjectByOfferId: (offerId: string) => Project | undefined = NOT_IMPL('getProjectByOfferId')
export const createProject: (
  offerId: string,
  extra: {
    startingDate: string
    projectYear: string
    projectManager: string
    projectTeam: string[]
    additionalKeywords?: string
  }
) => Project = NOT_IMPL('createProject')
export const closeProject: (projectId: string) => void = NOT_IMPL('closeProject')

export const getOfferFiles: (offerId: string) => StoredFile[] = NOT_IMPL('getOfferFiles')
export const addOfferFile: (offerId: string, file: { name: string; size?: number }) => StoredFile = NOT_IMPL('addOfferFile')
export const removeOfferFile: (offerId: string, fileId: string) => void = NOT_IMPL('removeOfferFile')

export const getProjectFiles: (projectId: string, folderName: string) => StoredFile[] = NOT_IMPL('getProjectFiles')
export const addProjectFile: (
  projectId: string,
  folderName: string,
  file: { name: string; size?: number }
) => StoredFile = NOT_IMPL('addProjectFile')
export const removeProjectFile: (projectId: string, folderName: string, fileId: string) => void = NOT_IMPL('removeProjectFile')
