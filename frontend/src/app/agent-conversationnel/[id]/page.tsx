'use client'

import * as React from 'react'
import { useParams } from 'next/navigation'
import { Layout } from '@/components/layout/Layout'
import { ChatInterface } from '@/components/chat/ChatInterface'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { AgentConversationnel, ChatMessage } from '@/types'
import { apiClient } from '@/lib/api'

export default function AgentConversationnelDetailPage() {
  const params = useParams()
  const agentId = params.id as string

  const [agent, setAgent] = React.useState<AgentConversationnel | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [messages, setMessages] = React.useState<ChatMessage[]>([])
  const [isProcessing, setIsProcessing] = React.useState(false)

  React.useEffect(() => {
    if (agentId) {
      fetchAgent()
      loadConversationHistory()
    }
  }, [agentId])

  const fetchAgent = async () => {
    try {
      setLoading(true)
      const response = await apiClient.agentConversationnel.getById(agentId)
      setAgent(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement de l\'agent:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadConversationHistory = async () => {
    try {
      const response = await api.get(`/api/agents-conversationnels/${agentId}/messages`)
      if (response.data && response.data.length > 0) {
        setMessages(response.data)
      }
    } catch (error) {
      console.error('Erreur lors du chargement de l\'historique:', error)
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
      // Upload files if any
      let fileUrls: string[] = []
      if (files && files.length > 0) {
        const formData = new FormData()
        files.forEach((file, index) => {
          formData.append(`file${index}`, file)
        })
        
        const uploadResponse = await api.post('/api/upload', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        fileUrls = uploadResponse.data.urls
      }

      // Send message to conversational agent
      const response = await api.post(`/api/agents-conversationnels/${agentId}/chat`, {
        message,
        files: fileUrls
      })

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response.data.response,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, assistantMessage])

      // Save conversation
      await api.post(`/api/agents-conversationnels/${agentId}/messages`, {
        messages: [userMessage, assistantMessage]
      })

    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error)
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: 'Désolé, une erreur est survenue lors du traitement de votre message. Pouvez-vous réessayer ?',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
    }
  }

  const examplePhrases = [
    "Bonjour ! Comment puis-je vous aider ?",
    "Pouvez-vous m'expliquer comment...",
    "J'ai une question sur...",
    "Aidez-moi à comprendre...",
    "Donnez-moi des conseils pour..."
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
            <div className="flex items-center space-x-4">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{agent.nom}</h1>
                <p className="text-gray-600 mt-1">{agent.description}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${
                agent.etat === 'Publié' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {agent.etat}
              </span>
              <div className="flex items-center text-sm text-gray-500">
                <div className="w-2 h-2 bg-green-400 rounded-full mr-2"></div>
                En ligne
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 min-h-0 bg-gray-50">
          <div className="h-full max-w-4xl mx-auto">
            <ChatInterface
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isProcessing}
              placeholder="Tapez votre message..."
              examplePhrases={examplePhrases}
            />
          </div>
        </div>

        {/* Chat info footer */}
        <div className="border-t border-gray-200 px-6 py-2 bg-gray-50">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div>
              Conversation avec {agent.nom} • Créé le {new Date(agent.date_creation).toLocaleDateString('fr-FR')}
            </div>
            <div className="flex items-center space-x-4">
              <span>{messages.length} messages</span>
              <button
                onClick={() => {
                  if (confirm('Êtes-vous sûr de vouloir effacer cette conversation ?')) {
                    setMessages([])
                  }
                }}
                className="text-red-500 hover:text-red-700 transition-colors"
              >
                Effacer la conversation
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}