# 🔧 Fix: Column Case Sensitivity Error

## ❌ Error You Got
```
Error: Failed to run sql query: ERROR: 42703: column "isactive" does not exist
```

## 🎯 What Caused It
PostgreSQL treats unquoted identifiers as lowercase. When you use `isActive` without quotes, PostgreSQL converts it to `isactive` (lowercase), which doesn't match the column definition.

## ✅ Solution Applied

I've already fixed the SQL migration file! Here's what changed:

### Before (❌ Wrong)
```sql
CREATE TABLE IF NOT EXISTS users (
  ...
  isActive BOOLEAN NOT NULL DEFAULT true,
  createdAt TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  fullName VARCHAR(255) NOT NULL,
  lastLogin TIMESTAMP WITH TIME ZONE,
  ...
);
```

### After (✅ Fixed)
```sql
CREATE TABLE IF NOT EXISTS users (
  ...
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  "fullName" VARCHAR(255) NOT NULL,
  "lastLogin" TIMESTAMP WITH TIME ZONE,
  ...
);
```

**Key Change:** Added double quotes around camelCase column names!

## 🚀 What to Do Now

### Step 1: Delete the Old Table (if it was partially created)
In Supabase SQL Editor:
```sql
DROP TABLE IF EXISTS users CASCADE;
```

### Step 2: Copy the Updated SQL
The file has been fixed: `supabase/migrations/create_users_table.sql`

### Step 3: Run the Migration Again
1. Go to Supabase SQL Editor
2. Create new query
3. Copy the updated SQL code
4. Click "Run"
5. Wait for "✅ Success"

### Step 4: Verify
1. Go to Table Editor
2. Click "users" table
3. You should see all columns with correct names:
   - "isActive" ✅
   - "createdAt" ✅
   - "fullName" ✅
   - "lastLogin" ✅

## 📝 Why This Matters

PostgreSQL has strict rules about identifiers:

| Format | Behavior | Example |
|--------|----------|---------|
| Unquoted | Converted to lowercase | `isActive` → `isactive` |
| Quoted | Preserved exactly | `"isActive"` → `isActive` |

So when you reference a column:
- ❌ `isActive` looks for `isactive` (doesn't exist)
- ✅ `"isActive"` looks for `isActive` (exists!)

## 🔄 Updated Files

The following file has been fixed:
- ✅ `supabase/migrations/create_users_table.sql`

The service file doesn't need changes because Supabase client handles the mapping automatically.

## ✨ Complete Fixed SQL

Here's the corrected SQL code to use:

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

## 🎉 Next Steps

1. ✅ Delete old table (if exists)
2. ✅ Run the fixed SQL
3. ✅ Verify in Table Editor
4. ✅ Start your app
5. ✅ Test Super Admin

---

**The fix is ready! Try running the migration again.** 🚀
