'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Calendar, Plus, Clock, Play, Pause, Trash2, Edit } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { agentsApi, Agent } from '@/lib/api'

interface ScheduledTask {
  id: string
  name: string
  description: string
  agentId: string
  agentName: string
  agentType: 'operational' | 'conversational'
  taskInput: string
  schedule: {
    type: 'once' | 'daily' | 'weekly' | 'monthly'
    time: string // HH:MM format
    date?: string // YYYY-MM-DD for 'once' type
    dayOfWeek?: number // 0-6 for weekly (0 = Sunday)
    dayOfMonth?: number // 1-31 for monthly
  }
  status: 'active' | 'paused' | 'completed' | 'failed'
  lastRun?: Date
  nextRun: Date
  totalRuns: number
  successRuns: number
  failedRuns: number
  createdAt: Date
}

export default function Scheduling() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [scheduledTasks, setScheduledTasks] = useState<ScheduledTask[]>([])
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingTask, setEditingTask] = useState<ScheduledTask | null>(null)

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    agentId: '',
    taskInput: '',
    scheduleType: 'daily' as 'once' | 'daily' | 'weekly' | 'monthly',
    time: '09:00',
    date: '',
    dayOfWeek: 1,
    dayOfMonth: 1
  })

  useEffect(() => {
    loadAgents()
    initializeExampleTasks()
  }, [])

  const loadAgents = async () => {
    try {
      const response = await agentsApi.list()
      setAgents(response.agents)
    } catch (error) {
      console.error('Erreur lors du chargement des agents:', error)
    }
  }

  const initializeExampleTasks = () => {
    const exampleTasks: ScheduledTask[] = [
      {
        id: '1',
        name: 'Rapport Quotidien des Ventes',
        description: 'Génération automatique du rapport des ventes de la journée précédente',
        agentId: 'agent1',
        agentName: 'Sales Reporter',
        agentType: 'operational',
        taskInput: 'Générer le rapport des ventes pour la journée précédente avec graphiques et analyse des tendances',
        schedule: {
          type: 'daily',
          time: '08:00'
        },
        status: 'active',
        lastRun: new Date(Date.now() - 86400000),
        nextRun: new Date(Date.now() + (8 * 3600000) - (new Date().getHours() * 3600000) - (new Date().getMinutes() * 60000)),
        totalRuns: 45,
        successRuns: 43,
        failedRuns: 2,
        createdAt: new Date(Date.now() - 45 * 86400000)
      },
      {
        id: '2',
        name: 'Analyse Hebdomadaire des Performances',
        description: 'Analyse complète des KPIs de la semaine',
        agentId: 'agent2',
        agentName: 'Performance Analyst',
        agentType: 'operational',
        taskInput: 'Analyser les performances de la semaine écoulée, identifier les points d\'amélioration',
        schedule: {
          type: 'weekly',
          time: '07:00',
          dayOfWeek: 1 // Lundi
        },
        status: 'active',
        lastRun: new Date(Date.now() - 7 * 86400000),
        nextRun: new Date(Date.now() + ((7 - new Date().getDay() + 1) % 7 || 7) * 86400000),
        totalRuns: 8,
        successRuns: 8,
        failedRuns: 0,
        createdAt: new Date(Date.now() - 60 * 86400000)
      },
      {
        id: '3',
        name: 'Backup des Connaissances',
        description: 'Sauvegarde mensuelle de la base de connaissances',
        agentId: 'agent3',
        agentName: 'Data Backup Agent',
        agentType: 'operational',
        taskInput: 'Effectuer une sauvegarde complète de la base de connaissances',
        schedule: {
          type: 'monthly',
          time: '02:00',
          dayOfMonth: 1
        },
        status: 'active',
        lastRun: new Date(Date.now() - 30 * 86400000),
        nextRun: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1, 2, 0),
        totalRuns: 3,
        successRuns: 3,
        failedRuns: 0,
        createdAt: new Date(Date.now() - 90 * 86400000)
      }
    ]

    setScheduledTasks(exampleTasks)
  }

  const calculateNextRun = (schedule: ScheduledTask['schedule']): Date => {
    const now = new Date()
    const [hours, minutes] = schedule.time.split(':').map(Number)

    switch (schedule.type) {
      case 'once':
        if (schedule.date) {
          const targetDate = new Date(schedule.date)
          targetDate.setHours(hours, minutes, 0, 0)
          return targetDate
        }
        break

      case 'daily':
        const tomorrow = new Date(now)
        tomorrow.setDate(tomorrow.getDate() + 1)
        tomorrow.setHours(hours, minutes, 0, 0)
        return tomorrow

      case 'weekly':
        const nextWeek = new Date(now)
        const daysUntilTarget = ((schedule.dayOfWeek || 0) - now.getDay() + 7) % 7 || 7
        nextWeek.setDate(nextWeek.getDate() + daysUntilTarget)
        nextWeek.setHours(hours, minutes, 0, 0)
        return nextWeek

      case 'monthly':
        const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, schedule.dayOfMonth || 1, hours, minutes)
        return nextMonth
    }

    return new Date()
  }

  const createScheduledTask = () => {
    if (!formData.name.trim() || !formData.agentId) return

    const selectedAgent = agents.find(a => a.id === formData.agentId)
    if (!selectedAgent) return

    const schedule: ScheduledTask['schedule'] = {
      type: formData.scheduleType,
      time: formData.time
    }

    if (formData.scheduleType === 'once') schedule.date = formData.date
    if (formData.scheduleType === 'weekly') schedule.dayOfWeek = formData.dayOfWeek
    if (formData.scheduleType === 'monthly') schedule.dayOfMonth = formData.dayOfMonth

    const newTask: ScheduledTask = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      agentId: formData.agentId,
      agentName: selectedAgent.name,
      agentType: selectedAgent.type,
      taskInput: formData.taskInput,
      schedule,
      status: 'active',
      nextRun: calculateNextRun(schedule),
      totalRuns: 0,
      successRuns: 0,
      failedRuns: 0,
      createdAt: new Date()
    }

    setScheduledTasks(prev => [...prev, newTask])
    setShowCreateForm(false)
    resetForm()
  }

  const toggleTaskStatus = (taskId: string) => {
    setScheduledTasks(prev => prev.map(task =>
      task.id === taskId
        ? { ...task, status: task.status === 'active' ? 'paused' : 'active' }
        : task
    ))
  }

  const deleteTask = (taskId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche planifiée ?')) {
      setScheduledTasks(prev => prev.filter(task => task.id !== taskId))
    }
  }

  const executeTaskNow = async (taskId: string) => {
    const task = scheduledTasks.find(t => t.id === taskId)
    if (!task) return

    setLoading(true)
    try {
      // Simuler l'exécution de la tâche
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setScheduledTasks(prev => prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              lastRun: new Date(),
              totalRuns: t.totalRuns + 1,
              successRuns: t.successRuns + 1
            }
          : t
      ))
    } catch (error) {
      setScheduledTasks(prev => prev.map(t =>
        t.id === taskId
          ? {
              ...t,
              lastRun: new Date(),
              totalRuns: t.totalRuns + 1,
              failedRuns: t.failedRuns + 1
            }
          : t
      ))
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      agentId: '',
      taskInput: '',
      scheduleType: 'daily',
      time: '09:00',
      date: '',
      dayOfWeek: 1,
      dayOfMonth: 1
    })
    setEditingTask(null)
  }

  const getScheduleText = (schedule: ScheduledTask['schedule']) => {
    const time = schedule.time
    switch (schedule.type) {
      case 'once':
        return `Une fois le ${schedule.date} à ${time}`
      case 'daily':
        return `Tous les jours à ${time}`
      case 'weekly':
        const days = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
        return `Chaque ${days[schedule.dayOfWeek || 0]} à ${time}`
      case 'monthly':
        return `Le ${schedule.dayOfMonth} de chaque mois à ${time}`
      default:
        return 'Planification invalide'
    }
  }

  const getStatusColor = (status: ScheduledTask['status']) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100'
      case 'paused':
        return 'text-yellow-600 bg-yellow-100'
      case 'completed':
        return 'text-blue-600 bg-blue-100'
      case 'failed':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Calendar className="h-8 w-8 mr-3 text-orange-600" />
            {t('scheduling')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Planifiez l'exécution automatique de vos agents
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Planifier une tâche</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {scheduledTasks.filter(task => task.status === 'active').length}
                </p>
                <p className="text-sm text-gray-500">Tâches actives</p>
              </div>
              <Play className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-yellow-600">
                  {scheduledTasks.filter(task => task.status === 'paused').length}
                </p>
                <p className="text-sm text-gray-500">En pause</p>
              </div>
              <Pause className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {scheduledTasks.reduce((sum, task) => sum + task.totalRuns, 0)}
                </p>
                <p className="text-sm text-gray-500">Exécutions totales</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-indigo-600">
                  {Math.round(
                    (scheduledTasks.reduce((sum, task) => sum + task.successRuns, 0) /
                     Math.max(scheduledTasks.reduce((sum, task) => sum + task.totalRuns, 0), 1)) * 100
                  )}%
                </p>
                <p className="text-sm text-gray-500">Taux de succès</p>
              </div>
              <Calendar className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingTask ? 'Modifier la tâche planifiée' : 'Planifier une nouvelle tâche'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nom de la tâche *
                  </label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Ma tâche automatisée"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Agent assigné *
                  </label>
                  <Select
                    required
                    value={formData.agentId}
                    onChange={(e) => setFormData({...formData, agentId: e.target.value})}
                  >
                    <option value="">Sélectionner un agent</option>
                    {agents.map(agent => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name} ({agent.type} - {agent.role})
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Description de la tâche..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Instructions pour l'agent *
                </label>
                <Input
                  required
                  value={formData.taskInput}
                  onChange={(e) => setFormData({...formData, taskInput: e.target.value})}
                  placeholder="Que doit faire l'agent ?"
                />
              </div>

              {/* Schedule Configuration */}
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium mb-3">Configuration de la planification</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Type de planification
                    </label>
                    <Select
                      value={formData.scheduleType}
                      onChange={(e) => setFormData({...formData, scheduleType: e.target.value as any})}
                    >
                      <option value="once">Une fois</option>
                      <option value="daily">Quotidien</option>
                      <option value="weekly">Hebdomadaire</option>
                      <option value="monthly">Mensuel</option>
                    </Select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Heure d'exécution
                    </label>
                    <Input
                      type="time"
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                    />
                  </div>

                  {formData.scheduleType === 'once' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Date d'exécution
                      </label>
                      <Input
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({...formData, date: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                  )}

                  {formData.scheduleType === 'weekly' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Jour de la semaine
                      </label>
                      <Select
                        value={formData.dayOfWeek.toString()}
                        onChange={(e) => setFormData({...formData, dayOfWeek: parseInt(e.target.value)})}
                      >
                        <option value="0">Dimanche</option>
                        <option value="1">Lundi</option>
                        <option value="2">Mardi</option>
                        <option value="3">Mercredi</option>
                        <option value="4">Jeudi</option>
                        <option value="5">Vendredi</option>
                        <option value="6">Samedi</option>
                      </Select>
                    </div>
                  )}

                  {formData.scheduleType === 'monthly' && (
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Jour du mois
                      </label>
                      <Select
                        value={formData.dayOfMonth.toString()}
                        onChange={(e) => setFormData({...formData, dayOfMonth: parseInt(e.target.value)})}
                      >
                        {Array.from({length: 31}, (_, i) => (
                          <option key={i + 1} value={i + 1}>{i + 1}</option>
                        ))}
                      </Select>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false)
                    resetForm()
                  }}
                >
                  Annuler
                </Button>
                <Button
                  onClick={createScheduledTask}
                  disabled={!formData.name.trim() || !formData.agentId}
                >
                  {editingTask ? 'Mettre à jour' : 'Planifier'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Scheduled Tasks List */}
      <div className="space-y-4">
        {scheduledTasks.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucune tâche planifiée
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Planifiez votre première tâche automatisée.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Planifier une tâche
            </Button>
          </div>
        ) : (
          scheduledTasks.map(task => (
            <Card key={task.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {task.name}
                      </h3>
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(task.status)}`}>
                        {task.status}
                      </span>
                    </div>
                    
                    {task.description && (
                      <p className="text-gray-600 dark:text-gray-400 mb-2">
                        {task.description}
                      </p>
                    )}

                    <div className="space-y-2 text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <span>Agent: <strong>{task.agentName}</strong> ({task.agentType})</span>
                        <span>Planification: <strong>{getScheduleText(task.schedule)}</strong></span>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <span>Prochaine exécution: <strong>{task.nextRun.toLocaleString()}</strong></span>
                        {task.lastRun && (
                          <span>Dernière exécution: {task.lastRun.toLocaleString()}</span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <span>Exécutions: {task.totalRuns}</span>
                        <span className="text-green-600">Succès: {task.successRuns}</span>
                        {task.failedRuns > 0 && (
                          <span className="text-red-600">Échecs: {task.failedRuns}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => executeTaskNow(task.id)}
                      disabled={loading}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Exécuter maintenant
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => toggleTaskStatus(task.id)}
                    >
                      {task.status === 'active' ? (
                        <>
                          <Pause className="h-4 w-4 mr-1" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 mr-1" />
                          Activer
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        // Implémenter l'édition si nécessaire
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteTask(task.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Task Input Preview */}
                <div className="border-t pt-3">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <strong>Instructions:</strong> {task.taskInput}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}