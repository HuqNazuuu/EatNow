import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/checkout/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/_authenticated/checkout/"!</div>
}
