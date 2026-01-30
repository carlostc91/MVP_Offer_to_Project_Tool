import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProjects, closeProject } from '../api'
import { FOLDER_DOCUMENT_TYPES } from '../types'

const KM_TEAM_FOLDERS = ['Offer Folder', 'Project Summary Anonymized', 'Suppliers Information', 'KM Files']
const MARCOM_FOLDERS = ['Reference Page & Case Study']

export function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const projects = getProjects()
  const project = projectId ? projects.find(p => p.id === projectId) : undefined

  const [closing, setClosing] = useState(false)
  const [closed, setClosed] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')

  if (!project) {
    return (
      <div className="card">
        <p style={{ color: 'var(--slate-600)' }}>Project not found.</p>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Back to list</button>
      </div>
    )
  }

  const m = project.metadata

  const handleCloseAndCopy = () => {
    setClosing(true)
    closeProject(project.id)
    setCopyMessage(
      `Project closed. Copy to storage completed:\n\n` +
      `→ KM Team storage (folder: "${m.offerName}"): ${KM_TEAM_FOLDERS.join(', ')}\n` +
      `→ MarCom storage: ${MARCOM_FOLDERS.join(', ')}`
    )
    setClosed(true)
    setClosing(false)
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>Project: {m.offerName}</h2>
        <span className={`badge badge-${project.status === 'active' ? 'project' : 'closed'}`}>
          {project.status}
        </span>
      </div>
      <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
        GID: <strong>{m.gid}</strong> · Service Pillar: <strong>{m.servicePillar}</strong>. All files in subfolders inherit metadata; Document Type is set per folder.
      </p>

      <h3 style={{ margin: '1.25rem 0 0.5rem 0', fontSize: '1rem' }}>Project metadata</h3>
      <dl style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '0.5rem 1rem', margin: 0, fontSize: '0.9375rem' }}>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Starting Date</dt><dd style={{ margin: 0 }}>{m.startingDate}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Year</dt><dd style={{ margin: 0 }}>{m.projectYear}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Manager</dt><dd style={{ margin: 0 }}>{m.projectManager}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Team</dt><dd style={{ margin: 0 }}>{m.projectTeam?.length ? m.projectTeam.join(', ') : '—'}</dd>
        <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Additional Keywords</dt><dd style={{ margin: 0 }}>{m.additionalKeywords ?? '—'}</dd>
      </dl>

      <h3 style={{ margin: '1.25rem 0 0.5rem 0', fontSize: '1rem' }}>Folder structure (Document Type per folder)</h3>
      <ul className="folder-structure" style={{ listStyle: 'none', paddingLeft: 0, margin: '0.5rem 0 0' }}>
        {project.folderStructure.map(folder => (
          <li key={folder}>
            📁 {folder}
            {FOLDER_DOCUMENT_TYPES[folder] && (
              <span style={{ fontSize: '0.75rem', color: 'var(--slate-500)', marginLeft: '0.5rem' }}>
                → Document Type: {FOLDER_DOCUMENT_TYPES[folder]}
              </span>
            )}
          </li>
        ))}
      </ul>

      {project.status === 'active' && !closed && (
        <>
          <h3 style={{ margin: '1.25rem 0 0.5rem 0', fontSize: '1rem' }}>Close project</h3>
          <p style={{ margin: '0 0 0.75rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
            When the project is finished, the Project Manager can close the project and send it to storage. The following will be copied:
          </p>
          <ul style={{ margin: '0 0 1rem 0', paddingLeft: '1.25rem', color: 'var(--slate-700)' }}>
            <li><strong>KM Team storage</strong> (folder: &quot;{m.offerName}&quot;): Offer Folder, Project Summary Anonymized, Suppliers Information, KM Files</li>
            <li><strong>MarCom storage</strong>: Reference Page & Case Study</li>
          </ul>
          <button
            type="button"
            className="btn-primary"
            onClick={handleCloseAndCopy}
            disabled={closing}
          >
            {closing ? 'Closing…' : 'Close Project & Copy to Storage'}
          </button>
        </>
      )}

      {closed && copyMessage && (
        <div className="success-msg" style={{ marginTop: '1rem', whiteSpace: 'pre-line' }}>
          {copyMessage}
        </div>
      )}

      <div style={{ marginTop: '1.5rem' }}>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Back to list</button>
      </div>
    </div>
  )
}
