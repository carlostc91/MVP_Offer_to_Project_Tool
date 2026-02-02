import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProfile, setProfile, CURRENT_USER } from '../profileStore'
import { getUsersWithExperience } from '../getUsersWithExperience'

const ROLE_LABELS: Record<string, string> = {
  projectManager: 'Project Manager',
  billingPartner: 'Billing Partner',
  teamMember: 'Team Member',
}

export function ProfilePage() {
  const { userName } = useParams<{ userName: string }>()
  const navigate = useNavigate()
  const currentUser = CURRENT_USER
  const viewUserName = userName ?? currentUser

  const [isEditing, setIsEditing] = useState(false)
  const [editRole, setEditRole] = useState('')
  const [editOffice, setEditOffice] = useState('')
  const [editLanguages, setEditLanguages] = useState('')
  const [editBio, setEditBio] = useState('')
  const [editSummary, setEditSummary] = useState('')
  const [editSkills, setEditSkills] = useState('')
  const [editProfileImage, setEditProfileImage] = useState<string | undefined>(undefined)

  const profile = viewUserName ? getProfile(viewUserName) : undefined
  const experienceMap = getUsersWithExperience()
  const experience = viewUserName ? (experienceMap.get(viewUserName) ?? []) : []
  const isOwnProfile = viewUserName === currentUser && currentUser !== ''

  const displayName = viewUserName ?? 'Unknown'

  // This case won't happen in MVP since currentUser is always set
  if (!userName && !currentUser) {
    navigate('/', { replace: true })
    return null
  }

  if (!userName && currentUser) {
    navigate(`/profile/${encodeURIComponent(currentUser)}`, { replace: true })
    return null
  }
  const role = (isEditing ? editRole : profile?.role) ?? ''
  const office = (isEditing ? editOffice : profile?.office) ?? ''
  const languages = isEditing
    ? editLanguages.split(',').map(s => s.trim()).filter(Boolean)
    : (profile?.languages ?? [])
  const bio = (isEditing ? editBio : profile?.bio) ?? ''
  const experienceSummary = (isEditing ? editSummary : profile?.experienceSummary) ?? ''
  const skills = isEditing
    ? editSkills.split(',').map(s => s.trim()).filter(Boolean)
    : (profile?.skills ?? [])

  const offers = experience.filter(e => e.type === 'offer')
  const ongoingProjects = experience.filter(e => e.type === 'project' && e.status === 'active')
  const pastProjects = experience.filter(e => e.type === 'project' && e.status === 'closed')

  const startEditing = () => {
    setEditRole(profile?.role ?? '')
    setEditOffice(profile?.office ?? '')
    setEditLanguages((profile?.languages ?? []).join(', '))
    setEditBio(profile?.bio ?? '')
    setEditSummary(profile?.experienceSummary ?? '')
    setEditSkills((profile?.skills ?? []).join(', '))
    setEditProfileImage(profile?.profileImage)
    setIsEditing(true)
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setEditProfileImage(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeProfileImage = () => {
    setEditProfileImage(undefined)
  }

  const saveProfile = () => {
    if (viewUserName) {
      setProfile(viewUserName, {
        role: editRole || undefined,
        office: editOffice || undefined,
        languages: editLanguages.split(',').map(s => s.trim()).filter(Boolean),
        bio: editBio || undefined,
        experienceSummary: editSummary || undefined,
        skills: editSkills.split(',').map(s => s.trim()).filter(Boolean),
        profileImage: editProfileImage,
      })
    }
    setIsEditing(false)
  }

  const cancelEdit = () => {
    setIsEditing(false)
  }

  return (
    <>
      <nav className="breadcrumb" style={{ marginBottom: '1rem' }}>
        <Link to="/">Dashboard</Link>
        <span style={{ margin: '0 0.5rem' }}>→</span>
        {viewUserName !== currentUser ? (
          <>
            <Link to="/search">Search</Link>
            <span style={{ margin: '0 0.5rem' }}>→</span>
            <span>{displayName}</span>
          </>
        ) : (
          <span>My profile</span>
        )}
      </nav>

      <div className="card">
        {isOwnProfile && (
          <div style={{ padding: '0.75rem 1rem', background: 'var(--miebach-teal-soft)', borderRadius: 'var(--radius)', marginBottom: '1rem', color: 'var(--miebach-charcoal)', fontSize: '0.875rem' }}>
            ✓ This is your profile. You can edit your information below.
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="user-avatar" style={{ width: '80px', height: '80px' }}>
              {profile?.profileImage ? (
                <img src={profile.profileImage} alt={displayName} />
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: '40px', height: '40px' }}>
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                </svg>
              )}
            </div>
            <div>
              <h2 className="section-title" style={{ margin: 0 }}>{displayName}</h2>
              {(role || office) && (
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--gray-600)', fontSize: '0.9375rem', fontWeight: 500 }}>
                  {[role, office].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          </div>
          {isOwnProfile && !isEditing && (
            <button type="button" className="btn-secondary" onClick={startEditing}>Edit profile</button>
          )}
          {isOwnProfile && isEditing && (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="btn-primary" onClick={saveProfile}>Save</button>
              <button type="button" className="btn-secondary" onClick={cancelEdit}>Cancel</button>
            </div>
          )}
        </div>

        {!isEditing ? (
          <>
            {languages.length > 0 && (
              <section style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem 0', color: 'var(--miebach-charcoal)' }}>Languages</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {languages.map(l => (
                    <span key={l} className="chip">{l}</span>
                  ))}
                </div>
              </section>
            )}
            {bio && (
              <section style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem 0', color: 'var(--miebach-charcoal)' }}>About</h3>
                <p style={{ margin: 0, color: 'var(--gray-700)', lineHeight: 1.6 }}>{bio}</p>
              </section>
            )}
            {experienceSummary && (
              <section style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem 0', color: 'var(--miebach-charcoal)' }}>Experience summary</h3>
                <p style={{ margin: 0, color: 'var(--gray-700)', lineHeight: 1.6 }}>{experienceSummary}</p>
              </section>
            )}
            {skills.length > 0 && (
              <section style={{ marginBottom: '1.5rem' }}>
                <h3 style={{ fontSize: '1rem', margin: '0 0 0.5rem 0', color: 'var(--miebach-charcoal)' }}>Skills</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                  {skills.map(s => (
                    <span key={s} className="chip">{s}</span>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <div style={{ marginTop: '1rem' }}>
            <div className="form-row">
              <div>
                <label>Profile image</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                  <div className="user-avatar" style={{ width: '80px', height: '80px' }}>
                    {editProfileImage ? (
                      <img src={editProfileImage} alt="Preview" />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: '40px', height: '40px' }}>
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <label htmlFor="profile-image-upload" className="btn-secondary" style={{ margin: 0, cursor: 'pointer', display: 'inline-block', textAlign: 'center' }}>
                      Choose image
                    </label>
                    <input
                      id="profile-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                    {editProfileImage && (
                      <button type="button" className="btn-secondary" onClick={removeProfileImage} style={{ fontSize: '0.8125rem', padding: '0.375rem 0.75rem' }}>
                        Remove image
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="form-row two">
              <div>
                <label>Role / title</label>
                <input type="text" value={editRole} onChange={e => setEditRole(e.target.value)} placeholder="e.g. Senior Consultant" />
              </div>
              <div>
                <label>Office</label>
                <input type="text" value={editOffice} onChange={e => setEditOffice(e.target.value)} placeholder="e.g. Madrid" />
              </div>
            </div>
            <div className="form-row">
              <div>
                <label>Languages (comma-separated)</label>
                <input type="text" value={editLanguages} onChange={e => setEditLanguages(e.target.value)} placeholder="e.g. Spanish, English, German" />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: '1rem' }}>
              <div>
                <label>Bio</label>
                <textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="Short bio" rows={3} />
              </div>
            </div>
            <div className="form-row" style={{ marginBottom: '1rem' }}>
              <div>
                <label>Experience summary</label>
                <textarea value={editSummary} onChange={e => setEditSummary(e.target.value)} placeholder="Summary of your experience" rows={3} />
              </div>
            </div>
            <div className="form-row">
              <div>
                <label>Skills (comma-separated)</label>
                <input type="text" value={editSkills} onChange={e => setEditSkills(e.target.value)} placeholder="e.g. Supply Chain, WMS, Simulation" />
              </div>
            </div>
          </div>
        )}
      </div>

      {offers.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1rem 0', color: 'var(--miebach-charcoal)' }}>Offers</h3>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Offers where {isOwnProfile ? 'you' : displayName} {isOwnProfile ? 'are' : 'is'} involved (read-only, derived from app data).
          </p>
          <ul className="list-offers" style={{ margin: 0 }}>
            {offers.map((entry, i) => (
              <li key={`${entry.type}-${entry.id}-${i}`} style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>{entry.name}</strong>
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                    {entry.customer} · {ROLE_LABELS[entry.role]} · {entry.status}
                  </span>
                </div>
                <Link to={`/offer/${entry.id}`} className="btn-secondary" style={{ textDecoration: 'none', fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}>View offer</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {ongoingProjects.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1rem 0', color: 'var(--miebach-charcoal)' }}>Ongoing projects</h3>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Active projects where {isOwnProfile ? 'you' : displayName} {isOwnProfile ? 'are' : 'is'} involved (read-only).
          </p>
          <ul className="list-offers" style={{ margin: 0 }}>
            {ongoingProjects.map((entry, i) => (
              <li key={`${entry.type}-${entry.id}-${i}`} style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>{entry.name}</strong>
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                    {entry.customer} · {ROLE_LABELS[entry.role]}
                  </span>
                </div>
                <Link to={`/project/${entry.id}`} className="btn-secondary" style={{ textDecoration: 'none', fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}>View project</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {pastProjects.length > 0 && (
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', margin: '0 0 1rem 0', color: 'var(--miebach-charcoal)' }}>Past projects</h3>
          <p style={{ margin: '0 0 1rem 0', color: 'var(--gray-600)', fontSize: '0.875rem' }}>
            Closed projects where {isOwnProfile ? 'you' : displayName} {isOwnProfile ? 'were' : 'was'} involved (read-only).
          </p>
          <ul className="list-offers" style={{ margin: 0 }}>
            {pastProjects.map((entry, i) => (
              <li key={`${entry.type}-${entry.id}-${i}`} style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>{entry.name}</strong>
                  <span style={{ marginLeft: '0.5rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                    {entry.customer} · {ROLE_LABELS[entry.role]}
                  </span>
                </div>
                <Link to={`/project/${entry.id}`} className="btn-secondary" style={{ textDecoration: 'none', fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}>View project</Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {viewUserName !== currentUser && (
        <div style={{ marginTop: '1rem' }}>
          <Link to="/search" className="btn-secondary" style={{ textDecoration: 'none' }}>← Back to search</Link>
        </div>
      )}
    </>
  )
}
