'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Eye, Calendar, Play, Pause, Trash2 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { SearchInput } from '@/components/ui/search-input'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Planification } from '@/types'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function PlanificationListPage() {
  const router = useRouter()
  const [planifications, setPlanifications] = React.useState<Planification[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [createData, setCreateData] = React.useState({
    nom: '',
    agent_operationnel_id: '',
    date_heure_debut: '',
    frequence: 'Une seule fois' as 'Une seule fois' | 'Quotidien' | 'Hebdomadaire' | 'Mensuel' | 'CRON'
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    fetchPlanifications()
  }, [])

  const fetchPlanifications = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/planifications/')
      setPlanifications(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des planifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreatePlanification = async () => {
    if (!createData.nom.trim()) return

    try {
      setIsCreating(true)
      const response = await api.post('/api/planifications/', createData)
      setPlanifications([...planifications, response.data])
      setShowCreateModal(false)
      setCreateData({
        nom: '',
        agent_operationnel_id: '',
        date_heure_debut: '',
        frequence: 'Une seule fois'
      })
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeletePlanification = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette planification ?')) return

    try {
      await api.delete(`/api/planifications/${id}`)
      setPlanifications(planifications.filter(p => p.id !== id))
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'Actif' ? 'Inactif' : 'Actif'
      await api.patch(`/api/planifications/${id}`, { statut: newStatus })
      setPlanifications(planifications.map(p => 
        p.id === id ? { ...p, statut: newStatus as 'Actif' | 'Inactif' } : p
      ))
    } catch (error) {
      console.error('Erreur lors du changement de statut:', error)
    }
  }

  const filteredPlanifications = planifications.filter(planification =>
    planification.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    planification.frequence.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusColor = (statut: string) => {
    return statut === 'Actif' 
      ? 'bg-green-100 text-green-800' 
      : 'bg-gray-100 text-gray-800'
  }

  const getFrequenceColor = (frequence: string) => {
    switch (frequence) {
      case 'Une seule fois':
        return 'bg-blue-100 text-blue-800'
      case 'Quotidien':
        return 'bg-green-100 text-green-800'
      case 'Hebdomadaire':
        return 'bg-yellow-100 text-yellow-800'
      case 'Mensuel':
        return 'bg-purple-100 text-purple-800'
      case 'CRON':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement des planifications..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Planifications</h1>
            <p className="text-gray-600">
              Planifiez l'exécution automatique de vos agents opérationnels
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Créer une planification
          </Button>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher une planification..."
            className="max-w-md"
          />
        </div>

        {filteredPlanifications.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'Aucune planification trouvée' : 'Aucune planification'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Essayez de modifier vos critères de recherche'
                : 'Commencez par créer votre première planification'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Créer une planification
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Planification
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fréquence
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Prochaine exécution
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Statut
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dernière exécution
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredPlanifications.map((planification) => (
                  <tr key={planification.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <Calendar className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {planification.nom}
                          </div>
                          <div className="text-sm text-gray-500">
                            Créé par {planification.createur}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                        getFrequenceColor(planification.frequence)
                      )}>
                        {planification.frequence}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {planification.prochaine_execution 
                        ? new Date(planification.prochaine_execution).toLocaleString('fr-FR')
                        : 'N/A'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                        getStatusColor(planification.statut)
                      )}>
                        {planification.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {planification.derniere_execution 
                        ? new Date(planification.derniere_execution).toLocaleString('fr-FR')
                        : 'Jamais'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleToggleStatus(planification.id, planification.statut)}
                          className={cn(
                            'transition-colors',
                            planification.statut === 'Actif'
                              ? 'text-yellow-600 hover:text-yellow-900'
                              : 'text-green-600 hover:text-green-900'
                          )}
                          title={planification.statut === 'Actif' ? 'Désactiver' : 'Activer'}
                        >
                          {planification.statut === 'Actif' ? 
                            <Pause className="w-4 h-4" /> : 
                            <Play className="w-4 h-4" />
                          }
                        </button>
                        <button
                          onClick={() => router.push(`/planification/${planification.id}`)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="Voir/Modifier"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeletePlanification(planification.id)}
                          className="text-red-600 hover:text-red-900 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Créer une planification"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom de la planification *
              </label>
              <input
                type="text"
                id="nom"
                value={createData.nom}
                onChange={(e) => setCreateData({ ...createData, nom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: Rapport quotidien"
              />
            </div>

            <div>
              <label htmlFor="frequence" className="block text-sm font-medium text-gray-700 mb-2">
                Fréquence *
              </label>
              <select
                id="frequence"
                value={createData.frequence}
                onChange={(e) => setCreateData({ ...createData, frequence: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Une seule fois">Une seule fois</option>
                <option value="Quotidien">Quotidien</option>
                <option value="Hebdomadaire">Hebdomadaire</option>
                <option value="Mensuel">Mensuel</option>
                <option value="CRON">CRON</option>
              </select>
            </div>

            <div>
              <label htmlFor="date_heure_debut" className="block text-sm font-medium text-gray-700 mb-2">
                Date et heure de début
              </label>
              <input
                type="datetime-local"
                id="date_heure_debut"
                value={createData.date_heure_debut}
                onChange={(e) => setCreateData({ ...createData, date_heure_debut: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
                disabled={isCreating}
              >
                Annuler
              </Button>
              <Button
                onClick={handleCreatePlanification}
                disabled={!createData.nom.trim() || isCreating}
              >
                {isCreating ? 'Création...' : 'Créer'}
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </Layout>
  )
}