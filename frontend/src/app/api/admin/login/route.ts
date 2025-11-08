import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// In production, these should be in environment variables
const ADMIN_CREDENTIALS = {
  username: process.env.ADMIN_USERNAME || 'admin',
  password: process.env.ADMIN_PASSWORD || 'FarmWise@Admin2025'
}

// Generate a simple token (in production, use JWT)
function generateToken(username: string): string {
  const timestamp = Date.now().toString()
  const hash = crypto.createHash('sha256').update(`${username}${timestamp}${process.env.ADMIN_SECRET || 'farmwise-secret'}`).digest('hex')
  return Buffer.from(`${username}:${timestamp}:${hash}`).toString('base64')
}

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()

    if (!username || !password) {
      return NextResponse.json(
        { success: false, error: 'Username and password are required' },
        { status: 400 }
      )
    }

    // Verify credentials
    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      const token = generateToken(username)

      return NextResponse.json({
        success: true,
        token,
        message: 'Login successful',
        user: { username }
      })
    } else {
      // Add delay to prevent brute force
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      return NextResponse.json(
        { success: false, error: 'Invalid username or password' },
        { status: 401 }
      )
    }
  } catch (error: any) {
    console.error('Admin login error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}
