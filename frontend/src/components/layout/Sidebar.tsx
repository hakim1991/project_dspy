'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/stores/auth'
import { cn } from '@/lib/utils'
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
    name: 'Agent opérationnel',
    href: '/agent-operationnel',
    icon: PlayIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Agent Conversationnel',
    href: '/agent-conversationnel',
    icon: ChatBubbleLeftRightIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Connaissance',
    href: '/connaissance',
    icon: BookOpenIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Point de terminaison',
    href: '/point-terminaison',
    icon: GlobeAltIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Espace de travail',
    href: '/espace-travail',
    icon: BriefcaseIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Flux de travail',
    href: '/flux-travail',
    icon: RectangleStackIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Planification',
    href: '/planification',
    icon: CalendarIcon,
    roles: ['administrateur', 'utilisateur']
  },
  {
    name: 'Configuration',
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
    <div className="flex flex-col w-64 bg-gray-900 text-white h-screen">
      <div className="flex items-center h-16 px-6 bg-gray-800">
        <h1 className="text-xl font-bold">BigApps Agentic</h1>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {filteredMenuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              )}
            >
              <item.icon className="w-5 h-5 mr-3" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-gray-700 p-4 space-y-2">
        <Link
          href="/profils"
          className={cn(
            'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
            pathname === '/profils'
              ? 'bg-blue-600 text-white'
              : 'text-gray-300 hover:bg-gray-800 hover:text-white'
          )}
        >
          <UserIcon className="w-5 h-5 mr-3" />
          Profils
        </Link>
        
        <div className="px-4 py-2 text-xs text-gray-400">
          Connecté en tant que: {user.email}
        </div>
        
        <button
          onClick={logout}
          className="flex items-center w-full px-4 py-3 text-sm font-medium text-red-300 rounded-lg transition-colors hover:bg-gray-800 hover:text-red-200"
        >
          <ArrowLeftOnRectangleIcon className="w-5 h-5 mr-3" />
          Déconnexion
        </button>
      </div>
    </div>
  )
}