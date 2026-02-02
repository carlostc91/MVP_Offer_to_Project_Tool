import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getOfferById, createProject } from '../api'
import { PROJECT_MANAGERS, PROJECT_TEAM_MEMBERS } from '../data'
import { FOLDER_DOCUMENT_TYPES } from '../types'

export function CreateProjectForm() {
  const { offerId } = useParams<{ offerId: string }>()
  const navigate = useNavigate()
  const offer = offerId ? getOfferById(offerId) : undefined

  const [startingDate, setStartingDate] = useState('')
  const [projectManager, setProjectManager] = useState(offer?.metadata.projectManager ?? '')
  const [projectTeam, setProjectTeam] = useState<string[]>([])
  const [additionalKeywords, setAdditionalKeywords] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null)
  const [createdFolderStructure, setCreatedFolderStructure] = useState<string[]>([])

  const projectYear = startingDate ? String(new Date(startingDate).getFullYear()) : ''

  const addTeamMember = (person: string) => {
    if (person && !projectTeam.includes(person)) setProjectTeam([...projectTeam, person])
  }

  const removeTeamMember = (person: string) => {
    setProjectTeam(projectTeam.filter(p => p !== person))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!offerId || !offer) {
      setError('Offer not found.')
      return
    }
    if (!startingDate || !projectManager) {
      setError('Starting Date and Project Manager are required.')
      return
    }
    try {
      const project = createProject(offerId, {
        startingDate,
        projectYear,
        projectManager,
        projectTeam,
        additionalKeywords: additionalKeywords || undefined,
      })
      setCreatedProjectId(project.id)
      setCreatedFolderStructure(project.folderStructure)
      setSuccess(true)
      setTimeout(() => {
        navigate(`/project/${project.id}`)
      }, 1500)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project folder.')
    }
  }

  if (!offer) {
    return (
      <div className="card">
        <p style={{ color: 'var(--gray-600)' }}>Offer not found.</p>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
      </div>
    )
  }

  return (
    <div className="card">
      <nav className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <Link to="/">Dashboard</Link>
        <span style={{ margin: '0 0.5rem' }}>→</span>
        <Link to={`/offer/${offerId}`}>Offer: {offer.metadata.offerName}</Link>
        <span style={{ margin: '0 0.5rem' }}>→</span>
        <span>Create Project Folder</span>
      </nav>
      <h2 className="section-title">Create Project Folder</h2>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
        Based on offer: <strong>{offer.metadata.offerName}</strong> ({offer.metadata.gid}). Service Pillar: <strong>{offer.metadata.servicePillar}</strong>.
      </p>

      {error && <div className="error-msg">{error}</div>}
      {success && createdProjectId && (
        <div className="success-msg">
          <p style={{ margin: '0 0 0.5rem 0' }}>Project folder created successfully.</p>
          <p style={{ margin: 0, fontSize: '0.875rem' }}>Folder structure (based on {offer.metadata.servicePillar}):</p>
          <ul className="folder-structure" style={{ listStyle: 'none', paddingLeft: 0, marginTop: '0.5rem' }}>
            {createdFolderStructure.map((folder: string) => (
              <li key={folder}>
                📁 {folder}
                {FOLDER_DOCUMENT_TYPES[folder] && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginLeft: '0.5rem' }}>
                    → Document Type: {FOLDER_DOCUMENT_TYPES[folder]}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate(`/project/${createdProjectId}`)}>
            View Project
          </button>
        </div>
      )}

      {!success && (
        <form onSubmit={handleSubmit}>
          <div className="form-row two">
            <div>
              <label>Starting Date *</label>
              <input
                type="date"
                value={startingDate}
                onChange={e => setStartingDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label>Project Year</label>
              <input type="text" value={projectYear} readOnly disabled style={{ background: 'var(--gray-50)', color: 'var(--gray-600)' }} />
            </div>
          </div>

          <div className="form-row two">
            <div>
              <label>Project Manager *</label>
              <select
                value={projectManager}
                onChange={e => setProjectManager(e.target.value)}
                required
              >
                <option value="">Select PM</option>
                {PROJECT_MANAGERS.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label>Project Team (multi-select)</label>
              <div className="multi-select-wrap">
                <select
                  value=""
                  onChange={e => {
                    const v = e.target.value
                    if (v) addTeamMember(v)
                    e.target.value = ''
                  }}
                >
                  <option value="">Add team member...</option>
                  {PROJECT_TEAM_MEMBERS.filter(p => !projectTeam.includes(p)).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
                <div style={{ marginTop: '0.5rem' }}>
                  {projectTeam.map(p => (
                    <span key={p} className="chip">
                      {p} <button type="button" onClick={() => removeTeamMember(p)} aria-label={`Remove ${p}`}>×</button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="form-row" style={{ marginBottom: '1rem' }}>
            <div>
              <label className="field-optional">Additional Keywords</label>
              <textarea
                value={additionalKeywords}
                onChange={e => setAdditionalKeywords(e.target.value)}
                placeholder="Optional metadata keywords"
                rows={2}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn-primary">Create Project Folder</button>
            <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
          </div>
        </form>
      )}
    </div>
  )
}
