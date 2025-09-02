'use client'

import * as React from 'react'
import { ChatMessage } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { ChatMessage as ChatMessageType } from '@/types'

interface ChatInterfaceProps {
  messages: ChatMessageType[]
  onSendMessage: (message: string, files?: File[]) => void
  isLoading?: boolean
  placeholder?: string
  examplePhrases?: string[]
}

export function ChatInterface({
  messages,
  onSendMessage,
  isLoading = false,
  placeholder = "Tapez votre message...",
  examplePhrases = []
}: ChatInterfaceProps) {
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleExampleClick = (phrase: string) => {
    onSendMessage(phrase)
  }

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center p-8">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Commencez une conversation
              </h3>
              <p className="text-sm text-gray-600 mb-6">
                Posez votre question ou utilisez un des exemples ci-dessous
              </p>
              
              {examplePhrases.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">
                    Exemples de phrases :
                  </h4>
                  {examplePhrases.map((phrase, index) => (
                    <button
                      key={index}
                      onClick={() => handleExampleClick(phrase)}
                      className="block w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-colors text-sm"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
              />
            ))}
            {isLoading && (
              <ChatMessage
                message={{ role: 'assistant', content: '' }}
                isTyping={true}
              />
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      
      <ChatInput
        onSendMessage={onSendMessage}
        disabled={isLoading}
        placeholder={placeholder}
      />
    </div>
  )
}