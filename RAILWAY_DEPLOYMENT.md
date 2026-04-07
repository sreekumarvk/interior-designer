# Deployment Guide — Interior-Designer on Railway + Supabase

This guide walks you through deploying the **Interior-Designer** (AuraDesign
Multi-Agent System) on [Railway](https://railway.app) with a
[Supabase](https://supabase.com) PostgreSQL database — a setup that provides a
generous free tier, automatic HTTPS, and managed infrastructure, well-suited for
low-traffic personal projects.

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Part 1 — Set Up the Supabase Database](#part-1--set-up-the-supabase-database)
4. [Part 2 — Deploy to Railway](#part-2--deploy-to-railway)
5. [Part 3 — Connect Railway to Supabase](#part-3--connect-railway-to-supabase)
6. [Post-Deployment](#post-deployment)
7. [Notes and Tips](#notes-and-tips)

---

## Architecture Overview

```
Browser
   │
   ▼
Railway  (Node.js / Express)
   │  serves static files from public/
   │  exposes REST API routes
   │
   ▼
Supabase (PostgreSQL)
   │  stores application data
   │  provides Auth, Storage, and Realtime out of the box
```

The Express server in `server.js` serves the static HTML front-end from the
`public/` directory and is pre-wired to connect to Supabase via the official
`@supabase/supabase-js` client using environment variables.

---

## Prerequisites

| Requirement | Notes |
|---|---|
| **Railway account** | Sign up for free at <https://railway.app>. The Hobby plan (free) includes $5 of credits per month — sufficient for low-traffic personal use. |
| **Supabase account** | Sign up for free at <https://supabase.com>. The Free tier includes 500 MB database storage and 2 GB bandwidth per month. |
| **GitHub account** | The source repository (`sreekumarvk/interior-designer`) must be accessible from your GitHub account. |
| **Node.js ≥ 20** (local only) | Optional. Only needed if you want to test the server locally before deploying. Download from <https://nodejs.org>. |

---

## Part 1 — Set Up the Supabase Database

### 1. Create a Supabase Project

1. Log in to <https://supabase.com/dashboard>.
2. Click **New project**.
3. Fill in the form:
   - **Organization**: select your personal organization (or create one).
   - **Name**: `interior-designer` (or any name you prefer).
   - **Database Password**: choose a strong password and **save it** — you will
     need it if you ever connect directly via a Postgres client.
   - **Region**: choose the region closest to your Railway deployment region.
4. Click **Create new project** and wait for the project to finish provisioning
   (typically 1–2 minutes).

### 2. Retrieve API Credentials

1. In your Supabase project dashboard, go to **Settings → API**.
2. Note the following values (you will enter them in Railway in Part 3):

   | Variable | Where to find it |
   |---|---|
   | `SUPABASE_URL` | **Project URL** (e.g., `https://xxxx.supabase.co`) |
   | `SUPABASE_ANON_KEY` | **Project API Keys → anon / public** |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Project API Keys → service_role** ⚠ Keep secret |

   > **Security note:** The `anon` key is safe to expose to the browser. The
   > `service_role` key bypasses Row Level Security — only use it in
   > server-side code and never commit it to source control.

### 3. (Optional) Create Your First Table

If you want to store design sessions or user data, you can create a table from
the Supabase **Table Editor** or by running SQL in the **SQL Editor**:

```sql
-- Example: design sessions table
create table if not exists design_sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     text,
  title       text not null,
  description text,
  created_at  timestamptz default now()
);

-- Enable Row Level Security (recommended)
alter table design_sessions enable row level security;
```

---

## Part 2 — Deploy to Railway

### 1. Log in to Railway

1. Open <https://railway.app> in your browser.
2. Click **Login** and authenticate with your GitHub account (recommended — it
   allows Railway to import repositories directly).

### 2. Create a New Project

1. From the Railway dashboard, click **New Project**.
2. Select **Deploy from GitHub repo**.
3. If prompted, click **Configure GitHub App** and grant Railway access to the
   `sreekumarvk/interior-designer` repository.
4. Select the **`sreekumarvk/interior-designer`** repository from the list.

### 3. Review the Auto-Detected Configuration

Railway uses [Nixpacks](https://nixpacks.com) to detect the project type. It
will automatically:

- Detect Node.js from `package.json`.
- Run `npm install` to install dependencies.
- Use `npm start` as the start command (defined in `package.json` and
  `railway.json`).

The `railway.json` at the root of the repository already contains the correct
settings:

```json
{
  "build": { "builder": "NIXPACKS" },
  "deploy": {
    "startCommand": "npm start",
    "healthcheckPath": "/health",
    "healthcheckTimeout": 30,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 3
  }
}
```

No changes to these settings are required.

### 4. Set the Deployment Branch

Railway defaults to the **`main`** branch. To deploy a different branch:

1. Click the service tile → **Settings → Source**.
2. Change the **Branch** field to your target branch.

### 5. Deploy

1. Click **Deploy** (or Railway may trigger the first deploy automatically
   after connecting the repository).
2. Open the **Deployments** tab to follow the build log in real time.
3. A successful build ends with a green **Active** badge.

---

## Part 3 — Connect Railway to Supabase

### Add Environment Variables in Railway

1. In your Railway project, click the service tile.
2. Go to the **Variables** tab.
3. Click **New Variable** for each of the following:

   | Variable | Value |
   |---|---|
   | `SUPABASE_URL` | Your Supabase project URL (from Part 1, Step 2) |
   | `SUPABASE_ANON_KEY` | Your Supabase anon/public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service-role key (server use only) |

   > **Tip:** You can also use Railway's **Raw Editor** to paste multiple
   > variables at once in `.env` format (copy the contents of `.env.example`
   > and fill in the real values).

4. Railway automatically redeploys the service whenever variables change.
   After saving, wait for the new deployment to reach **Active** status.

---

## Post-Deployment

### Validating the Deployed Application

1. In your Railway project, click the service tile → **Settings → Networking**.
2. Click **Generate Domain** to get a public URL (e.g.,
   `interior-designer-production.up.railway.app`).
3. Open the URL in a browser and confirm the page displays
   **"Welcome to AuraDesign Multi-Agent System"**.
4. Visit `<your-url>/health` — the response should be:
   ```json
   { "status": "ok" }
   ```
5. Visit `<your-url>/api/health/db` — if your Supabase credentials are correct
   the response should be:
   ```json
   { "status": "ok" }
   ```

### Customizing the Domain

#### Using the Railway-Provided Domain

Railway assigns a domain in the format
`<service-name>.up.railway.app`. You can rename the service under
**Settings → General → Service Name**.

#### Linking a Custom Domain

1. In **Settings → Networking**, click **Custom Domain**.
2. Enter your domain (e.g., `www.yourdomain.com`) and click **Add Domain**.
3. Follow the on-screen instructions to add a `CNAME` record at your DNS
   registrar pointing to the Railway-provided target.
4. Railway provisions an SSL certificate automatically once DNS propagation
   completes (typically a few minutes to a few hours).

---

## Notes and Tips

### Automatic Deployments

- Every `git push` to the **main** branch (or the branch you configured)
  automatically triggers a new production deployment.
- You can pause automatic deployments at any time via
  **Settings → Source → Auto-Deploy**.
- Each deployment is immutable; Railway keeps a full history so you can
  instantly roll back to any previous deployment.

### Rolling Back a Deployment

1. Open the **Deployments** tab in your Railway service.
2. Find the last known-good deployment and click the **⋯** menu.
3. Select **Redeploy** to promote it back to production with zero downtime.

### Free Tier Limits

#### Railway Hobby Plan (free)

| Resource | Limit |
|---|---|
| Compute credits | $5 / month (≈ 500 CPU hours on the starter instance) |
| Outbound network | 100 GB / month |
| Memory | 512 MB per service |
| Custom domains | Unlimited |
| Team members | 1 (personal account only) |

For a low-traffic Node.js app these limits are more than sufficient. See
[Railway Pricing](https://railway.app/pricing) for the latest details.

> **Tip:** Railway's free credits reset on the 1st of each month. You can
> monitor usage in **Account → Usage**.

#### Supabase Free Tier

| Resource | Limit |
|---|---|
| Database storage | 500 MB |
| Monthly active users | 50,000 |
| Bandwidth | 2 GB / month |
| Edge Function invocations | 500,000 / month |
| Projects | 2 active projects |

See [Supabase Pricing](https://supabase.com/pricing) for the latest details.

### Local Development

To run the server locally before deploying:

```bash
# 1. Clone the repository
git clone https://github.com/sreekumarvk/interior-designer.git
cd interior-designer

# 2. Install dependencies
npm install

# 3. Create a local .env file from the template
cp .env.example .env
# Edit .env and fill in your real SUPABASE_URL and SUPABASE_ANON_KEY

# 4. Start the server
npm start
# Server is now running at http://localhost:3000
```

### Useful Railway CLI Commands (Optional)

```bash
# Install the Railway CLI
npm install -g @railway/cli

# Log in (opens a browser for authentication)
railway login

# Link a local folder to an existing Railway project
railway link

# Deploy the current directory to Railway
railway up

# Stream live logs from your deployed service
railway logs

# Open a shell inside the running container
railway shell
```

### Environment Variable Scoping

Railway supports multiple environments (e.g., **Production**, **Staging**).
You can set different Supabase projects for each environment so that staging
traffic never touches production data:

1. In the Railway project, click **Environments → New Environment**.
2. Name it `staging` and configure separate `SUPABASE_URL` / `SUPABASE_ANON_KEY`
   variables pointing to a second Supabase project.
