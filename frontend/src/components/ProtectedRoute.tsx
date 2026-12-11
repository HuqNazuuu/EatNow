import { Outlet, useLocation, useNavigate } from '@tanstack/react-router'
import { useAppData } from '../context/AppContext'
import { useEffect } from 'react'

const ProtectedRoute = () => {
  const { isAuth, loading, user } = useAppData()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (loading) {
      return
    }
    if (!isAuth) {
      navigate({
        to: '/login',
        replace: true,
        // search: { redirect: location.pathname },
      })
      return
    }
    if (user?.role === null && location.pathname !== '/select-role') {
      navigate({
        to: '/select-role',
        replace: true,
      })
      return
    }
    if (user?.role !== null && location.pathname === '/select-role') {
      navigate({
        to: '/',
        replace: true,
      })
      return
    }
  }, [isAuth, loading, user, location.pathname, navigate])

  if (loading || !isAuth || !user) {
    return null
  }

  // Prevent users without a role from accessing other protected pages.
  if (user && user?.role === null && location.pathname !== '/select-role') {
    return null
  }

  // Prevent users who already have a role from seeing role selection.
  if (user && user.role !== null && location.pathname === '/select-role') {
    return null
  }
  return <Outlet />
}

export default ProtectedRoute
