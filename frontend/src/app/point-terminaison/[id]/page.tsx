'use client'

import * as React from 'react'
import { useParams } from 'next/navigation'
import { Save, Globe, Play, Code, Edit3, Eye, EyeOff } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@/components/ui/tabs'
import { PointTerminaison } from '@/types'
import { api } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function PointTerminaisonDetailPage() {
  const params = useParams()
  const endpointId = params.id as string

  const [endpoint, setEndpoint] = React.useState<PointTerminaison | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [testing, setTesting] = React.useState(false)
  const [isEditing, setIsEditing] = React.useState(false)
  const [showApiKey, setShowApiKey] = React.useState(false)
  const [testResult, setTestResult] = React.useState<any>(null)
  const [testHeaders, setTestHeaders] = React.useState('{"Content-Type": "application/json"}')
  const [testBody, setTestBody] = React.useState('{}')
  const [formData, setFormData] = React.useState({
    nom: '',
    url: '',
    methode: 'GET' as 'GET' | 'POST' | 'PUT' | 'DELETE',
    capacites: '',
    cle_authentification: ''
  })

  React.useEffect(() => {
    if (endpointId) {
      fetchEndpoint()
    }
  }, [endpointId])

  React.useEffect(() => {
    if (endpoint) {
      setFormData({
        nom: endpoint.nom,
        url: endpoint.url,
        methode: endpoint.methode,
        capacites: endpoint.capacites,
        cle_authentification: endpoint.cle_authentification || ''
      })
    }
  }, [endpoint])

  const fetchEndpoint = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/api/points-terminaison/${endpointId}`)
      setEndpoint(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement de l\'endpoint:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!endpoint) return

    try {
      setSaving(true)
      const response = await api.put(`/api/points-terminaison/${endpointId}`, formData)
      setEndpoint(response.data)
      setIsEditing(false)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleTest = async () => {
    if (!endpoint) return

    try {
      setTesting(true)
      setTestResult(null)

      let headers = {}
      let body = null

      try {
        headers = JSON.parse(testHeaders)
      } catch (e) {
        alert('Format JSON invalide pour les headers')
        return
      }

      if (formData.methode !== 'GET' && testBody.trim()) {
        try {
          body = JSON.parse(testBody)
        } catch (e) {
          alert('Format JSON invalide pour le body')
          return
        }
      }

      const response = await api.post(`/api/points-terminaison/${endpointId}/test`, {
        headers,
        body
      })

      setTestResult(response.data)
    } catch (error) {
      console.error('Erreur lors du test:', error)
      setTestResult({
        success: false,
        error: error.response?.data?.detail || 'Erreur lors du test'
      })
    } finally {
      setTesting(false)
    }
  }

  const getMethodColor = (methode: string) => {
    switch (methode) {
      case 'GET':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'POST':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'PUT':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'DELETE':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement de l'endpoint..." />
        </div>
      </Layout>
    )
  }

  if (!endpoint) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Endpoint non trouvé
            </h2>
            <p className="text-gray-600">
              L'endpoint que vous recherchez n'existe pas ou n'est plus disponible.
            </p>
          </div>
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Globe className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{endpoint.nom}</h1>
              <div className="flex items-center space-x-3 mt-1">
                <span className={cn(
                  'px-2 py-1 text-xs font-semibold rounded border',
                  getMethodColor(endpoint.methode)
                )}>
                  {endpoint.methode}
                </span>
                <span className="text-gray-600 font-mono text-sm">{endpoint.url}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {!isEditing ? (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Edit3 className="w-4 h-4" />
                Modifier
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button
                  onClick={() => {
                    setIsEditing(false)
                    setFormData({
                      nom: endpoint.nom,
                      url: endpoint.url,
                      methode: endpoint.methode,
                      capacites: endpoint.capacites,
                      cle_authentification: endpoint.cle_authentification || ''
                    })
                  }}
                  variant="outline"
                  disabled={saving}
                >
                  Annuler
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Sauvegarde...' : 'Sauvegarder'}
                </Button>
              </div>
            )}
          </div>
        </div>

        <Tabs defaultTab="details" className="space-y-6">
          <TabList>
            <Tab value="details">Détails</Tab>
            <Tab value="test">Test</Tab>
            <Tab value="documentation">Documentation</Tab>
          </TabList>

          <TabPanels>
            <TabPanel value="details">
              <div className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-6 space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nom
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.nom}
                        onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                        {endpoint.nom}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Méthode HTTP
                      </label>
                      {isEditing ? (
                        <select
                          value={formData.methode}
                          onChange={(e) => setFormData({ ...formData, methode: e.target.value as any })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="GET">GET</option>
                          <option value="POST">POST</option>
                          <option value="PUT">PUT</option>
                          <option value="DELETE">DELETE</option>
                        </select>
                      ) : (
                        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                          <span className={cn(
                            'px-2 py-1 text-xs font-semibold rounded',
                            getMethodColor(endpoint.methode)
                          )}>
                            {endpoint.methode}
                          </span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        URL
                      </label>
                      {isEditing ? (
                        <input
                          type="url"
                          value={formData.url}
                          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        />
                      ) : (
                        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md font-mono text-sm break-all">
                          {endpoint.url}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Capacités
                    </label>
                    {isEditing ? (
                      <textarea
                        value={formData.capacites}
                        onChange={(e) => setFormData({ ...formData, capacites: e.target.value })}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    ) : (
                      <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md min-h-[100px] whitespace-pre-wrap">
                        {endpoint.capacites}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Clé d'authentification
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.cle_authentification}
                        onChange={(e) => setFormData({ ...formData, cle_authentification: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                        placeholder="Clé API, Bearer token, etc."
                      />
                    ) : (
                      <div className="flex items-center space-x-2">
                        <div className={cn(
                          "flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md font-mono text-sm",
                          !endpoint.cle_authentification && "text-gray-500"
                        )}>
                          {endpoint.cle_authentification ? (
                            showApiKey ? endpoint.cle_authentification : '••••••••••••••••'
                          ) : 'Aucune clé configurée'}
                        </div>
                        {endpoint.cle_authentification && (
                          <button
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="p-2 text-gray-400 hover:text-gray-600"
                            title={showApiKey ? 'Masquer' : 'Afficher'}
                          >
                            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Créé par:</span>
                        <span className="ml-2 font-medium">{endpoint.createur}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Date de création:</span>
                        <span className="ml-2 font-medium">
                          {new Date(endpoint.date_creation).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-600">Dernière modification par:</span>
                        <span className="ml-2 font-medium">{endpoint.derniere_modification_par}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Dernière modification:</span>
                        <span className="ml-2 font-medium">
                          {new Date(endpoint.date_derniere_modification).toLocaleDateString('fr-FR')}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel value="test">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuration du test</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Headers (JSON)
                        </label>
                        <textarea
                          value={testHeaders}
                          onChange={(e) => setTestHeaders(e.target.value)}
                          rows={3}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                          placeholder='{"Content-Type": "application/json"}'
                        />
                      </div>

                      {formData.methode !== 'GET' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Body (JSON)
                          </label>
                          <textarea
                            value={testBody}
                            onChange={(e) => setTestBody(e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                            placeholder='{}'
                          />
                        </div>
                      )}

                      <Button
                        onClick={handleTest}
                        disabled={testing}
                        className="w-full flex items-center justify-center gap-2"
                      >
                        <Play className="w-4 h-4" />
                        {testing ? 'Test en cours...' : 'Tester l\'endpoint'}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Résultat du test</h3>
                    
                    {!testResult ? (
                      <div className="text-center py-8 text-gray-500">
                        Aucun test effectué
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <div className={cn(
                            'w-3 h-3 rounded-full',
                            testResult.success ? 'bg-green-500' : 'bg-red-500'
                          )} />
                          <span className={cn(
                            'font-medium',
                            testResult.success ? 'text-green-800' : 'text-red-800'
                          )}>
                            {testResult.success ? 'Succès' : 'Échec'}
                          </span>
                          {testResult.status && (
                            <span className="text-sm text-gray-600">
                              ({testResult.status})
                            </span>
                          )}
                        </div>

                        {testResult.error && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                            <p className="text-sm text-red-800">{testResult.error}</p>
                          </div>
                        )}

                        {testResult.response && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Réponse
                            </label>
                            <pre className="bg-gray-900 text-green-400 p-4 rounded-md overflow-auto text-sm max-h-64">
                              {JSON.stringify(testResult.response, null, 2)}
                            </pre>
                          </div>
                        )}

                        {testResult.headers && (
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Headers de réponse
                            </label>
                            <pre className="bg-gray-100 p-3 rounded-md overflow-auto text-sm max-h-32">
                              {JSON.stringify(testResult.headers, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel value="documentation">
              <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Documentation de l'endpoint</h3>
                
                <div className="space-y-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">URL et Méthode</h4>
                    <div className="bg-gray-100 p-4 rounded-md">
                      <div className="flex items-center space-x-3">
                        <span className={cn(
                          'px-2 py-1 text-xs font-semibold rounded',
                          getMethodColor(endpoint.methode)
                        )}>
                          {endpoint.methode}
                        </span>
                        <code className="text-sm font-mono">{endpoint.url}</code>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {endpoint.capacites}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Authentification</h4>
                    <p className="text-gray-700">
                      {endpoint.cle_authentification 
                        ? 'Cet endpoint nécessite une authentification via une clé API.'
                        : 'Aucune authentification requise pour cet endpoint.'
                      }
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Exemple de requête</h4>
                    <pre className="bg-gray-900 text-green-400 p-4 rounded-md overflow-auto text-sm">
{`curl -X ${endpoint.methode} "${endpoint.url}" \\${endpoint.cle_authentification ? `
  -H "Authorization: Bearer ${endpoint.cle_authentification}" \\` : ''}
  -H "Content-Type: application/json"${endpoint.methode !== 'GET' ? ` \\
  -d '{}'` : ''}`}
                    </pre>
                  </div>
                </div>
              </div>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </div>
    </Layout>
  )
}