import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getOffers, getProjectByOfferId, setOfferWon } from '../api'
import type { Offer } from '../types'

export function OfferList() {
  const [, setRefresh] = useState(0)
  const offers = getOffers()

  const handleMarkWon = (offerId: string) => {
    setOfferWon(offerId)
    setRefresh(r => r + 1)
  }

  return (
    <div className="card">
      <h2 className="section-title">Offer Folders</h2>
      {offers.length === 0 ? (
        <p style={{ color: 'var(--slate-500)', margin: 0 }}>
          No offer folders yet. Create one to get started.
        </p>
      ) : (
        <ul className="list-offers">
          {offers.map((offer: Offer) => (
            <li key={offer.id}>
              <div>
                <strong>{offer.metadata.offerName}</strong>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--slate-500)' }}>
                  {offer.metadata.gid} · {offer.metadata.customerName}
                </span>
                <div style={{ marginTop: '0.25rem' }}>
                  <span className={`badge badge-${offer.status === 'offer' ? 'offer' : offer.status === 'won' ? 'won' : offer.status === 'project' ? 'project' : 'closed'}`}>
                    {offer.status}
                  </span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                {offer.status === 'offer' && (
                  <>
                    <button type="button" className="btn-secondary" onClick={() => handleMarkWon(offer.id)}>
                      Mark as Won
                    </button>
                    <Link to={`/offer/${offer.id}/create-project`} className="btn-accent" style={{ textDecoration: 'none', display: 'inline-block' }}>
                      Create Project Folder
                    </Link>
                  </>
                )}
                {(offer.status === 'won') && (
                  <Link to={`/offer/${offer.id}/create-project`} className="btn-accent" style={{ textDecoration: 'none', display: 'inline-block' }}>
                    Create Project Folder
                  </Link>
                )}
                {offer.status === 'project' && (
                  <Link to={`/project/${getProjectIdForOffer(offer.id)}`} className="btn-secondary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                    View Project
                  </Link>
                )}
                <Link to={`/offer/${offer.id}`} className="btn-secondary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                  Details
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function getProjectIdForOffer(offerId: string): string {
  const project = getProjectByOfferId(offerId)
  return project?.id ?? ''
}
