import { Loader2 } from 'lucide-react'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Login from './pages/Login.jsx'

function AdminRoutes() {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-forest">
        <Loader2 className="size-8 animate-spin text-gold" />
      </div>
    )
  }

  return isAuthenticated ? <Dashboard /> : <Login />
}

export default function App() {
  return (
    <AuthProvider>
      <AdminRoutes />
    </AuthProvider>
  )
}
