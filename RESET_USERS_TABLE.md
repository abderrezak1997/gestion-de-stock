# 🔄 Reset Users Table - Complete Fix

## ⚠️ The Problem
The `users` table already exists with the old schema (lowercase column names). The `IF NOT EXISTS` clause prevents the new schema from being created.

## ✅ Solution: Delete and Recreate

### Step 1️⃣: Delete the Old Table

**In Supabase SQL Editor, run this FIRST:**

```sql
-- Drop the old users table completely
DROP TABLE IF EXISTS users CASCADE;
```

**Steps:**
1. Go to Supabase → SQL Editor
2. Click "New Query"
3. Paste the code above
4. Click "Run"
5. Wait for "✅ Success"

### Step 2️⃣: Delete the Old Trigger Function

**Run this in a NEW query:**

```sql
-- Drop the old trigger function
DROP FUNCTION IF EXISTS update_users_updated_at() CASCADE;
```

**Steps:**
1. Click "New Query"
2. Paste the code above
3. Click "Run"
4. Wait for "✅ Success"

### Step 3️⃣: Now Run the Fixed Migration

**Run the complete fixed SQL:**

```sql
-- Create users table for Super Admin user management
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(255) UNIQUE NOT NULL,
  "fullName" VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'manager', 'user')),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  "lastLogin" TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Create index on role for filtering
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Create index on isActive for filtering
CREATE INDEX IF NOT EXISTS idx_users_isactive ON users("isActive");

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policy for super admin access
CREATE POLICY "Super admin can manage all users" ON users
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_users_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at_trigger
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_users_updated_at();

-- Insert default super admin user
INSERT INTO users (username, "fullName", email, role, "isActive")
VALUES ('superadmin', 'Super Administrator', 'admin@onsc.dz', 'admin', true)
ON CONFLICT (username) DO NOTHING;
```

**Steps:**
1. Click "New Query"
2. Paste the ENTIRE code above
3. Click "Run"
4. Wait for "✅ Success"

## 🎯 Quick Summary

| Step | Action | SQL |
|------|--------|-----|
| 1 | Delete old table | `DROP TABLE IF EXISTS users CASCADE;` |
| 2 | Delete old function | `DROP FUNCTION IF EXISTS update_users_updated_at() CASCADE;` |
| 3 | Run fixed migration | Paste the complete SQL above |

## ✅ Verification

After running all three steps:

1. **Go to Table Editor**
2. **Click "users" table**
3. **Verify columns:**
   - ✅ id
   - ✅ username
   - ✅ "fullName" (with quotes in name)
   - ✅ email
   - ✅ role
   - ✅ "isActive" (with quotes in name)
   - ✅ "createdAt" (with quotes in name)
   - ✅ "lastLogin" (with quotes in name)
   - ✅ updated_at

4. **Check data:**
   - Should see "superadmin" user

## 🚨 Important Notes

- ⚠️ **Delete first, then create** - Don't skip the delete steps
- ⚠️ **Run each query separately** - Don't combine them
- ⚠️ **Wait for success** - Make sure each query completes
- ⚠️ **Check Table Editor** - Verify the table structure after

## 🎉 After This Works

1. Start your app: `npm run dev`
2. Go to: `http://localhost:5173/super-admin-login`
3. Login with:
   - Username: `superadmin`
   - Password: `super@2024`
4. Test adding/editing/deleting users

## 📝 Why This Happens

PostgreSQL doesn't allow modifying column definitions with `IF NOT EXISTS`. The table must be completely deleted and recreated with the correct schema.

---

**Follow these 3 steps and it will work!** ✅
