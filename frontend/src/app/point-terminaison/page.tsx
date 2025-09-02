'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Eye, Globe, Trash2, Play } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { SearchInput } from '@/components/ui/search-input'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { PointTerminaison } from '@/types'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function PointTerminaisonListPage() {
  const router = useRouter()
  const [endpoints, setEndpoints] = React.useState<PointTerminaison[]>([])
  const [loading, setLoading] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState('')
  const [showCreateModal, setShowCreateModal] = React.useState(false)
  const [createData, setCreateData] = React.useState({
    nom: '',
    url: '',
    methode: 'GET' as 'GET' | 'POST' | 'PUT' | 'DELETE',
    capacites: '',
    cle_authentification: ''
  })
  const [isCreating, setIsCreating] = React.useState(false)

  React.useEffect(() => {
    fetchEndpoints()
  }, [])

  const fetchEndpoints = async () => {
    try {
      setLoading(true)
      const response = await api.get('/api/points-terminaison/')
      setEndpoints(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement des endpoints:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateEndpoint = async () => {
    if (!createData.nom.trim() || !createData.url.trim()) return

    try {
      setIsCreating(true)
      const response = await api.post('/api/points-terminaison/', createData)
      setEndpoints([...endpoints, response.data])
      setShowCreateModal(false)
      setCreateData({
        nom: '',
        url: '',
        methode: 'GET',
        capacites: '',
        cle_authentification: ''
      })
      router.push(`/point-terminaison/${response.data.id}`)
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setIsCreating(false)
    }
  }

  const handleDeleteEndpoint = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce point de terminaison ?')) return

    try {
      await api.delete(`/api/points-terminaison/${id}`)
      setEndpoints(endpoints.filter(endpoint => endpoint.id !== id))
    } catch (error) {
      console.error('Erreur lors de la suppression:', error)
    }
  }

  const handleTestEndpoint = async (endpoint: PointTerminaison) => {
    try {
      const response = await api.post(`/api/points-terminaison/${endpoint.id}/test`)
      if (response.data.success) {
        alert('Test réussi!')
      } else {
        alert('Échec du test: ' + response.data.error)
      }
    } catch (error) {
      console.error('Erreur lors du test:', error)
      alert('Erreur lors du test de l\'endpoint')
    }
  }

  const filteredEndpoints = endpoints.filter(endpoint =>
    endpoint.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
    endpoint.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
    endpoint.capacites.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getMethodColor = (methode: string) => {
    switch (methode) {
      case 'GET':
        return 'bg-green-100 text-green-800'
      case 'POST':
        return 'bg-blue-100 text-blue-800'
      case 'PUT':
        return 'bg-yellow-100 text-yellow-800'
      case 'DELETE':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement des endpoints..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Points de terminaison</h1>
            <p className="text-gray-600">
              Gérez vos API et endpoints pour connecter vos agents aux services externes
            </p>
          </div>
          <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Ajouter un endpoint
          </Button>
        </div>

        <div className="mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Rechercher un endpoint..."
            className="max-w-md"
          />
        </div>

        {filteredEndpoints.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Globe className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'Aucun endpoint trouvé' : 'Aucun point de terminaison'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery 
                ? 'Essayez de modifier vos critères de recherche'
                : 'Commencez par ajouter votre premier point de terminaison'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Ajouter un endpoint
              </Button>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Endpoint
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Méthode
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    URL
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Capacités
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date de création
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredEndpoints.map((endpoint) => (
                  <tr key={endpoint.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <Globe className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {endpoint.nom}
                          </div>
                          <div className="text-sm text-gray-500">
                            Créé par {endpoint.createur}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={cn(
                        'inline-flex px-2 py-1 text-xs font-semibold rounded-full',
                        getMethodColor(endpoint.methode)
                      )}>
                        {endpoint.methode}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-mono max-w-xs truncate">
                        {endpoint.url}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-600 max-w-xs truncate">
                        {endpoint.capacites}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(endpoint.date_creation).toLocaleDateString('fr-FR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleTestEndpoint(endpoint)}
                          className="text-green-600 hover:text-green-900 transition-colors"
                          title="Tester l'endpoint"
                        >
                          <Play className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => router.push(`/point-terminaison/${endpoint.id}`)}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          title="Voir/Modifier"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteEndpoint(endpoint.id)}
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
          title="Ajouter un point de terminaison"
          size="lg"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
                Nom de l'endpoint *
              </label>
              <input
                type="text"
                id="nom"
                value={createData.nom}
                onChange={(e) => setCreateData({ ...createData, nom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: API Météo, Service de géolocalisation"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="methode" className="block text-sm font-medium text-gray-700 mb-2">
                  Méthode HTTP *
                </label>
                <select
                  id="methode"
                  value={createData.methode}
                  onChange={(e) => setCreateData({ ...createData, methode: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              <div>
                <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                  URL de l'endpoint *
                </label>
                <input
                  type="url"
                  id="url"
                  value={createData.url}
                  onChange={(e) => setCreateData({ ...createData, url: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  placeholder="https://api.example.com/endpoint"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="capacites" className="block text-sm font-medium text-gray-700 mb-2">
                Capacités et description
              </label>
              <textarea
                id="capacites"
                value={createData.capacites}
                onChange={(e) => setCreateData({ ...createData, capacites: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Décrivez ce que fait cet endpoint et ses capacités..."
              />
            </div>

            <div>
              <label htmlFor="cle_authentification" className="block text-sm font-medium text-gray-700 mb-2">
                Clé d'authentification
              </label>
              <input
                type="text"
                id="cle_authentification"
                value={createData.cle_authentification}
                onChange={(e) => setCreateData({ ...createData, cle_authentification: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                placeholder="Clé API, Bearer token, etc."
              />
              <p className="text-xs text-gray-500 mt-1">
                Optionnel - utilisé pour l'authentification auprès de l'API
              </p>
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
                onClick={handleCreateEndpoint}
                disabled={!createData.nom.trim() || !createData.url.trim() || isCreating}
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