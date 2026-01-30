import { useState, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProjectById, closeProject, getProjectFiles, addProjectFile, removeProjectFile } from '../api'
import { FOLDER_DOCUMENT_TYPES } from '../types'

const KM_TEAM_FOLDERS = ['Offer Folder', 'Project Summary Anonymized', 'Suppliers Information', 'KM Files']
const MARCOM_FOLDERS = ['Reference Page & Case Study']

export function ProjectFolderPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const navigate = useNavigate()
  const project = projectId ? getProjectById(projectId) : undefined
  const [filesVersion, setFilesVersion] = useState(0)
  const [closing, setClosing] = useState(false)
  const [closed, setClosed] = useState(false)
  const [copyMessage, setCopyMessage] = useState('')
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({})

  const handleUpload = (folderName: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f || !projectId) return
    addProjectFile(projectId, folderName, { name: f.name, size: f.size })
    setFilesVersion(v => v + 1)
    e.target.value = ''
  }

  const handleRemoveFile = (folderName: string, fileId: string) => {
    if (!projectId) return
    removeProjectFile(projectId, folderName, fileId)
    setFilesVersion(v => v + 1)
  }

  const handleCloseAndCopy = () => {
    if (!project) return
    setClosing(true)
    closeProject(project.id)
    const m = project.metadata
    setCopyMessage(
      `Project closed. Copy to storage completed:\n\n` +
      `→ KM Team storage (folder: "${m.offerName}"): ${KM_TEAM_FOLDERS.join(', ')}\n` +
      `→ MarCom storage: ${MARCOM_FOLDERS.join(', ')}`
    )
    setClosed(true)
    setClosing(false)
  }

  if (!project) {
    return (
      <div className="card">
        <p style={{ color: 'var(--slate-600)' }}>Project not found.</p>
        <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
      </div>
    )
  }

  const m = project.metadata
  return (
    <>
      <div className="card">
        <nav style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>
          <Link to="/" style={{ color: 'var(--slate-500)' }}>Dashboard</Link>
          <span style={{ margin: '0 0.5rem', color: 'var(--slate-400)' }}>→</span>
          <span style={{ color: 'var(--miebach-navy)' }}>Project: {m.offerName}</span>
        </nav>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <h2 className="section-title" style={{ margin: 0 }}>Project: {m.offerName}</h2>
          <span className={`badge badge-${project.status === 'active' ? 'project' : 'closed'}`}>
            {project.status}
          </span>
        </div>
        <p style={{ margin: '0 0 1rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
          GID: <strong>{m.gid}</strong> · Service Pillar: <strong>{m.servicePillar}</strong>. Upload files into each folder; they will inherit metadata and Document Type. On SharePoint, each section maps to a folder.
        </p>
        <dl style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '0.5rem 1rem', margin: 0, fontSize: '0.9375rem' }}>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Starting Date</dt><dd style={{ margin: 0 }}>{m.startingDate}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Manager</dt><dd style={{ margin: 0 }}>{m.projectManager}</dd>
          <dt style={{ color: 'var(--slate-500)', fontWeight: 500 }}>Project Team</dt><dd style={{ margin: 0 }}>{m.projectTeam?.length ? m.projectTeam.join(', ') : '—'}</dd>
        </dl>
        <div style={{ marginTop: '1rem' }}>
          <button type="button" className="btn-secondary" onClick={() => navigate('/')}>Dashboard</button>
        </div>
      </div>

      {project.folderStructure.map(folderName => (
        <ProjectFolderSection
          key={folderName}
          projectId={project.id}
          folderName={folderName}
          documentType={FOLDER_DOCUMENT_TYPES[folderName]}
          files={projectId ? getProjectFiles(projectId, folderName) : []}
          onUploadRef={(el) => { fileInputRefs.current[folderName] = el }}
          onUploadClick={() => fileInputRefs.current[folderName]?.click()}
          onUploadChange={handleUpload(folderName)}
          onRemoveFile={handleRemoveFile.bind(null, folderName)}
        />
      ))}

      <div className="card">
        {project.status === 'active' && !closed && (
          <>
            <h3 className="section-title" style={{ fontSize: '1.1rem' }}>Close project</h3>
            <p style={{ margin: '0 0 0.75rem 0', color: 'var(--slate-600)', fontSize: '0.875rem' }}>
              When the project is finished, the Project Manager can close the project and send it to storage.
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
          <div className="success-msg" style={{ whiteSpace: 'pre-line' }}>
            {copyMessage}
          </div>
        )}
      </div>
    </>
  )
}

interface ProjectFolderSectionProps {
  folderName: string
  documentType?: string
  files: { id: string; name: string; size?: number; uploadedAt: string }[]
  onUploadRef: (el: HTMLInputElement | null) => void
  onUploadClick: () => void
  onUploadChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onRemoveFile: (fileId: string) => void
}

function ProjectFolderSection({
  folderName,
  documentType,
  files,
  onUploadRef,
  onUploadClick,
  onUploadChange,
  onRemoveFile,
}: ProjectFolderSectionProps) {
  return (
    <div className="card">
      <h3 style={{ margin: '0 0 0.25rem 0', fontSize: '1.05rem', color: 'var(--miebach-navy)' }}>
        📁 {folderName}
      </h3>
      {documentType && (
        <p style={{ margin: '0 0 1rem 0', fontSize: '0.8125rem', color: 'var(--slate-500)' }}>
          Document Type: {documentType}
        </p>
      )}
      <input
        ref={onUploadRef}
        type="file"
        style={{ display: 'none' }}
        onChange={onUploadChange}
      />
      <button type="button" className="btn-primary" onClick={onUploadClick} style={{ marginBottom: '1rem' }}>
        Upload file
      </button>
      {files.length === 0 ? (
        <p style={{ color: 'var(--slate-500)', margin: 0 }}>No files yet.</p>
      ) : (
        <ul className="list-offers" style={{ margin: 0 }}>
          {files.map(f => (
            <li key={f.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>📄 {f.name}{f.size != null ? ` (${(f.size / 1024).toFixed(1)} KB)` : ''}</span>
              <button type="button" className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8125rem' }} onClick={() => onRemoveFile(f.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
