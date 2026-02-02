/** Get all users that appear in offers/projects and their experience. */

import { getOffers, getProjects } from './api'
import { PROJECT_MANAGERS, BILLING_PARTNERS, PROJECT_TEAM_MEMBERS } from './data'

export interface UserExperienceEntry {
  type: 'offer' | 'project'
  id: string
  name: string
  customer: string
  role: 'projectManager' | 'billingPartner' | 'teamMember'
  status?: string
}

export function getUsersWithExperience(): Map<string, UserExperienceEntry[]> {
  const map = new Map<string, UserExperienceEntry[]>()
  const offers = getOffers()
  const projects = getProjects()

  function add(name: string, entry: UserExperienceEntry) {
    if (!name) return
    const list = map.get(name) ?? []
    if (!list.some(e => e.type === entry.type && e.id === entry.id)) {
      list.push(entry)
      map.set(name, list)
    }
  }

  for (const o of offers) {
    if (o.metadata.projectManager) {
      add(o.metadata.projectManager, {
        type: 'offer',
        id: o.id,
        name: o.metadata.offerName,
        customer: o.metadata.customerName,
        role: 'projectManager',
        status: o.status,
      })
    }
    if (o.metadata.billingPartner) {
      add(o.metadata.billingPartner, {
        type: 'offer',
        id: o.id,
        name: o.metadata.offerName,
        customer: o.metadata.customerName,
        role: 'billingPartner',
        status: o.status,
      })
    }
  }

  for (const p of projects) {
    if (p.metadata.projectManager) {
      add(p.metadata.projectManager, {
        type: 'project',
        id: p.id,
        name: p.metadata.offerName,
        customer: p.metadata.customerName,
        role: 'projectManager',
        status: p.status,
      })
    }
    if (p.metadata.billingPartner) {
      add(p.metadata.billingPartner, {
        type: 'project',
        id: p.id,
        name: p.metadata.offerName,
        customer: p.metadata.customerName,
        role: 'billingPartner',
        status: p.status,
      })
    }
    for (const member of p.metadata.projectTeam ?? []) {
      add(member, {
        type: 'project',
        id: p.id,
        name: p.metadata.offerName,
        customer: p.metadata.customerName,
        role: 'teamMember',
        status: p.status,
      })
    }
  }

  return map
}

/** All user names that can appear in the app (for search). */
export function getAllSearchableUserNames(): string[] {
  const set = new Set<string>([
    ...PROJECT_MANAGERS,
    ...BILLING_PARTNERS,
    ...PROJECT_TEAM_MEMBERS,
  ])
  const experience = getUsersWithExperience()
  experience.forEach((_, name) => set.add(name))
  return [...set].sort()
}
