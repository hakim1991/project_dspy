'use client'

import * as React from 'react'
import { Save, Settings, Eye, EyeOff, TestTube } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { Tabs, TabList, Tab, TabPanels, TabPanel } from '@/components/ui/tabs'
import { Configuration } from '@/types'
import { apiClient } from '@/lib/api'

export default function ConfigurationPage() {
  const [config, setConfig] = React.useState<Configuration | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [testing, setTesting] = React.useState(false)
  const [showApiKey, setShowApiKey] = React.useState(false)
  const [formData, setFormData] = React.useState({
    modele_ia: '',
    cle_api: '',
    prompt_systeme: '',
    temperature: 0.7,
    tokens_maximum: 2000
  })

  React.useEffect(() => {
    fetchConfiguration()
  }, [])

  React.useEffect(() => {
    if (config) {
      setFormData({
        modele_ia: config.modele_ia,
        cle_api: config.cle_api,
        prompt_systeme: config.prompt_systeme,
        temperature: config.temperature,
        tokens_maximum: config.tokens_maximum
      })
    }
  }, [config])

  const fetchConfiguration = async () => {
    try {
      setLoading(true)
      const response = await apiClient.configuration.get()
      setConfig(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement de la configuration:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const response = await apiClient.configuration.update(formData)
      setConfig(response.data)
      alert('Configuration sauvegardée avec succès!')
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
      alert('Erreur lors de la sauvegarde de la configuration')
    } finally {
      setSaving(false)
    }
  }

  const handleTestConnection = async () => {
    try {
      setTesting(true)
      const response = await api.post('/api/configuration/test', {
        modele_ia: formData.modele_ia,
        cle_api: formData.cle_api
      })
      
      if (response.data.success) {
        alert('Test de connexion réussi!')
      } else {
        alert('Échec du test: ' + response.data.error)
      }
    } catch (error) {
      console.error('Erreur lors du test:', error)
      alert('Erreur lors du test de connexion')
    } finally {
      setTesting(false)
    }
  }

  const modelesDisponibles = [
    { value: 'gpt-4', label: 'GPT-4 (OpenAI)' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (OpenAI)' },
    { value: 'claude-3-opus', label: 'Claude 3 Opus (Anthropic)' },
    { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet (Anthropic)' },
    { value: 'gemini-pro', label: 'Gemini Pro (Google)' }
  ]

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement de la configuration..." />
        </div>
      </Layout>
    )
  }

  return (
    <Layout>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Settings className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Configuration</h1>
              <p className="text-gray-600">Configurez les paramètres globaux de la plateforme</p>
            </div>
          </div>
          
          <Button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        </div>

        <Tabs defaultTab="ia" className="space-y-6">
          <TabList>
            <Tab value="ia">Intelligence Artificielle</Tab>
            <Tab value="securite">Sécurité</Tab>
            <Tab value="systeme">Système</Tab>
          </TabList>

          <TabPanels>
            <TabPanel value="ia">
              <div className="bg-white rounded-lg shadow border border-gray-200">
                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Configuration de l'IA
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Modèle d'IA
                        </label>
                        <select
                          value={formData.modele_ia}
                          onChange={(e) => setFormData({ ...formData, modele_ia: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="">Sélectionner un modèle</option>
                          {modelesDisponibles.map((modele) => (
                            <option key={modele.value} value={modele.value}>
                              {modele.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Clé API
                        </label>
                        <div className="flex space-x-2">
                          <input
                            type={showApiKey ? "text" : "password"}
                            value={formData.cle_api}
                            onChange={(e) => setFormData({ ...formData, cle_api: e.target.value })}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                            placeholder="sk-..."
                          />
                          <button
                            type="button"
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                            title={showApiKey ? 'Masquer' : 'Afficher'}
                          >
                            {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Température ({formData.temperature})
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="2"
                          step="0.1"
                          value={formData.temperature}
                          onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>Plus déterministe</span>
                          <span>Plus créatif</span>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Tokens maximum
                        </label>
                        <input
                          type="number"
                          min="100"
                          max="8000"
                          value={formData.tokens_maximum}
                          onChange={(e) => setFormData({ ...formData, tokens_maximum: parseInt(e.target.value) })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                    </div>

                    <div className="mt-6">
                      <Button
                        onClick={handleTestConnection}
                        disabled={testing || !formData.modele_ia || !formData.cle_api}
                        variant="outline"
                        className="flex items-center gap-2"
                      >
                        <TestTube className="w-4 h-4" />
                        {testing ? 'Test en cours...' : 'Tester la connexion'}
                      </Button>
                    </div>
                  </div>

                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="text-md font-medium text-gray-900 mb-3">
                      Prompt système par défaut
                    </h4>
                    <textarea
                      value={formData.prompt_systeme}
                      onChange={(e) => setFormData({ ...formData, prompt_systeme: e.target.value })}
                      rows={8}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      placeholder="Vous êtes un assistant IA intelligent et utile..."
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      Ce prompt sera utilisé par défaut pour tous les agents. Chaque agent peut avoir son propre prompt personnalisé.
                    </p>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel value="securite">
              <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Paramètres de sécurité
                </h3>
                
                <div className="space-y-6">
                  <div>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-sm font-medium text-gray-700">
                        Activer l'authentification à deux facteurs
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Recommandé pour une sécurité renforcée
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-sm font-medium text-gray-700">
                        Chiffrement des données sensibles
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Les clés API et données sensibles sont chiffrées
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-sm font-medium text-gray-700">
                        Logs détaillés
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Enregistrer tous les accès et actions des utilisateurs
                    </p>
                  </div>
                </div>
              </div>
            </TabPanel>

            <TabPanel value="systeme">
              <div className="bg-white rounded-lg shadow border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Paramètres système
                </h3>
                
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Timeout des requêtes (secondes)
                      </label>
                      <input
                        type="number"
                        min="5"
                        max="300"
                        defaultValue="30"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Limite d'upload (MB)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        defaultValue="25"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Langue par défaut
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="es">Español</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Fuseau horaire
                      </label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option value="Europe/Paris">Europe/Paris</option>
                        <option value="America/New_York">America/New_York</option>
                        <option value="Asia/Tokyo">Asia/Tokyo</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" defaultChecked />
                      <span className="text-sm font-medium text-gray-700">
                        Maintenance automatique
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Effectuer automatiquement les tâches de maintenance (nettoyage des logs, etc.)
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-3" />
                      <span className="text-sm font-medium text-gray-700">
                        Mode debug
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Afficher des informations de débogage détaillées (développement uniquement)
                    </p>
                  </div>
                </div>
              </div>
            </TabPanel>
          </TabPanels>
        </Tabs>

        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-yellow-800">Important</h3>
              <div className="mt-2 text-sm text-yellow-700">
                <p>
                  Les modifications de configuration affecteront tous les agents de la plateforme. 
                  Assurez-vous de tester vos paramètres avant de les sauvegarder.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}