'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/stores/auth'
import { cn } from '@/lib/utils'
import { i18n } from '@/lib/i18n'
import { LanguageSelector } from '@/components/ui/language-selector'
import { ThemeSelector } from '@/components/ui/theme-selector'
import {
  UserIcon,
  CogIcon,
  BookOpenIcon,
  GlobeAltIcon,
  BriefcaseIcon,
  PlayIcon,
  CalendarIcon,
  ChatBubbleLeftRightIcon,
  RectangleStackIcon,
  ArrowLeftOnRectangleIcon
} from '@heroicons/react/24/outline'

const menuItems = [
  {
    nameKey: 'operational-agent',
    href: '/agent-operationnel',
    icon: PlayIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'conversational-agent',
    href: '/agent-conversationnel',
    icon: ChatBubbleLeftRightIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'knowledge',
    href: '/connaissance',
    icon: BookOpenIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'endpoint',
    href: '/point-terminaison',
    icon: GlobeAltIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'workspace',
    href: '/espace-travail',
    icon: BriefcaseIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'workflow',
    href: '/flux-travail',
    icon: RectangleStackIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'planning',
    href: '/planification',
    icon: CalendarIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    nameKey: 'configuration',
    href: '/configuration',
    icon: CogIcon,
    roles: ['administrateur']
  }
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuthStore()

  if (!user) return null

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user.role)
  )

  return (
    <div className="flex flex-col w-64 bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-r border-gray-200 dark:border-gray-700 h-screen">
      <div className="flex items-center h-16 px-6 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-xl font-bold">BigApps Agentic</h1>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {filteredMenuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.nameKey}
              href={item.href}
              className={cn(
                'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {i18n.t(item.nameKey as any)}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-2">
        <Link
          href="/profils"
          className={cn(
            'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
            pathname === '/profils'
              ? 'bg-blue-600 text-white'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
          )}
        >
          <UserIcon className="w-5 h-5 mr-3" />
          {i18n.t('profile')}
        </Link>
        
        <LanguageSelector />
        <ThemeSelector />
        
        <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400">
          Connecté en tant que: {user.email}
        </div>
        
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-600 dark:text-red-400 rounded-lg transition-colors hover:bg-red-50 dark:hover:bg-gray-700 hover:text-red-700 dark:hover:text-red-300"
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5 mr-3" />
          {i18n.t('logout')}
        </button>
      </div>
    </div>
  )
}