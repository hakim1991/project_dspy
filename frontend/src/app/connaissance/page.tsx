'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Eye, Book, FileText, Database, Trash2 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { SearchInput } from '@/components/ui/search-input'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Connaissance } from '@/types'
import { apiClient } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function ConnaissanceListPage() {
  const router = useRouter()
  const [connaissances, setConnaissances] = React.useState<Connaissance[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [createData, setCreateData] = React.useState({
    nom: '',
    type: 'Texte' as 'Texte' | 'Fichier' | 'Lien base de données',
    description: ''
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    fetchConnaissances()
  }, [])

  const fetchConnaissances = async () => {
    try {
      setLoading(true)
      const response = await apiClient.connaissance.getAll({
        search: searchQuery || undefined
      })
      setConnaissances(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des connaissances:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateConnaissance = async () => {
    if (!createData.nom.trim()) return

    try {
      setIsCreating(true)
      const response = await apiClient.connaissance.create(createData)
      setConnaissances([...connaissances, response.data])
      setShowCreateModal(false)
      setCreateData({ nom: '', type: 'Texte', description: '' })
      router.push(`/connaissance/${response.data.id}`)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteConnaissance = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette connaissance ?')) return

    try {
      await apiClient.connaissance.delete(id)
      setConnaissances(connaissances.filter(connaissance => connaissance.id !== id))
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const filteredConnaissances = connaissances.filter(connaissance =>
    connaissance.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    connaissance.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    connaissance.type.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Texte':
        return FileText
      case 'Fichier':
        return Book
      case 'Lien base de données':
        return Database
      default:
        return Book
    }
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Texte':
        return 'bg-blue-100 text-blue-800'
      case 'Fichier':
        return 'bg-green-100 text-green-800'
      case 'Lien base de données':
        return 'bg-purple-100 text-purple-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement des connaissances..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Connaissances</h1>
            <p className="text-gray-600">
              Gérez votre base de connaissances pour alimenter vos agents IA
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Ajouter une connaissance
          </Button>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher une connaissance..."
            className="max-w-md"
          />
        </div>

        {filteredConnaissances.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Book className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'Aucune connaissance trouvée' : 'Aucune connaissance'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Essayez de modifier vos critères de recherche'
                : 'Commencez par ajouter votre première connaissance'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Ajouter une connaissance
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredConnaissances.map((connaissance) => {
              const TypeIcon = getTypeIcon(connaissance.type)
              return (
                <div
                  key={connaissance.id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => router.push(`/connaissance/${connaissance.id}`)}
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <TypeIcon className="w-5 h-5 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {connaissance.nom}
                          </h3>
                          <span className={cn(
                            'inline-block px-2 py-1 text-xs font-medium rounded-full mt-1',
                            getTypeColor(connaissance.type)
                          )}>
                            {connaissance.type}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteConnaissance(connaissance.id)
                        }}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                      {connaissance.description}
                    </p>

                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div>
                        Créé le {new Date(connaissance.date_creation).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="flex items-center space-x-2">
                        <span>Par {connaissance.createur}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 px-6 py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center text-xs text-gray-500">
                        <span>{connaissance.membres.length} membre(s)</span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          router.push(`/connaissance/${connaissance.id}`)
                        }}
                        className="text-blue-600 hover:text-blue-800 text-xs font-medium"
                      >
                        Voir détails
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <Modal
          isOpen={showCreateModal}
          onClose={() => setShowCreateModal(false)}
          title="Ajouter une connaissance"
          size="md"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom de la connaissance *
              </label>
              <input
                type="text"
                id="nom"
                value={createData.nom}
                onChange={(e) => setCreateData({ ...createData, nom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Entrez le nom de la connaissance"
              />
            </div>

            <div>
              <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
                Type de connaissance *
              </label>
              <select
                id="type"
                value={createData.type}
                onChange={(e) => setCreateData({ ...createData, type: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="Texte">Texte</option>
                <option value="Fichier">Fichier</option>
                <option value="Lien base de données">Lien base de données</option>
              </select>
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
                placeholder="Décrivez cette connaissance..."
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
                onClick={handleCreateConnaissance}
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