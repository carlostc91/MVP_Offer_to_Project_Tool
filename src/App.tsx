import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Dashboard } from './components/Dashboard'
import { OfferForm } from './components/OfferForm'
import { OfferFolderPage } from './components/OfferFolderPage'
import { CreateProjectForm } from './components/CreateProjectForm'
import { ProjectFolderPage } from './components/ProjectFolderPage'
import { ProfilePage } from './components/ProfilePage'
import { SearchPage } from './components/SearchPage'
import { CURRENT_USER, getProfile } from './profileStore'

function App() {
  const profile = getProfile(CURRENT_USER)
  const profileUrl = `/profile/${encodeURIComponent(CURRENT_USER)}`

  return (
    <BrowserRouter>
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link to="/" className="app-header-logo" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, color: 'var(--white)' }}>Miebach</h1>
            <span className="tagline">Folder Flow</span>
          </Link>
          <nav>
            <Link to="/">Dashboard</Link>
            <Link to={profileUrl}>Profile</Link>
            <Link to="/search">Search</Link>
            <Link to="/offer/new">Create Offer</Link>
          </nav>
        </div>
        <Link to={profileUrl} className="user-profile-header" style={{ textDecoration: 'none' }}>
          <div className="user-avatar">
            {profile?.profileImage ? (
              <img src={profile.profileImage} alt={CURRENT_USER} />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
              </svg>
            )}
          </div>
          <span className="user-name">{CURRENT_USER}</span>
        </Link>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/offer/new" element={<OfferForm />} />
          <Route path="/offer/:offerId" element={<OfferFolderPage />} />
          <Route path="/offer/:offerId/create-project" element={<CreateProjectForm />} />
          <Route path="/project/:projectId" element={<ProjectFolderPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:userName" element={<ProfilePage />} />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
