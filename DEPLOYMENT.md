# Deployment Guide — Railway.com + Supabase

This guide explains how to deploy the **AuraDesign Multi-Agent System** on [Railway](https://railway.app) with [Supabase](https://supabase.com) as the backend database/API. Both platforms offer generous free tiers, making this setup ideal for low-traffic personal projects.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Supabase Setup](#supabase-setup)
4. [Railway Setup](#railway-setup)
5. [Environment Variables](#environment-variables)
6. [Post-Deployment Validation](#post-deployment-validation)
7. [Custom Domain (Optional)](#custom-domain-optional)
8. [Redeployments & Rollbacks](#redeployments--rollbacks)
9. [Free Tier Limits](#free-tier-limits)
10. [Troubleshooting](#troubleshooting)

---

## Architecture Overview

```
Browser
  │
  ▼
Railway (Node/Express server)
  │  serves static files from public/
  │  proxies API calls → Supabase
  ▼
Supabase (PostgreSQL database + Auth + Storage)
```

- **Railway** hosts the Node.js/Express server (`server.js`) that serves the static frontend (`public/`) and can relay requests to Supabase.
- **Supabase** provides the PostgreSQL database, Row-Level Security, Authentication, and optional Storage for design assets.

---

## Prerequisites

| Requirement | Notes |
|---|---|
| GitHub account | Repository must be connected to Railway |
| [Railway account](https://railway.app) | Sign up with GitHub for easiest setup |
| [Supabase account](https://supabase.com) | Free tier is sufficient |
| Node.js ≥ 18 (local) | Only needed for local testing |
| Git | Standard version control |

---

## Supabase Setup

### 1. Create a new project

1. Log in to [app.supabase.com](https://app.supabase.com).
2. Click **New Project**.
3. Fill in:
   - **Name**: `interior-designer` (or any name you prefer)
   - **Database Password**: choose a strong password and save it securely
   - **Region**: pick the region closest to your users
4. Click **Create new project** and wait ~2 minutes for provisioning.

### 2. Retrieve API credentials

1. In your Supabase project, go to **Project Settings → API**.
2. Note down:
   - **Project URL** — looks like `https://<ref>.supabase.co`
   - **anon / public** key — safe to expose in browser environments
   - **service_role** key — keep this secret; only use server-side

### 3. Set up your database schema (optional)

If you need tables for design sessions, user preferences, or uploaded assets, use the **SQL Editor** in Supabase:

```sql
-- Example: store design sessions
create table design_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  title text not null,
  description text,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table design_sessions enable row level security;

-- Allow users to read and write only their own sessions
create policy "Users manage their own sessions"
  on design_sessions
  for all
  using (auth.uid() = user_id);
```

### 4. Enable Authentication (optional)

1. Go to **Authentication → Providers**.
2. Enable **Email** (passwordless magic link) or a social provider such as **Google**.
3. Under **Authentication → URL Configuration**, set **Site URL** to your Railway deployment URL (you can update this after deploying).

---

## Railway Setup

### 1. Create a new Railway project

1. Log in to [railway.app](https://railway.app).
2. Click **New Project → Deploy from GitHub repo**.
3. Authorize Railway to access your GitHub account if prompted.
4. Select the `sreekumarvk/interior-designer` repository.
5. Railway auto-detects the `package.json` and will use [Nixpacks](https://nixpacks.com) to build the project.

### 2. Configure the service

Railway reads `railway.json` from the repository root. The defaults in this repo are:

```json
{
  "deploy": {
    "startCommand": "npm start",
    "healthcheckPath": "/",
    "healthcheckTimeout": 30,
    "restartPolicyType": "ON_FAILURE"
  }
}
```

No manual changes are needed unless you want to customize the start command or healthcheck path.

### 3. Add environment variables

1. In your Railway project, select the service.
2. Go to the **Variables** tab.
3. Click **New Variable** and add each variable from the table in the [Environment Variables](#environment-variables) section below.

   > **Tip**: You can also click **Raw Editor** and paste all variables at once.

4. Railway automatically injects `PORT` — do **not** hardcode a port number.

---

## Environment Variables

Copy `.env.example` to `.env` for local development. For Railway, set these in the **Variables** tab:

| Variable | Required | Description |
|---|---|---|
| `SUPABASE_URL` | ✅ | Your Supabase project URL, e.g. `https://<ref>.supabase.co` |
| `SUPABASE_ANON_KEY` | ✅ | Public/anon key from Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | ⬜ optional | Service-role key for privileged server-side operations |
| `PORT` | auto | Injected by Railway; defaults to `3000` locally |

> **Security**: Never commit `.env` to version control. The `.env.example` file is safe to commit — it contains no real secrets.

---

## Post-Deployment Validation

1. After Railway finishes the build and deploy (~1–2 minutes), open the **Deployments** tab and click the generated URL (e.g. `https://interior-designer-production.up.railway.app`).
2. Verify the page loads with the title **"Welcome to AuraDesign Multi-Agent System"**.
3. Check the Railway **Logs** tab to confirm:
   ```
   AuraDesign server listening on port <PORT>
   ```
4. If you configured Supabase Auth, update the **Site URL** in Supabase → Authentication → URL Configuration to match the Railway deployment URL.

---

## Custom Domain (Optional)

### Using a custom domain on Railway

1. In Railway, go to your service → **Settings → Networking**.
2. Click **Add Custom Domain** and enter your domain (e.g. `auradesign.example.com`).
3. Railway displays the required DNS record (usually a `CNAME` pointing to Railway's edge).
4. Add the record in your DNS provider and wait for propagation (typically a few minutes to an hour).
5. Railway automatically provisions a free TLS/SSL certificate via Let's Encrypt.

---

## Redeployments & Rollbacks

| Action | How |
|---|---|
| **Auto-deploy on push** | Every `git push` to the `main` branch triggers a new Railway build automatically |
| **Manual redeploy** | Railway dashboard → Deployments → click **Redeploy** on any past deployment |
| **Rollback** | Click any previous successful deployment → **Rollback** to instantly switch traffic |
| **Pause service** | Railway dashboard → service → Settings → **Pause** to stop billing on the Hobby plan |

---

## Free Tier Limits

### Railway (Hobby plan — $5 credit/month included)

| Resource | Limit |
|---|---|
| Execution time | 500 hours/month (≈ always-on for one service) |
| Outbound bandwidth | 100 GB/month |
| Builds | Unlimited |
| Sleep after inactivity | None on Hobby plan |

> With the free $5 credit, a single low-traffic service typically runs for the whole month at no cost.

### Supabase (Free tier)

| Resource | Limit |
|---|---|
| Database storage | 500 MB |
| Bandwidth | 5 GB/month |
| Auth users | 50,000 MAUs |
| Storage | 1 GB |
| Edge Functions | 500,000 invocations/month |
| Project pause | After 1 week of inactivity (can be resumed manually) |

> For personal / low-QPS use these limits are rarely reached.

---

## Troubleshooting

### Build fails on Railway

- Check the **Build Logs** tab in Railway for detailed output.
- Ensure `package.json` is in the repository root and lists all required dependencies.
- Confirm Node.js version in `package.json` (`"engines": { "node": ">=18" }`).

### Application returns 503

- Check the **Deploy Logs** tab; look for the line `AuraDesign server listening on port <PORT>`.
- Ensure you are not hardcoding a port — use `process.env.PORT`.
- Verify that the `healthcheckPath` (`/`) returns HTTP 200.

### Supabase connection errors

- Double-check `SUPABASE_URL` and `SUPABASE_ANON_KEY` are set correctly in Railway Variables.
- Make sure the Supabase project is not paused (free tier pauses after inactivity).
- To resume a paused Supabase project: Supabase dashboard → project → click **Restore project**.

### Environment variables not picked up

- After adding or changing Variables in Railway, trigger a new deployment (Railway may not restart automatically for variable-only changes on some plan versions — click **Redeploy** to be safe).

---

*For more details see the [Railway documentation](https://docs.railway.app) and the [Supabase documentation](https://supabase.com/docs).*
