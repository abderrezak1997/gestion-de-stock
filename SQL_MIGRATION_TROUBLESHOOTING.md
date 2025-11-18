# 🔧 SQL Migration Troubleshooting Guide

## Common Issues & Solutions

---

## ❌ Issue 1: "Table already exists"

### Error Message
```
ERROR: relation "users" already exists
```

### Why It Happens
- You ran the migration twice
- The table was created in a previous attempt

### ✅ Solution
**This is NOT a problem!** The SQL includes `IF NOT EXISTS` to prevent this.

**What to do:**
1. Just click "Run" again
2. It will skip the CREATE TABLE and run the rest
3. This is safe and expected

---

## ❌ Issue 2: "Syntax error"

### Error Message
```
ERROR: syntax error at or near "CREATE"
```

### Why It Happens
- SQL code was not fully copied
- Missing semicolons
- Extra spaces or characters

### ✅ Solution
1. **Delete the current query**
   - Click the "X" on the query tab
   - Click "New Query"

2. **Copy the SQL again carefully**
   - Open: `supabase/migrations/create_users_table.sql`
   - Select ALL (Ctrl+A)
   - Copy (Ctrl+C)

3. **Paste in fresh editor**
   - Click in the editor
   - Paste (Ctrl+V)

4. **Run again**
   - Click "Run" or Ctrl+Enter

---

## ❌ Issue 3: "Permission denied"

### Error Message
```
ERROR: permission denied for schema public
```

### Why It Happens
- Not logged in as project owner
- Insufficient permissions
- Wrong Supabase account

### ✅ Solution
1. **Check your login**
   - Click your profile (top right)
   - Verify you're logged in

2. **Verify project access**
   - Make sure you're in the correct project
   - Check project name matches "gestion-stock"

3. **Check user role**
   - Go to Settings → Team
   - Verify your role is "Owner" or "Developer"

4. **Try a different browser**
   - Clear cache (Ctrl+Shift+Delete)
   - Log out and log back in

---

## ❌ Issue 4: "Nothing happens when I click Run"

### Why It Happens
- SQL code is empty
- Browser issue
- Network problem

### ✅ Solution
1. **Check the editor is not empty**
   - Make sure SQL code is visible
   - If empty, paste the code again

2. **Try keyboard shortcut**
   - Instead of clicking "Run"
   - Press Ctrl+Enter

3. **Refresh the page**
   - Press F5
   - Wait for page to load
   - Try again

4. **Check internet connection**
   - Make sure you're connected to internet
   - Try another website to verify

---

## ❌ Issue 5: "Can't see the users table"

### Why It Happens
- Table wasn't created
- Page not refreshed
- Looking in wrong place

### ✅ Solution
1. **Refresh the page**
   - Press F5
   - Wait for page to load

2. **Go to Table Editor**
   - Left sidebar → "Table Editor"
   - Wait for tables to load

3. **Scroll down in table list**
   - The "users" table should be at the bottom
   - Scroll down if needed

4. **Check the query ran successfully**
   - Go back to SQL Editor
   - Look for "✅ Success" message
   - If not there, run the query again

---

## ❌ Issue 6: "Columns are missing"

### Why It Happens
- Migration didn't complete
- Only partial code was pasted
- Query was interrupted

### ✅ Solution
1. **Delete the incomplete table**
   - Go to Table Editor
   - Right-click on "users" table
   - Click "Delete table"
   - Confirm deletion

2. **Run the full migration again**
   - Go to SQL Editor
   - Create new query
   - Paste the ENTIRE SQL code
   - Click Run

3. **Verify all columns exist**
   - Go to Table Editor
   - Click on "users" table
   - Check all 9 columns are there:
     - id
     - username
     - fullName
     - email
     - role
     - isActive
     - createdAt
     - lastLogin
     - updated_at

---

## ❌ Issue 7: "Can't paste the code"

### Why It Happens
- Copy didn't work
- Clipboard is empty
- Browser issue

### ✅ Solution
1. **Try copying again**
   - Open the migration file
   - Select all (Ctrl+A)
   - Copy (Ctrl+C)

2. **Paste in a text editor first**
   - Open Notepad
   - Paste (Ctrl+V)
   - If it works, copy from Notepad
   - Paste in Supabase

3. **Manual entry (last resort)**
   - If copy-paste doesn't work
   - Type the SQL manually
   - Or use the code from this guide

---

## ❌ Issue 8: "Default superadmin user not created"

### Error Message
```
No rows in users table
```

### Why It Happens
- INSERT statement didn't run
- Conflict with existing user
- Partial migration

### ✅ Solution
1. **Check if user exists**
   - Go to Table Editor
   - Click "users" table
   - Look for "superadmin" row

2. **If user doesn't exist, add it manually**
   - Go to SQL Editor
   - Create new query
   - Paste this:
   ```sql
   INSERT INTO users (username, fullName, email, role, isActive)
   VALUES ('superadmin', 'Super Administrator', 'admin@onsc.dz', 'admin', true)
   ON CONFLICT (username) DO NOTHING;
   ```
   - Click Run

3. **Verify it was added**
   - Go to Table Editor
   - Click "users" table
   - You should see the superadmin row

---

## ❌ Issue 9: "Indexes not created"

### Why It Happens
- Partial migration
- Indexes already exist
- Syntax error in index creation

### ✅ Solution
1. **Check if indexes exist**
   - Go to SQL Editor
   - Create new query
   - Paste:
   ```sql
   SELECT * FROM pg_indexes WHERE tablename = 'users';
   ```
   - Click Run
   - Look for idx_users_username, idx_users_role, idx_users_isActive

2. **If indexes are missing, create them**
   - Go to SQL Editor
   - Create new query
   - Paste:
   ```sql
   CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
   CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
   CREATE INDEX IF NOT EXISTS idx_users_isActive ON users(isActive);
   ```
   - Click Run

---

## ❌ Issue 10: "RLS Policy not working"

### Why It Happens
- Policy wasn't created
- Policy is too restrictive
- Authentication issue

### ✅ Solution
1. **Check if policy exists**
   - Go to SQL Editor
   - Create new query
   - Paste:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'users';
   ```
   - Click Run

2. **If policy is missing, create it**
   - Go to SQL Editor
   - Create new query
   - Paste:
   ```sql
   CREATE POLICY "Super admin can manage all users" ON users
     FOR ALL USING (true) WITH CHECK (true);
   ```
   - Click Run

3. **If policy is too restrictive**
   - Drop the old policy:
   ```sql
   DROP POLICY "Super admin can manage all users" ON users;
   ```
   - Create a new one with the code above

---

## 🔍 Verification Checklist

After running the migration, verify everything:

```
✅ Check 1: Table exists
   - Go to Table Editor
   - Look for "users" table

✅ Check 2: All columns exist
   - Click "users" table
   - Verify 9 columns:
     id, username, fullName, email, role, isActive, 
     createdAt, lastLogin, updated_at

✅ Check 3: Indexes created
   - Run: SELECT * FROM pg_indexes WHERE tablename = 'users';
   - Should see 3 indexes

✅ Check 4: RLS enabled
   - Run: SELECT * FROM pg_tables WHERE tablename = 'users';
   - Should see row level security = true

✅ Check 5: Default user exists
   - Go to Table Editor
   - Click "users" table
   - Should see "superadmin" row

✅ Check 6: Trigger created
   - Run: SELECT * FROM pg_trigger WHERE tgrelname = 'users';
   - Should see trigger
```

---

## 🆘 Still Having Issues?

### Step 1: Collect Information
- Screenshot of the error
- The exact error message
- What step you're on

### Step 2: Try the Nuclear Option
**Delete and start over:**

1. Go to Table Editor
2. Right-click "users" table
3. Click "Delete table"
4. Confirm deletion
5. Go to SQL Editor
6. Create new query
7. Paste the FULL migration code
8. Click Run
9. Verify in Table Editor

### Step 3: Check Supabase Status
- Go to https://status.supabase.com
- Make sure all services are green
- If red, wait for maintenance to complete

### Step 4: Contact Support
- Supabase Discord: https://discord.supabase.io
- Supabase Docs: https://supabase.com/docs
- GitHub Issues: https://github.com/supabase/supabase/issues

---

## 📝 Quick Reference

| Issue | Solution |
|-------|----------|
| Table already exists | Run again (it's safe) |
| Syntax error | Copy code again carefully |
| Permission denied | Check login and role |
| Nothing happens | Try Ctrl+Enter or refresh |
| Can't see table | Refresh page and check Table Editor |
| Missing columns | Delete table and run again |
| Can't paste | Try copying from migration file |
| No default user | Manually insert it |
| Indexes missing | Create them manually |
| RLS not working | Create policy manually |

---

## ✅ Success Indicators

You'll know it worked when:
- ✅ "Success" message appears
- ✅ "users" table visible in Table Editor
- ✅ All 9 columns present
- ✅ "superadmin" user in table
- ✅ No error messages
- ✅ App can fetch users from Supabase

---

**Need help?** Check these files:
- `HOW_TO_RUN_SQL_MIGRATION.md` - Step-by-step guide
- `SQL_MIGRATION_VISUAL_GUIDE.md` - Visual walkthrough
- `SUPABASE_SETUP.md` - Full setup guide
