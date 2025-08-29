'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { GitBranch, Plus, Play, Pause, Trash2, Edit, Clock, CheckCircle, XCircle } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { agentsApi, Agent } from '@/lib/api'

interface WorkflowStep {
  id: string
  name: string
  agentId: string
  agentName: string
  input: string
  output?: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  dependencies: string[]
}

interface Workflow {
  id: string
  name: string
  description: string
  steps: WorkflowStep[]
  status: 'draft' | 'running' | 'completed' | 'failed'
  createdAt: Date
  lastRun?: Date
  executionTime?: number
}

export default function Workflows() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [workflows, setWorkflows] = useState<Workflow[]>([])
  const [operationalAgents, setOperationalAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null)
  const [runningWorkflows, setRunningWorkflows] = useState<Set<string>>(new Set())

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    steps: [] as Omit<WorkflowStep, 'id' | 'status' | 'agentName' | 'output'>[]
  })

  useEffect(() => {
    loadOperationalAgents()
    initializeExampleWorkflows()
  }, [])

  const loadOperationalAgents = async () => {
    try {
      const response = await agentsApi.list()
      setOperationalAgents(response.agents.filter(agent => agent.type === 'operational'))
    } catch (error) {
      console.error('Erreur lors du chargement des agents:', error)
    }
  }

  const initializeExampleWorkflows = () => {
    const exampleWorkflows: Workflow[] = [
      {
        id: '1',
        name: 'Analyse de Données Client',
        description: 'Workflow complet d\'analyse de données clients avec validation',
        status: 'completed',
        createdAt: new Date(Date.now() - 86400000),
        lastRun: new Date(Date.now() - 3600000),
        executionTime: 45000,
        steps: [
          {
            id: 'step1',
            name: 'Collecte des données',
            agentId: 'agent1',
            agentName: 'Data Collector',
            input: 'Récupérer les données clients du dernier mois',
            output: 'Données collectées: 1247 clients',
            status: 'completed',
            dependencies: []
          },
          {
            id: 'step2',
            name: 'Analyse statistique',
            agentId: 'agent2',
            agentName: 'Data Analyst',
            input: 'Analyser les tendances et patterns',
            output: 'Croissance de 15% identifiée, 3 segments principaux détectés',
            status: 'completed',
            dependencies: ['step1']
          },
          {
            id: 'step3',
            name: 'Génération de rapport',
            agentId: 'agent3',
            agentName: 'Report Writer',
            input: 'Créer un rapport complet avec visualisations',
            output: 'Rapport de 12 pages généré avec graphiques',
            status: 'completed',
            dependencies: ['step2']
          },
          {
            id: 'step4',
            name: 'Validation qualité',
            agentId: 'agent4',
            agentName: 'Quality Validator',
            input: 'Vérifier la cohérence et précision du rapport',
            output: 'Validation réussie, rapport prêt à publier',
            status: 'completed',
            dependencies: ['step3']
          }
        ]
      },
      {
        id: '2',
        name: 'Traitement de Commandes',
        description: 'Workflow automatisé de traitement et validation des commandes',
        status: 'running',
        createdAt: new Date(Date.now() - 7200000),
        lastRun: new Date(),
        steps: [
          {
            id: 'step1',
            name: 'Validation commande',
            agentId: 'agent5',
            agentName: 'Order Validator',
            input: 'Valider la nouvelle commande CMD-2024-001',
            output: 'Commande validée, stock disponible',
            status: 'completed',
            dependencies: []
          },
          {
            id: 'step2',
            name: 'Calcul tarification',
            agentId: 'agent6',
            agentName: 'Price Calculator',
            input: 'Calculer le prix total avec remises et taxes',
            status: 'running',
            dependencies: ['step1']
          },
          {
            id: 'step3',
            name: 'Génération facture',
            agentId: 'agent3',
            agentName: 'Invoice Generator',
            input: 'Créer la facture finale',
            status: 'pending',
            dependencies: ['step2']
          }
        ]
      }
    ]

    setWorkflows(exampleWorkflows)
  }

  const addWorkflowStep = () => {
    setFormData({
      ...formData,
      steps: [
        ...formData.steps,
        {
          name: '',
          agentId: '',
          input: '',
          dependencies: []
        }
      ]
    })
  }

  const updateWorkflowStep = (index: number, field: string, value: any) => {
    const updatedSteps = [...formData.steps]
    updatedSteps[index] = { ...updatedSteps[index], [field]: value }
    setFormData({ ...formData, steps: updatedSteps })
  }

  const removeWorkflowStep = (index: number) => {
    setFormData({
      ...formData,
      steps: formData.steps.filter((_, i) => i !== index)
    })
  }

  const createWorkflow = () => {
    if (!formData.name.trim() || formData.steps.length === 0) return

    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      name: formData.name,
      description: formData.description,
      status: 'draft',
      createdAt: new Date(),
      steps: formData.steps.map((step, index) => ({
        id: `step${index + 1}`,
        ...step,
        agentName: operationalAgents.find(a => a.id === step.agentId)?.name || 'Unknown Agent',
        status: 'pending' as const,
        output: undefined
      }))
    }

    setWorkflows(prev => [...prev, newWorkflow])
    setShowCreateForm(false)
    resetForm()
  }

  const executeWorkflow = async (workflowId: string) => {
    setRunningWorkflows(prev => new Set([...Array.from(prev), workflowId]))
    
    setWorkflows(prev => prev.map(wf => 
      wf.id === workflowId 
        ? { ...wf, status: 'running', lastRun: new Date() }
        : wf
    ))

    // Simulation d'exécution
    setTimeout(() => {
      setWorkflows(prev => prev.map(wf => 
        wf.id === workflowId 
          ? { 
              ...wf, 
              status: 'completed',
              executionTime: Math.floor(Math.random() * 60000) + 10000,
              steps: wf.steps.map(step => ({ ...step, status: 'completed' as const }))
            }
          : wf
      ))
      setRunningWorkflows(prev => {
        const newSet = new Set(prev)
        newSet.delete(workflowId)
        return newSet
      })
    }, 3000)
  }

  const deleteWorkflow = (workflowId: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce workflow ?')) {
      setWorkflows(prev => prev.filter(wf => wf.id !== workflowId))
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      steps: []
    })
    setEditingWorkflow(null)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'running':
        return <div className="h-4 w-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />
      case 'pending':
        return <Clock className="h-4 w-4 text-gray-400" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600'
      case 'running':
        return 'text-blue-600'
      case 'failed':
        return 'text-red-600'
      case 'draft':
        return 'text-gray-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <GitBranch className="h-8 w-8 mr-3 text-indigo-600" />
            {t('workflows')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Orchestrez vos agents dans des flux de travail automatisés
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Créer un workflow</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-indigo-600">
                  {workflows.length}
                </p>
                <p className="text-sm text-gray-500">Total workflows</p>
              </div>
              <GitBranch className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {workflows.filter(wf => wf.status === 'completed').length}
                </p>
                <p className="text-sm text-gray-500">Terminés</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {workflows.filter(wf => wf.status === 'running').length}
                </p>
                <p className="text-sm text-gray-500">En cours</p>
              </div>
              <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-600">
                  {workflows.filter(wf => wf.status === 'draft').length}
                </p>
                <p className="text-sm text-gray-500">Brouillons</p>
              </div>
              <Clock className="h-8 w-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Créer un nouveau workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nom du workflow *
                  </label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Mon workflow automatisé"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Décrivez l'objectif de ce workflow..."
                  rows={3}
                />
              </div>

              {/* Workflow Steps */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium">
                    Étapes du workflow
                  </label>
                  <Button
                    type="button"
                    size="sm"
                    onClick={addWorkflowStep}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Ajouter une étape
                  </Button>
                </div>

                <div className="space-y-4">
                  {formData.steps.map((step, index) => (
                    <Card key={index} className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <h4 className="font-medium">Étape {index + 1}</h4>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => removeWorkflowStep(index)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Nom de l'étape
                          </label>
                          <Input
                            value={step.name}
                            onChange={(e) => updateWorkflowStep(index, 'name', e.target.value)}
                            placeholder="Nom de l'étape"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium mb-1">
                            Agent assigné
                          </label>
                          <Select
                            value={step.agentId}
                            onChange={(e) => updateWorkflowStep(index, 'agentId', e.target.value)}
                          >
                            <option value="">Sélectionner un agent</option>
                            {operationalAgents.map(agent => (
                              <option key={agent.id} value={agent.id}>
                                {agent.name} ({agent.role})
                              </option>
                            ))}
                          </Select>
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="block text-sm font-medium mb-1">
                          Instructions pour l'agent
                        </label>
                        <Textarea
                          value={step.input}
                          onChange={(e) => updateWorkflowStep(index, 'input', e.target.value)}
                          placeholder="Que doit faire l'agent dans cette étape ?"
                          rows={2}
                        />
                      </div>
                    </Card>
                  ))}

                  {formData.steps.length === 0 && (
                    <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                      <GitBranch className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                      <p className="text-gray-500 dark:text-gray-400">
                        Aucune étape définie. Ajoutez votre première étape.
                      </p>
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
                  onClick={createWorkflow}
                  disabled={!formData.name.trim() || formData.steps.length === 0}
                >
                  Créer le workflow
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Workflows List */}
      <div className="space-y-4">
        {workflows.length === 0 ? (
          <div className="text-center py-12">
            <GitBranch className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucun workflow créé
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Créez votre premier workflow pour orchestrer vos agents.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Créer un workflow
            </Button>
          </div>
        ) : (
          workflows.map(workflow => (
            <Card key={workflow.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {workflow.name}
                      </h3>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(workflow.status)}
                        <span className={`text-sm font-medium capitalize ${getStatusColor(workflow.status)}`}>
                          {workflow.status}
                        </span>
                      </div>
                    </div>
                    
                    {workflow.description && (
                      <p className="text-gray-600 dark:text-gray-400 mb-3">
                        {workflow.description}
                      </p>
                    )}

                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>{workflow.steps.length} étapes</span>
                      <span>Créé le {workflow.createdAt.toLocaleDateString()}</span>
                      {workflow.lastRun && (
                        <span>Dernière exécution: {workflow.lastRun.toLocaleString()}</span>
                      )}
                      {workflow.executionTime && (
                        <span>Durée: {Math.floor(workflow.executionTime / 1000)}s</span>
                      )}
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    <Button
                      size="sm"
                      onClick={() => executeWorkflow(workflow.id)}
                      disabled={runningWorkflows.has(workflow.id)}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Exécuter
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setFormData({
                          name: workflow.name,
                          description: workflow.description,
                          steps: workflow.steps.map(step => ({
                            name: step.name,
                            agentId: step.agentId,
                            input: step.input,
                            dependencies: step.dependencies
                          }))
                        })
                        setEditingWorkflow(workflow)
                        setShowCreateForm(true)
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteWorkflow(workflow.id)}
                      className="text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Workflow Steps Preview */}
                <div className="border-t pt-4">
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                    Étapes du workflow:
                  </h4>
                  <div className="space-y-2">
                    {workflow.steps.map((step, index) => (
                      <div key={step.id} className="flex items-center space-x-3 text-sm">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center text-xs font-medium">
                            {index + 1}
                          </span>
                          {getStatusIcon(step.status)}
                        </div>
                        <span className="font-medium">{step.name}</span>
                        <span className="text-gray-500">→ {step.agentName}</span>
                        {step.output && (
                          <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded">
                            Terminé
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}