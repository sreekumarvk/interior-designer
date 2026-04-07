# Deployment Guide — Interior-Designer on Vercel

This guide walks you through hosting the **Interior-Designer** (AuraDesign Multi-Agent System) static site on [Vercel](https://vercel.com), a platform that provides a generous free tier, automatic HTTPS, and global CDN — well-suited for low-traffic personal projects.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Deployment Steps](#deployment-steps)
3. [Post-Deployment](#post-deployment)
4. [Notes and Tips](#notes-and-tips)

---

## Prerequisites

- **Vercel account** — Sign up for free at <https://vercel.com/signup>. The free (Hobby) plan is sufficient for personal/low-traffic use.
- **GitHub account** — The source repository (`sreekumarvk/interior-designer`) must be accessible from your GitHub account.
- **Node.js** (optional, local only) — Not required to deploy, but useful if you want to use the [Vercel CLI](https://vercel.com/docs/cli) from your machine. Download from <https://nodejs.org> (v18 LTS or later recommended).

---

## Deployment Steps

### 1. Log in to Vercel

1. Open <https://vercel.com> in your browser.
2. Click **Log In** and authenticate with your GitHub account (recommended — it simplifies repository access).

### 2. Create a New Project

1. From the Vercel dashboard, click **Add New… → Project**.
2. Under **Import Git Repository**, find and select **`sreekumarvk/interior-designer`**.
   - If the repository is not listed, click **Adjust GitHub App Permissions** and grant Vercel access to the repository.

### 3. Configure Deployment Settings

| Setting | Value |
|---|---|
| **Framework Preset** | `Other` (this is a plain static HTML project with no build step) |
| **Root Directory** | `public` |
| **Build Command** | *(leave blank)* |
| **Output Directory** | *(leave blank — Vercel will serve `public/` directly)* |
| **Install Command** | *(leave blank)* |

> **Tip:** Because the project is a static HTML site, no build tool or package manager is needed.

### 4. Add Environment Variables (if required)

The current project does not require any environment variables. If you add server-side functionality in the future:

1. In the Vercel project settings, go to **Settings → Environment Variables**.
2. Click **Add** and enter the variable name and value.
3. Choose the environments where the variable should apply (**Production**, **Preview**, **Development**).
4. Click **Save**, then redeploy for the changes to take effect.

### 5. Deploy the Application

1. After configuring the settings, click **Deploy**.
2. Vercel will pull the source code, apply the configuration, and publish the site.
3. Once the build finishes (usually under a minute for a static site), you will see a **Congratulations** screen with a live preview URL (e.g., `https://interior-designer-xxxx.vercel.app`).

---

## Post-Deployment

### Validating the Deployed Application

1. Click the preview URL shown on the deployment success screen.
2. Confirm the page loads correctly and displays **"Welcome to AuraDesign Multi-Agent System"**.
3. Check the browser console (F12 → Console) for any missing asset errors (e.g., `styles.css` not found).

### Customizing the Domain

#### Using the Vercel-Provided Domain

By default, Vercel assigns a domain in the format `<project-name>.vercel.app`. You can rename the project in **Settings → General → Project Name** to get a cleaner URL.

#### Linking a Custom Domain

1. In the Vercel project dashboard, go to **Settings → Domains**.
2. Enter your custom domain (e.g., `www.yourdomain.com`) and click **Add**.
3. Follow the on-screen instructions to update your DNS records with your domain registrar:
   - For an **apex domain** (`yourdomain.com`): add an `A` record pointing to Vercel's IP (`76.76.21.21`).
   - For a **subdomain** (`www.yourdomain.com`): add a `CNAME` record pointing to `cname.vercel-dns.com`.
4. DNS propagation can take a few minutes to 48 hours. Vercel provisions an SSL certificate automatically once the domain is verified.

---

## Notes and Tips

### Automatic Deployments

- Every `git push` to the **default branch** (`main` or `master`) automatically triggers a new production deployment on Vercel.
- Pull requests and non-default branches trigger **Preview Deployments** — isolated, shareable URLs that let you test changes before merging.
- You can disable automatic deployments at any time via **Settings → Git → Ignored Build Step**.

### Free Tier Limitations (Hobby Plan)

| Resource | Limit |
|---|---|
| Bandwidth | 100 GB / month |
| Build execution time | 6,000 minutes / month |
| Serverless function execution | 100 GB-hours / month |
| Deployments | 100 / day |
| Custom domains | Unlimited |
| Team members | 1 (personal account only) |

For a low-traffic static site these limits are more than sufficient. See the [Vercel Pricing page](https://vercel.com/pricing) for the latest details.

### Useful Vercel CLI Commands (Optional)

If you prefer deploying from the terminal, install the CLI and use these commands:

```bash
# Install the Vercel CLI globally
npm install -g vercel

# Log in (opens a browser for authentication)
vercel login

# Deploy from the repository root (interactive first run)
vercel

# Deploy to production
vercel --prod
```

### Rolling Back a Deployment

If an issue is introduced in a new deployment:

1. Open the Vercel dashboard and navigate to the **Deployments** tab.
2. Find the last known-good deployment and click the **⋯** (more options) menu.
3. Select **Promote to Production** to instantly roll back with zero downtime.
