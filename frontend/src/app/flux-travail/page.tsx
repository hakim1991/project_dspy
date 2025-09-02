'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Eye, GitBranch, Trash2 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { SearchInput } from '@/components/ui/search-input'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { FluxTravail } from '@/types'
import { api } from '@/lib/api'

export default function FluxTravailListPage() {
  const router = useRouter()
  const [flux, setFlux] = React.useState<FluxTravail[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [createData, setCreateData] = React.useState({
    nom: '',
    description: ''
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    fetchFlux()
  }, [])

  const fetchFlux = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/flux-travail/')
      setFlux(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des flux:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateFlux = async () => {
    if (!createData.nom.trim()) return

    try {
      setIsCreating(true)
      const response = await api.post('/api/flux-travail/', createData)
      setFlux([...flux, response.data])
      setShowCreateModal(false)
      setCreateData({ nom: '', description: '' })
      router.push(`/flux-travail/${response.data.id}`)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteFlux = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce flux de travail ?')) return

    try {
      await api.delete(`/api/flux-travail/${id}`)
      setFlux(flux.filter(f => f.id !== id))
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const filteredFlux = flux.filter(f =>
    f.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement des flux de travail..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Flux de travail</h1>
            <p className="text-gray-600">
              Créez des workflows automatisés avec vos agents
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Créer un flux
          </Button>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un flux de travail..."
            className="max-w-md"
          />
        </div>

        {filteredFlux.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <GitBranch className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'Aucun flux trouvé' : 'Aucun flux de travail'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Essayez de modifier vos critères de recherche'
                : 'Commencez par créer votre premier flux de travail'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Créer un flux
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredFlux.map((fluxItem) => (
              <div
                key={fluxItem.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/flux-travail/${fluxItem.id}`)}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <GitBranch className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {fluxItem.nom}
                      </h3>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteFlux(fluxItem.id)
                      }}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {fluxItem.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <div>
                      Créé le {new Date(fluxItem.date_creation).toLocaleDateString('fr-FR')}
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>{fluxItem.membres.length} membre(s)</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div className="flex -space-x-1">
                      {[1, 2, 3].map((_, index) => (
                        <div key={index} className="w-6 h-6 bg-blue-100 border-2 border-white rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-600 rounded-full" />
                        </div>
                      ))}
                    </div>
                    <span className="text-xs text-gray-500">3 étapes</span>
                  </div>
                </div>

                <div className="border-t border-gray-100 px-6 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-gray-500">
                      <span>Par {fluxItem.createur}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/flux-travail/${fluxItem.id}`)
                      }}
                      className="text-purple-600 hover:text-purple-800 text-xs font-medium"
                    >
                      Éditer le flux
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Créer un flux de travail"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom du flux *
              </label>
              <input
                type="text"
                id="nom"
                value={createData.nom}
                onChange={(e) => setCreateData({ ...createData, nom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: Traitement commandes clients"
              />
            </div>
            
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                id="description"
                value={createData.description}
                onChange={(e) => setCreateData({ ...createData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Décrivez l'objectif de ce flux de travail..."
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
                onClick={handleCreateFlux}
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