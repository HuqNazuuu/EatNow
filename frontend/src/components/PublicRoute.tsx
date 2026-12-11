import { Outlet } from '@tanstack/react-router'
import { useAppData } from '../context/AppContext'
import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

const PublicRoute = () => {
  const { isAuth, loading } = useAppData()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && isAuth) {
      navigate({ to: '/select-role', replace: true })
    }
  }, [isAuth, loading, navigate])

  if (loading) {
    return null
  }

  return <Outlet />
}

export default PublicRoute
