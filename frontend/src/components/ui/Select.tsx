import React from 'react'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  children: React.ReactNode
}

export function Select({ 
  label, 
  error, 
  className = '', 
  children,
  ...props 
}: SelectProps) {
  const baseClasses = 'w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-0 focus:ring-blue-500 transition-colors bg-white dark:bg-gray-800'
  
  const stateClasses = error 
    ? 'border-red-300 text-red-900 focus:border-red-500 dark:border-red-600 dark:text-red-100'
    : 'border-gray-300 text-gray-900 focus:border-blue-500 dark:border-gray-600 dark:text-gray-100'

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {label}
        </label>
      )}
      <select
        className={`${baseClasses} ${stateClasses} ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}