# ⚡ Quick Start - Supabase Integration

## 🎯 5-Minute Setup

### Step 1: Create Supabase Project (2 min)
```
1. Go to https://supabase.com
2. Click "Start your project"
3. Sign in with GitHub or email
4. Click "New Project"
5. Fill in:
   - Name: gestion-stock
   - Password: [strong password]
   - Region: Europe West (or your region)
   - Plan: Free
6. Click "Create new project"
7. Wait 2-3 minutes...
```

### Step 2: Get API Keys (1 min)
```
1. In Supabase dashboard, go to Settings ⚙️
2. Click "API"
3. Copy:
   - Project URL
   - anon public key
```

### Step 3: Create .env.local (1 min)
In project root, create `.env.local`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### Step 4: Create Database Tables (1 min)
```
1. In Supabase, go to SQL Editor
2. Click "New Query"
3. Copy-paste from: supabase/migrations/create_users_table.sql
4. Click "Run"
5. Wait for "Success" message
```

### Step 5: Start App (1 min)
```bash
npm run dev
```

## 🚀 Access Super Admin

- **URL**: http://localhost:5173/super-admin-login
- **Username**: `superadmin`
- **Password**: `super@2024`

## ✅ Test It Works

1. Login to Super Admin
2. Click "إضافة مستخدم جديد" (Add New User)
3. Fill in form:
   - Username: `test_user`
   - Full Name: `Test User`
   - Email: `test@example.com`
   - Role: `manager`
   - Password: `test123`
4. Click "حفظ" (Save)
5. Check Supabase: Settings → SQL Editor → `SELECT * FROM users;`

## 📊 What's in Supabase Now

### Users Table
```
id          | username    | fullName   | email              | role    | isActive | createdAt
------------|-------------|------------|-------------------|---------|----------|----------
uuid        | superadmin  | Super...   | admin@onsc.dz      | admin   | true     | 2025-11-16
uuid        | test_user   | Test User  | test@example.com   | manager | true     | 2025-11-16
```

## 🔧 Available Functions

```typescript
// In SuperAdmin.tsx, all these work now:

// Get all users
const users = await superAdminService.fetchUsers();

// Add user
await superAdminService.addUser({ username, fullName, email, role, isActive });

// Update user
await superAdminService.updateUser(id, { fullName, email, role });

// Delete user
await superAdminService.deleteUser(id);

// Toggle status
await superAdminService.toggleUserStatus(id, isActive);

// Check if username exists
const exists = await superAdminService.checkUsernameExists('john_doe');

// Get stats
const stats = await superAdminService.getUserStatistics();
// Returns: { total: 10, active: 8, admins: 2 }
```

## 🐛 Troubleshooting

### "Cannot connect to Supabase"
✅ Check `.env.local` file exists with correct values

### "users table not found"
✅ Run SQL migration in Supabase SQL Editor

### "Duplicate key error"
✅ Username must be unique, use different username

### "Permission denied"
✅ Check RLS policies in Supabase (should allow all for now)

## 📚 Full Documentation

- **Setup Guide**: `SUPABASE_SETUP.md`
- **Integration Guide**: `SUPABASE_INTEGRATION_GUIDE.md`
- **Changes Summary**: `SUPABASE_CHANGES_SUMMARY.md`

## 🎉 You're Done!

Your Super Admin system is now connected to Supabase! 🚀

---

**Next Steps:**
1. ✅ Test user CRUD operations
2. ✅ Verify data in Supabase dashboard
3. ✅ Add more users
4. ✅ Test all features

**Questions?** Check the full documentation files!
