'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Plus, Search, Cog, Play, Trash2, Edit } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { agentsApi, Agent, CreateAgentRequest } from '@/lib/api'

export default function OperationalAgents() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [operationalRoles, setOperationalRoles] = useState<string[]>([])

  const [formData, setFormData] = useState<CreateAgentRequest>({
    name: '',
    agent_type: 'operational',
    role: '',
    description: '',
    max_tokens: 1000,
    temperature: 0.7,
  })

  useEffect(() => {
    loadAgents()
    loadRoles()
  }, [])

  const loadAgents = async () => {
    try {
      const response = await agentsApi.list()
      setAgents(response.agents.filter(agent => agent.type === 'operational'))
    } catch (error) {
      console.error('Erreur lors du chargement des agents:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadRoles = async () => {
    try {
      const response = await agentsApi.getOperationalRoles()
      setOperationalRoles(response.roles)
    } catch (error) {
      console.error('Erreur lors du chargement des rôles:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await agentsApi.createOperational(formData)
      await loadAgents()
      setShowCreateForm(false)
      resetForm()
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (agentId: string) => {
    if (confirm(t('confirmDelete'))) {
      try {
        await agentsApi.delete(agentId)
        await loadAgents()
      } catch (error) {
        console.error('Erreur lors de la suppression:', error)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      agent_type: 'operational',
      role: '',
      description: '',
      max_tokens: 1000,
      temperature: 0.7,
    })
    setEditingAgent(null)
  }

  const filteredAgents = agents.filter(agent =>
    agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    agent.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            {t('operationalAgents')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gérez vos agents d'exécution de processus automatisés
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>{t('createAgent')}</span>
        </Button>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder="Rechercher un agent..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full"
              />
            </div>
            <Button variant="outline">
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingAgent ? 'Modifier l\'agent' : 'Créer un nouvel agent opérationnel'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('agentName')} *
                  </label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Mon Agent Analyste"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('role')} *
                  </label>
                  <Select
                    required
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                  >
                    <option value="">Sélectionner un rôle</option>
                    {operationalRoles.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  {t('description')} *
                </label>
                <Textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Décrivez les capacités et le rôle de cet agent..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Tokens maximum
                  </label>
                  <Input
                    type="number"
                    value={formData.max_tokens}
                    onChange={(e) => setFormData({...formData, max_tokens: parseInt(e.target.value)})}
                    min={100}
                    max={4000}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Température (créativité)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    value={formData.temperature}
                    onChange={(e) => setFormData({...formData, temperature: parseFloat(e.target.value)})}
                    min={0}
                    max={1}
                  />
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
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Création...' : t('create')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Agents List */}
      {loading && !showCreateForm ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">{t('loading')}</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAgents.map((agent) => (
            <Card key={agent.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <Cog className="h-5 w-5 text-green-500" />
                    <div>
                      <CardTitle className="text-lg">{agent.name}</CardTitle>
                      <p className="text-sm text-gray-500 capitalize">
                        {agent.role}
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  {agent.description}
                </p>

                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {agent.knowledge_base_count} connaissances
                  </span>
                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-100">
                    Opérationnel
                  </span>
                </div>

                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      // Logique pour exécuter une tâche
                      console.log('Exécuter tâche avec', agent.name)
                    }}
                  >
                    <Play className="h-4 w-4 mr-1" />
                    Exécuter
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setFormData({
                        name: agent.name,
                        agent_type: 'operational',
                        role: agent.role,
                        description: agent.description,
                        max_tokens: 1000,
                        temperature: 0.7,
                      })
                      setEditingAgent(agent)
                      setShowCreateForm(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(agent.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {filteredAgents.length === 0 && !loading && (
            <div className="col-span-full text-center py-12">
              <Cog className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Aucun agent opérationnel
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Créez votre premier agent opérationnel pour automatiser vos tâches.
              </p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Créer mon premier agent
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}