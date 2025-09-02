'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Eye, Briefcase, Users, Trash2 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { SearchInput } from '@/components/ui/search-input'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { EspaceTravail } from '@/types'
import { api } from '@/lib/api'

export default function EspaceTravailListPage() {
  const router = useRouter()
  const [espaces, setEspaces] = React.useState<EspaceTravail[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [createData, setCreateData] = React.useState({
    nom: '',
    description: ''
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    fetchEspaces()
  }, [])

  const fetchEspaces = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/espaces-travail/')
      setEspaces(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des espaces:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateEspace = async () => {
    if (!createData.nom.trim()) return

    try {
      setIsCreating(true)
      const response = await api.post('/api/espaces-travail/', createData)
      setEspaces([...espaces, response.data])
      setShowCreateModal(false)
      setCreateData({ nom: '', description: '' })
      router.push(`/espace-travail/${response.data.id}`)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteEspace = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet espace de travail ?')) return

    try {
      await api.delete(`/api/espaces-travail/${id}`)
      setEspaces(espaces.filter(espace => espace.id !== id))
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const filteredEspaces = espaces.filter(espace =>
    espace.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    espace.description.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement des espaces de travail..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Espaces de travail</h1>
            <p className="text-gray-600">
              Organisez vos projets et collaborez en équipe
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Créer un espace
          </Button>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un espace de travail..."
            className="max-w-md"
          />
        </div>

        {filteredEspaces.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'Aucun espace trouvé' : 'Aucun espace de travail'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Essayez de modifier vos critères de recherche'
                : 'Commencez par créer votre premier espace de travail'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Créer un espace
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEspaces.map((espace) => (
              <div
                key={espace.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => router.push(`/espace-travail/${espace.id}`)}
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {espace.nom}
                      </h3>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDeleteEspace(espace.id)
                      }}
                      className="text-gray-400 hover:text-red-600 transition-colors"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                    {espace.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4" />
                      <span>{espace.membres.length} membre(s)</span>
                    </div>
                    <div>
                      {new Date(espace.date_creation).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>

                <div className="border-t border-gray-100 px-6 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-gray-500">
                      <span>Par {espace.createur}</span>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/espace-travail/${espace.id}`)
                      }}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                    >
                      Ouvrir l'espace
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
          title="Créer un espace de travail"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'espace *
              </label>
              <input
                type="text"
                id="nom"
                value={createData.nom}
                onChange={(e) => setCreateData({ ...createData, nom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: Projet Marketing 2024"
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
                placeholder="Décrivez l'objectif de cet espace de travail..."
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
                onClick={handleCreateEspace}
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