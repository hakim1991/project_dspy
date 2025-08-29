'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Bot, Users, Brain, Activity, TrendingUp, Clock, Plus } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { agentsApi, knowledgeApi } from '@/lib/api'

interface DashboardStats {
  totalAgents: number
  operationalAgents: number
  conversationalAgents: number
  knowledgeItems: number
  recentActivity: number
  scheduledTasks: number
}

export default function Dashboard() {
  const { state, setCurrentPage } = useApp()
  const { t } = useTranslation(state.config.language)
  const [stats, setStats] = useState<DashboardStats>({
    totalAgents: 0,
    operationalAgents: 0,
    conversationalAgents: 0,
    knowledgeItems: 0,
    recentActivity: 0,
    scheduledTasks: 0
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      const [agentsResponse, knowledgeResponse] = await Promise.all([
        agentsApi.list(),
        knowledgeApi.getStatistics()
      ])

      const agents = agentsResponse.agents
      const operationalAgents = agents.filter(a => a.type === 'operational').length
      const conversationalAgents = agents.filter(a => a.type === 'conversational').length

      setStats({
        totalAgents: agents.length,
        operationalAgents,
        conversationalAgents,
        knowledgeItems: knowledgeResponse.total_items || 0,
        recentActivity: Math.floor(Math.random() * 50), // Simulation
        scheduledTasks: Math.floor(Math.random() * 10)  // Simulation
      })
    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  const quickActions = [
    {
      title: t('operationalAgents'),
      description: 'Créer un agent d\'exécution',
      icon: Bot,
      color: 'bg-green-500',
      page: 'operational-agents'
    },
    {
      title: t('conversationalAgents'),
      description: 'Créer un agent de discussion',
      icon: Users,
      color: 'bg-blue-500',
      page: 'conversational-agents'
    },
    {
      title: t('knowledge'),
      description: 'Ajouter des connaissances',
      icon: Brain,
      color: 'bg-purple-500',
      page: 'knowledge'
    },
    {
      title: t('workspace'),
      description: 'Démarrer une session',
      icon: Activity,
      color: 'bg-orange-500',
      page: 'workspace'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600 dark:text-gray-400">{t('loading')}</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('dashboard')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Vue d'ensemble de votre système d'agents IA
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Bot className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.totalAgents}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Total Agents</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Bot className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.operationalAgents}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Opérationnels</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.conversationalAgents}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Conversationnels</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Brain className="h-8 w-8 text-indigo-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.knowledgeItems}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Connaissances</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.recentActivity}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Activités récentes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.scheduledTasks}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Tâches planifiées</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Actions Rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="outline"
                className="h-24 flex flex-col items-center justify-center space-y-2 hover:shadow-md transition-shadow"
                onClick={() => setCurrentPage(action.page)}
              >
                <div className={`p-2 rounded-lg ${action.color} text-white`}>
                  <action.icon className="h-6 w-6" />
                </div>
                <div className="text-center">
                  <p className="font-medium text-sm">{action.title}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {action.description}
                  </p>
                </div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Activité Récente</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 dark:text-white">
                  Agent "Assistant Research" créé
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Il y a 5 minutes
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 dark:text-white">
                  3 nouvelles connaissances ajoutées
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Il y a 15 minutes
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <div className="h-2 w-2 bg-purple-500 rounded-full"></div>
              <div className="flex-1">
                <p className="text-sm text-gray-900 dark:text-white">
                  Workflow "Analyse de données" exécuté
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Il y a 1 heure
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}