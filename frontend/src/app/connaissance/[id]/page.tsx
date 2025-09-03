'use client'

import * as React from 'react'
import { useParams } from 'next/navigation'
import { Save, FileText, Upload, Database, Edit3 } from 'lucide-react'
import { Layout } from '@/components/layout/Layout'
import { Button } from '@/components/ui/button'
import { LoadingSpinner } from '@/components/ui/loading-spinner'
import { FileUpload } from '@/components/ui/file-upload'
import { Connaissance } from '@/types'
import { apiClient } from '@/lib/api'
import { cn } from '@/lib/utils'

export default function ConnaissanceDetailPage() {
  const params = useParams()
  const connaissanceId = params.id as string

  const [connaissance, setConnaissance] = React.useState<Connaissance | null>(null)
  const [loading, setLoading] = React.useState(true)
  const [saving, setSaving] = React.useState(false)
  const [isEditing, setIsEditing] = React.useState(false)
  const [formData, setFormData] = React.useState({
    nom: '',
    description: '',
    contenu: '',
    fichier_path: '',
    lien_bdd: ''
  })

  React.useEffect(() => {
    if (connaissanceId) {
      fetchConnaissance()
    }
  }, [connaissanceId])

  React.useEffect(() => {
    if (connaissance) {
      setFormData({
        nom: connaissance.nom,
        description: connaissance.description,
        contenu: connaissance.contenu || '',
        fichier_path: connaissance.fichier_path || '',
        lien_bdd: connaissance.lien_bdd || ''
      })
    }
  }, [connaissance])

  const fetchConnaissance = async () => {
    try {
      setLoading(true)
      const response = await apiClient.connaissance.getById(connaissanceId)
      setConnaissance(response.data)
    } catch (error) {
      console.error('Erreur lors du chargement de la connaissance:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    if (!connaissance) return

    try {
      setSaving(true)
      const response = await apiClient.connaissance.update(connaissanceId, formData)
      setConnaissance(response.data)
      setIsEditing(false)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleFileUpload = async (files: File[]) => {
    if (files.length === 0 || !connaissance) return

    try {
      setSaving(true)
      const formData = new FormData()
      formData.append('file', files[0])
      
      const response = await api.post(`/api/connaissances/${connaissanceId}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      setFormData(prev => ({ ...prev, fichier_path: response.data.file_path }))
      setConnaissance(prev => prev ? { ...prev, fichier_path: response.data.file_path } : null)
    } catch (error) {
      console.error('Erreur lors de l\'upload:', error)
    } finally {
      setSaving(false)
    }
  }

  const testDatabaseConnection = async () => {
    if (!formData.lien_bdd) return

    try {
      setSaving(true)
      const response = await api.post('/api/connaissances/test-db-connection', {
        connection_string: formData.lien_bdd
      })
      
      if (response.data.success) {
        alert('Connexion à la base de données réussie!')
      } else {
        alert('Échec de la connexion: ' + response.data.error)
      }
    } catch (error) {
      console.error('Erreur lors du test de connexion:', error)
      alert('Erreur lors du test de connexion')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <LoadingSpinner size="lg" text="Chargement de la connaissance..." />
        </div>
      </Layout>
    )
  }

  if (!connaissance) {
    return (
      <Layout>
        <div className="h-full flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Connaissance non trouvée
            </h2>
            <p className="text-gray-600">
              La connaissance que vous recherchez n'existe pas ou n'est plus disponible.
            </p>
          </div>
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
              {connaissance.type === 'Texte' && <FileText className="w-6 h-6 text-blue-600" />}
              {connaissance.type === 'Fichier' && <Upload className="w-6 h-6 text-blue-600" />}
              {connaissance.type === 'Lien base de données' && <Database className="w-6 h-6 text-blue-600" />}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{connaissance.nom}</h1>
              <p className="text-gray-600">Type: {connaissance.type}</p>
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
                      nom: connaissance.nom,
                      description: connaissance.description,
                      contenu: connaissance.contenu || '',
                      fichier_path: connaissance.fichier_path || '',
                      lien_bdd: connaissance.lien_bdd || ''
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
                  {connaissance.nom}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              {isEditing ? (
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              ) : (
                <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                  {connaissance.description}
                </div>
              )}
            </div>

            {connaissance.type === 'Texte' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contenu
                </label>
                {isEditing ? (
                  <textarea
                    value={formData.contenu}
                    onChange={(e) => setFormData({ ...formData, contenu: e.target.value })}
                    rows={10}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                    placeholder="Saisissez le contenu de la connaissance..."
                  />
                ) : (
                  <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md min-h-[200px] whitespace-pre-wrap font-mono text-sm">
                    {connaissance.contenu || 'Aucun contenu'}
                  </div>
                )}
              </div>
            )}

            {connaissance.type === 'Fichier' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fichier
                </label>
                {isEditing ? (
                  <div className="space-y-4">
                    {connaissance.fichier_path && (
                      <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <FileText className="w-5 h-5 text-green-600" />
                        <span className="text-sm text-green-800">
                          Fichier actuel: {connaissance.fichier_path.split('/').pop()}
                        </span>
                      </div>
                    )}
                    <FileUpload
                      onFilesSelected={handleFileUpload}
                      accept=".pdf,.doc,.docx,.txt,.csv,.xlsx"
                      multiple={false}
                      maxSize={50}
                      placeholder="Glissez-déposez un nouveau fichier ou cliquez pour sélectionner"
                    />
                  </div>
                ) : (
                  <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                    {connaissance.fichier_path ? (
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-600" />
                        <span>{connaissance.fichier_path.split('/').pop()}</span>
                      </div>
                    ) : (
                      'Aucun fichier uploadé'
                    )}
                  </div>
                )}
              </div>
            )}

            {connaissance.type === 'Lien base de données' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chaîne de connexion
                </label>
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={formData.lien_bdd}
                      onChange={(e) => setFormData({ ...formData, lien_bdd: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                      placeholder="postgresql://user:password@host:port/database"
                    />
                    {formData.lien_bdd && (
                      <Button
                        onClick={testDatabaseConnection}
                        variant="outline"
                        disabled={saving}
                        className="flex items-center gap-2"
                      >
                        <Database className="w-4 h-4" />
                        Tester la connexion
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md font-mono text-sm">
                    {connaissance.lien_bdd || 'Aucune connexion configurée'}
                  </div>
                )}
              </div>
            )}

            <div className="border-t border-gray-200 pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Informations</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Créé par:</span>
                  <span className="ml-2 font-medium">{connaissance.createur}</span>
                </div>
                <div>
                  <span className="text-gray-600">Date de création:</span>
                  <span className="ml-2 font-medium">
                    {new Date(connaissance.date_creation).toLocaleDateString('fr-FR')}
                  </span>
                </div>
                <div>
                  <span className="text-gray-600">Dernière modification par:</span>
                  <span className="ml-2 font-medium">{connaissance.derniere_modification_par}</span>
                </div>
                <div>
                  <span className="text-gray-600">Dernière modification:</span>
                  <span className="ml-2 font-medium">
                    {new Date(connaissance.date_derniere_modification).toLocaleDateString('fr-FR')}
                  </span>
                </div>
              </div>
              
              <div className="mt-4">
                <span className="text-gray-600 text-sm">Membres:</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {connaissance.membres.map((membre, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {membre}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}