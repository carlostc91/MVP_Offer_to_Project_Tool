import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getOfferById, getProjectByOfferId, setOfferWon } from '../api'

export function OfferDetail() {
  const { offerId } = useParams<{ offerId: string }>()
  const navigate = useNavigate()
  const offer = offerId ? getOfferById(offerId) : undefined
  const project = offerId ? getProjectByOfferId(offerId) : undefined

  if (!offer) {
    return (
      <div className="card">
        <p style={{ color: 'var(--slate-600)' }}>Offer not found.</p>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Back to list</button>
      </div>
    )
  }

  const m = offer.metadata
  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>{m.offerName}</h2>
        <span className={`badge badge-${offer.status === 'offer' ? 'offer' : offer.status === 'won' ? 'won' : offer.status === 'project' ? 'project' : 'closed'}`}>
          {offer.status}
        </span>
      </div>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
        GID: <strong>{m.gid}</strong> · Files in this folder inherit the metadata below.
      </p>
      <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.5rem 1.5rem', margin: 0, fontSize: '0.9375rem' }}>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Miebach Office</dt><dd style={{ margin: 0 }}>{m.miebachOffice}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Office Region</dt><dd style={{ margin: 0 }}>{m.officeRegion}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Creation Date</dt><dd style={{ margin: 0 }}>{m.creationDate}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Offer Year</dt><dd style={{ margin: 0 }}>{m.offerYear}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Customer</dt><dd style={{ margin: 0 }}>{m.customerName}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Industry</dt><dd style={{ margin: 0 }}>{m.customerIndustry}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Segment</dt><dd style={{ margin: 0 }}>{m.customerSegment ?? '—'}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Country</dt><dd style={{ margin: 0 }}>{m.customerCountry}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Service Pillar</dt><dd style={{ margin: 0 }}>{m.servicePillar}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Service Line</dt><dd style={{ margin: 0 }}>{m.serviceLine}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Type</dt><dd style={{ margin: 0 }}>{m.projectType}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Billing Partner</dt><dd style={{ margin: 0 }}>{m.billingPartner}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Manager</dt><dd style={{ margin: 0 }}>{m.projectManager ?? '—'}</dd>
      </dl>
      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
        {offer.status === 'offer' && (
          <>
            <button type="button" className="btn-secondary" onClick={handleMarkWon}>Mark as Won</button>
            <Link to={`/offer/${offer.id}/create-project`} className="btn-accent" style={{ textDecoration: 'none' }}>
              Create Project Folder
            </Link>
          </>
        )}
        {offer.status === 'won' && (
          <Link to={`/offer/${offer.id}/create-project`} className="btn-accent" style={{ textDecoration: 'none' }}>
            Create Project Folder
          </Link>
        )}
        {project && (
          <Link to={`/project/${project.id}`} className="btn-secondary" style={{ textDecoration: 'none' }}>
            View Project
          </Link>
        )}
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Back to list</button>
      </div>
    </div>
  )
}
