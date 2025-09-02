'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface TabsProps {
  defaultTab?: string
  onTabChange?: (tabId: string) => void
  className?: string
  children: React.ReactNode
}

interface TabsContextValue {
  activeTab: string
  setActiveTab: (tabId: string) => void
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined)

export function Tabs({ defaultTab, onTabChange, className, children }: TabsProps) {
  const [activeTab, setActiveTab] = React.useState(defaultTab || '')

  React.useEffect(() => {
    if (!activeTab && defaultTab) {
      setActiveTab(defaultTab)
    }
  }, [activeTab, defaultTab])

  const handleTabChange = React.useCallback((tabId: string) => {
    setActiveTab(tabId)
    onTabChange?.(tabId)
  }, [onTabChange])

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange }}>
      <div className={cn('w-full', className)}>
        {children}
      </div>
    </TabsContext.Provider>
  )
}

interface TabListProps {
  className?: string
  children: React.ReactNode
}

export function TabList({ className, children }: TabListProps) {
  return (
    <div className={cn('flex border-b border-gray-200', className)}>
      {children}
    </div>
  )
}

interface TabProps {
  value: string
  disabled?: boolean
  className?: string
  children: React.ReactNode
}

export function Tab({ value, disabled = false, className, children }: TabProps) {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('Tab must be used within Tabs')
  }

  const { activeTab, setActiveTab } = context
  const isActive = activeTab === value

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => !disabled && setActiveTab(value)}
      className={cn(
        'px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 hover:border-gray-300 whitespace-nowrap border-b-2 border-transparent transition-colors',
        isActive && 'text-blue-600 border-blue-600',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {children}
    </button>
  )
}

interface TabPanelsProps {
  className?: string
  children: React.ReactNode
}

export function TabPanels({ className, children }: TabPanelsProps) {
  return (
    <div className={cn('mt-4', className)}>
      {children}
    </div>
  )
}

interface TabPanelProps {
  value: string
  className?: string
  children: React.ReactNode
}

export function TabPanel({ value, className, children }: TabPanelProps) {
  const context = React.useContext(TabsContext)
  if (!context) {
    throw new Error('TabPanel must be used within Tabs')
  }

  const { activeTab } = context
  
  if (activeTab !== value) return null

  return (
    <div className={className}>
      {children}
    </div>
  )
}