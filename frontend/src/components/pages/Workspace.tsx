'use client'

import { useState, useEffect, useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Users, Send, Plus, MessageSquare, Bot, Settings } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { agentsApi, Agent } from '@/lib/api'

interface ChatMessage {
  id: string
  sender: 'user' | 'agent'
  agentId?: string
  agentName?: string
  content: string
  timestamp: Date
}

interface ChatSession {
  id: string
  name: string
  agents: Agent[]
  messages: ChatMessage[]
  active: boolean
}

export default function Workspace() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null)
  const [conversationalAgents, setConversationalAgents] = useState<Agent[]>([])
  const [message, setMessage] = useState('')
  const [selectedAgentId, setSelectedAgentId] = useState('')
  const [loading, setLoading] = useState(false)
  const [showNewSessionForm, setShowNewSessionForm] = useState(false)
  const [newSessionName, setNewSessionName] = useState('')
  const [selectedAgentsForSession, setSelectedAgentsForSession] = useState<string[]>([])
  
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    loadConversationalAgents()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [activeSession?.messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadConversationalAgents = async () => {
    try {
      const response = await agentsApi.list()
      setConversationalAgents(response.agents.filter(agent => agent.type === 'conversational'))
    } catch (error) {
      console.error('Erreur lors du chargement des agents:', error)
    }
  }

  const createNewSession = () => {
    if (!newSessionName.trim() || selectedAgentsForSession.length === 0) return

    const selectedAgents = conversationalAgents.filter(agent => 
      selectedAgentsForSession.includes(agent.id)
    )

    const newSession: ChatSession = {
      id: Date.now().toString(),
      name: newSessionName,
      agents: selectedAgents,
      messages: [],
      active: true
    }

    setSessions(prev => [...prev, newSession])
    setActiveSession(newSession)
    setShowNewSessionForm(false)
    setNewSessionName('')
    setSelectedAgentsForSession([])
  }

  const sendMessage = async () => {
    if (!message.trim() || !activeSession) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      content: message,
      timestamp: new Date()
    }

    // Ajouter le message utilisateur
    const updatedSession = {
      ...activeSession,
      messages: [...activeSession.messages, userMessage]
    }

    setActiveSession(updatedSession)
    setSessions(prev => prev.map(session => 
      session.id === activeSession.id ? updatedSession : session
    ))

    setMessage('')
    setLoading(true)

    try {
      // Si un agent spécifique est sélectionné
      if (selectedAgentId) {
        const agent = activeSession.agents.find(a => a.id === selectedAgentId)
        if (agent) {
          const response = await agentsApi.executeTask({
            agent_id: agent.id,
            message: message,
            history: activeSession.messages
              .filter(m => m.agentId === agent.id || m.sender === 'user')
              .map(m => `${m.sender}: ${m.content}`)
              .join('\n')
          })

          const agentMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            sender: 'agent',
            agentId: agent.id,
            agentName: agent.name,
            content: response.result?.response || 'Aucune réponse générée',
            timestamp: new Date()
          }

          const finalSession = {
            ...updatedSession,
            messages: [...updatedSession.messages, agentMessage]
          }

          setActiveSession(finalSession)
          setSessions(prev => prev.map(session => 
            session.id === activeSession.id ? finalSession : session
          ))
        }
      } else {
        // Réponse de tous les agents dans la session
        const agentResponses = await Promise.allSettled(
          activeSession.agents.map(async (agent) => {
            const response = await agentsApi.executeTask({
              agent_id: agent.id,
              message: message,
              history: activeSession.messages
                .filter(m => m.agentId === agent.id || m.sender === 'user')
                .map(m => `${m.sender}: ${m.content}`)
                .join('\n')
            })

            return {
              agentId: agent.id,
              agentName: agent.name,
              content: response.result?.response || 'Aucune réponse générée'
            }
          })
        )

        const agentMessages: ChatMessage[] = agentResponses
          .filter((result): result is PromiseFulfilledResult<any> => result.status === 'fulfilled')
          .map((result, index) => ({
            id: (Date.now() + index + 1).toString(),
            sender: 'agent' as const,
            agentId: result.value.agentId,
            agentName: result.value.agentName,
            content: result.value.content,
            timestamp: new Date()
          }))

        const finalSession = {
          ...updatedSession,
          messages: [...updatedSession.messages, ...agentMessages]
        }

        setActiveSession(finalSession)
        setSessions(prev => prev.map(session => 
          session.id === activeSession.id ? finalSession : session
        ))
      }
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteSession = (sessionId: string) => {
    setSessions(prev => prev.filter(session => session.id !== sessionId))
    if (activeSession?.id === sessionId) {
      setActiveSession(null)
    }
  }

  return (
    <div className="h-full flex">
      {/* Sessions Sidebar */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-600" />
              {t('workspace')}
            </h2>
            <Button
              size="sm"
              onClick={() => setShowNewSessionForm(true)}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {showNewSessionForm && (
            <div className="space-y-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <Input
                placeholder="Nom de la session"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
              />
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Sélectionner les agents:
                </label>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {conversationalAgents.map(agent => (
                    <label key={agent.id} className="flex items-center text-sm">
                      <input
                        type="checkbox"
                        className="mr-2"
                        checked={selectedAgentsForSession.includes(agent.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAgentsForSession(prev => [...prev, agent.id])
                          } else {
                            setSelectedAgentsForSession(prev => prev.filter(id => id !== agent.id))
                          }
                        }}
                      />
                      {agent.name}
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  onClick={createNewSession}
                  disabled={!newSessionName.trim() || selectedAgentsForSession.length === 0}
                >
                  Créer
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowNewSessionForm(false)}
                >
                  Annuler
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto p-2">
          {sessions.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                Aucune session active
              </p>
              <Button
                size="sm"
                onClick={() => setShowNewSessionForm(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Nouvelle session
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {sessions.map(session => (
                <div
                  key={session.id}
                  className="cursor-pointer"
                  onClick={() => setActiveSession(session)}
                >
                  <Card
                    className={`transition-colors ${
                      activeSession?.id === session.id 
                        ? 'bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700' 
                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-sm text-gray-900 dark:text-white">
                          {session.name}
                        </h3>
                        <div className="flex items-center space-x-1 mt-1">
                          {session.agents.map(agent => (
                            <span
                              key={agent.id}
                              className="text-xs px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-100 rounded-full"
                            >
                              {agent.name}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {session.messages.length} messages
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteSession(session.id)
                        }}
                        className="text-red-600 hover:bg-red-50 h-6 w-6 p-0"
                      >
                        ×
                      </Button>
                    </div>
                  </CardContent>
                </Card>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeSession ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {activeSession.name}
                  </h2>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>Agents actifs:</span>
                    {activeSession.agents.map((agent, index) => (
                      <span key={agent.id}>
                        {agent.name}
                        {index < activeSession.agents.length - 1 && ', '}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="w-40"
                  >
                    <option value="">Tous les agents</option>
                    {activeSession.agents.map(agent => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeSession.messages.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="h-12 w-12 mx-auto text-gray-300 dark:text-gray-600 mb-3" />
                  <p className="text-gray-500 dark:text-gray-400">
                    Commencez une conversation avec vos agents
                  </p>
                </div>
              ) : (
                activeSession.messages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] ${
                      message.sender === 'user'
                        ? 'bg-blue-500 text-white rounded-l-lg rounded-tr-lg'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-r-lg rounded-tl-lg'
                    } p-3`}>
                      {message.sender === 'agent' && message.agentName && (
                        <div className="flex items-center space-x-2 mb-2">
                          <Bot className="h-4 w-4 text-blue-500" />
                          <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                            {message.agentName}
                          </span>
                        </div>
                      )}
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-2 ${
                        message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-r-lg rounded-tl-lg p-3 flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                    <span className="text-sm text-gray-500">
                      Les agents répondent...
                    </span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex space-x-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tapez votre message..."
                  onKeyPress={(e) => e.key === 'Enter' && !loading && sendMessage()}
                  disabled={loading}
                  className="flex-1"
                />
                <Button
                  onClick={sendMessage}
                  disabled={loading || !message.trim()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <Users className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Espace de travail collaboratif
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                Créez une session pour collaborer avec plusieurs agents conversationnels simultanément.
              </p>
              {conversationalAgents.length === 0 ? (
                <p className="text-sm text-orange-600 dark:text-orange-400">
                  Vous devez d'abord créer des agents conversationnels.
                </p>
              ) : (
                <Button onClick={() => setShowNewSessionForm(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Nouvelle session
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}