import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Dashboard } from './components/Dashboard'
import { OfferForm } from './components/OfferForm'
import { OfferFolderPage } from './components/OfferFolderPage'
import { CreateProjectForm } from './components/CreateProjectForm'
import { ProjectFolderPage } from './components/ProjectFolderPage'

function App() {
  return (
    <BrowserRouter>
      <header className="app-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <Link to="/" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            <h1 style={{ margin: 0 }}>Miebach</h1>
            <span className="tagline">Offer to Project Flow</span>
          </Link>
          <nav style={{ display: 'flex', gap: '1rem', fontSize: '0.9375rem' }}>
            <Link to="/" style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none' }}>Dashboard</Link>
            <Link to="/offer/new" style={{ color: 'rgba(255,255,255,0.9)', textDecoration: 'none' }}>Create Offer</Link>
          </nav>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/offer/new" element={<OfferForm />} />
          <Route path="/offer/:offerId" element={<OfferFolderPage />} />
          <Route path="/offer/:offerId/create-project" element={<CreateProjectForm />} />
          <Route path="/project/:projectId" element={<ProjectFolderPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}

export default App
