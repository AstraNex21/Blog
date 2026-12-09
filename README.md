# My Blog (Supabase Free Tier)

A lightweight, static blog frontend connected to a Supabase free-tier PostgreSQL database.

## 1. Set Up Supabase (Free Tier)

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor** -> **New query**, paste the contents of `supabase-setup.sql`, and click **Run**.
   - This creates the `posts` table, enables Row Level Security (RLS), and inserts a starter post.
3. Open **Project Settings** -> **API** and copy:
   - **Project URL**
   - **anon / public key**
4. Paste them into `config.js`.

## 2. Create / Manage Blog Posts

You have two options:
- **Supabase Dashboard**: Go to **Table Editor** -> `posts` to insert or edit rows (`published = true` makes them public).
- **In-Browser Editor**: In Supabase **Authentication** -> **Users**, create an author account, then click **Author Sign In** on your blog site to create, edit, or delete posts directly from the UI.

## 3. Run Locally

Serve the folder with any static HTTP server (required for ES modules):

```powershell
python -m http.server 8080
```

Then open `http://localhost:8080`.
