# 🔗 Supabase Integration Guide - Super Admin User Management

## Overview
This guide explains how the Super Admin user management system integrates with Supabase.

## 📁 Files Structure

```
src/
├── services/
│   └── superAdminService.ts          # Supabase service for user management
├── pages/
│   ├── SuperAdminLogin.tsx           # Login page
│   └── SuperAdmin.tsx                # User management dashboard
├── contexts/
│   └── SuperAdminAuthContext.tsx     # Authentication context
└── lib/
    └── supabase.ts                   # Supabase client setup

supabase/
└── migrations/
    └── create_users_table.sql        # Database schema
```

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(255) UNIQUE NOT NULL,
  fullName VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user')),
  isActive BOOLEAN NOT NULL DEFAULT true,
  createdAt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  lastLogin TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
```

## 🔧 Service Functions

### superAdminService.ts

#### `fetchUsers(): Promise<UserAccount[]>`
Fetches all users from Supabase.

```typescript
const users = await superAdminService.fetchUsers();
```

#### `addUser(user): Promise<UserAccount | null>`
Adds a new user to the database.

```typescript
const newUser = await superAdminService.addUser({
  username: 'john_doe',
  fullName: 'John Doe',
  email: 'john@example.com',
  role: 'manager',
  isActive: true,
});
```

#### `updateUser(id, updates): Promise<UserAccount | null>`
Updates an existing user.

```typescript
const updated = await superAdminService.updateUser(userId, {
  fullName: 'Jane Doe',
  email: 'jane@example.com',
  role: 'admin',
});
```

#### `deleteUser(id): Promise<boolean>`
Deletes a user from the database.

```typescript
const success = await superAdminService.deleteUser(userId);
```

#### `toggleUserStatus(id, isActive): Promise<UserAccount | null>`
Toggles user active/inactive status.

```typescript
const updated = await superAdminService.toggleUserStatus(userId, currentStatus);
```

#### `getUserByUsername(username): Promise<UserAccount | null>`
Retrieves a user by username.

```typescript
const user = await superAdminService.getUserByUsername('john_doe');
```

#### `checkUsernameExists(username): Promise<boolean>`
Checks if a username already exists.

```typescript
const exists = await superAdminService.checkUsernameExists('john_doe');
```

#### `getUserStatistics(): Promise<Statistics>`
Gets user statistics.

```typescript
const stats = await superAdminService.getUserStatistics();
// Returns: { total: 10, active: 8, admins: 2 }
```

## 🔐 Authentication Flow

### Super Admin Login
1. User navigates to `/super-admin-login`
2. Enters credentials (superadmin / super@2024)
3. `SuperAdminAuthContext` validates credentials against localStorage
4. Session stored in `localStorage.super_admin_auth`
5. Redirects to `/super-admin-dashboard`

### Protected Routes
- `SuperAdminProtectedRoute` wrapper checks authentication
- If not authenticated, redirects to login page
- Session expires after 8 hours

## 🚀 Setup Instructions

### 1. Create Supabase Project
- Go to https://supabase.com
- Create a new project
- Copy Project URL and Anon Key

### 2. Create .env.local
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run SQL Migration
In Supabase SQL Editor, run the migration from:
`supabase/migrations/create_users_table.sql`

### 4. Start Application
```bash
npm run dev
```

## 📊 User Roles

| Role | Permissions |
|------|------------|
| **admin** | Full system access, can manage all users |
| **manager** | Management level access |
| **user** | Regular user access |

## 🔄 Data Flow

```
SuperAdmin Component
        ↓
superAdminService functions
        ↓
Supabase Client
        ↓
PostgreSQL Database (users table)
```

## ⚠️ Important Notes

### Security
- Passwords are NOT stored in the users table
- Use Supabase Auth for production authentication
- Enable Row Level Security (RLS) policies
- Never expose Supabase keys in client code

### Limitations
- Current implementation uses localStorage for passwords
- For production, implement proper password hashing on server
- Use JWT tokens with expiration
- Implement rate limiting on login attempts

### Best Practices
- Always validate input on both client and server
- Use HTTPS in production
- Implement audit logging for user changes
- Regular backups of database
- Monitor for suspicious activities

## 🔗 Integration with Main App

The Super Admin system is completely isolated:
- Separate authentication context
- Separate routes
- Separate UI layout
- No interference with main app authentication

Users managed in Super Admin can later be integrated with the main app's authentication system.

## 📝 Example Usage

```typescript
// In SuperAdmin.tsx
const handleSaveUser = async () => {
  try {
    setIsLoading(true);
    
    if (editingUser) {
      const updated = await superAdminService.updateUser(editingUser.id, {
        fullName: formData.fullName,
        email: formData.email,
        role: formData.role,
      });
      
      if (updated) {
        await loadUsers();
        showToast('User updated successfully', 'success');
      }
    } else {
      const newUser = await superAdminService.addUser({
        username: formData.username,
        fullName: formData.fullName,
        email: formData.email,
        role: formData.role,
        isActive: true,
      });
      
      if (newUser) {
        await loadUsers();
        showToast('User added successfully', 'success');
      }
    }
  } finally {
    setIsLoading(false);
  }
};
```

## 🆘 Troubleshooting

### Issue: "Cannot connect to Supabase"
**Solution**: Check `.env.local` file and verify credentials

### Issue: "Users table not found"
**Solution**: Run the SQL migration in Supabase SQL Editor

### Issue: "Duplicate key error"
**Solution**: Username must be unique, choose a different username

### Issue: "Permission denied"
**Solution**: Check Row Level Security policies in Supabase

## 📞 Support

For issues or questions, refer to:
- Supabase Documentation: https://supabase.com/docs
- Supabase Community: https://discord.supabase.io

---

**Version**: 1.0.0  
**Last Updated**: November 16, 2025
