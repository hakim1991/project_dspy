'use client'

import { useState, useEffect } from 'react'
import { Layout } from '@/components/layout/Layout'
import { useAuthStore } from '@/stores/auth'
import { Button } from '@/components/ui/button'
import { apiClient } from '@/lib/api'
import { i18n } from '@/lib/i18n'
import { User } from '@/types'
import {
  UserIcon,
  PencilIcon,
  KeyIcon
} from '@heroicons/react/24/outline'

export default function ProfilsPage() {
  const { user, setUser } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    nom_complet: user?.nom_complet || '',
    email: user?.email || ''
  })
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  useEffect(() => {
    if (user) {
      setFormData({
        nom_complet: user.nom_complet || '',
        email: user.email || ''
      })
    }
  }, [user])

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setIsLoading(true)
      const response = await apiClient.auth.updateProfile(formData)
      setUser(response.data)
      setIsEditing(false)
    } catch (error) {
      console.error('Erreur lors de la mise à jour du profil:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwordData.new_password !== passwordData.confirm_password) {
      alert('Les nouveaux mots de passe ne correspondent pas')
      return
    }
    
    try {
      setIsLoading(true)
      await apiClient.auth.changePassword({
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      })
      setPasswordData({
        current_password: '',
        new_password: '',
        confirm_password: ''
      })
      setIsChangingPassword(false)
      alert('Mot de passe modifié avec succès')
    } catch (error) {
      console.error('Erreur lors du changement de mot de passe:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!user) return null

  return (
    <Layout>
      <div className="p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Mon {i18n.t('profile')}
            </h1>
            <p className="text-gray-600">
              Gérez vos informations personnelles et paramètres de sécurité
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Carte de profil */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-center">
                  <div className="mx-auto w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center mb-4">
                    <UserIcon className="w-10 h-10 text-gray-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900">
                    {user.nom_complet || user.email}
                  </h3>
                  <p className="text-sm text-gray-600 capitalize">
                    {user.role}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {user.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Informations du profil */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      {i18n.t('personal-information')}
                    </h3>
                    {!isEditing && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                      >
                        <PencilIcon className="w-4 h-4 mr-2" />
                        {i18n.t('edit')}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  {isEditing ? (
                    <form onSubmit={handleProfileUpdate} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {i18n.t('full-name')}
                        </label>
                        <input
                          type="text"
                          value={formData.nom_complet}
                          onChange={(e) => setFormData({ ...formData, nom_complet: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {i18n.t('email')}
                        </label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="flex space-x-3">
                        <Button type="submit" disabled={isLoading}>
                          {isLoading ? i18n.t('loading') : i18n.t('save')}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsEditing(false)
                            setFormData({
                              nom_complet: user?.nom_complet || '',
                              email: user?.email || ''
                            })
                          }}
                        >
                          {i18n.t('cancel')}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {i18n.t('full-name')}
                        </label>
                        <p className="mt-1 text-gray-900">
                          {user.nom_complet || i18n.t('not-specified')}
                        </p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {i18n.t('email')}
                        </label>
                        <p className="mt-1 text-gray-900">{user.email}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">
                          {i18n.t('role')}
                        </label>
                        <p className="mt-1 text-gray-900 capitalize">{user.role}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Changement de mot de passe */}
              <div className="bg-white rounded-lg shadow mt-6">
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      {i18n.t('security')}
                    </h3>
                    {!isChangingPassword && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsChangingPassword(true)}
                      >
                        <KeyIcon className="w-4 h-4 mr-2" />
                        {i18n.t('change-password')}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  {isChangingPassword ? (
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {i18n.t('current-password')}
                        </label>
                        <input
                          type="password"
                          value={passwordData.current_password}
                          onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {i18n.t('new-password')}
                        </label>
                        <input
                          type="password"
                          value={passwordData.new_password}
                          onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {i18n.t('confirm-password')}
                        </label>
                        <input
                          type="password"
                          value={passwordData.confirm_password}
                          onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                          required
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </div>
                      <div className="flex space-x-3">
                        <Button type="submit" disabled={isLoading}>
                          {isLoading ? i18n.t('loading') : i18n.t('change-password')}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setIsChangingPassword(false)
                            setPasswordData({
                              current_password: '',
                              new_password: '',
                              confirm_password: ''
                            })
                          }}
                        >
                          {i18n.t('cancel')}
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div>
                      <p className="text-sm text-gray-600">
                        Changez votre mot de passe pour maintenir la sécurité de votre compte.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}