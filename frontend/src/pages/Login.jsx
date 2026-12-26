import { Navigate } from 'react-router-dom'
import AuthCard from '../components/profile/AuthCard.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Login() {
  const { isAuthenticated, authLoading } = useShop()

  if (!authLoading && isAuthenticated) {
    return <Navigate to="/profile" replace />
  }

  return (
    <main id="main" className="bg-ivory">
      <section className="py-8 sm:py-12 lg:py-16">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <AuthCard mode="login" />
        </div>
      </section>
    </main>
  )
}
