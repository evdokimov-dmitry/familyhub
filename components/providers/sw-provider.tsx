'use client'

import { useServiceWorker } from '@/hooks/use-service-worker'

export function SWProvider({ children }: { children: React.ReactNode }) {
  useServiceWorker()
  return <>{children}</>
}
