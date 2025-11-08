/**
 * CLOUDINARY QUICK INTEGRATION EXAMPLES
 * 
 * ⚠️ THIS IS A REFERENCE FILE - NOT FOR DIRECT IMPORT
 * Copy-paste examples for using Cloudinary in equipment rental features
 * Add proper imports and types when using in actual components
 */

/* eslint-disable */
// @ts-nocheck

// ============================================================================
// EXAMPLE 1: Upload Equipment Photo (Already Implemented in Post Page)
// ============================================================================

import EquipmentImageUpload from '@/components/EquipmentImageUpload'

function PostEquipmentForm() {
  const [imageUrl, setImageUrl] = useState('')
  const [imagePublicId, setImagePublicId] = useState('')

  return (
    <EquipmentImageUpload
      onUploadComplete={(url, publicId) => {
        setImageUrl(url)
        setImagePublicId(publicId)
        console.log('Image uploaded:', url)
      }}
      onUploadError={(error) => {
        alert('Upload failed: ' + error)
      }}
      existingImageUrl={imageUrl}
    />
  )
}

// ============================================================================
// EXAMPLE 2: Display Equipment Photo in Browse/List View
// ============================================================================

import CloudinaryImage from '@/components/CloudinaryImage'

function EquipmentCard({ equipment }) {
  return (
    <div className="border rounded-lg p-4">
      {/* Display equipment image */}
      <CloudinaryImage
        src={equipment.imageUrl || ''}
        alt={equipment.equipmentName}
        width={400}
        height={300}
        quality={85}
        className="w-full h-48 mb-4"
      />
      
      <h3>{equipment.equipmentName}</h3>
      <p>₹{equipment.pricePerDay}/day</p>
    </div>
  )
}

// ============================================================================
// EXAMPLE 3: Upload Multiple Photos (Future Enhancement)
// ============================================================================

function MultipleImageUpload() {
  const [images, setImages] = useState<Array<{url: string, publicId: string}>>([])

  const handleUpload = (url: string, publicId: string) => {
    setImages(prev => [...prev, { url, publicId }])
  }

  return (
    <div className="space-y-4">
      {images.map((img, index) => (
        <div key={index} className="relative">
          <img src={img.url} alt={`Photo ${index + 1}`} className="w-32 h-32 object-cover rounded" />
          <button onClick={() => {
            setImages(prev => prev.filter((_, i) => i !== index))
            // Also delete from Cloudinary
            deleteFromCloudinary(img.publicId)
          }}>
            Remove
          </button>
        </div>
      ))}
      
      {images.length < 5 && (
        <EquipmentImageUpload
          onUploadComplete={handleUpload}
        />
      )}
    </div>
  )
}

// ============================================================================
// EXAMPLE 4: Delete Equipment Photo
// ============================================================================

import { deleteFromCloudinary } from '@/lib/cloudinary'

async function deleteEquipmentPhoto(publicId: string, equipmentId: string) {
  try {
    // Delete from Cloudinary
    const deleted = await deleteFromCloudinary(publicId)
    
    if (deleted) {
      // Update database to remove imageUrl
      await fetch(`http://localhost:8004/api/rentals/${equipmentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          imageUrl: null,
          imagePublicId: null 
        })
      })
      
      console.log('Photo deleted successfully')
    }
  } catch (error) {
    console.error('Failed to delete photo:', error)
  }
}

// ============================================================================
// EXAMPLE 5: Direct Upload Function (Lower Level)
// ============================================================================

import { uploadToCloudinary, validateImageFile } from '@/lib/cloudinary'

async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
  const file = event.target.files?.[0]
  if (!file) return

  // Validate
  const validation = validateImageFile(file)
  if (!validation.valid) {
    alert(validation.error)
    return
  }

  // Upload with progress tracking
  const result = await uploadToCloudinary(file, (progress) => {
    console.log(`Upload ${progress.percentage}% - ${progress.status}`)
  })

  if (result.success) {
    console.log('Uploaded URL:', result.url)
    console.log('Public ID:', result.publicId)
  } else {
    console.error('Upload error:', result.error)
  }
}

// ============================================================================
// EXAMPLE 6: Optimized Image URLs
// ============================================================================

import { getOptimizedImageUrl } from '@/lib/cloudinary'

function EquipmentGallery({ imageUrl }) {
  // Thumbnail
  const thumbnail = getOptimizedImageUrl(imageUrl, {
    width: 150,
    height: 150,
    quality: 70
  })

  // Medium size
  const medium = getOptimizedImageUrl(imageUrl, {
    width: 400,
    height: 300,
    quality: 80
  })

  // Full size
  const fullSize = getOptimizedImageUrl(imageUrl, {
    width: 1200,
    height: 800,
    quality: 90
  })

  return (
    <div>
      {/* Grid view */}
      <img src={thumbnail} alt="Thumbnail" />
      
      {/* Detail view */}
      <img src={medium} alt="Medium" />
      
      {/* Lightbox */}
      <img src={fullSize} alt="Full size" />
    </div>
  )
}

// ============================================================================
// EXAMPLE 7: Integration with Browse Equipment Page
// ============================================================================

function BrowseEquipmentPage() {
  const [equipment, setEquipment] = useState([])

  useEffect(() => {
    fetch('http://localhost:8004/api/rentals/browse')
      .then(res => res.json())
      .then(data => setEquipment(data.equipment || []))
  }, [])

  return (
    <div className="grid grid-cols-3 gap-6">
      {equipment.map((item) => (
        <div key={item._id} className="border rounded-lg overflow-hidden">
          {/* Use CloudinaryImage component */}
          <CloudinaryImage
            src={item.imageUrl}
            alt={item.equipmentName}
            width={400}
            height={300}
            className="w-full h-48"
          />
          
          <div className="p-4">
            <h3 className="font-bold">{item.equipmentName}</h3>
            <p className="text-gray-600">{item.category}</p>
            <p className="text-lg font-semibold">₹{item.pricePerDay}/day</p>
          </div>
        </div>
      ))}
    </div>
  )
}

// ============================================================================
// EXAMPLE 8: Edit Equipment with Photo Update
// ============================================================================

function EditEquipmentPage({ equipmentId }) {
  const [equipment, setEquipment] = useState(null)

  useEffect(() => {
    // Load equipment data
    fetch(`http://localhost:8004/api/rentals/${equipmentId}`)
      .then(res => res.json())
      .then(data => setEquipment(data.equipment))
  }, [equipmentId])

  const handlePhotoUpdate = async (newUrl: string, newPublicId: string) => {
    // Delete old photo if exists
    if (equipment.imagePublicId) {
      await deleteFromCloudinary(equipment.imagePublicId)
    }

    // Update equipment with new photo
    await fetch(`http://localhost:8004/api/rentals/${equipmentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageUrl: newUrl,
        imagePublicId: newPublicId
      })
    })

    setEquipment(prev => ({
      ...prev,
      imageUrl: newUrl,
      imagePublicId: newPublicId
    }))
  }

  if (!equipment) return <div>Loading...</div>

  return (
    <div>
      <h2>Edit Equipment</h2>
      
      <EquipmentImageUpload
        onUploadComplete={handlePhotoUpdate}
        existingImageUrl={equipment.imageUrl}
      />
      
      {/* Other form fields... */}
    </div>
  )
}

// ============================================================================
// EXAMPLE 9: Image Preview Before Upload
// ============================================================================

import { createPreviewUrl } from '@/lib/cloudinary'

function ImagePreviewExample() {
  const [preview, setPreview] = useState<string | null>(null)

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const previewUrl = await createPreviewUrl(file)
      setPreview(previewUrl)
    }
  }

  return (
    <div>
      <input type="file" onChange={handleFileSelect} />
      {preview && <img src={preview} alt="Preview" className="w-64 h-64" />}
    </div>
  )
}

// ============================================================================
// EXAMPLE 10: Batch Upload (Admin Feature)
// ============================================================================

async function batchUploadEquipmentPhotos(files: FileList) {
  const uploads = []

  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    
    const result = await uploadToCloudinary(file, (progress) => {
      console.log(`File ${i + 1}: ${progress.percentage}%`)
    })

    if (result.success) {
      uploads.push({
        url: result.url,
        publicId: result.publicId
      })
    }
  }

  return uploads
}

// ============================================================================
// NOTES:
// 
// 1. All examples assume Cloudinary credentials are set in .env.local
// 2. Replace localhost:8004 with actual backend URL in production
// 3. Add error handling as needed
// 4. Consider adding loading states for better UX
// 5. Test with various file sizes and types
// 
// For full documentation, see:
// - CLOUDINARY_SETUP_GUIDE.md
// - CLOUDINARY_INTEGRATION_COMPLETE.md
// ============================================================================
