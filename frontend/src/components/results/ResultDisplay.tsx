'use client'

import * as React from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { ChatResult } from '@/types'
import { cn } from '@/lib/utils'

interface ResultDisplayProps {
  results: ChatResult[]
  className?: string
}

export function ResultDisplay({ results, className }: ResultDisplayProps) {
  const [expandedItems, setExpandedItems] = React.useState<Set<number>>(new Set())

  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedItems)
    if (newExpanded.has(index)) {
      newExpanded.delete(index)
    } else {
      newExpanded.add(index)
    }
    setExpandedItems(newExpanded)
  }

  if (results.length === 0) {
    return (
      <div className={cn('h-full flex items-center justify-center p-8', className)}>
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Aucun résultat
          </h3>
          <p className="text-sm text-gray-600">
            Les résultats de vos discussions apparaîtront ici
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-4 p-4', className)}>
      {results.map((result, index) => {
        const isExpanded = expandedItems.has(index)
        
        return (
          <div key={index} className="bg-white border border-gray-200 rounded-lg">
            <button
              onClick={() => toggleExpanded(index)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <ResultIcon type={result.type} />
                <div className="text-left">
                  <h3 className="text-sm font-medium text-gray-900">
                    {result.title || getResultTitle(result.type)}
                  </h3>
                  <p className="text-xs text-gray-500">
                    {getResultDescription(result.type)}
                  </p>
                </div>
              </div>
              {isExpanded ? (
                <ChevronDown className="w-5 h-5 text-gray-400" />
              ) : (
                <ChevronRight className="w-5 h-5 text-gray-400" />
              )}
            </button>
            
            {isExpanded && (
              <div className="border-t border-gray-200 p-4">
                <ResultContent result={result} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function ResultIcon({ type }: { type: ChatResult['type'] }) {
  const className = "w-5 h-5"
  
  switch (type) {
    case 'chart':
      return (
        <svg className={cn(className, "text-blue-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    case 'table':
      return (
        <svg className={cn(className, "text-green-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      )
    case 'file':
      return (
        <svg className={cn(className, "text-purple-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )
    case 'url':
      return (
        <svg className={cn(className, "text-orange-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
        </svg>
      )
    case 'action':
      return (
        <svg className={cn(className, "text-red-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      )
    case 'plan':
      return (
        <svg className={cn(className, "text-indigo-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      )
    default:
      return (
        <svg className={cn(className, "text-gray-500")} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      )
  }
}

function getResultTitle(type: ChatResult['type']): string {
  switch (type) {
    case 'chart':
      return 'Graphique'
    case 'table':
      return 'Tableau'
    case 'file':
      return 'Fichier'
    case 'url':
      return 'Lien'
    case 'action':
      return 'Action'
    case 'plan':
      return 'Plan d\'exécution'
    default:
      return 'Résultat'
  }
}

function getResultDescription(type: ChatResult['type']): string {
  switch (type) {
    case 'chart':
      return 'Visualisation graphique des données'
    case 'table':
      return 'Données structurées sous forme de tableau'
    case 'file':
      return 'Fichier généré ou traité'
    case 'url':
      return 'Lien vers une ressource externe'
    case 'action':
      return 'Action exécutée par l\'agent'
    case 'plan':
      return 'Plan d\'exécution détaillé'
    default:
      return 'Résultat de traitement'
  }
}

function ResultContent({ result }: { result: ChatResult }) {
  switch (result.type) {
    case 'text':
      return <div className="prose prose-sm max-w-none">{result.content}</div>
    
    case 'table':
      if (Array.isArray(result.content) && result.content.length > 0) {
        const headers = Object.keys(result.content[0])
        return (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  {headers.map((header) => (
                    <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {result.content.map((row: any, index: number) => (
                  <tr key={index}>
                    {headers.map((header) => (
                      <td key={header} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {row[header]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      }
      return <div className="text-gray-500">Données de tableau invalides</div>
    
    case 'file':
      return (
        <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-gray-900">{result.content.name || 'Fichier'}</p>
            <p className="text-xs text-gray-500">{result.content.size || 'Taille inconnue'}</p>
          </div>
        </div>
      )
    
    case 'url':
      return (
        <a
          href={result.content}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 underline"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
          <span>{result.content}</span>
        </a>
      )
    
    case 'plan':
      if (Array.isArray(result.content)) {
        return (
          <div className="space-y-3">
            {result.content.map((step: any, index: number) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-800 rounded-full flex items-center justify-center text-xs font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{step.title || `Étape ${index + 1}`}</p>
                  <p className="text-xs text-gray-600">{step.description}</p>
                  {step.status && (
                    <span className={cn(
                      'inline-block px-2 py-1 text-xs rounded-full mt-1',
                      step.status === 'completed' ? 'bg-green-100 text-green-800' :
                      step.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    )}>
                      {step.status === 'completed' ? 'Terminé' :
                       step.status === 'in_progress' ? 'En cours' :
                       'En attente'}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )
      }
      return <div className="text-gray-500">Plan d'exécution invalide</div>
    
    default:
      return <div className="text-gray-500">Type de résultat non supporté</div>
  }
}