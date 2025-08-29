'use client'

import { useEffect } from 'react'
import { useApp } from '@/lib/contexts/AppContext'

export function ClientLayout({ children }: { children: React.ReactNode }) {
  const { state } = useApp()

  // Apply language to document
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = state.config.language
    }
  }, [state.config.language])

  return <>{children}</>
}