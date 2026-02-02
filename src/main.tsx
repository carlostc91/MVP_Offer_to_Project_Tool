import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { seedDefaultProfile, CURRENT_USER, getProfile } from './profileStore'

// Force clean initialization for MVP (Carlos Torres profile)
const FORCE_RESET = true // Set to false after first load if you want to keep data
if (FORCE_RESET) {
  console.log('🔄 Resetting profile data for MVP...')
  // Clear only profile-related data, keep offers/projects
  localStorage.removeItem('miebach-user-profiles')
  localStorage.removeItem('miebach-current-user')
}

// Always ensure Carlos Torres profile exists with correct data
seedDefaultProfile()

// Verify profile was created correctly
const carlosProfile = getProfile(CURRENT_USER)
console.log('✅ Current user:', CURRENT_USER)
console.log('✅ Carlos Torres profile:', carlosProfile)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
