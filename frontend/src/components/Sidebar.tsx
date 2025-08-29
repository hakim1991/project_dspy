'use client'

import { useState } from 'react'
import { 
  Home, 
  Cog, 
  MessageSquare, 
  Brain, 
  Globe, 
  Users, 
  GitBranch,
  Calendar,
  Settings,
  Menu,
  X,
  ChevronRight
} from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { Button } from './ui/Button'

interface MenuItem {
  id: string
  icon: React.ComponentType<{ className?: string }>
  translationKey: keyof typeof import('@/lib/i18n').translations.fr
  submenu?: MenuItem[]
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    icon: Home,
    translationKey: 'dashboard'
  },
  {
    id: 'operational-agents',
    icon: Cog,
    translationKey: 'operationalAgents'
  },
  {
    id: 'conversational-agents',
    icon: MessageSquare,
    translationKey: 'conversationalAgents'
  },
  {
    id: 'knowledge',
    icon: Brain,
    translationKey: 'knowledge'
  },
  {
    id: 'endpoints',
    icon: Globe,
    translationKey: 'endpoints'
  },
  {
    id: 'workspace',
    icon: Users,
    translationKey: 'workspace'
  },
  {
    id: 'workflows',
    icon: GitBranch,
    translationKey: 'workflows'
  },
  {
    id: 'scheduling',
    icon: Calendar,
    translationKey: 'scheduling'
  },
  {
    id: 'configuration',
    icon: Settings,
    translationKey: 'configuration'
  }
]

export function Sidebar() {
  const { state, toggleSidebar, setCurrentPage } = useApp()
  const { t } = useTranslation(state.config.language)
  const [expandedItems, setExpandedItems] = useState<string[]>([])

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(prev => 
      prev.includes(itemId) 
        ? prev.filter(id => id !== itemId)
        : [...prev, itemId]
    )
  }

  const handleItemClick = (itemId: string, hasSubmenu: boolean) => {
    if (hasSubmenu) {
      toggleExpanded(itemId)
    } else {
      setCurrentPage(itemId)
    }
  }

  return (
    <>
      {/* Overlay mobile */}
      {state.sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed left-0 top-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700
        transform transition-transform duration-300 ease-in-out z-50
        ${state.sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        w-64 lg:translate-x-0
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            DSPy Manager
          </h1>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleSidebar}
            className="lg:hidden"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation Menu */}
        <nav className="p-4 space-y-2 overflow-y-auto h-full pb-20">
          {menuItems.map((item) => (
            <div key={item.id}>
              <button
                onClick={() => handleItemClick(item.id, !!item.submenu)}
                className={`
                  w-full flex items-center justify-between px-3 py-2 rounded-lg text-left
                  transition-colors duration-200
                  ${state.currentPage === item.id 
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100' 
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }
                `}
              >
                <div className="flex items-center space-x-3">
                  <item.icon className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm font-medium">
                    {t(item.translationKey)}
                  </span>
                </div>
                {item.submenu && (
                  <ChevronRight 
                    className={`
                      h-4 w-4 transition-transform duration-200
                      ${expandedItems.includes(item.id) ? 'rotate-90' : ''}
                    `}
                  />
                )}
              </button>

              {/* Submenu */}
              {item.submenu && expandedItems.includes(item.id) && (
                <div className="ml-6 mt-1 space-y-1">
                  {item.submenu.map((subItem) => (
                    <button
                      key={subItem.id}
                      onClick={() => setCurrentPage(subItem.id)}
                      className={`
                        w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left
                        transition-colors duration-200 text-sm
                        ${state.currentPage === subItem.id 
                          ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-900 dark:text-blue-100' 
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                        }
                      `}
                    >
                      <subItem.icon className="h-4 w-4 flex-shrink-0" />
                      <span>{t(subItem.translationKey)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            DSPy Agent Manager v1.0
          </div>
        </div>
      </div>

      {/* Mobile toggle button */}
      <Button
        variant="outline"
        size="sm"
        onClick={toggleSidebar}
        className="fixed top-4 left-4 z-50 lg:hidden"
      >
        <Menu className="h-4 w-4" />
      </Button>
    </>
  )
}