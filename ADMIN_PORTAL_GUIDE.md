# Admin Portal Documentation

## Access Information

The admin portal allows authorized administrators to view and manage all user data, predictions, and platform statistics.

### Default Credentials

**URL**: `http://localhost:3000/admin/login`

**Default Username**: `admin`
**Default Password**: `FarmWise@Admin2025`

> ⚠️ **SECURITY NOTICE**: These are default credentials for development. In production, change these credentials immediately by setting environment variables:
> - `ADMIN_USERNAME` - Set your admin username
> - `ADMIN_PASSWORD` - Set a strong password
> - `ADMIN_SECRET` - Set a secret key for token generation

## Features

### 1. Admin Dashboard (`/admin/dashboard`)
- **Platform Statistics**: View total users, predictions, market trades, and recent activity
- **Predictions Breakdown**: See distribution of crop, fertilizer, yield, and disease predictions
- **User Management**: Browse all registered users with search functionality
- **Quick Actions**: View detailed information for any user

### 2. User Detail View (`/admin/user/[userId]`)
- **Profile Information**: Complete user profile including personal details, address, and farm information
- **Prediction History**: All predictions made by the user across all categories:
  - Crop Recommendations
  - Fertilizer Recommendations
  - Yield Predictions
  - Disease Detections
- **Market Activities**: All crops listed for sale by the user
- **Statistics**: Quick overview of user's platform engagement

## API Endpoints

### Backend Admin APIs (Port 8001)

#### Get All Users
```
GET /api/admin/all-users
Headers: Authorization: Bearer <admin-token>
```

#### Get User Details
```
GET /api/admin/user/{userId}
Headers: Authorization: Bearer <admin-token>
```

#### Get Platform Statistics
```
GET /api/admin/statistics
Headers: Authorization: Bearer <admin-token>
```

### Frontend Admin APIs

#### Admin Login
```
POST /api/admin/login
Body: { username: string, password: string }
```

#### Get Users (via proxy)
```
GET /api/admin/users
Headers: Authorization: Bearer <admin-token>
```

## Security Features

1. **Token-Based Authentication**: Admin sessions use token-based authentication
2. **Client-Side Protection**: Admin pages check for valid tokens before rendering
3. **Logout Functionality**: Secure logout that clears session data
4. **Unauthorized Access Prevention**: Redirects to login page if not authenticated

## Usage Instructions

### Logging In
1. Navigate to `http://localhost:3000/admin/login`
2. Enter admin credentials
3. Click "Login to Admin Panel"
4. You'll be redirected to the admin dashboard

### Viewing User Data
1. From the dashboard, browse the users table
2. Use the search bar to find specific users by name, email, or user ID
3. Click "View Details" on any user to see their complete information
4. Use tabs to switch between Profile, Predictions, and Market data

### Logging Out
- Click the "Logout" button in the top right corner of the dashboard
- This will clear your session and redirect you to the login page

## Design Features

- **Consistent Dark Theme**: Matches the website's elite dark theme with glass panels
- **Responsive Layout**: Works on desktop, tablet, and mobile devices
- **Icon Integration**: Font Awesome icons for better visual hierarchy
- **Color-Coded Statistics**: Different colors for different prediction types
- **Smooth Transitions**: Hover effects and animations for better UX

## Important Notes

1. **First Time Setup**: Use the default credentials provided above
2. **Production Deployment**: Always change default credentials in production
3. **Database Connection**: Ensure MongoDB is running and connected
4. **Backend Services**: Both port 8001 and 8002 services must be running
5. **CORS Settings**: Admin APIs are configured to accept requests from the frontend

## Troubleshooting

### Cannot Login
- Verify credentials are correct
- Check browser console for error messages
- Ensure backend server is running on port 8001

### Users Not Loading
- Verify MongoDB connection
- Check that user profiles exist in the database
- Ensure backend admin endpoints are accessible

### Predictions Not Showing
- Verify both backend services (8001 and 8002) are running
- Check network tab for failed API calls
- Ensure userId matches between services

## Future Enhancements

- JWT-based authentication with refresh tokens
- Role-based access control (super admin, moderator, etc.)
- User edit and deletion capabilities
- Export data to CSV/Excel
- Advanced filtering and sorting options
- Real-time statistics with WebSocket updates
- Email notifications for admin alerts
