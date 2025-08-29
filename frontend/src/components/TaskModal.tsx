'use client'

import { useState } from 'react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Textarea } from './ui/Textarea'
import { Select } from './ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { X, Play, CheckCircle } from 'lucide-react'
import { Agent, agentsApi } from '@/lib/api'

interface TaskModalProps {
  agent: Agent | null
  isOpen: boolean
  onClose: () => void
}

export function TaskModal({ agent, isOpen, onClose }: TaskModalProps) {
  const [taskData, setTaskData] = useState({
    task_description: '',
    context: '',
    data: '',
    analysis_type: 'general'
  })
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleExecuteTask = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!agent || loading) return

    setLoading(true)
    setResult(null)

    try {
      const response = await agentsApi.executeTask({
        agent_id: agent.id,
        ...taskData
      })

      setResult(response.result)
    } catch (error) {
      console.error('Erreur lors de l\'exécution de la tâche:', error)
      setResult({
        error: 'Une erreur s\'est produite lors de l\'exécution de la tâche'
      })
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen || !agent) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Play className="h-5 w-5 text-green-500" />
              <CardTitle>Exécuter une tâche avec {agent.name}</CardTitle>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setResult(null)
                setTaskData({
                  task_description: '',
                  context: '',
                  data: '',
                  analysis_type: 'general'
                })
                onClose()
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-gray-500">
            {agent.role} • {agent.description}
          </p>
        </CardHeader>
        
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Formulaire */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Configuration de la tâche</h3>
              
              <form onSubmit={handleExecuteTask} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Description de la tâche *
                  </label>
                  <Textarea
                    required
                    value={taskData.task_description}
                    onChange={(e) => setTaskData({...taskData, task_description: e.target.value})}
                    placeholder="Décrivez la tâche que l'agent doit effectuer..."
                    rows={4}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Contexte (optionnel)
                  </label>
                  <Textarea
                    value={taskData.context}
                    onChange={(e) => setTaskData({...taskData, context: e.target.value})}
                    placeholder="Informations contextuelles supplémentaires..."
                    rows={3}
                  />
                </div>

                {agent.role === 'analyst' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Données à analyser
                      </label>
                      <Textarea
                        value={taskData.data}
                        onChange={(e) => setTaskData({...taskData, data: e.target.value})}
                        placeholder="Collez ici les données à analyser..."
                        rows={4}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1">
                        Type d'analyse
                      </label>
                      <Select
                        value={taskData.analysis_type}
                        onChange={(e) => setTaskData({...taskData, analysis_type: e.target.value})}
                      >
                        <option value="general">Analyse générale</option>
                        <option value="statistical">Analyse statistique</option>
                        <option value="trend">Analyse des tendances</option>
                        <option value="comparison">Analyse comparative</option>
                        <option value="summary">Résumé</option>
                      </Select>
                    </div>
                  </>
                )}

                <Button
                  type="submit"
                  disabled={loading || !taskData.task_description.trim()}
                  className="w-full"
                >
                  {loading ? 'Exécution en cours...' : 'Exécuter la tâche'}
                </Button>
              </form>
            </div>

            {/* Résultats */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Résultats</h3>
              
              <div className="border rounded-lg p-4 min-h-[300px] bg-gray-50">
                {loading ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-2"></div>
                      <p className="text-sm text-gray-500">
                        {agent.name} traite votre demande...
                      </p>
                    </div>
                  </div>
                ) : result ? (
                  <div className="space-y-4">
                    {result.error ? (
                      <div className="text-red-600 text-sm">
                        <strong>Erreur:</strong> {result.error}
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center space-x-2 text-green-600">
                          <CheckCircle className="h-4 w-4" />
                          <span className="text-sm font-medium">Tâche terminée</span>
                        </div>
                        
                        {result.result && (
                          <div>
                            <h4 className="font-medium mb-2">Résultat principal:</h4>
                            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
                              {result.result}
                            </div>
                          </div>
                        )}

                        {result.next_steps && (
                          <div>
                            <h4 className="font-medium mb-2">Prochaines étapes:</h4>
                            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
                              {result.next_steps}
                            </div>
                          </div>
                        )}

                        {result.insights && (
                          <div>
                            <h4 className="font-medium mb-2">Insights:</h4>
                            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
                              {result.insights}
                            </div>
                          </div>
                        )}

                        {result.metrics && (
                          <div>
                            <h4 className="font-medium mb-2">Métriques:</h4>
                            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
                              {result.metrics}
                            </div>
                          </div>
                        )}

                        {result.sources && (
                          <div>
                            <h4 className="font-medium mb-2">Sources:</h4>
                            <div className="bg-white p-3 rounded border text-sm whitespace-pre-wrap">
                              {result.sources}
                            </div>
                          </div>
                        )}

                        {result.confidence_score && (
                          <div>
                            <h4 className="font-medium mb-2">Score de confiance:</h4>
                            <div className="bg-white p-3 rounded border text-sm">
                              {result.confidence_score}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                    <p>Les résultats apparaîtront ici après l'exécution de la tâche</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}