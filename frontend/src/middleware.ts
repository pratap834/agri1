import { authMiddleware } from '@clerk/nextjs'

export default authMiddleware({
  // Routes that can be visited while signed out
  publicRoutes: [
    '/sign-in(.*)', 
    '/sign-up(.*)', 
    '/admin/login(.*)',
    '/admin(.*)',
    '/api/admin/login',
    '/api/admin/check-email'
  ],
  // Don't force auth on these routes
  ignoredRoutes: [
    '/admin/login',
    '/api/admin/login',
  ],
})

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
}