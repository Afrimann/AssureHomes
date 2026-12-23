'use client'
import { ReactNode, useState } from 'react'
import { NotificationProvider } from '@/app/contexts/NotificationProvider'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
export default function LayoutWrapper ({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false
      }
    }
  }))

  return (
    <QueryClientProvider client={queryClient}>
      <NotificationProvider>{children}</NotificationProvider>
    </QueryClientProvider>
  )
}
