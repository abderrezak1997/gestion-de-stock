# 🎨 Visual Guide - SQL Migration in Supabase

## Complete Visual Walkthrough

### 1️⃣ Login to Supabase

```
┌─────────────────────────────────────┐
│  https://supabase.com               │
│                                     │
│  [Sign In] [Start Project]          │
│                                     │
│  Email: your-email@example.com      │
│  Password: ••••••••••              │
│                                     │
│  [Sign In]                          │
└─────────────────────────────────────┘
```

### 2️⃣ Select Your Project

```
┌─────────────────────────────────────┐
│  Your Projects                      │
│                                     │
│  ┌─────────────────────────────┐   │
│  │ 🗂️ gestion-stock            │   │
│  │ Status: Active              │   │
│  │ Region: Europe West         │   │
│  │                             │   │
│  │ [Click to Open]             │   │
│  └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

### 3️⃣ Supabase Dashboard Layout

```
┌──────────────────────────────────────────────────────────────┐
│ Supabase Project: gestion-stock                              │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ ┌─────────────────┐  ┌──────────────────────────────────┐   │
│ │ LEFT SIDEBAR    │  │ MAIN CONTENT AREA                │   │
│ │                 │  │                                  │   │
│ │ 📊 Dashboard    │  │ Welcome to Supabase              │   │
│ │ 🗂️ Table Editor │  │                                  │   │
│ │ 📝 SQL Editor ◄─┼──┤ [Click SQL Editor]               │   │
│ │ 🔐 Auth         │  │                                  │   │
│ │ ⚙️ Settings     │  │                                  │   │
│ │                 │  │                                  │   │
│ └─────────────────┘  └──────────────────────────────────┘   │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 4️⃣ Click on SQL Editor

```
Step 1: Look at LEFT SIDEBAR
Step 2: Find "SQL Editor" (📝 icon)
Step 3: Click on it

RESULT:
┌──────────────────────────────────────────────────────────────┐
│ SQL Editor                                                   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ [New Query] [▼ Saved Queries]                               │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │                                                          │ │
│ │  (Empty editor - ready for SQL code)                    │ │
│ │                                                          │ │
│ │                                                          │ │
│ │                                                          │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
│ [Run] [Format] [Save]                                       │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 5️⃣ Create New Query

```
Click the [New Query] button

RESULT:
┌──────────────────────────────────────────────────────────────┐
│ SQL Editor                                                   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ [New Query] [▼ Saved Queries]                               │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Query 1                                                  │ │
│ │ ┌──────────────────────────────────────────────────────┐ │ │
│ │ │                                                      │ │ │
│ │ │  (Blank editor ready for code)                      │ │ │
│ │ │                                                      │ │ │
│ │ │                                                      │ │ │
│ │ └──────────────────────────────────────────────────────┘ │ │
│ │                                                          │ │
│ │ [Run] [Format] [Save]                                  │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 6️⃣ Paste SQL Code

```
Step 1: Click in the editor area
Step 2: Press Ctrl+V (paste)

RESULT:
┌──────────────────────────────────────────────────────────────┐
│ SQL Editor                                                   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Query 1                                                  │ │
│ │ ┌──────────────────────────────────────────────────────┐ │ │
│ │ │ -- Create users table for Super Admin               │ │ │
│ │ │ CREATE TABLE IF NOT EXISTS users (                  │ │ │
│ │ │   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),   │ │ │
│ │ │   username VARCHAR(255) UNIQUE NOT NULL,           │ │ │
│ │ │   fullName VARCHAR(255) NOT NULL,                  │ │ │
│ │ │   email VARCHAR(255),                              │ │ │
│ │ │   role VARCHAR(50) NOT NULL DEFAULT 'user'         │ │ │
│ │ │   CHECK (role IN ('admin', 'manager', 'user')),    │ │ │
│ │ │   isActive BOOLEAN NOT NULL DEFAULT true,          │ │ │
│ │ │   createdAt TIMESTAMP WITH TIME ZONE NOT NULL      │ │ │
│ │ │   DEFAULT NOW(),                                   │ │ │
│ │ │   lastLogin TIMESTAMP WITH TIME ZONE,              │ │ │
│ │ │   updated_at TIMESTAMP WITH TIME ZONE NOT NULL     │ │ │
│ │ │   DEFAULT NOW()                                    │ │ │
│ │ │ );                                                 │ │ │
│ │ │                                                    │ │ │
│ │ │ -- Create indexes...                              │ │ │
│ │ │ CREATE INDEX IF NOT EXISTS idx_users_username...  │ │ │
│ │ │                                                    │ │ │
│ │ └──────────────────────────────────────────────────────┘ │ │
│ │                                                          │ │
│ │ [Run] [Format] [Save]                                  │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 7️⃣ Run the SQL

```
Method 1: Click [Run] button
Method 2: Press Ctrl+Enter

┌──────────────────────────────────────────────────────────────┐
│ SQL Editor                                                   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ [New Query] [▼ Saved Queries]                               │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Query 1                                                  │ │
│ │ ┌──────────────────────────────────────────────────────┐ │ │
│ │ │ -- SQL Code Here...                                 │ │ │
│ │ │ CREATE TABLE IF NOT EXISTS users (                  │ │ │
│ │ │   ...                                               │ │ │
│ │ │                                                      │ │ │
│ │ └──────────────────────────────────────────────────────┘ │ │
│ │                                                          │ │
│ │ [Run] ◄── CLICK HERE                                   │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
│ ⏳ Executing query...                                        │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 8️⃣ Wait for Success Message

```
After clicking Run, wait for result at the bottom:

┌──────────────────────────────────────────────────────────────┐
│ SQL Editor                                                   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ [SQL Code Area]                                              │
│                                                               │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Results                                                  │ │
│ │ ┌──────────────────────────────────────────────────────┐ │ │
│ │ │ ✅ Success                                           │ │ │
│ │ │ Query executed successfully                          │ │ │
│ │ │ Execution time: 245ms                               │ │ │
│ │ │                                                      │ │ │
│ │ │ Rows affected: 1                                    │ │ │
│ │ └──────────────────────────────────────────────────────┘ │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
└──────────────────────────────────────────────────────────────┘

✅ GREEN = SUCCESS!
```

### 9️⃣ Verify in Table Editor

```
Step 1: Click "Table Editor" in left sidebar
Step 2: Look for "users" table in the list

RESULT:
┌──────────────────────────────────────────────────────────────┐
│ Table Editor                                                 │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ Tables:                                                      │
│ ├─ categories                                                │
│ ├─ clients                                                   │
│ ├─ movements                                                 │
│ ├─ products                                                  │
│ ├─ settings                                                  │
│ ├─ suppliers                                                 │
│ └─ users ◄── NEW TABLE! ✅                                  │
│                                                               │
│ Click on "users" to see columns:                            │
│ ┌──────────────────────────────────────────────────────────┐ │
│ │ Column Name      │ Type                                  │ │
│ ├──────────────────┼───────────────────────────────────────┤ │
│ │ id               │ uuid                                  │ │
│ │ username         │ varchar(255)                          │ │
│ │ fullName         │ varchar(255)                          │ │
│ │ email            │ varchar(255)                          │ │
│ │ role             │ varchar(50)                           │ │
│ │ isActive         │ boolean                               │ │
│ │ createdAt        │ timestamp with time zone              │ │
│ │ lastLogin        │ timestamp with time zone              │ │
│ │ updated_at       │ timestamp with time zone              │ │
│ └──────────────────────────────────────────────────────────┘ │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

### 🔟 Check Default Data

```
In Table Editor, click on "users" table:

┌──────────────────────────────────────────────────────────────┐
│ users Table                                                  │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ ┌────┬────────────┬──────────────────┬───────┬────────────┐ │
│ │ id │ username   │ fullName         │ role  │ isActive   │ │
├────┼────────────┼──────────────────┼───────┼────────────┤ │
│ │ .. │ superadmin │ Super Administr. │ admin │ true       │ │
│ └────┴────────────┴──────────────────┴───────┴────────────┘ │
│                                                               │
│ ✅ Default Super Admin user created!                        │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

## 🎯 Complete Flow Diagram

```
START
  ↓
1. Go to https://supabase.com
  ↓
2. Login to your account
  ↓
3. Select "gestion-stock" project
  ↓
4. Click "SQL Editor" in left sidebar
  ↓
5. Click "New Query" button
  ↓
6. Paste SQL code (Ctrl+V)
  ↓
7. Click "Run" button (or Ctrl+Enter)
  ↓
8. Wait for "✅ Success" message
  ↓
9. Go to "Table Editor"
  ↓
10. Verify "users" table exists
  ↓
11. Check columns and default data
  ↓
SUCCESS! ✅
  ↓
Start your app: npm run dev
```

## 🎨 Color Legend

```
🟢 GREEN = Success/Ready
🔴 RED = Error/Problem
🟡 YELLOW = Warning/Processing
🔵 BLUE = Information
```

## 📍 Key Locations

```
Supabase Dashboard
│
├─ LEFT SIDEBAR (Navigation)
│  ├─ Dashboard
│  ├─ Table Editor ◄── Verify tables here
│  ├─ SQL Editor ◄── Run migrations here
│  ├─ Auth
│  └─ Settings
│
└─ MAIN AREA (Content)
   ├─ Query Editor
   ├─ Results Panel
   └─ Status Messages
```

## ✅ Success Indicators

```
✅ You see "Success" message
✅ "users" table appears in Table Editor
✅ All 9 columns are visible
✅ "superadmin" user is in the table
✅ No error messages
```

## ❌ Error Indicators

```
❌ Red error message
❌ "Table already exists" (this is OK - run again)
❌ "Syntax error" (check SQL code)
❌ "Permission denied" (check login)
```

---

**Next Step:** Your database is ready! Start your app with `npm run dev` 🚀
