/**
 * Cloudinary Image Component
 * 
 * A reusable component for displaying Cloudinary images with automatic optimization
 * 
 * Usage:
 * <CloudinaryImage 
 *   src="https://res.cloudinary.com/..."
 *   alt="Equipment name"
 *   width={400}
 *   height={300}
 *   quality={80}
 * />
 */

'use client'

import { useState } from 'react'
import { getOptimizedImageUrl } from '@/lib/cloudinary'

interface CloudinaryImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  quality?: number
  className?: string
  onClick?: () => void
}

export default function CloudinaryImage({
  src,
  alt,
  width,
  height,
  quality = 80,
  className = '',
  onClick
}: CloudinaryImageProps) {
  const [imageError, setImageError] = useState(false)
  const [loading, setLoading] = useState(true)

  // Get optimized URL if it's a Cloudinary image
  const optimizedUrl = src ? getOptimizedImageUrl(src, {
    width,
    height,
    quality,
    format: 'auto'
  }) : ''

  // Fallback placeholder
  const placeholderUrl = 'https://via.placeholder.com/400x300/e5e7eb/9ca3af?text=No+Image'

  const handleLoad = () => {
    setLoading(false)
  }

  const handleError = () => {
    setImageError(true)
    setLoading(false)
  }

  return (
    <div className={`relative ${className}`} onClick={onClick}>
      {loading && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse rounded-lg flex items-center justify-center">
          <i className="fas fa-image text-4xl text-gray-400"></i>
        </div>
      )}
      
      <img
        src={imageError ? placeholderUrl : (optimizedUrl || placeholderUrl)}
        alt={alt}
        className={`w-full h-full object-cover rounded-lg transition-opacity duration-300 ${
          loading ? 'opacity-0' : 'opacity-100'
        }`}
        onLoad={handleLoad}
        onError={handleError}
        loading="lazy"
      />

      {imageError && (
        <div className="absolute inset-0 bg-gray-100 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-400">
            <i className="fas fa-image-slash text-3xl mb-2"></i>
            <p className="text-sm">Image unavailable</p>
          </div>
        </div>
      )}
    </div>
  )
}
