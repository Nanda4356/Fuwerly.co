// src/components/layout.tsx
import { Outlet } from '@tanstack/react-router'

export default function Layout({ children }: { children?: React.ReactNode }) {
  return (
    <div>
      <main>
        {children ?? <Outlet />}
      </main>
    </div>
  )
}
