import type { OfficeRegion } from './types'

export interface OfficeOption {
  id: string
  name: string
  region: OfficeRegion
}

export const MIEBACH_OFFICES: OfficeOption[] = [
  { id: 'munich', name: 'Munich', region: 'Europe' },
  { id: 'frankfurt', name: 'Frankfurt', region: 'Europe' },
  { id: 'berlin', name: 'Berlin', region: 'Europe' },
  { id: 'wroclaw', name: 'Wroclaw', region: 'Europe' },
  { id: 'madrid', name: 'Madrid', region: 'Europe' },
  { id: 'milan', name: 'Milan', region: 'Europe' },
  { id: 'paris', name: 'Paris', region: 'Europe' },
  { id: 'london', name: 'London', region: 'Europe' },
  { id: 'zurich', name: 'Zurich', region: 'Europe' },
  { id: 'amsterdam', name: 'Amsterdam', region: 'Europe' },
  { id: 'usa', name: 'USA', region: 'North America' },
  { id: 'canada', name: 'Canada', region: 'North America' },
  { id: 'mexico', name: 'Mexico', region: 'North America' },
  { id: 'brazil', name: 'Brazil', region: 'LATAM' },
  { id: 'colombia', name: 'Colombia', region: 'LATAM' },
  { id: 'chile', name: 'Chile', region: 'LATAM' },
  { id: 'argentina', name: 'Argentina', region: 'LATAM' },
  { id: 'peru', name: 'Peru', region: 'LATAM' },
  { id: 'uae', name: 'UAE', region: 'GCC' },
  { id: 'saudi', name: 'Saudi Arabia', region: 'Middle East' },
  { id: 'china', name: 'China', region: 'Europe' },
  { id: 'india', name: 'India', region: 'Europe' },
]

export const CUSTOMER_NAMES = [
  'Acme Corp', 'Beta Industries', 'Gamma Logistics', 'Delta Supply Chain',
  'Epsilon Manufacturing', 'Zeta Retail', 'Eta Pharma', 'Theta Automotive',
  'Iota Food & Beverage', 'Kappa E-commerce', 'Lambda Tech', 'Mu Healthcare',
]

export const CUSTOMER_INDUSTRIES = [
  'Automotive', 'Consumer Goods', 'E-commerce', 'Food & Beverage',
  'Healthcare', 'Industrial Manufacturing', 'Logistics', 'Pharmaceutical',
  'Retail', 'Technology', 'Third-Party Logistics',
]

export const CUSTOMER_SEGMENTS = [
  'Enterprise', 'Mid-Market', 'SMB', 'Start-up', 'Public Sector',
]

export const CUSTOMER_COUNTRIES = [
  'Germany', 'France', 'Spain', 'Italy', 'United Kingdom', 'Poland', 'Switzerland',
  'United States', 'Canada', 'Mexico', 'Brazil', 'Colombia', 'Chile', 'Argentina',
  'UAE', 'Saudi Arabia', 'India', 'China', 'Netherlands', 'Belgium',
]

export const SERVICE_LINES = [
  'IT & Processes',
  'Material Flow Engineering',
  'Operational Excellence',
  'Simulation',
  'Supply Chain Transformation',
]

export const PROJECT_TYPES = [
  'Assessment', 'Design', 'Implementation', 'Optimization', 'Strategy', 'Training',
]

export const BILLING_PARTNERS = [
  'Partner A', 'Partner B', 'Partner C', 'Partner D', 'Partner E',
]

export const PROJECT_MANAGERS = [
  'Carlos Torres', 'Anna Schmidt', 'Thomas Müller', 'Maria Garcia', 'John Smith', 
  'Lisa Chen', 'Sarah Johnson', 'David Wilson',
]

export const PROJECT_TEAM_MEMBERS = [
  'Carlos Torres', 'Anna Schmidt', 'Thomas Müller', 'Maria Garcia', 'John Smith', 
  'Lisa Chen', 'Sarah Johnson', 'David Wilson', 'Emma Davis', 'James Lee',
  'Sophie Martin', 'Carlos Rodriguez',
]

export function getRegionByOfficeId(officeId: string): OfficeRegion {
  const office = MIEBACH_OFFICES.find(o => o.id === officeId)
  return office?.region ?? 'Europe'
}

export function generateGID(officeId: string, offerYear: string, sequence: number): string {
  const officeCode = officeId.toUpperCase().slice(0, 3).padEnd(3, 'X')
  const year = offerYear.slice(-2)
  const seq = String(sequence).padStart(4, '0')
  return `GID-${officeCode}-${year}-${seq}`
}
