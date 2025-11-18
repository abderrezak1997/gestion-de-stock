# 📋 Step-by-Step Fix - Visual Guide

## 🎯 Your Current Situation
```
❌ Error: column "isActive" does not exist
Reason: Old table schema exists with lowercase columns
Solution: Delete and recreate with correct schema
```

---

## 🔧 Fix Process (3 Steps)

### STEP 1️⃣: Delete Old Table

```
┌─────────────────────────────────────────────────────┐
│ Supabase SQL Editor                                 │
├─────────────────────────────────────────────────────┤
│                                                     │
│ [New Query]                                         │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │ DROP TABLE IF EXISTS users CASCADE;           │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│ [Run] ← Click here                                 │
│                                                     │
│ Result: ✅ Success                                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**What to do:**
1. Go to Supabase SQL Editor
2. Click "New Query"
3. Copy-paste: `DROP TABLE IF EXISTS users CASCADE;`
4. Click "Run"
5. Wait for "✅ Success"

---

### STEP 2️⃣: Delete Old Function

```
┌─────────────────────────────────────────────────────┐
│ Supabase SQL Editor                                 │
├─────────────────────────────────────────────────────┤
│                                                     │
│ [New Query]                                         │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │ DROP FUNCTION IF EXISTS                       │  │
│ │ update_users_updated_at() CASCADE;            │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│ [Run] ← Click here                                 │
│                                                     │
│ Result: ✅ Success                                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**What to do:**
1. Click "New Query"
2. Copy-paste: `DROP FUNCTION IF EXISTS update_users_updated_at() CASCADE;`
3. Click "Run"
4. Wait for "✅ Success"

---

### STEP 3️⃣: Run Fixed Migration

```
┌─────────────────────────────────────────────────────┐
│ Supabase SQL Editor                                 │
├─────────────────────────────────────────────────────┤
│                                                     │
│ [New Query]                                         │
│                                                     │
│ ┌───────────────────────────────────────────────┐  │
│ │ -- Create users table for Super Admin...      │  │
│ │ CREATE TABLE IF NOT EXISTS users (            │  │
│ │   id UUID PRIMARY KEY DEFAULT gen_random...   │  │
│ │   username VARCHAR(255) UNIQUE NOT NULL,     │  │
│ │   "fullName" VARCHAR(255) NOT NULL,          │  │
│ │   email VARCHAR(255),                        │  │
│ │   role VARCHAR(50) NOT NULL DEFAULT 'user'   │  │
│ │   CHECK (role IN ('admin', 'manager', ...    │  │
│ │   "isActive" BOOLEAN NOT NULL DEFAULT true,  │  │
│ │   "createdAt" TIMESTAMP WITH TIME ZONE...    │  │
│ │   "lastLogin" TIMESTAMP WITH TIME ZONE,      │  │
│ │   updated_at TIMESTAMP WITH TIME ZONE...     │  │
│ │ );                                            │  │
│ │                                               │  │
│ │ CREATE INDEX IF NOT EXISTS idx_users_...     │  │
│ │ ...                                           │  │
│ │ INSERT INTO users (username, "fullName"...)  │  │
│ │ VALUES ('superadmin', 'Super Admin'...)      │  │
│ └───────────────────────────────────────────────┘  │
│                                                     │
│ [Run] ← Click here                                 │
│                                                     │
│ Result: ✅ Success                                │
│                                                     │
└─────────────────────────────────────────────────────┘
```

**What to do:**
1. Click "New Query"
2. Copy the ENTIRE fixed SQL (see below)
3. Click "Run"
4. Wait for "✅ Success"

---

## 📋 Complete Fixed SQL to Paste

Copy and paste this ENTIRE code in Step 3:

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

---

## ✅ Verification Checklist

After all 3 steps, verify:

```
✅ Step 1: Deleted old table
   - Ran: DROP TABLE IF EXISTS users CASCADE;
   - Got: ✅ Success

✅ Step 2: Deleted old function
   - Ran: DROP FUNCTION IF EXISTS update_users_updated_at() CASCADE;
   - Got: ✅ Success

✅ Step 3: Ran fixed migration
   - Ran: Complete SQL code above
   - Got: ✅ Success

✅ Step 4: Verify in Table Editor
   - Go to Table Editor
   - Click "users" table
   - See columns with correct names:
     ✅ "fullName" (with quotes)
     ✅ "isActive" (with quotes)
     ✅ "createdAt" (with quotes)
     ✅ "lastLogin" (with quotes)
   - See "superadmin" user in data
```

---

## 🎯 Quick Checklist

| # | Action | Status |
|---|--------|--------|
| 1 | Delete old table | ⬜ TODO |
| 2 | Delete old function | ⬜ TODO |
| 3 | Run fixed migration | ⬜ TODO |
| 4 | Verify in Table Editor | ⬜ TODO |
| 5 | Start app: npm run dev | ⬜ TODO |
| 6 | Test Super Admin login | ⬜ TODO |

---

## 🚀 After This Works

```
1. Start your app
   npm run dev

2. Go to Super Admin
   http://localhost:5173/super-admin-login

3. Login with
   Username: superadmin
   Password: super@2024

4. Test features
   - Add new user
   - Edit user
   - Delete user
   - Check Supabase for changes
```

---

## 🎉 Success Indicators

When it's working:
- ✅ All 3 SQL queries run successfully
- ✅ Table Editor shows "users" table
- ✅ All columns have correct names with quotes
- ✅ "superadmin" user exists in table
- ✅ App starts without errors
- ✅ Super Admin login works
- ✅ Can add/edit/delete users

---

## ⚠️ Important Reminders

- ⚠️ **Run queries separately** - Don't combine them
- ⚠️ **Wait for success** - Each query must complete
- ⚠️ **Check Table Editor** - Verify structure after
- ⚠️ **Copy entire SQL** - Don't copy just parts
- ⚠️ **Use correct quotes** - Double quotes around column names

---

**Follow these steps and your error will be fixed!** ✅
