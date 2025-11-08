/**
 * Cloudinary Upload Utility for Equipment Rental Photos
 * 
 * This utility handles image uploads to Cloudinary for equipment rental listings.
 * It provides a reusable function that can be called from any component.
 * 
 * Features:
 * - Direct browser upload to Cloudinary
 * - Image validation (file type, size)
 * - Progress tracking
 * - Error handling
 * - Automatic image optimization
 * 
 * Usage:
 * import { uploadToCloudinary } from '@/lib/cloudinary'
 * const imageUrl = await uploadToCloudinary(file, onProgress)
 */

export interface UploadProgress {
  percentage: number
  status: 'uploading' | 'processing' | 'complete' | 'error'
}

export interface CloudinaryUploadResult {
  success: boolean
  url?: string
  publicId?: string
  error?: string
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']

/**
 * Validates image file before upload
 */
export const validateImageFile = (file: File): { valid: boolean; error?: string } => {
  // Check file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Invalid file type. Please upload JPEG, PNG, or WebP images only.'
    }
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size too large. Maximum size is ${MAX_FILE_SIZE / (1024 * 1024)}MB.`
    }
  }

  return { valid: true }
}

/**
 * Uploads an image file to Cloudinary
 * 
 * @param file - The image file to upload
 * @param onProgress - Optional callback to track upload progress
 * @returns Promise with upload result containing URL and public ID
 */
export const uploadToCloudinary = async (
  file: File,
  onProgress?: (progress: UploadProgress) => void
): Promise<CloudinaryUploadResult> => {
  try {
    // Validate file
    const validation = validateImageFile(file)
    if (!validation.valid) {
      return {
        success: false,
        error: validation.error
      }
    }

    // Get upload configuration from environment
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

    if (!cloudName || !uploadPreset) {
      console.error('Cloudinary configuration missing')
      return {
        success: false,
        error: 'Image upload service is not configured. Please contact support.'
      }
    }

    // Create form data
    const formData = new FormData()
    formData.append('file', file)
    formData.append('upload_preset', uploadPreset)
    formData.append('folder', 'equipment-rentals') // Organize uploads in a folder
    
    // Optional: Add tags for better organization
    formData.append('tags', 'equipment,rental,farmwise')

    // Track upload progress
    if (onProgress) {
      onProgress({ percentage: 0, status: 'uploading' })
    }

    // Upload to Cloudinary
    const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
    
    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.error?.message || 'Upload failed')
    }

    const data = await response.json()

    // Track completion
    if (onProgress) {
      onProgress({ percentage: 100, status: 'complete' })
    }

    return {
      success: true,
      url: data.secure_url,
      publicId: data.public_id
    }

  } catch (error) {
    console.error('Cloudinary upload error:', error)
    
    if (onProgress) {
      onProgress({ percentage: 0, status: 'error' })
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to upload image'
    }
  }
}

/**
 * Deletes an image from Cloudinary by public ID
 * Note: This requires backend implementation with Cloudinary Admin API
 * as deletion requires authentication
 * 
 * @param publicId - The Cloudinary public ID of the image to delete
 */
export const deleteFromCloudinary = async (publicId: string): Promise<boolean> => {
  try {
    // This should call your backend API endpoint that handles Cloudinary deletion
    const response = await fetch('/api/cloudinary/delete', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ publicId })
    })

    const data = await response.json()
    return data.success || false

  } catch (error) {
    console.error('Cloudinary delete error:', error)
    return false
  }
}

/**
 * Generates a Cloudinary transformation URL for optimized images
 * 
 * @param url - Original Cloudinary URL
 * @param transformations - Transformation parameters
 */
export const getOptimizedImageUrl = (
  url: string,
  transformations: {
    width?: number
    height?: number
    quality?: number
    format?: 'auto' | 'jpg' | 'png' | 'webp'
  } = {}
): string => {
  if (!url || !url.includes('cloudinary.com')) {
    return url
  }

  const { width, height, quality = 80, format = 'auto' } = transformations

  // Build transformation string
  let transformation = `f_${format},q_${quality}`
  
  if (width) transformation += `,w_${width}`
  if (height) transformation += `,h_${height}`
  
  // Insert transformation into URL
  return url.replace('/upload/', `/upload/${transformation}/`)
}

/**
 * Preview helper: Creates a data URL from a File for preview before upload
 */
export const createPreviewUrl = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      resolve(e.target?.result as string)
    }
    
    reader.onerror = (error) => {
      reject(error)
    }
    
    reader.readAsDataURL(file)
  })
}
