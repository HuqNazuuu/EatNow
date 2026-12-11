import { createFileRoute } from '@tanstack/react-router'
import PublicRoute from '../../components/PublicRoute'

export const Route = createFileRoute('/_public')({
  component: RouteComponent,
})

function RouteComponent() {
  return <PublicRoute />
}
