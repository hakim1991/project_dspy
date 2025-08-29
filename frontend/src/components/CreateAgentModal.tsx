'use client'

import { useState, useEffect } from 'react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Textarea } from './ui/Textarea'
import { Select } from './ui/Select'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { X, Plus } from 'lucide-react'
import { agentsApi, CreateAgentRequest } from '@/lib/api'

interface CreateAgentModalProps {
  isOpen: boolean
  onClose: () => void
  onAgentCreated: () => void
}

export function CreateAgentModal({ isOpen, onClose, onAgentCreated }: CreateAgentModalProps) {
  const [formData, setFormData] = useState<CreateAgentRequest>({
    name: '',
    agent_type: 'conversational',
    role: '',
    description: '',
    personality: '',
    knowledge_base_ids: [],
    max_tokens: 1000,
    temperature: 0.7,
  })
  
  const [operationalRoles, setOperationalRoles] = useState<string[]>([])
  const [conversationalRoles, setConversationalRoles] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const loadRoles = async () => {
      try {
        const [opRoles, convRoles] = await Promise.all([
          agentsApi.getOperationalRoles(),
          agentsApi.getConversationalRoles()
        ])
        setOperationalRoles(opRoles.roles)
        setConversationalRoles(convRoles.roles)
      } catch (error) {
        console.error('Erreur lors du chargement des rôles:', error)
      }
    }
    
    if (isOpen) {
      loadRoles()
    }
  }, [isOpen])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      if (formData.agent_type === 'operational') {
        await agentsApi.createOperational(formData)
      } else {
        await agentsApi.createConversational(formData)
      }
      
      onAgentCreated()
      onClose()
      
      // Réinitialiser le formulaire
      setFormData({
        name: '',
        agent_type: 'conversational',
        role: '',
        description: '',
        personality: '',
        knowledge_base_ids: [],
        max_tokens: 1000,
        temperature: 0.7,
      })
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  const availableRoles = formData.agent_type === 'operational' 
    ? operationalRoles 
    : conversationalRoles

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Créer un nouvel agent</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Nom de l'agent
                </label>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Mon assistant IA"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">
                  Type d'agent
                </label>
                <Select
                  value={formData.agent_type}
                  onChange={(e) => setFormData({
                    ...formData, 
                    agent_type: e.target.value as 'operational' | 'conversational',
                    role: '' // Réinitialiser le rôle quand le type change
                  })}
                >
                  <option value="conversational">Conversationnel</option>
                  <option value="operational">Opérationnel</option>
                </Select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Rôle
              </label>
              <Select
                required
                value={formData.role}
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <option value="">Sélectionner un rôle</option>
                {availableRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <Textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
                placeholder="Décrivez les capacités et le rôle de cet agent..."
                rows={3}
              />
            </div>
            
            {formData.agent_type === 'conversational' && (
              <div>
                <label className="block text-sm font-medium mb-1">
                  Personnalité (optionnel)
                </label>
                <Input
                  value={formData.personality}
                  onChange={(e) => setFormData({...formData, personality: e.target.value})}
                  placeholder="Amical, professionnel, humoristique..."
                />
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4">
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
                onClick={onClose}
              >
                Annuler
              </Button>
              <Button
                type="submit"
                disabled={loading}
              >
                {loading ? 'Création...' : 'Créer l\'agent'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}