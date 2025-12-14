import ProductsPage from '@/components/crud-products'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/admin')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div>
      <ProductsPage />
    </div>
  )
}
