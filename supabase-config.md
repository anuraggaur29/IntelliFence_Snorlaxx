# Supabase Configuration Setup

## Prerequisites
1. Create a Supabase account at https://supabase.com
2. Create a new project in your Supabase dashboard

## Setup Instructions

### 1. Get Your Supabase Credentials
1. Go to your Supabase project dashboard
2. Navigate to **Settings > API**
3. Copy the following values:
   - **Project URL** (something like: `https://your-project-ref.supabase.co`)
   - **Anon/Public Key** (starts with `eyJ...`)

### 2. Update the JavaScript Configuration
Open `script.js` and find the `SupabaseAuth` constructor (around line 1020), then replace:

```javascript
// Replace these with your actual Supabase project credentials
const SUPABASE_URL = 'https://your-project-ref.supabase.co';
const SUPABASE_ANON_KEY = 'your-anon-key-here';
```

With your actual credentials:

```javascript
const SUPABASE_URL = 'https://your-actual-project-url.supabase.co';
const SUPABASE_ANON_KEY = 'your-actual-anon-key';
```

### 3. Configure Authentication Settings (Optional)
In your Supabase dashboard:
1. Go to **Authentication > Settings**
2. Configure email confirmation if needed
3. Set up redirect URLs if required

### 4. User Management
Your users will be automatically stored in Supabase's `auth.users` table. User metadata (like name and organization) will be stored in the `raw_user_meta_data` field.

## Features Implemented
- ✅ Email/Password Sign Up
- ✅ Email/Password Sign In  
- ✅ Sign Out
- ✅ Session Management
- ✅ UI State Updates
- ✅ Error Handling
- ✅ Loading States

## Testing
1. Replace the placeholder credentials with your actual Supabase credentials
2. Open your website
3. Click the "Login" button
4. Try creating a new account
5. Try signing in with the created account
6. Test the logout functionality

## Security Notes
- The anon key is safe to use in frontend applications
- Supabase handles all password hashing and security
- User sessions are automatically managed
- Email verification can be enabled in Supabase settings