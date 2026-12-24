
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link
} from 'react-router-dom'

import Login from './pages/Authentication/Login'
import Signup from './pages/Authentication/Signup'

import AdminDashboard from './pages/AdminDashboard/AdminDashboard'
import NurseDashboard from './pages/NurseDashboard/NurseDashboard'
import KitchenDashboard from './pages/KitchenDashboard/KitchenDashboard'
import FamilyDashboard from './pages/FamilyDashboard/FamilyDashboard'
import ReceptionDashboard from './pages/ReceptionDashboard/ReceptionDashboard'
import ResidentDashboard from './pages/ResidentDashboard/ResidentDashboard'

import './App.css'

function PendingApproval() {
  return (
    <div className="pending-page">
      <div className="pending-card">
        <div className="pending-icon">⌛</div>

        <span className="form-label">
          REGISTRATION RECEIVED
        </span>

        <h1>Waiting for Approval</h1>

        <p>
          Your registration has been submitted.
          An administrator must approve your account
          before you can access the Family Portal.
        </p>

        <Link to="/login" className="primary-button pending-link">
          Back to Login
        </Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        <Route path="/login" element={<Login />} />

        <Route path="/signup" element={<Signup />} />

        <Route path="/pending-approval" element={<PendingApproval />} />

        <Route path="/admin" element={<AdminDashboard />} />

        <Route path="/nurse" element={<NurseDashboard />} />

        <Route path="/nurse-preview" element={<NurseDashboard />} />

        <Route path="/kitchen" element={<KitchenDashboard />} />

        <Route path="/family" element={<FamilyDashboard />} />

        <Route path="/reception" element={<ReceptionDashboard />} />

        <Route path="/resident" element={<ResidentDashboard />} />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
