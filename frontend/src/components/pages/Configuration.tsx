'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Settings, Save, Eye, EyeOff, Palette, Globe, Clock, Key, Brain } from 'lucide-react'
import { useApp } from '@/lib/contexts/AppContext'
import { useTranslation } from '@/lib/i18n'

export default function Configuration() {
  const { state, updateConfig, saveConfig } = useApp()
  const { t } = useTranslation(state.config.language)
  const [saving, setSaving] = useState(false)
  const [showApiKey, setShowApiKey] = useState(false)
  const [localConfig, setLocalConfig] = useState(state.config)
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    setLocalConfig(state.config)
  }, [state.config])

  useEffect(() => {
    const configChanged = JSON.stringify(localConfig) !== JSON.stringify(state.config)
    setHasChanges(configChanged)
  }, [localConfig, state.config])

  const handleSave = async () => {
    setSaving(true)
    try {
      updateConfig(localConfig)
      await saveConfig()
      setHasChanges(false)
      // Afficher un message de succès (pourrait être implémenté avec un système de notifications)
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setLocalConfig(state.config)
    setHasChanges(false)
  }

  const timezones = [
    'UTC',
    'Europe/Paris',
    // 'Europe/London',
    // 'America/New_York',
    // 'America/Los_Angeles',
    // 'America/Toronto',
    // 'America/Mexico_City',
    // 'America/Sao_Paulo',
    // 'Asia/Tokyo',
    // 'Asia/Shanghai',
    // 'Asia/Kolkata',
    // 'Australia/Sydney',
    // 'Pacific/Auckland'
  ]

  const aiModels = [
    'gpt-4',
    'gpt-4-turbo',
    'gpt-3.5-turbo',
    'claude-3-sonnet',
    'claude-3-haiku',
    'gemini-pro',
    'llama-2-70b',
    'mistral-large',
    'anthropic/claude-sonnet-4-20250514'
  ]

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center">
            <Settings className="h-8 w-8 mr-3 text-gray-600" />
            {t('configuration')}
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            {state.config.language === 'fr' 
              ? 'Configurez votre environnement DSPy Agent Manager'
              : 'Configure your DSPy Agent Manager environment'
            }
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={handleReset}
            >
              {t('cancel')}
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? t('saving') : t('save')}
            </Button>
          </div>
        )}
      </div>

      {/* AI Model Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="h-5 w-5 mr-2 text-purple-600" />
            {t('aiConfiguration')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('aiModel')} *
              </label>
              <Select
                value={localConfig.apiModel}
                onChange={(e) => setLocalConfig({...localConfig, apiModel: e.target.value})}
              >
                {aiModels.map(model => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                {state.config.language === 'fr' 
                  ? 'Modèle IA utilisé pour tous les agents'
                  : 'AI model used for all agents'
                }
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('apiKey')} *
              </label>
              <div className="relative">
                <Input
                  type={showApiKey ? 'text' : 'password'}
                  value={localConfig.apiKey}
                  onChange={(e) => setLocalConfig({...localConfig, apiKey: e.target.value})}
                  placeholder="sk-..."
                  className="pr-10"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="absolute right-1 top-1 h-8 w-8 p-0"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {state.config.language === 'fr' 
                  ? 'Clé API pour votre modèle IA sélectionné'
                  : 'API key for your selected AI model'
                }
              </p>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Key className="h-5 w-5 text-yellow-600 dark:text-yellow-400 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                  {t('apiKeySecurity')}
                </h4>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                  {t('apiKeySecurityMessage')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Appearance Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="h-5 w-5 mr-2 text-blue-600" />
            {t('appearance')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('theme')}
              </label>
              <Select
                value={localConfig.theme}
                onChange={(e) => setLocalConfig({...localConfig, theme: e.target.value as 'light' | 'dark'})}
              >
                <option value="light">{t('light')}</option>
                <option value="dark">{t('dark')}</option>
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                {state.config.language === 'fr' 
                  ? 'Choisissez entre le thème clair ou sombre'
                  : 'Choose between light or dark theme'
                }
              </p>
            </div>

            {/* Theme Preview */}
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('themePreview')}
              </label>
              <div className={`p-4 rounded-lg border-2 transition-colors ${
                localConfig.theme === 'dark' 
                  ? 'bg-gray-900 border-gray-700' 
                  : 'bg-white border-gray-200'
              }`}>
                <div className={`text-sm font-medium mb-2 ${
                  localConfig.theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  Exemple d'interface
                </div>
                <div className={`text-xs ${
                  localConfig.theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Ceci est un aperçu du thème sélectionné
                </div>
                <div className="mt-3 flex space-x-2">
                  <div className={`h-2 w-8 rounded ${
                    localConfig.theme === 'dark' ? 'bg-blue-500' : 'bg-blue-600'
                  }`}></div>
                  <div className={`h-2 w-6 rounded ${
                    localConfig.theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
                  }`}></div>
                  <div className={`h-2 w-4 rounded ${
                    localConfig.theme === 'dark' ? 'bg-gray-700' : 'bg-gray-200'
                  }`}></div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Localization Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2 text-green-600" />
            {t('localization')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                {t('language')}
              </label>
              <Select
                value={localConfig.language}
                onChange={(e) => setLocalConfig({...localConfig, language: e.target.value as 'fr' | 'en'})}
              >
                <option value="fr">Français</option>
                <option value="en">English</option>
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                {state.config.language === 'fr' 
                  ? 'Langue de l\'interface utilisateur'
                  : 'User interface language'
                }
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                {t('timezone')}
              </label>
              <Select
                value={localConfig.timezone}
                onChange={(e) => setLocalConfig({...localConfig, timezone: e.target.value})}
              >
                {timezones.map(tz => (
                  <option key={tz} value={tz}>
                    {tz} ({new Date().toLocaleTimeString('fr-FR', { timeZone: tz, timeStyle: 'short' })})
                  </option>
                ))}
              </Select>
              <p className="text-xs text-gray-500 mt-1">
                {state.config.language === 'fr' 
                  ? 'Fuseau horaire pour l\'affichage des dates et heures'
                  : 'Timezone for date and time display'
                }
              </p>
            </div>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-start space-x-3">
              <Clock className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  {t('currentTime')}
                </h4>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  {new Date().toLocaleString(localConfig.language === 'fr' ? 'fr-FR' : 'en-US', {
                    timeZone: localConfig.timezone,
                    dateStyle: 'full',
                    timeStyle: 'long'
                  })}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Settings className="h-5 w-5 mr-2 text-gray-600" />
            {t('systemInformation')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Version:</span>
                <span className="font-mono">v1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Backend:</span>
                <span className="font-mono">FastAPI</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Frontend:</span>
                <span className="font-mono">Next.js</span>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Base de données:</span>
                <span className="font-mono">MongoDB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Framework IA:</span>
                <span className="font-mono">DSPy</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Dernière mise à jour:</span>
                <span className="font-mono">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {hasChanges && (
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-900/20 dark:border-orange-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="h-2 w-2 bg-orange-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium text-orange-800 dark:text-orange-200">
                  {t('unsavedChanges')}
                </span>
              </div>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleReset}
                >
                  {t('cancelChanges')}
                </Button>
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={saving}
                >
                  <Save className="h-4 w-4 mr-1" />
                  {saving ? t('saving') : t('save')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success Message */}
      {!hasChanges && !saving && (
        <div className="text-center py-8">
          <div className="inline-flex items-center space-x-2 text-green-600 dark:text-green-400">
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium">{t('configurationUpToDate')}</span>
          </div>
        </div>
      )}
    </div>
  )
}