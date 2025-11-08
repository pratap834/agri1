# 🔐 Admin Access Credentials

## Quick Access Information

### Admin Portal Login

**URL:** `http://localhost:3000/admin/login`

**Credentials:**
- **Username:** `admin`
- **Password:** `FarmWise@Admin2025`

---

## How to Access Admin Portal

### Method 1: From Homepage (Recommended)
1. Go to `http://localhost:3000`
2. You'll see two options:
   - **Admin Access** (for administrators)
   - **Farmer Login** (for regular users via Clerk)
3. Click on **Admin Access**
4. Enter the credentials above
5. Access the admin dashboard

### Method 2: Direct URL
1. Navigate directly to `http://localhost:3000/admin/login`
2. Enter the credentials
3. Login to access the dashboard

---

## Admin vs Farmer Login

### 🛡️ Admin Login
- **Purpose:** Platform management and monitoring
- **Authentication:** Username/Password (no Clerk required)
- **Access:** All user data, predictions, statistics
- **Features:**
  - View all registered users
  - Access complete prediction history
  - Monitor platform statistics
  - View market activities
  - Individual user details

### 👨‍🌾 Farmer Login
- **Purpose:** Using agricultural AI features
- **Authentication:** Clerk (Sign up/Sign in)
- **Access:** Personal dashboard and features
- **Features:**
  - Crop recommendations
  - Fertilizer suggestions
  - Yield predictions
  - Disease detection
  - Market trading
  - Personal profile

---

## Security Notes

⚠️ **Important:** These are default development credentials. For production deployment:

1. Set environment variables in `.env.local` (frontend):
   ```
   ADMIN_USERNAME=your_secure_username
   ADMIN_PASSWORD=your_secure_password
   ADMIN_SECRET=your_secret_key_for_tokens
   ```

2. Never commit real credentials to version control

3. Use strong passwords with:
   - Minimum 12 characters
   - Mix of uppercase, lowercase, numbers, and symbols
   - No dictionary words

4. Change credentials immediately after first login in production

5. Consider implementing:
   - Multi-factor authentication (MFA)
   - IP whitelisting
   - Rate limiting on login attempts
   - Session timeout
   - Audit logging

---

## Troubleshooting

### Cannot Access Admin Portal
✅ **Check:** Backend server is running on port 8001
✅ **Check:** Frontend is running on port 3000
✅ **Check:** MongoDB is connected
✅ **Check:** Credentials are exactly as shown (case-sensitive)

### Redirected to Clerk Login
✅ **Solution:** Use the homepage option selector to choose Admin Access
✅ **Solution:** Or go directly to `/admin/login` URL

### Data Not Loading
✅ **Check:** MongoDB connection in backend
✅ **Check:** User profiles exist in database
✅ **Check:** Browser console for errors

---

## Quick Reference

| Action | URL | Credentials Required |
|--------|-----|---------------------|
| Admin Login | `/admin/login` | admin / FarmWise@Admin2025 |
| Admin Dashboard | `/admin/dashboard` | Must be logged in |
| User Details | `/admin/user/[userId]` | Must be logged in |
| Farmer Login | `/sign-in` | Clerk Account |
| Farmer Signup | `/sign-up` | Create Clerk Account |

---

## Default Admin Features Access

✅ View all users and their profiles
✅ Access complete prediction history
✅ Monitor platform statistics
✅ View market activities
✅ Export user data (future feature)
✅ User management (future feature)

---

**Remember:** Keep these credentials secure and change them before deploying to production!
