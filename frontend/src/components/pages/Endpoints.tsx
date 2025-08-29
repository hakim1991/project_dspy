'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Globe, Plus, TestTube, Key, Code, Trash2, Edit, CheckCircle, XCircle } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'

interface APIEndpoint {
  id: string
  name: string
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers: Record<string, string>
  auth_type: 'none' | 'api_key' | 'bearer' | 'basic'
  auth_value: string
  description: string
  status: 'active' | 'inactive' | 'error'
  last_tested?: Date
  response_time?: number
  category: string
}

interface CreateEndpointForm {
  name: string
  url: string
  method: 'GET' | 'POST' | 'PUT' | 'DELETE'
  headers: string
  auth_type: 'none' | 'api_key' | 'bearer' | 'basic'
  auth_value: string
  description: string
  category: string
}

export default function Endpoints() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [endpoints, setEndpoints] = useState<APIEndpoint[]>([])
  const [loading, setLoading] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingEndpoint, setEditingEndpoint] = useState<APIEndpoint | null>(null)
  const [testingEndpoint, setTestingEndpoint] = useState<string | null>(null)

  const [formData, setFormData] = useState<CreateEndpointForm>({
    name: '',
    url: '',
    method: 'GET',
    headers: '{"Content-Type": "application/json"}',
    auth_type: 'none',
    auth_value: '',
    description: '',
    category: 'general'
  })

  // Données d'exemple pour démonstration
  useEffect(() => {
    // Simuler le chargement des endpoints
    setEndpoints([
      {
        id: '1',
        name: 'JSONPlaceholder Posts',
        url: 'https://jsonplaceholder.typicode.com/posts',
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        auth_type: 'none',
        auth_value: '',
        description: 'API de test pour récupérer des posts',
        status: 'active',
        last_tested: new Date(),
        response_time: 234,
        category: 'test'
      },
      {
        id: '2',
        name: 'GitHub API Repos',
        url: 'https://api.github.com/search/repositories',
        method: 'GET',
        headers: { 'Accept': 'application/vnd.github.v3+json' },
        auth_type: 'bearer',
        auth_value: 'YOUR_GITHUB_TOKEN',
        description: 'Recherche de dépôts GitHub',
        status: 'active',
        last_tested: new Date(Date.now() - 3600000),
        response_time: 456,
        category: 'development'
      }
    ])
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const newEndpoint: APIEndpoint = {
        id: Date.now().toString(),
        name: formData.name,
        url: formData.url,
        method: formData.method,
        headers: JSON.parse(formData.headers),
        auth_type: formData.auth_type,
        auth_value: formData.auth_value,
        description: formData.description,
        status: 'inactive',
        category: formData.category
      }

      if (editingEndpoint) {
        setEndpoints(prev => prev.map(ep => 
          ep.id === editingEndpoint.id ? { ...newEndpoint, id: editingEndpoint.id } : ep
        ))
      } else {
        setEndpoints(prev => [...prev, newEndpoint])
      }

      setShowCreateForm(false)
      resetForm()
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTest = async (endpoint: APIEndpoint) => {
    setTestingEndpoint(endpoint.id)
    
    try {
      // Simuler un test d'API
      const startTime = Date.now()
      
      // Créer les headers avec authentification
      const headers: Record<string, string> = { ...endpoint.headers }
      
      if (endpoint.auth_type === 'bearer') {
        headers['Authorization'] = `Bearer ${endpoint.auth_value}`
      } else if (endpoint.auth_type === 'api_key') {
        headers['X-API-Key'] = endpoint.auth_value
      }

      const response = await fetch(endpoint.url, {
        method: endpoint.method,
        headers: headers,
        mode: 'cors' // Pour éviter les erreurs CORS
      })

      const responseTime = Date.now() - startTime

      setEndpoints(prev => prev.map(ep => 
        ep.id === endpoint.id 
          ? { 
              ...ep, 
              status: response.ok ? 'active' : 'error',
              last_tested: new Date(),
              response_time: responseTime
            } 
          : ep
      ))
    } catch (error) {
      console.error('Erreur lors du test:', error)
      setEndpoints(prev => prev.map(ep => 
        ep.id === endpoint.id 
          ? { 
              ...ep, 
              status: 'error',
              last_tested: new Date()
            } 
          : ep
      ))
    } finally {
      setTestingEndpoint(null)
    }
  }

  const handleDelete = (endpointId: string) => {
    if (confirm(t('confirmDelete'))) {
      setEndpoints(prev => prev.filter(ep => ep.id !== endpointId))
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      url: '',
      method: 'GET',
      headers: '{"Content-Type": "application/json"}',
      auth_type: 'none',
      auth_value: '',
      description: '',
      category: 'general'
    })
    setEditingEndpoint(null)
  }

  const categories = ['general', 'test', 'development', 'data', 'social', 'weather', 'news']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Globe className="h-8 w-8 mr-3 text-green-600" />
            {t('endpoints')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Configurez les APIs externes pour vos agents
          </p>
        </div>
        <Button
          onClick={() => setShowCreateForm(true)}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Ajouter un endpoint</span>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-green-600">
                  {endpoints.filter(ep => ep.status === 'active').length}
                </p>
                <p className="text-sm text-gray-500">Actifs</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-red-600">
                  {endpoints.filter(ep => ep.status === 'error').length}
                </p>
                <p className="text-sm text-gray-500">En erreur</p>
              </div>
              <XCircle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-600">
                  {endpoints.filter(ep => ep.status === 'inactive').length}
                </p>
                <p className="text-sm text-gray-500">Inactifs</p>
              </div>
              <Globe className="h-8 w-8 text-gray-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {endpoints.length}
                </p>
                <p className="text-sm text-gray-500">Total</p>
              </div>
              <Globe className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingEndpoint ? 'Modifier l\'endpoint' : 'Ajouter un nouvel endpoint'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Nom de l'endpoint *
                  </label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Mon API"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Catégorie
                  </label>
                  <Select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  URL *
                </label>
                <Input
                  required
                  type="url"
                  value={formData.url}
                  onChange={(e) => setFormData({...formData, url: e.target.value})}
                  placeholder="https://api.example.com/endpoint"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Méthode HTTP
                  </label>
                  <Select
                    value={formData.method}
                    onChange={(e) => setFormData({...formData, method: e.target.value as any})}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="DELETE">DELETE</option>
                  </Select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Authentification
                  </label>
                  <Select
                    value={formData.auth_type}
                    onChange={(e) => setFormData({...formData, auth_type: e.target.value as any})}
                  >
                    <option value="none">Aucune</option>
                    <option value="api_key">API Key</option>
                    <option value="bearer">Bearer Token</option>
                    <option value="basic">Basic Auth</option>
                  </Select>
                </div>
              </div>

              {formData.auth_type !== 'none' && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Valeur d'authentification
                  </label>
                  <Input
                    type="password"
                    value={formData.auth_value}
                    onChange={(e) => setFormData({...formData, auth_value: e.target.value})}
                    placeholder="Votre token/clé API"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1">
                  Headers (JSON)
                </label>
                <Textarea
                  value={formData.headers}
                  onChange={(e) => setFormData({...formData, headers: e.target.value})}
                  placeholder='{"Content-Type": "application/json"}'
                  rows={3}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Description
                </label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Décrivez ce que fait cette API..."
                  rows={3}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateForm(false)
                    resetForm()
                  }}
                >
                  {t('cancel')}
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? 'Enregistrement...' : t('save')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Endpoints List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {endpoints.map((endpoint) => (
          <Card key={endpoint.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${
                    endpoint.status === 'active' ? 'bg-green-100 text-green-700' :
                    endpoint.status === 'error' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    <Globe className="h-5 w-5" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{endpoint.name}</CardTitle>
                    <div className="flex items-center space-x-2 text-sm text-gray-500">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        endpoint.method === 'GET' ? 'bg-blue-100 text-blue-700' :
                        endpoint.method === 'POST' ? 'bg-green-100 text-green-700' :
                        endpoint.method === 'PUT' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {endpoint.method}
                      </span>
                      <span>{endpoint.category}</span>
                    </div>
                  </div>
                </div>
                <div className={`w-3 h-3 rounded-full ${
                  endpoint.status === 'active' ? 'bg-green-500' :
                  endpoint.status === 'error' ? 'bg-red-500' :
                  'bg-gray-400'
                }`} />
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-3">
                <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded text-sm font-mono break-all">
                  {endpoint.url}
                </div>

                {endpoint.description && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {endpoint.description}
                  </p>
                )}

                {endpoint.last_tested && (
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>
                      Testé: {endpoint.last_tested.toLocaleString()}
                    </span>
                    {endpoint.response_time && (
                      <span>
                        Temps: {endpoint.response_time}ms
                      </span>
                    )}
                  </div>
                )}

                <div className="flex space-x-2 pt-2">
                  <Button
                    size="sm"
                    onClick={() => handleTest(endpoint)}
                    disabled={testingEndpoint === endpoint.id}
                    className="flex-1"
                  >
                    {testingEndpoint === endpoint.id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-1" />
                    ) : (
                      <TestTube className="h-4 w-4 mr-1" />
                    )}
                    {testingEndpoint === endpoint.id ? 'Test...' : 'Tester'}
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setFormData({
                        name: endpoint.name,
                        url: endpoint.url,
                        method: endpoint.method,
                        headers: JSON.stringify(endpoint.headers, null, 2),
                        auth_type: endpoint.auth_type,
                        auth_value: endpoint.auth_value,
                        description: endpoint.description,
                        category: endpoint.category
                      })
                      setEditingEndpoint(endpoint)
                      setShowCreateForm(true)
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDelete(endpoint.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {endpoints.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Globe className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucun endpoint configuré
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Ajoutez votre premier endpoint API pour connecter vos agents.
            </p>
            <Button onClick={() => setShowCreateForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Ajouter un endpoint
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}