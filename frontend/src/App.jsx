import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from 'react-router-dom'

import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Businesses from './pages/Businesses'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'

function ProtectedRoute() {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/login" replace />
}

function BusinessRoute() {
  const businessId = localStorage.getItem('dukaflow_business_id')

  return businessId
    ? <Outlet />
    : <Navigate to="/businesses" replace />
}

function PublicRoute() {
  const { isAuthenticated } = useAuth()

  return isAuthenticated
    ? <Navigate to="/businesses" replace />
    : <Outlet />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/businesses" element={<Businesses />} />

          <Route element={<BusinessRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
