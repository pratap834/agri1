/**
 * Cloudinary Delete API Route
 * 
 * This API endpoint handles secure deletion of images from Cloudinary.
 * It uses Cloudinary Admin API which requires server-side authentication.
 * 
 * POST /api/cloudinary/delete
 * Body: { publicId: string }
 */

import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { publicId } = await request.json()

    if (!publicId) {
      return NextResponse.json(
        { success: false, error: 'Public ID is required' },
        { status: 400 }
      )
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (!cloudName || !apiKey || !apiSecret) {
      console.error('Cloudinary credentials not configured')
      return NextResponse.json(
        { success: false, error: 'Image deletion service not configured' },
        { status: 500 }
      )
    }

    // Create timestamp
    const timestamp = Math.round(new Date().getTime() / 1000)

    // Create signature for authentication
    const crypto = await import('crypto')
    const signature = crypto
      .createHash('sha1')
      .update(`public_id=${publicId}&timestamp=${timestamp}${apiSecret}`)
      .digest('hex')

    // Delete from Cloudinary
    const deleteUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`
    
    const formData = new URLSearchParams()
    formData.append('public_id', publicId)
    formData.append('timestamp', timestamp.toString())
    formData.append('api_key', apiKey)
    formData.append('signature', signature)

    const response = await fetch(deleteUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData
    })

    const data = await response.json()

    if (data.result === 'ok') {
      return NextResponse.json({ success: true })
    } else {
      throw new Error(data.error?.message || 'Deletion failed')
    }

  } catch (error) {
    console.error('Cloudinary delete error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to delete image' 
      },
      { status: 500 }
    )
  }
}
