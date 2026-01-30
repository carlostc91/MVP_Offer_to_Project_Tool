import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getOfferById, getProjectByOfferId, setOfferWon, getOfferFiles, addOfferFile, removeOfferFile } from '../api'

export function OfferFolderPage() {
  const { offerId } = useParams<{ offerId: string }>()
  const navigate = useNavigate()
  const offer = offerId ? getOfferById(offerId) : undefined
  const project = offerId ? getProjectByOfferId(offerId) : undefined
  const [filesVersion, setFilesVersion] = useState(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleMarkWon = () => {
    if (offer) {
      setOfferWon(offer.id)
      setFilesVersion(v => v + 1)
    }
  }

  const files = offerId ? getOfferFiles(offerId) : []

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f || !offerId) return
    addOfferFile(offerId, { name: f.name, size: f.size })
    setFilesVersion(v => v + 1)
    e.target.value = ''
  }

  const handleRemoveFile = (fileId: string) => {
    if (!offerId) return
    removeOfferFile(offerId, fileId)
    setFilesVersion(v => v + 1)
  }

  if (!offer) {
    return (
      <div className="card">
        <p style={{ color: 'var(--slate-600)' }}>Offer not found.</p>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
      </div>
    )
  }

  const m = offer.metadata
  return (
    <>
      <div className="card">
        <nav style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
          <Link to="/" style={{ color: 'var(--slate-500)' }}>Dashboard</Link>
          <span style={{ margin: '0 0.5rem', color: 'var(--slate-400)' }}>→</span>
          <span style={{ color: 'var(--miebach-navy)' }}>Offer: {m.offerName}</span>
        </nav>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>{m.offerName}</h2>
          <span className={`badge badge-${offer.status === 'offer' ? 'offer' : offer.status === 'won' ? 'won' : offer.status === 'project' ? 'project' : 'closed'}`}>
            {offer.status}
          </span>
        </div>
        <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
          GID: <strong>{m.gid}</strong> · Files in this folder inherit the metadata below. On SharePoint, uploads will go here.
        </p>
        <dl style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.5rem 1.5rem', margin: 0, fontSize: '0.9375rem' }}>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Miebach Office</dt><dd style={{ margin: 0 }}>{m.miebachOffice}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Office Region</dt><dd style={{ margin: 0 }}>{m.officeRegion}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Creation Date</dt><dd style={{ margin: 0 }}>{m.creationDate}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Customer</dt><dd style={{ margin: 0 }}>{m.customerName}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Service Pillar</dt><dd style={{ margin: 0 }}>{m.servicePillar}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Billing Partner</dt><dd style={{ margin: 0 }}>{m.billingPartner}</dd>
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
              Open Project Folder
            </Link>
          )}
          <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
        </div>
      </div>

      <div className="card">
        <h3 className="section-title" style={{ fontSize: '1.1rem' }}>Files in this offer folder</h3>
        <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
          Upload or create files here. In SharePoint, files will inherit this offer&apos;s metadata.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          style={{ display: 'none' }}
          onChange={handleUpload}
        />
        <button type="button" className="btn-primary" onClick={() => fileInputRef.current?.click()} style={{ marginBottom: '1rem' }}>
          Upload file
        </button>
        {files.length === 0 ? (
          <p style={{ color: 'var(--slate-500)', margin: 0 }}>No files yet.</p>
        ) : (
          <ul className="list-offers" style={{ margin: 0 }}>
            {files.map(f => (
              <li key={f.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span>📄 {f.name}{f.size != null ? ` (${(f.size / 1024).toFixed(1)} KB)` : ''}</span>
                <button type="button" className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }} onClick={() => handleRemoveFile(f.id)}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}
