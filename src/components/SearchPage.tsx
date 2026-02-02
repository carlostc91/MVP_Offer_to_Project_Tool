import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { getAllSearchableUserNames } from '../getUsersWithExperience'

export function SearchPage() {
  const [query, setQuery] = useState('')
  const allNames = useMemo(() => getAllSearchableUserNames(), [])

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allNames.slice(0, 50)
    return allNames.filter(name => name.toLowerCase().includes(q)).slice(0, 50)
  }, [query, allNames])

  return (
    <>
      <nav className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <Link to="/">Dashboard</Link>
        <span style={{ margin: '0 0.5rem' }}>→</span>
        <span>Search people</span>
      </nav>

      <div className="card">
        <h2 className="section-title">Search people</h2>
        <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
          Find colleagues and view their experience (offers and projects they are involved in).
        </p>
        <div style={{ marginBottom: '1.5rem' }}>
          <label htmlFor="search-people">Search by name</label>
          <input
            id="search-people"
            type="search"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a name..."
            style={{ maxWidth: '400px', marginTop: '0.35rem' }}
            autoFocus
          />
        </div>
        {matches.length === 0 ? (
          <p style={{ color: 'var(--gray-500)', margin: 0 }}>
            {query.trim() ? 'No matching people.' : 'Type a name to search.'}
          </p>
        ) : (
          <ul className="list-offers" style={{ margin: 0 }}>
            {matches.map(name => (
              <li key={name}>
                <span style={{ fontWeight: 600 }}>{name}</span>
                <Link to={`/profile/${encodeURIComponent(name)}`} className="btn-primary" style={{ textDecoration: 'none', fontSize: '0.875rem', padding: '0.4rem 0.9rem' }}>
                  View profile
                </Link>
              </li>
            ))}
          </ul>
        )}
        {query.trim() && matches.length === 50 && (
          <p style={{ marginTop: '0.75rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
            Showing first 50 results. Refine your search for more.
          </p>
        )}
      </div>
    </>
  )
}
