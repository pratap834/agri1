/**
 * Equipment Image Upload Component
 * 
 * A reusable React component for uploading equipment photos to Cloudinary.
 * Includes drag-and-drop, preview, and progress tracking.
 * 
 * Usage:
 * <EquipmentImageUpload
 *   onUploadComplete={(url) => setImageUrl(url)}
 *   onUploadError={(error) => console.error(error)}
 * />
 */

'use client'

import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { uploadToCloudinary, createPreviewUrl, validateImageFile, UploadProgress } from '@/lib/cloudinary'

interface EquipmentImageUploadProps {
  onUploadComplete: (url: string, publicId: string) => void
  onUploadError?: (error: string) => void
  existingImageUrl?: string
  disabled?: boolean
  className?: string
}

export default function EquipmentImageUpload({
  onUploadComplete,
  onUploadError,
  existingImageUrl,
  disabled = false,
  className = ''
}: EquipmentImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(existingImageUrl || null)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState<UploadProgress | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    setError(null)

    // Validate file
    const validation = validateImageFile(file)
    if (!validation.valid) {
      setError(validation.error || 'Invalid file')
      if (onUploadError) onUploadError(validation.error || 'Invalid file')
      return
    }

    try {
      // Create preview
      const previewUrl = await createPreviewUrl(file)
      setPreview(previewUrl)

      // Upload to Cloudinary
      setUploading(true)
      const result = await uploadToCloudinary(file, (prog) => {
        setProgress(prog)
      })

      if (result.success && result.url && result.publicId) {
        setPreview(result.url)
        onUploadComplete(result.url, result.publicId)
      } else {
        throw new Error(result.error || 'Upload failed')
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to upload image'
      setError(errorMessage)
      if (onUploadError) onUploadError(errorMessage)
      setPreview(null)
    } finally {
      setUploading(false)
      setProgress(null)
    }
  }

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (disabled || uploading) return

    const files = e.dataTransfer.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (disabled || uploading) return

    const files = e.target.files
    if (files && files[0]) {
      handleFile(files[0])
    }
  }

  const handleClick = () => {
    if (!disabled && !uploading) {
      fileInputRef.current?.click()
    }
  }

  const handleRemove = () => {
    setPreview(null)
    setError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className={className}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/jpg,image/webp"
        onChange={handleChange}
        className="hidden"
        disabled={disabled || uploading}
      />

      {/* Upload area */}
      <div
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg transition-all cursor-pointer
          ${dragActive ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300 hover:border-yellow-400'}
          ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : ''}
          ${preview ? 'p-2' : 'p-8'}
        `}
      >
        {preview ? (
          // Image preview
          <div className="relative group">
            <img
              src={preview}
              alt="Equipment preview"
              className="w-full h-64 object-cover rounded-lg"
            />
            
            {/* Upload overlay */}
            {uploading && (
              <div className="absolute inset-0 bg-black/60 rounded-lg flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-white font-medium">
                  {progress?.status === 'uploading' && 'Uploading...'}
                  {progress?.status === 'processing' && 'Processing...'}
                  {progress?.status === 'complete' && 'Complete!'}
                </p>
                {progress && progress.percentage > 0 && (
                  <div className="w-48 h-2 bg-gray-700 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="h-full bg-yellow-500 transition-all duration-300"
                      style={{ width: `${progress.percentage}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Remove button */}
            {!uploading && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  handleRemove()
                }}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <i className="fas fa-times"></i>
              </button>
            )}
          </div>
        ) : (
          // Upload prompt
          <div className="text-center">
            <i className="fas fa-cloud-upload-alt text-5xl text-gray-400 mb-4"></i>
            <p className="text-lg font-medium text-gray-700 mb-2">
              {dragActive ? 'Drop image here' : 'Upload Equipment Photo'}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Drag and drop or click to browse
            </p>
            <p className="text-xs text-gray-400">
              JPEG, PNG, or WebP • Max 10MB
            </p>
          </div>
        )}
      </div>

      {/* Error message */}
      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
          <i className="fas fa-exclamation-circle text-red-500 mt-0.5"></i>
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Helper text */}
      {!error && !preview && (
        <p className="mt-2 text-xs text-gray-500">
          <i className="fas fa-info-circle mr-1"></i>
          High-quality photos help renters make informed decisions
        </p>
      )}
    </div>
  )
}
