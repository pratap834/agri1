import { NextRequest, NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';

// List of admin emails
const ADMIN_EMAILS = [
  'pratapsubramani@gmail.com',
  // Add more admin emails here as needed
];

export async function GET(request: NextRequest) {
  try {
    // Get auth info
    const { userId } = auth();
    
    if (!userId) {
      return NextResponse.json(
        { isAdmin: false, message: 'No user authenticated' },
        { status: 401 }
      );
    }

    // Get full user details
    const user = await currentUser();
    
    if (!user) {
      return NextResponse.json(
        { isAdmin: false, message: 'User not found' },
        { status: 401 }
      );
    }

    const userEmail = user.emailAddresses[0]?.emailAddress?.toLowerCase();
    const isAdmin = userEmail ? ADMIN_EMAILS.includes(userEmail) : false;

    console.log('🔍 Admin check:', { email: userEmail, isAdmin });

    return NextResponse.json({
      isAdmin,
      email: userEmail,
      userId: user.id,
      message: isAdmin ? 'Admin access granted' : 'Regular user access'
    });
  } catch (error: any) {
    console.error('❌ Admin email check error:', error);
    return NextResponse.json(
      { isAdmin: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
