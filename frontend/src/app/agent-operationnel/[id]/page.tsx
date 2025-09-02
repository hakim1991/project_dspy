'use client'

import * as React from 'react'
import { useParams } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { ResultDisplay } from '@/components/results/ResultDisplay'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@/components/ui/tabs'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { AgentOperationnel, ChatMessage, ChatResult } from '@/types'
import { api } from '@/lib/api'

export default function AgentOperationnelDetailPage() {
  const params = useParams()
  const agentId = params.id as string

  const [agent, setAgent] = React.useState<AgentOperationnel | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [results, setResults] = React.useState<ChatResult[]>([])
  const [parameters, setParameters] = React.useState<any[]>([])
  const [sources, setSources] = React.useState<any[]>([])
  const [logs, setLogs] = React.useState<string[]>([])
  const [isProcessing, setIsProcessing] = React.useState(false)

  React.useEffect(() => {
    if (agentId) {
      fetchAgent()
    }
  }, [agentId])

  const fetchAgent = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/api/agents-operationnels/${agentId}`)
      setAgent(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement de l\'agent:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async (message: string, files?: File[]) => {
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, userMessage])
    setIsProcessing(true)

    try {
      // Simulate API call for chat with agent
      const response = await api.post(`/api/agents-operationnels/${agentId}/chat`, {
        message,
        files: files?.map(f => ({ name: f.name, size: f.size }))
      })

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])

      // Update results, parameters, sources, and logs based on response
      if (response.data.results) {
        setResults(prev => [...prev, ...response.data.results])
      }
      if (response.data.parameters) {
        setParameters(response.data.parameters)
      }
      if (response.data.sources) {
        setSources(response.data.sources)
      }
      if (response.data.logs) {
        setLogs(prev => [...prev, ...response.data.logs])
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error)
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Désolé, une erreur est survenue lors du traitement de votre demande.',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
    }
  }

  const examplePhrases = [
    "Analyser les ventes du dernier trimestre",
    "Générer un rapport de performance",
    "Extraire les données clients",
    "Créer un tableau de bord",
    "Automatiser cette tâche"
  ]

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement de l'agent..." />
        </div>
      </Layout>
    )
  }

  if (!agent) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Agent non trouvé
            </h2>
            <p className="text-gray-600">
              L'agent que vous recherchez n'existe pas ou n'est plus disponible.
            </p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="h-full flex flex-col">
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{agent.nom}</h1>
              <p className="text-gray-600 mt-1">{agent.description}</p>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                agent.etat === 'Publié' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {agent.etat}
              </span>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                agent.statut === 'En attente' ? 'bg-yellow-100 text-yellow-800' :
                agent.statut === 'En cours' ? 'bg-blue-100 text-blue-800' :
                agent.statut === 'Terminé' ? 'bg-green-100 text-green-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {agent.statut}
              </span>
            </div>
          </div>
        </div>

        <div className="flex-1 flex min-h-0">
          {/* Left side - Chat */}
          <div className="w-1/2 border-r border-gray-200 flex flex-col">
            <div className="border-b border-gray-200 p-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Discussion avec l'agent
              </h2>
            </div>
            <div className="flex-1 min-h-0">
              <ChatInterface
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={isProcessing}
                placeholder="Posez votre question à l'agent..."
                examplePhrases={examplePhrases}
              />
            </div>
          </div>

          {/* Right side - Tabs */}
          <div className="w-1/2 flex flex-col">
            <Tabs defaultTab="resultat" className="h-full flex flex-col">
              <div className="border-b border-gray-200">
                <TabList className="px-4">
                  <Tab value="resultat">Résultat</Tab>
                  <Tab value="parametres">Paramètres</Tab>
                  <Tab value="sources">Sources</Tab>
                  <Tab value="log">Log</Tab>
                </TabList>
              </div>

              <TabPanels className="flex-1 min-h-0">
                <TabPanel value="resultat" className="h-full overflow-y-auto">
                  <ResultDisplay results={results} />
                </TabPanel>

                <TabPanel value="parametres" className="h-full overflow-y-auto">
                  <div className="p-4">
                    {parameters.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Aucun paramètre
                        </h3>
                        <p className="text-sm text-gray-600">
                          Les paramètres demandés par l'agent apparaîtront ici
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Paramètres requis
                        </h3>
                        {parameters.map((param, index) => (
                          <div key={index} className="bg-gray-50 p-4 rounded-lg">
                            <div className="font-medium text-gray-900">{param.name}</div>
                            <div className="text-sm text-gray-600 mt-1">{param.description}</div>
                            <div className="text-xs text-gray-500 mt-2">
                              Type: {param.type} • Requis: {param.required ? 'Oui' : 'Non'}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabPanel>

                <TabPanel value="sources" className="h-full overflow-y-auto">
                  <div className="p-4">
                    {sources.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Aucune source
                        </h3>
                        <p className="text-sm text-gray-600">
                          Les sources de données utilisées par l'agent apparaîtront ici
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-gray-900">
                          Sources connectées
                        </h3>
                        {sources.map((source, index) => (
                          <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </div>
                              <div>
                                <div className="font-medium text-gray-900">{source.name}</div>
                                <div className="text-sm text-gray-600">{source.type}</div>
                              </div>
                            </div>
                            {source.description && (
                              <p className="mt-2 text-sm text-gray-700">{source.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </TabPanel>

                <TabPanel value="log" className="h-full overflow-y-auto">
                  <div className="p-4">
                    {logs.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                          Aucun log
                        </h3>
                        <p className="text-sm text-gray-600">
                          Les logs de traitement de l'agent apparaîtront ici
                        </p>
                      </div>
                    ) : (
                      <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm">
                        <div className="space-y-1">
                          {logs.map((log, index) => (
                            <div key={index} className="flex">
                              <span className="text-gray-500 mr-2">
                                [{new Date().toLocaleTimeString()}]
                              </span>
                              <span>{log}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </TabPanel>
              </TabPanels>
            </Tabs>
          </div>
        </div>
      </div>
    </Layout>
  )
}