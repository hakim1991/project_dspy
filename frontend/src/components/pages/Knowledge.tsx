'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { Select } from '@/components/ui/Select'
import { Brain, Plus, Search, File, Link, Database, Tag, Folder, Trash2, Edit } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'
import { knowledgeApi, KnowledgeItem } from '@/lib/api'

interface CreateKnowledgeForm {
  title: string
  content: string
  category: string
  tags: string[]
  tagInput: string
  source: 'manual' | 'file' | 'url' | 'api'
  fileContent?: string
  url?: string
}

export default function Knowledge() {
  const { state } = useApp()
  const { t } = useTranslation(state.config.language)
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [stats, setStats] = useState<any>(null)

  const [formData, setFormData] = useState<CreateKnowledgeForm>({
    title: '',
    content: '',
    category: '',
    tags: [],
    tagInput: '',
    source: 'manual'
  })

  useEffect(() => {
    loadKnowledge()
    loadCategories()
    loadTags()
    loadStats()
  }, [])

  const loadKnowledge = async (query?: string, category?: string) => {
    try {
      const response = await knowledgeApi.search(query, category, [], 50)
      setKnowledge(response.results)
    } catch (error) {
      console.error('Erreur lors du chargement des connaissances:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    try {
      const response = await knowledgeApi.getCategories()
      setCategories(response.categories)
    } catch (error) {
      console.error('Erreur lors du chargement des catégories:', error)
    }
  }

  const loadTags = async () => {
    try {
      const response = await knowledgeApi.getTags()
      setTags(response.tags)
    } catch (error) {
      console.error('Erreur lors du chargement des tags:', error)
    }
  }

  const loadStats = async () => {
    try {
      const response = await knowledgeApi.getStatistics()
      setStats(response)
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await knowledgeApi.create({
        title: formData.title,
        content: formData.content,
        category: formData.category,
        tags: formData.tags
      })

      await loadKnowledge()
      await loadCategories()
      await loadTags()
      await loadStats()
      
      setShowCreateForm(false)
      resetForm()
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await loadKnowledge(searchQuery, selectedCategory)
    setLoading(false)
  }

  const handleImportTestData = async () => {
    setLoading(true)
    try {
      await knowledgeApi.importTestData()
      await loadKnowledge()
      await loadCategories()
      await loadTags()
      await loadStats()
    } catch (error) {
      console.error('Erreur lors de l\'import:', error)
    } finally {
      setLoading(false)
    }
  }

  const addTag = () => {
    if (formData.tagInput && !formData.tags.includes(formData.tagInput)) {
      setFormData({
        ...formData,
        tags: [...formData.tags, formData.tagInput],
        tagInput: ''
      })
    }
  }

  const removeTag = (tagToRemove: string) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToRemove)
    })
  }

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      category: '',
      tags: [],
      tagInput: '',
      source: 'manual'
    })
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setFormData({
          ...formData,
          content,
          title: formData.title || file.name
        })
      }
      reader.readAsText(file)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Brain className="h-8 w-8 mr-3 text-purple-600" />
            {t('knowledge')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Gérez la base de connaissances de vos agents IA
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            onClick={handleImportTestData}
            disabled={loading}
          >
            <Database className="h-4 w-4 mr-2" />
            Importer données test
          </Button>
          <Button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>{t('addKnowledge')}</span>
          </Button>
        </div>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-purple-600">
                    {stats.total_items}
                  </p>
                  <p className="text-sm text-gray-500">Total éléments</p>
                </div>
                <Brain className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-blue-600">
                    {stats.categories_count}
                  </p>
                  <p className="text-sm text-gray-500">Catégories</p>
                </div>
                <Folder className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">
                    {stats.tags_count}
                  </p>
                  <p className="text-sm text-gray-500">Tags</p>
                </div>
                <Tag className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-orange-600">
                    {stats.sources_stats?.manual || 0}
                  </p>
                  <p className="text-sm text-gray-500">Manuelles</p>
                </div>
                <File className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="flex space-x-4">
            <div className="flex-1">
              <Input
                placeholder={t('searchKnowledge')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-48"
            >
              <option value="">Toutes catégories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </Select>
            <Button type="submit" disabled={loading}>
              <Search className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Create Form */}
      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Ajouter une nouvelle connaissance</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Source Selection */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Type de source
                </label>
                <div className="grid grid-cols-4 gap-2">
                  <Button
                    type="button"
                    variant={formData.source === 'manual' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setFormData({...formData, source: 'manual'})}
                  >
                    <File className="h-4 w-4 mr-1" />
                    Manuel
                  </Button>
                  <Button
                    type="button"
                    variant={formData.source === 'file' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setFormData({...formData, source: 'file'})}
                  >
                    <File className="h-4 w-4 mr-1" />
                    Fichier
                  </Button>
                  <Button
                    type="button"
                    variant={formData.source === 'url' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setFormData({...formData, source: 'url'})}
                  >
                    <Link className="h-4 w-4 mr-1" />
                    URL
                  </Button>
                  <Button
                    type="button"
                    variant={formData.source === 'api' ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setFormData({...formData, source: 'api'})}
                  >
                    <Database className="h-4 w-4 mr-1" />
                    API
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('title')} *
                  </label>
                  <Input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="Titre de la connaissance"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('category')} *
                  </label>
                  <Input
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    placeholder="Catégorie"
                    list="categories"
                  />
                  <datalist id="categories">
                    {categories.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              {/* Content based on source type */}
              {formData.source === 'manual' && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    {t('content')} *
                  </label>
                  <Textarea
                    required
                    value={formData.content}
                    onChange={(e) => setFormData({...formData, content: e.target.value})}
                    placeholder="Contenu de la connaissance..."
                    rows={6}
                  />
                </div>
              )}

              {formData.source === 'file' && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Fichier texte *
                  </label>
                  <Input
                    type="file"
                    accept=".txt,.md,.json"
                    onChange={handleFileUpload}
                    required
                  />
                  {formData.content && (
                    <Textarea
                      value={formData.content}
                      onChange={(e) => setFormData({...formData, content: e.target.value})}
                      rows={4}
                      className="mt-2"
                      placeholder="Contenu du fichier..."
                    />
                  )}
                </div>
              )}

              {formData.source === 'url' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      URL *
                    </label>
                    <Input
                      required
                      type="url"
                      value={formData.url}
                      onChange={(e) => setFormData({...formData, url: e.target.value})}
                      placeholder="https://example.com/page"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Résumé du contenu *
                    </label>
                    <Textarea
                      required
                      value={formData.content}
                      onChange={(e) => setFormData({...formData, content: e.target.value})}
                      placeholder="Résumez le contenu de cette URL..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {formData.source === 'api' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Point de terminaison API *
                    </label>
                    <Input
                      required
                      value={formData.url}
                      onChange={(e) => setFormData({...formData, url: e.target.value})}
                      placeholder="https://api.example.com/data"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Description des données *
                    </label>
                    <Textarea
                      required
                      value={formData.content}
                      onChange={(e) => setFormData({...formData, content: e.target.value})}
                      placeholder="Décrivez les données disponibles via cette API..."
                      rows={4}
                    />
                  </div>
                </div>
              )}

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  {t('tags')}
                </label>
                <div className="flex space-x-2 mb-2">
                  <Input
                    value={formData.tagInput}
                    onChange={(e) => setFormData({...formData, tagInput: e.target.value})}
                    placeholder="Ajouter un tag"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                  />
                  <Button type="button" onClick={addTag}>
                    <Tag className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-100 text-xs rounded-full cursor-pointer hover:bg-blue-200"
                      onClick={() => removeTag(tag)}
                    >
                      {tag} ×
                    </span>
                  ))}
                </div>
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
                  {loading ? 'Création...' : t('create')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Knowledge List */}
      {loading && !showCreateForm ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          <span className="ml-3 text-gray-600 dark:text-gray-400">{t('loading')}</span>
        </div>
      ) : (
        <div className="space-y-4">
          {knowledge.length === 0 ? (
            <div className="text-center py-12">
              <Brain className="h-16 w-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Aucune connaissance trouvée
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Créez votre première connaissance ou importez les données de test.
              </p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une connaissance
              </Button>
            </div>
          ) : (
            knowledge.map(item => (
              <Card key={item.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                        {item.title}
                      </h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center">
                          <Folder className="h-4 w-4 mr-1" />
                          {item.category}
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          item.source === 'manual' 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-blue-100 text-blue-700'
                        }`}>
                          {item.source}
                        </div>
                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                    {item.content.substring(0, 200)}...
                  </p>

                  {item.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {item.tags.map(tag => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 text-xs rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}