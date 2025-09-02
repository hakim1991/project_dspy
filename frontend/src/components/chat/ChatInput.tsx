'use client'

import * as React from 'react'
import { Send, Paperclip } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FileUpload } from '@/components/ui/file-upload'
import { Modal } from '@/components/ui/modal'

interface ChatInputProps {
  onSendMessage: (message: string, files?: File[]) => void
  disabled?: boolean
  placeholder?: string
}

export function ChatInput({
  onSendMessage,
  disabled = false,
  placeholder = "Tapez votre message..."
}: ChatInputProps) {
  const [message, setMessage] = React.useState('')
  const [files, setFiles] = React.useState<File[]>([])
  const [showFileModal, setShowFileModal] = React.useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!message.trim() && files.length === 0) return

    onSendMessage(message.trim(), files.length > 0 ? files : undefined)
    setMessage('')
    setFiles([])
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as any)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="border-t border-gray-200 p-4">
        {files.length > 0 && (
          <div className="mb-3 p-2 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              {files.length} fichier(s) joint(s)
            </p>
            <div className="flex flex-wrap gap-1">
              {files.map((file, index) => (
                <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                  {file.name}
                </span>
              ))}
            </div>
          </div>
        )}
        
        <div className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setShowFileModal(true)}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            disabled={disabled}
          >
            <Paperclip className="w-5 h-5" />
          </button>
          
          <div className="flex-1">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              style={{ minHeight: '40px', maxHeight: '120px' }}
            />
          </div>
          
          <Button
            type="submit"
            disabled={disabled || (!message.trim() && files.length === 0)}
            className="px-3 py-2"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>

      <Modal
        isOpen={showFileModal}
        onClose={() => setShowFileModal(false)}
        title="Joindre des fichiers"
        size="lg"
      >
        <FileUpload
          onFilesSelected={(newFiles) => {
            setFiles(newFiles)
            setShowFileModal(false)
          }}
          multiple={true}
          maxSize={25}
          accept=".pdf,.doc,.docx,.txt,.csv,.xlsx,.png,.jpg,.jpeg"
          placeholder="Glissez-déposez vos fichiers ici ou cliquez pour sélectionner"
        />
      </Modal>
    </>
  )
}