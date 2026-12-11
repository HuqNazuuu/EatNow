// src/routes/index.tsx
import { createFileRoute } from '@tanstack/react-router'
import { useAppData } from '../../context/AppContext'
import Restaurant from '../../components/Restaurant'
import Home from '../../components/Home'

function HomeComponent() {
  const { user } = useAppData()
  if (user && user.role === 'seller') {
    return <Restaurant />
  }
  return <Home />
}

export const authService = 'http://localhost:5000'
export const restaurantService = 'http://localhost:5001'

export const Route = createFileRoute('/_authenticated/')({
  component: HomeComponent,
})
