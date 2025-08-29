'use client'

import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Button } from './ui/Button'
import { Trash2, MessageSquare, Cog, Brain } from 'lucide-react'
import { Agent } from '@/lib/api'

interface AgentCardProps {
  agent: Agent
  onDelete: (agentId: string) => void
  onChat: (agent: Agent) => void
  onExecuteTask: (agent: Agent) => void
}

export function AgentCard({ agent, onDelete, onChat, onExecuteTask }: AgentCardProps) {
  const isConversational = agent.type === 'conversational'
  
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {isConversational ? (
              <MessageSquare className="h-5 w-5 text-blue-500" />
            ) : (
              <Cog className="h-5 w-5 text-green-500" />
            )}
            <div>
              <CardTitle className="text-lg">{agent.name}</CardTitle>
              <p className="text-sm text-gray-500 capitalize">
                {agent.type} • {agent.role}
              </p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(agent.id)}
            className="text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <p className="text-sm text-gray-600 mb-4">{agent.description}</p>
        
        {agent.personality && (
          <p className="text-xs text-gray-500 mb-4 italic">
            Personnalité: {agent.personality}
          </p>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <Brain className="h-3 w-3" />
            <span>{agent.knowledge_base_count} connaissances</span>
          </div>
          
          <span className={`px-2 py-1 text-xs rounded-full ${
            isConversational 
              ? 'bg-blue-100 text-blue-700' 
              : 'bg-green-100 text-green-700'
          }`}>
            {agent.type}
          </span>
        </div>
        
        <div className="flex space-x-2">
          {isConversational ? (
            <Button
              size="sm"
              onClick={() => onChat(agent)}
              className="flex-1"
            >
              <MessageSquare className="h-4 w-4 mr-1" />
              Discuter
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => onExecuteTask(agent)}
              className="flex-1"
            >
              <Cog className="h-4 w-4 mr-1" />
              Exécuter
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}