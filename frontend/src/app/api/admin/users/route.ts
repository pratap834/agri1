import { NextRequest, NextResponse } from 'next/server';

// Verify admin token
function verifyAdminToken(token: string | null): boolean {
  if (!token) return false
  // In production, properly verify JWT token
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8')
    return decoded.includes('admin')
  } catch {
    return false
  }
}

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '') || null
    
    if (!verifyAdminToken(token)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Fetch all users from MongoDB
    const usersResponse = await fetch('http://localhost:8001/api/admin/all-users', {
      headers: {
        'Authorization': `Bearer ${process.env.ADMIN_API_KEY || 'admin-secret-key'}`
      }
    })

    if (!usersResponse.ok) {
      throw new Error('Failed to fetch users from backend')
    }

    const usersData = await usersResponse.json()

    return NextResponse.json({
      success: true,
      data: usersData
    })
  } catch (error: any) {
    console.error('Admin users fetch error:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch users' },
      { status: 500 }
    )
  }
}
