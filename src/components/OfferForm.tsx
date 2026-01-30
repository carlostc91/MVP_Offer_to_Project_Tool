import { useState, useMemo } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  MIEBACH_OFFICES,
  CUSTOMER_NAMES,
  CUSTOMER_INDUSTRIES,
  CUSTOMER_SEGMENTS,
  CUSTOMER_COUNTRIES,
  SERVICE_LINES,
  PROJECT_TYPES,
  BILLING_PARTNERS,
  PROJECT_MANAGERS,
  getRegionByOfficeId,
} from '../data'
import type { ServicePillar } from '../types'
import { createOffer } from '../api'

const SERVICE_PILLARS: { value: ServicePillar; label: string }[] = [
  { value: 'Digital', label: 'Digital' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Strategy', label: 'Strategy' },
]

export function OfferForm() {
  const navigate = useNavigate()
  const [creationDate, setCreationDate] = useState('')
  const [miebachOffice, setMiebachOffice] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerIndustry, setCustomerIndustry] = useState('')
  const [customerSegment, setCustomerSegment] = useState('')
  const [customerCountry, setCustomerCountry] = useState('')
  const [servicePillar, setServicePillar] = useState<ServicePillar>('Strategy')
  const [serviceLine, setServiceLine] = useState('')
  const [offerName, setOfferName] = useState('')
  const [projectType, setProjectType] = useState('')
  const [billingPartner, setBillingPartner] = useState('')
  const [projectManager, setProjectManager] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const officeRegion = useMemo(
    () => (miebachOffice ? getRegionByOfficeId(miebachOffice) : ''),
    [miebachOffice]
  )
  const offerYear = useMemo(
    () => (creationDate ? String(new Date(creationDate).getFullYear()) : ''),
    [creationDate]
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!miebachOffice || !creationDate || !customerName || !customerIndustry || !customerCountry || !servicePillar || !serviceLine || !offerName || !projectType || !billingPartner) {
      setError('Please fill in all required fields.')
      return
    }
    try {
      const offer = createOffer({
        miebachOffice,
        creationDate,
        customerName,
        customerIndustry,
        customerSegment: customerSegment || undefined,
        customerCountry,
        servicePillar,
        serviceLine,
        offerName,
        projectType,
        billingPartner,
        projectManager: projectManager || undefined,
      })
      setSuccess(true)
      setTimeout(() => {
        navigate(`/offer/${offer.id}`)
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create offer folder.')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <nav style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
        <Link to="/" style={{ color: 'var(--slate-500)' }}>Dashboard</Link>
        <span style={{ margin: '0 0.5rem', color: 'var(--slate-400)' }}>→</span>
        <span style={{ color: 'var(--miebach-navy)' }}>Create Offer Folder</span>
      </nav>
      <h2 className="section-title">Create Offer Folder</h2>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
        GID is generated automatically (e.g. GID-MUN-25-0001). All metadata will be inherited by files placed in this offer folder.
      </p>

      {error && <div className="error-msg">{error}</div>}
      {success && (
        <div className="success-msg">
          Offer folder created successfully. Metadata is ready to inherit on uploaded files.
        </div>
      )}

      <div className="form-row three">
        <div>
          <label>Miebach Office *</label>
          <select
            value={miebachOffice}
            onChange={e => setMiebachOffice(e.target.value)}
            required
          >
            <option value="">Select office</option>
            {MIEBACH_OFFICES.map(o => (
              <option key={o.id} value={o.id}>{o.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Office Region</label>
          <input type="text" value={officeRegion} readOnly disabled style={{ background: 'var(--slate-50)', color: 'var(--slate-600)' }} />
        </div>
        <div>
          <label>Creation Date *</label>
          <input
            type="date"
            value={creationDate}
            onChange={e => setCreationDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="form-row three">
        <div>
          <label>Offer Year</label>
          <input type="text" value={offerYear} readOnly disabled style={{ background: 'var(--slate-50)', color: 'var(--slate-600)' }} />
        </div>
        <div>
          <label>Customer Name *</label>
          <select
            value={customerName}
            onChange={e => setCustomerName(e.target.value)}
            required
          >
            <option value="">Select customer</option>
            {CUSTOMER_NAMES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Customer Industry *</label>
          <select
            value={customerIndustry}
            onChange={e => setCustomerIndustry(e.target.value)}
            required
          >
            <option value="">Select industry</option>
            {CUSTOMER_INDUSTRIES.map(i => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row three">
        <div>
          <label className="field-optional">Customer Segment</label>
          <select value={customerSegment} onChange={e => setCustomerSegment(e.target.value)}>
            <option value="">—</option>
            {CUSTOMER_SEGMENTS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Customer Country *</label>
          <select
            value={customerCountry}
            onChange={e => setCustomerCountry(e.target.value)}
            required
          >
            <option value="">Select country</option>
            {CUSTOMER_COUNTRIES.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Service Pillar *</label>
          <select
            value={servicePillar}
            onChange={e => setServicePillar(e.target.value as ServicePillar)}
            required
          >
            {SERVICE_PILLARS.map(p => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-row two">
        <div>
          <label>Service Line *</label>
          <select
            value={serviceLine}
            onChange={e => setServiceLine(e.target.value)}
            required
          >
            <option value="">Select service line</option>
            {SERVICE_LINES.map(l => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Offer Name *</label>
          <input
            type="text"
            value={offerName}
            onChange={e => setOfferName(e.target.value)}
            placeholder="e.g. Warehouse Design Phase 1"
            required
          />
        </div>
      </div>

      <div className="form-row three">
        <div>
          <label>Project Type *</label>
          <select
            value={projectType}
            onChange={e => setProjectType(e.target.value)}
            required
          >
            <option value="">Select type</option>
            {PROJECT_TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div>
          <label>Billing Partner *</label>
          <select
            value={billingPartner}
            onChange={e => setBillingPartner(e.target.value)}
            required
          >
            <option value="">Select partner</option>
            {BILLING_PARTNERS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="field-optional">Project Manager</label>
          <select value={projectManager} onChange={e => setProjectManager(e.target.value)}>
            <option value="">—</option>
            {PROJECT_MANAGERS.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem' }}>
        <button type="submit" className="btn-primary">Create Offer Folder</button>
      </div>
    </form>
  )
}
