'use client'

import { useState, useEffect } from 'react'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Textarea } from './ui/Textarea'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { Brain, Search, Plus, Database, Tag, Folder } from 'lucide-react'
import { knowledgeApi, KnowledgeItem } from '@/lib/api'

interface KnowledgePanelProps {
  className?: string
}

export function KnowledgePanel({ className }: KnowledgePanelProps) {
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [tags, setTags] = useState<string[]>([])
  const [stats, setStats] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [createForm, setCreateForm] = useState({
    title: '',
    content: '',
    category: '',
    tags: [] as string[],
    tagInput: ''
  })
  const [loading, setLoading] = useState(false)

  // Charger les données initiales
  useEffect(() => {
    loadKnowledge()
    loadCategories()
    loadTags()
    loadStats()
  }, [])

  const loadKnowledge = async (query?: string, category?: string) => {
    try {
      const response = await knowledgeApi.search(query, category, [], 20)
      setKnowledge(response.results)
    } catch (error) {
      console.error('Erreur lors du chargement des connaissances:', error)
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

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await loadKnowledge(searchQuery, selectedCategory)
    setLoading(false)
  }

  const handleCreateKnowledge = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      await knowledgeApi.create({
        title: createForm.title,
        content: createForm.content,
        category: createForm.category,
        tags: createForm.tags
      })

      // Réinitialiser le formulaire
      setCreateForm({
        title: '',
        content: '',
        category: '',
        tags: [],
        tagInput: ''
      })
      setShowCreateForm(false)

      // Recharger les données
      await loadKnowledge()
      await loadCategories()
      await loadTags()
      await loadStats()
    } catch (error) {
      console.error('Erreur lors de la création:', error)
    } finally {
      setLoading(false)
    }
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
    if (createForm.tagInput && !createForm.tags.includes(createForm.tagInput)) {
      setCreateForm({
        ...createForm,
        tags: [...createForm.tags, createForm.tagInput],
        tagInput: ''
      })
    }
  }

  const removeTag = (tagToRemove: string) => {
    setCreateForm({
      ...createForm,
      tags: createForm.tags.filter(tag => tag !== tagToRemove)
    })
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-5 w-5 text-purple-500" />
            <CardTitle>Base de Connaissances</CardTitle>
          </div>
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={handleImportTestData}
              disabled={loading}
            >
              <Database className="h-4 w-4 mr-1" />
              Import test
            </Button>
            <Button
              size="sm"
              onClick={() => setShowCreateForm(!showCreateForm)}
            >
              <Plus className="h-4 w-4 mr-1" />
              Ajouter
            </Button>
          </div>
        </div>

        {/* Statistiques */}
        {stats && (
          <div className="grid grid-cols-3 gap-4 mt-4 p-3 bg-gray-50 rounded-lg">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{stats.total_items}</div>
              <div className="text-xs text-gray-500">Éléments</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.categories_count}</div>
              <div className="text-xs text-gray-500">Catégories</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{stats.tags_count}</div>
              <div className="text-xs text-gray-500">Tags</div>
            </div>
          </div>
        )}
      </CardHeader>

      <CardContent>
        {/* Recherche */}
        <form onSubmit={handleSearch} className="space-y-3 mb-6">
          <div className="flex space-x-2">
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher dans la base de connaissances..."
              className="flex-1"
            />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm"
            >
              <option value="">Toutes catégories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Button type="submit" disabled={loading}>
              <Search className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* Formulaire de création */}
        {showCreateForm && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">Créer un élément de connaissance</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateKnowledge} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    required
                    value={createForm.title}
                    onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                    placeholder="Titre"
                  />
                  <Input
                    required
                    value={createForm.category}
                    onChange={(e) => setCreateForm({...createForm, category: e.target.value})}
                    placeholder="Catégorie"
                    list="categories"
                  />
                  <datalist id="categories">
                    {categories.map(cat => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <Textarea
                  required
                  value={createForm.content}
                  onChange={(e) => setCreateForm({...createForm, content: e.target.value})}
                  placeholder="Contenu de la connaissance..."
                  rows={4}
                />

                <div>
                  <div className="flex space-x-2 mb-2">
                    <Input
                      value={createForm.tagInput}
                      onChange={(e) => setCreateForm({...createForm, tagInput: e.target.value})}
                      placeholder="Ajouter un tag"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                    />
                    <Button type="button" onClick={addTag}>
                      <Tag className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {createForm.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full cursor-pointer hover:bg-blue-200"
                        onClick={() => removeTag(tag)}
                      >
                        {tag} ×
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowCreateForm(false)}
                  >
                    Annuler
                  </Button>
                  <Button type="submit" disabled={loading}>
                    Créer
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Liste des connaissances */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {knowledge.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Brain className="h-12 w-12 mx-auto mb-2 text-gray-300" />
              <p>Aucune connaissance trouvée</p>
              <p className="text-xs">Créez votre première connaissance ou importez les données de test</p>
            </div>
          ) : (
            knowledge.map(item => (
              <Card key={item.id} className="p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold text-sm">{item.title}</h4>
                  <div className="flex items-center space-x-1">
                    <Folder className="h-3 w-3 text-gray-400" />
                    <span className="text-xs text-gray-500">{item.category}</span>
                  </div>
                </div>
                
                <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                  {item.content.substring(0, 150)}...
                </p>
                
                <div className="flex flex-wrap gap-1 mb-2">
                  {item.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    item.source === 'manual' 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {item.source}
                  </span>
                </div>
              </Card>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}