/** User profiles and current user. Replace with SharePoint/Graph when integrating. */

export const CURRENT_USER_KEY = 'miebach-current-user'

export interface UserProfile {
  displayName: string
  role?: string
  office?: string
  languages?: string[]
  bio?: string
  experienceSummary?: string
  skills?: string[]
  profileImage?: string // Base64 or URL
}

const PROFILES_KEY = 'miebach-user-profiles'

function loadProfiles(): Record<string, UserProfile> {
  try {
    const s = localStorage.getItem(PROFILES_KEY)
    return s ? JSON.parse(s) : {}
  } catch {
    return {}
  }
}

function saveProfiles(profiles: Record<string, UserProfile>) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
}

export function getProfile(displayName: string): UserProfile | undefined {
  const profiles = loadProfiles()
  return profiles[displayName]
}

export function setProfile(displayName: string, data: Partial<UserProfile>) {
  const profiles = loadProfiles()
  const existing = profiles[displayName] ?? { displayName }
  profiles[displayName] = { ...existing, ...data, displayName }
  saveProfiles(profiles)
}

/** MVP: Always returns Carlos Torres */
export const CURRENT_USER = 'Carlos Torres'

export function getCurrentUser(): string {
  return CURRENT_USER
}

export function setCurrentUser(user: string) {
  localStorage.setItem(CURRENT_USER_KEY, user)
}

/** Carlos Torres default profile data */
export const CARLOS_TORRES_PROFILE: Omit<UserProfile, 'displayName'> = {
  role: 'Senior Consultant',
  office: 'Madrid',
  languages: ['Spanish', 'English', 'German'],
  bio: 'Senior Consultant at Miebach Consulting with expertise in supply chain strategy, warehouse design, and operational excellence.',
  experienceSummary: 'Over 8 years of experience in supply chain consulting across Europe and LATAM. Led multiple warehouse optimization and network design projects for automotive, retail, and logistics clients.',
  skills: ['Supply Chain Strategy', 'Warehouse Design', 'Network Optimization', 'WMS Implementation', 'Operational Excellence', 'Simulation'],
}

/** Seed default profile for Carlos Torres (MVP demo). Always updates to ensure data is correct. */
export function seedDefaultProfile() {
  // Always set Carlos Torres profile (overwrite any old data)
  setProfile(CURRENT_USER, CARLOS_TORRES_PROFILE)
  setCurrentUser(CURRENT_USER)
}
