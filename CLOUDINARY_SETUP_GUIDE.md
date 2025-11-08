# Cloudinary Integration Setup Guide

## Overview
The equipment rental feature now includes Cloudinary integration for uploading equipment photos. This guide will help you set up Cloudinary and configure the application.

## Features
✅ Drag-and-drop image upload
✅ Image preview before posting
✅ Progress tracking during upload
✅ Automatic image optimization
✅ Secure server-side deletion
✅ File validation (type, size)
✅ Reusable components

## Step 1: Create Cloudinary Account

1. Go to https://cloudinary.com/
2. Click "Sign Up" and create a free account
3. After logging in, go to your Dashboard

## Step 2: Get Your Credentials

From your Cloudinary Dashboard, copy these values:

1. **Cloud Name**: Found at the top of the dashboard
2. **API Key**: Found in "Account Details" section
3. **API Secret**: Found in "Account Details" section (click "Show" to reveal)

## Step 3: Create Upload Preset

1. In Cloudinary Dashboard, go to **Settings** → **Upload**
2. Scroll down to **Upload presets**
3. Click **Add upload preset**
4. Configure:
   - **Signing Mode**: Unsigned (for direct browser uploads)
   - **Preset name**: `farmwise_equipment` (or any name you prefer)
   - **Folder**: `equipment-rentals`
   - **Format**: Auto
   - **Transformation**: Optional (e.g., resize to 1200x800)
5. Click **Save**
6. Copy the **Preset name** you created

## Step 4: Configure Environment Variables

Add these variables to your `frontend/.env.local` file:

```bash
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name_here
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=farmwise_equipment
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

**Example:**
```bash
# Cloudinary Configuration
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dcxyz1234
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=farmwise_equipment
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=abcdefghijklmnopqrstuvwxyz
```

⚠️ **Important Notes:**
- `NEXT_PUBLIC_*` variables are exposed to the browser (safe for upload preset and cloud name)
- API Key and Secret should NEVER be exposed to the browser (used only in server-side deletion)
- Never commit `.env.local` to version control

## Step 5: Restart Development Server

After adding the environment variables:

```bash
# Stop the current server (Ctrl+C)
# Then restart:
cd frontend
npm run dev
```

## How It Works

### 1. Image Upload Component
Located at: `frontend/src/components/EquipmentImageUpload.tsx`

Usage:
```tsx
import EquipmentImageUpload from '@/components/EquipmentImageUpload'

<EquipmentImageUpload
  onUploadComplete={(url, publicId) => {
    // Handle successful upload
    setImageUrl(url)
  }}
  onUploadError={(error) => {
    // Handle upload error
    console.error(error)
  }}
  existingImageUrl={currentImageUrl}
  disabled={false}
/>
```

### 2. Cloudinary Utility Functions
Located at: `frontend/src/lib/cloudinary.ts`

Available functions:
- `uploadToCloudinary(file, onProgress)` - Upload image
- `validateImageFile(file)` - Validate file before upload
- `deleteFromCloudinary(publicId)` - Delete image (server-side)
- `getOptimizedImageUrl(url, transformations)` - Get optimized image URL
- `createPreviewUrl(file)` - Create preview before upload

### 3. Delete API Route
Located at: `frontend/src/app/api/cloudinary/delete/route.ts`

Handles secure deletion of images using Cloudinary Admin API.

## Usage in Equipment Rental

The Cloudinary integration is already implemented in:

✅ **Post Equipment Page** (`/market-rentals/post`)
- Upload equipment photos when creating a listing
- Drag-and-drop or click to browse
- Preview before posting
- Progress indicator during upload

🔄 **To Be Added** (optional enhancements):
- Browse Equipment - Show uploaded images
- Edit Equipment - Update equipment photos
- Multiple image upload (gallery)

## File Upload Specifications

- **Accepted formats**: JPEG, PNG, WebP
- **Maximum file size**: 10MB
- **Recommended resolution**: 1200x800 or higher
- **Aspect ratio**: 3:2 or 16:9 recommended
- **Storage folder**: `equipment-rentals/`
- **Automatic optimizations**: 
  - Format: Auto (best format for browser)
  - Quality: 80% (good quality, smaller file size)

## Security Features

✅ Client-side file validation (type, size)
✅ Unsigned upload preset (safe for browser)
✅ Server-side deletion authentication
✅ Environment variable protection
✅ Secure API routes

## Troubleshooting

### Error: "Image upload service is not configured"
- Check that all environment variables are set in `.env.local`
- Verify the variable names match exactly
- Restart the development server

### Error: "Upload preset must be whitelisted for unsigned uploads"
- Go to Cloudinary Dashboard → Settings → Upload
- Find your upload preset
- Ensure **Signing Mode** is set to "Unsigned"

### Images not uploading
- Check browser console for errors
- Verify cloud name and upload preset are correct
- Check file size (must be under 10MB)
- Verify file type (JPEG, PNG, or WebP only)

### Cannot delete images
- Verify `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are set
- These are used server-side only for deletion
- Check server logs for detailed error messages

## Cost Information

Cloudinary Free Tier includes:
- ✅ 25GB storage
- ✅ 25GB monthly bandwidth
- ✅ 25,000 monthly transformations
- ✅ Unlimited image uploads

This is more than enough for the equipment rental feature.

## Optional: Advanced Configuration

### Custom Transformations
You can add transformations to the upload preset:
- Automatic resizing
- Format conversion
- Quality optimization
- Watermark addition

### Multiple Images
To support multiple equipment photos, modify the component to handle an array of images.

### Image Gallery
Create a gallery view for browsing multiple equipment photos.

## Files Created

1. `frontend/src/lib/cloudinary.ts` - Utility functions
2. `frontend/src/components/EquipmentImageUpload.tsx` - Upload component
3. `frontend/src/app/api/cloudinary/delete/route.ts` - Delete API
4. Updated: `frontend/src/app/market-rentals/post/page.tsx` - Integrated upload

## Testing

1. Go to http://localhost:3000/market-rentals/post
2. Fill in equipment details
3. Upload a photo (drag-and-drop or click)
4. Verify preview appears
5. Submit the form
6. Check MongoDB - `imageUrl` should contain Cloudinary URL

## Support

For Cloudinary-specific issues:
- Documentation: https://cloudinary.com/documentation
- Support: https://support.cloudinary.com

---

**Setup Status:** ✅ Code Complete | ⏳ Waiting for Cloudinary Credentials
**Last Updated:** November 7, 2025
