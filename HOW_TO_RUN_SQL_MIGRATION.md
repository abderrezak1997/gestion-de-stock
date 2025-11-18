# 📝 How to Run SQL Migration in Supabase SQL Editor

## Step-by-Step Guide

### Step 1️⃣: Open Supabase Dashboard
1. Go to https://supabase.com
2. Log in to your account
3. Click on your project (gestion-stock)
4. You should see the main dashboard

### Step 2️⃣: Navigate to SQL Editor
1. On the left sidebar, look for **"SQL Editor"**
2. Click on it
3. You'll see a blank SQL editor window

**Screenshot indicators:**
- Left sidebar menu
- SQL Editor option (looks like a code icon)
- Main editor area in the center

### Step 3️⃣: Create a New Query
1. Click the **"New Query"** button (usually at the top)
2. Or click the **"+"** icon next to existing queries
3. A new blank SQL editor will open

### Step 4️⃣: Copy the SQL Code
There are two options:

#### Option A: Copy from Migration File
1. Open the file: `supabase/migrations/create_users_table.sql`
2. Select all the code (Ctrl+A)
3. Copy it (Ctrl+C)

#### Option B: Copy from Here
Copy this entire SQL code:

```sql
-- Create users table for Super Admin user management
CREATE TABLE IF NOT EXISTS users (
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

-- Create index on username for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Create index on role for filtering
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Create index on isActive for filtering
CREATE INDEX IF NOT EXISTS idx_users_isActive ON users(isActive);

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
INSERT INTO users (username, fullName, email, role, isActive)
VALUES ('superadmin', 'Super Administrator', 'admin@onsc.dz', 'admin', true)
ON CONFLICT (username) DO NOTHING;
```

### Step 5️⃣: Paste the SQL Code
1. Click in the SQL editor window (the blank area)
2. Paste the code (Ctrl+V)
3. You should see the SQL code in the editor

**Visual Check:**
- The editor should show all the SQL commands
- You should see CREATE TABLE, CREATE INDEX, etc.

### Step 6️⃣: Run the SQL
There are two ways to run it:

#### Method 1: Click "Run" Button
1. Look for the **"Run"** button (usually green, at the top right)
2. Click it
3. Wait for execution...

#### Method 2: Keyboard Shortcut
1. Press **Ctrl+Enter** (Windows/Linux) or **Cmd+Enter** (Mac)
2. The query will execute immediately

### Step 7️⃣: Wait for Success
1. Look at the bottom of the editor for the result
2. You should see a message like:
   ```
   ✅ Success
   ```
   or
   ```
   Query executed successfully
   ```

**If you see errors:**
- ❌ Check the error message
- ❌ Make sure you copied all the code
- ❌ Try running again

### Step 8️⃣: Verify the Table Was Created
1. On the left sidebar, click **"Table Editor"**
2. You should see a list of tables
3. Look for **"users"** table in the list
4. Click on it to see the structure

**You should see these columns:**
- id
- username
- fullName
- email
- role
- isActive
- createdAt
- lastLogin
- updated_at

## ✅ Success Checklist

- [ ] Opened Supabase SQL Editor
- [ ] Created new query
- [ ] Pasted SQL code
- [ ] Clicked "Run" button
- [ ] Saw "Success" message
- [ ] Verified "users" table exists in Table Editor
- [ ] Saw all columns in the table

## 🎯 What Each Part Does

### 1. Create Table
```sql
CREATE TABLE IF NOT EXISTS users (...)
```
Creates the main users table with all columns

### 2. Create Indexes
```sql
CREATE INDEX idx_users_username ON users(username);
```
Makes searches faster by indexing important columns

### 3. Enable Security
```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
```
Enables row-level security for the table

### 4. Create Policy
```sql
CREATE POLICY "Super admin can manage all users" ON users ...
```
Allows Super Admin to access all user data

### 5. Create Trigger
```sql
CREATE TRIGGER update_users_updated_at_trigger ...
```
Automatically updates the `updated_at` timestamp when a user is modified

### 6. Insert Default User
```sql
INSERT INTO users (username, fullName, email, role, isActive)
VALUES ('superadmin', 'Super Administrator', 'admin@onsc.dz', 'admin', true)
```
Creates the default Super Admin user

## 🐛 Troubleshooting

### Problem: "Table already exists"
**Solution:** This is okay! The `IF NOT EXISTS` clause prevents errors if you run it twice. Just click Run again.

### Problem: "Syntax error"
**Solution:** 
- Make sure you copied the entire code
- Check for missing semicolons
- Try copying again from the migration file

### Problem: "Permission denied"
**Solution:**
- Make sure you're logged in as the project owner
- Check your Supabase permissions
- Try creating a new project

### Problem: "Nothing happens when I click Run"
**Solution:**
- Make sure the SQL code is in the editor
- Try using Ctrl+Enter instead
- Refresh the page and try again

### Problem: "Can't see the users table"
**Solution:**
- Go to Table Editor
- Refresh the page (F5)
- The table should appear in the list

## 📸 Visual Guide

```
Supabase Dashboard
    ↓
Left Sidebar → SQL Editor
    ↓
Click "New Query"
    ↓
Paste SQL Code
    ↓
Click "Run" or Ctrl+Enter
    ↓
See "Success" Message ✅
    ↓
Go to Table Editor
    ↓
See "users" table ✅
```

## 🎉 You're Done!

Once you see the "users" table in the Table Editor, the migration is complete! 

**Next Step:** Start your app with `npm run dev` and test the Super Admin functionality.

---

## 📝 Quick Reference

| Action | How To |
|--------|--------|
| Open SQL Editor | Left sidebar → SQL Editor |
| Create new query | Click "New Query" button |
| Paste code | Ctrl+V |
| Run query | Click "Run" or Ctrl+Enter |
| Check result | Look at bottom of editor |
| Verify table | Go to Table Editor |

## 💡 Tips

- ✅ Always copy the entire SQL code
- ✅ Run the query only once (it has `IF NOT EXISTS`)
- ✅ Check the success message at the bottom
- ✅ Verify in Table Editor before moving on
- ✅ If something goes wrong, you can delete the table and run again

---

**Questions?** Check the other documentation files:
- `SUPABASE_SETUP.md` - Full setup guide
- `QUICK_START_SUPABASE.md` - Quick start guide
- `SUPABASE_INTEGRATION_GUIDE.md` - Technical details
