'use client'

import { useApp } from '@/lib/contexts/AppContext'
import { Sidebar } from './Sidebar'

// Import des pages
import Dashboard from './pages/Dashboard'
import OperationalAgents from './pages/OperationalAgents'
import ConversationalAgents from './pages/ConversationalAgents'
import Knowledge from './pages/Knowledge'
import Endpoints from './pages/Endpoints'
import Workspace from './pages/Workspace'
import Workflows from './pages/Workflows'
import Scheduling from './pages/Scheduling'
import Configuration from './pages/Configuration'

const pageComponents: Record<string, React.ComponentType> = {
  'dashboard': Dashboard,
  'operational-agents': OperationalAgents,
  'conversational-agents': ConversationalAgents,
  'knowledge': Knowledge,
  'endpoints': Endpoints,
  'workspace': Workspace,
  'workflows': Workflows,
  'scheduling': Scheduling,
  'configuration': Configuration
}

export function Layout({ children }: { children?: React.ReactNode }) {
  const { state } = useApp()
  
  const CurrentPage = pageComponents[state.currentPage] || Dashboard

  return (
    <div className={`flex h-screen transition-colors duration-200 ${
      state.config.theme === 'dark' 
        ? 'bg-gray-900' 
        : 'bg-gray-50'
    }`}>
      <Sidebar />
      
      {/* Main content */}
      <div className={`
        flex-1 transition-all duration-300 ease-in-out
        ${state.sidebarOpen ? 'lg:ml-64' : 'lg:ml-0'}
      `}>
        <main className="h-full overflow-y-auto">
          <div className="p-6 lg:p-8">
            <CurrentPage />
          </div>
        </main>
      </div>
    </div>
  )
}