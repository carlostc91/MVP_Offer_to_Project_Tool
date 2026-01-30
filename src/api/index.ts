/**
 * Data & file API for the app.
 * Currently uses localStorage (store + fileStore).
 * For SharePoint: implement the same interface in api/sharePoint.ts
 * and switch this file to export from './sharePoint' instead.
 */

export {
  getOffers,
  getOfferById,
  createOffer,
  setOfferWon,
  getProjects,
  getProjectById,
  getProjectByOfferId,
  createProject,
  closeProject,
} from '../store'

export type { Offer, Project, OfferMetadata, ProjectMetadata } from '../types'

export {
  getOfferFiles,
  addOfferFile,
  removeOfferFile,
  getProjectFiles,
  addProjectFile,
  removeProjectFile,
} from '../fileStore'

export type { StoredFile } from '../fileStore'
