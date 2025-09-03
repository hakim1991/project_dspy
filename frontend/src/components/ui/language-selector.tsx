'use client'

import { useState, useEffect } from 'react'
import { i18n, Language } from '@/lib/i18n'
import { GlobeAltIcon } from '@heroicons/react/24/outline'

export function LanguageSelector() {
  const [currentLang, setCurrentLang] = useState<Language>('fr')
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setCurrentLang(i18n.getLanguage())
  }, [])

  const handleLanguageChange = (lang: Language) => {
    i18n.setLanguage(lang)
    setCurrentLang(lang)
    setIsOpen(false)
    // Force re-render by reloading the page
    window.location.reload()
  }

  const languages = i18n.getAvailableLanguages()

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
      >
        <GlobeAltIcon className="w-4 h-4 mr-2" />
        {languages.find(l => l.code === currentLang)?.name}
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          {languages.map((language) => (
            <button
              key={language.code}
              onClick={() => handleLanguageChange(language.code)}
              className={`block w-full text-left px-4 py-2 text-sm transition-colors first:rounded-t-lg last:rounded-b-lg ${
                currentLang === language.code
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {language.name}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}