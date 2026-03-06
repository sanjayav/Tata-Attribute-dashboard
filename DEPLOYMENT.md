# Deployment Checklist – Tata Steel Digital Product Passport

## What’s already done

- Modal overlay fixed (portal, scroll lock, click-outside, Escape)
- Code-splitting (xlsx lazy-loaded, manual chunks)
- Unused `recharts` removed
- RLS SQL prepared in `SUPABASE_RLS.sql`
- Login required – Supabase Auth (email/password)

---

## What you need to do

### 1. Create a login user (Supabase)

Before you can sign in:

1. Go to [Supabase Dashboard](https://supabase.com/dashboard) → your project
2. **Authentication** → **Users** → **Add user**
3. Enter email and password, click **Create user**
4. Use those credentials to sign in to the app

### 2. Run Supabase RLS setup

1. Open [Supabase Dashboard](https://supabase.com/dashboard) → your project
2. Go to **SQL Editor**
3. If you haven’t yet, run `SUPABASE_SETUP.sql` (creates `attributes` table and seed data)
4. Run `SUPABASE_RLS.sql` (creates `audit_logs`, enables RLS, adds policies)

### 3. Set environment variables for production

On your hosting provider (Vercel, Netlify, etc.), add:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Use the values from Supabase → **Settings** → **API**.

### 4. Deploy

```bash
npm run build
```

Upload the `dist/` folder to your host, or connect your repo and let the host build from source.

### 5. Enable Email provider (if needed)

If sign-in fails, ensure **Authentication** → **Providers** → **Email** is enabled.

---

## Local development

```bash
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase URL and anon key
npm run dev
```
