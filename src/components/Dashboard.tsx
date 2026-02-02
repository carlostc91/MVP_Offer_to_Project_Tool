import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getOffers, getProjects } from '../api'
import { CURRENT_USER } from '../profileStore'

export function Dashboard() {
  const currentUser = CURRENT_USER
  const offers = getOffers()
  const projects = getProjects()

  const myOffers = useMemo(() => {
    if (!currentUser) return offers
    return offers.filter(
      o =>
        o.metadata.projectManager === currentUser ||
        o.metadata.billingPartner === currentUser
    )
  }, [offers, currentUser])

  const myProjects = useMemo(() => {
    if (!currentUser) return projects
    return projects.filter(
      p =>
        p.metadata.projectManager === currentUser ||
        p.metadata.billingPartner === currentUser ||
        (p.metadata.projectTeam ?? []).includes(currentUser)
    )
  }, [projects, currentUser])

  return (
    <div className="card">
      <h2 className="section-title" style={{ margin: '0 0 1rem 0' }}>My Offers & Projects</h2>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
        Welcome, <strong>{currentUser}</strong>. Here are your offers and projects.
      </p>

      <h3 style={{ margin: '1.25rem 0 0.75rem 0', fontSize: '1.1rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--miebach-charcoal)' }}>Offers</h3>
      {myOffers.length === 0 ? (
        <p style={{ color: 'var(--gray-500)', margin: 0 }}>No offers yet. Create an offer folder to get started.</p>
      ) : (
        <ul className="list-offers" style={{ marginBottom: '1.5rem' }}>
          {myOffers.map(offer => (
            <li key={offer.id}>
              <div>
                <strong>{offer.metadata.offerName}</strong>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                  {offer.metadata.gid} · {offer.metadata.customerName}
                </span>
                <div style={{ marginTop: '0.25rem' }}>
                  <span className={`badge badge-${offer.status === 'offer' ? 'offer' : offer.status === 'won' ? 'won' : offer.status === 'project' ? 'project' : 'closed'}`}>
                    {offer.status}
                  </span>
                </div>
              </div>
              <Link to={`/offer/${offer.id}`} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                Open Offer Folder
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h3 style={{ margin: '1.25rem 0 0.75rem 0', fontSize: '1.1rem', fontFamily: 'var(--font-heading)', fontWeight: 700, color: 'var(--miebach-charcoal)' }}>Projects</h3>
      {myProjects.length === 0 ? (
        <p style={{ color: 'var(--gray-500)', margin: 0 }}>No projects yet. Create a project from a won offer.</p>
      ) : (
        <ul className="list-offers">
          {myProjects.map(project => (
            <li key={project.id}>
              <div>
                <strong>{project.metadata.offerName}</strong>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                  {project.metadata.gid} · {project.metadata.customerName}
                </span>
                <div style={{ marginTop: '0.25rem' }}>
                  <span className={`badge badge-${project.status === 'active' ? 'project' : 'closed'}`}>
                    {project.status}
                  </span>
                </div>
              </div>
              <Link to={`/project/${project.id}`} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                Open Project Folder
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <Link to={`/profile/${encodeURIComponent(currentUser)}`} className="btn-secondary" style={{ textDecoration: 'none', display: 'inline-block' }}>
          My profile
        </Link>
        <Link to="/offer/new" className="btn-accent" style={{ textDecoration: 'none', display: 'inline-block' }}>
          + Create Offer Folder
        </Link>
      </div>
    </div>
  )
}
