import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getOffers, getProjects } from '../api'
import { BILLING_PARTNERS, PROJECT_MANAGERS } from '../data'

const CURRENT_USER_KEY = 'miebach-current-user'

function getCurrentUser(): string {
  try {
    return localStorage.getItem(CURRENT_USER_KEY) ?? ''
  } catch {
    return ''
  }
}

function setCurrentUser(user: string) {
  localStorage.setItem(CURRENT_USER_KEY, user)
}

const USER_OPTIONS = [...new Set([...PROJECT_MANAGERS, ...BILLING_PARTNERS])].sort()

export function Dashboard() {
  const [currentUser, setUserState] = useState(getCurrentUser)
  const offers = getOffers()
  const projects = getProjects()

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value
    setCurrentUser(v)
    setUserState(v)
  }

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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>My Offers & Projects</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <label htmlFor="current-user" style={{ margin: 0, fontSize: '0.875rem' }}>I am:</label>
          <select
            id="current-user"
            value={currentUser}
            onChange={handleUserChange}
            style={{ minWidth: '180px' }}
          >
            <option value="">All (no filter)</option>
            {USER_OPTIONS.map(u => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
        Offers and projects where you are involved as Project Manager, Billing Partner, or team member.
      </p>

      <h3 style={{ margin: '1.25rem 0 0.75rem 0', fontSize: '1rem', color: 'var(--miebach-navy)' }}>Offers</h3>
      {myOffers.length === 0 ? (
        <p style={{ color: 'var(--slate-500)', margin: 0 }}>No offers yet.</p>
      ) : (
        <ul className="list-offers" style={{ marginBottom: '1.5rem' }}>
          {myOffers.map(offer => (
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
              <Link to={`/offer/${offer.id}`} className="btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                Open Offer Folder
              </Link>
            </li>
          ))}
        </ul>
      )}

      <h3 style={{ margin: '1.25rem 0 0.75rem 0', fontSize: '1rem', color: 'var(--miebach-navy)' }}>Projects</h3>
      {myProjects.length === 0 ? (
        <p style={{ color: 'var(--slate-500)', margin: 0 }}>No projects yet.</p>
      ) : (
        <ul className="list-offers">
          {myProjects.map(project => (
            <li key={project.id}>
              <div>
                <strong>{project.metadata.offerName}</strong>
                <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--slate-500)' }}>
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

      <div style={{ marginTop: '2rem' }}>
        <Link to="/offer/new" className="btn-accent" style={{ textDecoration: 'none', display: 'inline-block' }}>
          + Create Offer Folder
        </Link>
      </div>
    </div>
  )
}
