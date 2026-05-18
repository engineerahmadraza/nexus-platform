# NEXUS — AI Freelance Content Automation Platform

A production-ready platform that analyzes your engineering project files and generates
platform-optimized content for LinkedIn, Facebook, Instagram, Fiverr, Upwork, and Freelancer
simultaneously — powered by Claude AI with AES-256 encrypted credential storage.

---

## Quick Start (3 steps)

### 1. Clone and install
```bash
git clone https://github.com/YOUR_USERNAME/nexus-platform.git
cd nexus-platform
npm install
```

### 2. Set up environment
```bash
cp .env.example .env.local
# Fill in your keys (see Setup Guide below)
```

### 3. Run
```bash
npm run dev
# Open http://localhost:3000
```

---

## Setup Guide

### A) Supabase (free — database + auth)

1. Go to https://supabase.com → Create new project (free tier)
2. **Settings → API** → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`
3. **SQL Editor → New Query** → paste contents of `supabase-schema.sql` → Run
4. **Authentication → Settings** → set Site URL to your app URL

### B) Anthropic Claude API (free credits on signup)

1. Go to https://console.anthropic.com → API Keys → Create Key
2. Copy key → `ANTHROPIC_API_KEY`
3. New accounts get $5 free credit. claude-haiku is ~$0.25/1M tokens — very affordable.

### C) Encryption Secret (critical)

Generate a secure random secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Copy output → `ENCRYPTION_SECRET`

> ⚠️ If you change this after saving credentials, existing encrypted data becomes unreadable.
> Keep this value safe and consistent.

---

## Vercel Deployment (recommended — free tier)

### 1. Push to GitHub
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy to Vercel
1. Go to https://vercel.com → New Project → Import your GitHub repo
2. Framework: **Next.js** (auto-detected)
3. Add all environment variables from `.env.local` in the Vercel dashboard
4. Click **Deploy**

### 3. Update Supabase
- Supabase Dashboard → Authentication → URL Configuration
- Add your Vercel URL to **Redirect URLs**: `https://your-app.vercel.app/**`

### 4. Done
Your app is live at `https://your-app.vercel.app`

---

## Local Docker Deployment

```bash
# Build and run
cp .env.example .env.local   # fill in your values
docker-compose up --build

# App runs at http://localhost:3000
```

---

## VPS Deployment (DigitalOcean / Hetzner / any Linux VPS)

```bash
# 1. SSH into your VPS
ssh user@your-vps-ip

# 2. Install Docker
curl -fsSL https://get.docker.com | sh

# 3. Clone repo
git clone https://github.com/YOUR_USERNAME/nexus-platform.git
cd nexus-platform

# 4. Create .env.local with your values
nano .env.local

# 5. Run
docker-compose up -d

# 6. For HTTPS with Let's Encrypt (optional)
# Install nginx + certbot, point domain to VPS, uncomment nginx section in docker-compose.yml
```

---

## Platform Connection Guide

### LinkedIn (Direct API — posts automatically)
1. Go to https://www.linkedin.com/developers/apps → Create App
2. Products → Add "Share on LinkedIn" and "Sign In with LinkedIn"
3. OAuth 2.0 → get Access Token with scope `w_member_social`
4. In NEXUS Settings → LinkedIn → paste Access Token + your Profile URN
5. Profile URN: visit https://api.linkedin.com/v2/me (while logged in with your token)

### Facebook (Direct API — posts to your Page)
1. Go to https://developers.facebook.com → Create App → Business type
2. Add Facebook Login product
3. Graph API Explorer → get Page Access Token with `pages_manage_posts` scope
4. In NEXUS Settings → Facebook → paste Page Token + Page ID

### Instagram (Direct API — via Facebook Business)
1. Connect Instagram Professional account to a Facebook Page
2. Use same Facebook Developer App
3. Get IG Account ID from Graph API Explorer: `GET /me/accounts`
4. In NEXUS Settings → Instagram → paste same Page Token + IG Account ID

### Fiverr / Upwork / Freelancer (Clipboard workflow)
These platforms have no public posting API. NEXUS generates perfectly formatted,
platform-ready content. You copy → paste in 30 seconds. No ToS risk, no bans.

---

## API Documentation

### POST /api/analyze
Extracts text from uploaded file using Claude AI vision/document parsing.

**Request:** `multipart/form-data`
- `file`: PDF, DOCX, TXT, PNG, JPG (max 10MB)

**Response:**
```json
{
  "success": true,
  "fileName": "robotics-project.pdf",
  "extractedText": "...",
  "extractedLength": 4821
}
```

---

### POST /api/generate
Generates platform-optimized content from extracted text.

**Request:**
```json
{
  "extractedText": "...",
  "platforms": ["linkedin", "upwork", "fiverr"],
  "variants": ["client-focused", "portfolio", "technical"],
  "userContext": "Senior mechatronics engineer, 7 years experience"
}
```

**Response:**
```json
{
  "projectTitle": "Double Inverted Pendulum LQR Controller",
  "projectSummary": "...",
  "techStack": ["MATLAB", "Simulink", "LQR"],
  "domain": "Control Systems",
  "content": [
    {
      "platform": "linkedin",
      "variant": "client-focused",
      "title": "...",
      "body": "...",
      "hashtags": ["ControlSystems", "MATLAB", "Robotics"],
      "cta": "...",
      "seoKeywords": ["..."],
      "estimatedEngagement": "high",
      "wordCount": 187,
      "charCount": 1124
    }
  ],
  "generatedAt": "2025-01-15T10:30:00Z"
}
```

**Rate limit:** 10 requests/hour per user (free tier)

---

### GET /api/credentials
Returns list of configured platforms (metadata only — never returns tokens).

**Response:**
```json
{
  "credentials": [
    { "platform": "linkedin", "configured": true, "isActive": true, "lastUpdated": "..." }
  ]
}
```

---

### POST /api/credentials
Saves AES-256 encrypted platform credentials.

**Request:**
```json
{
  "platform": "linkedin",
  "credentials": {
    "accessToken": "AQX...",
    "personUrn": "xxxxxxxx"
  }
}
```

---

### GET /api/analytics
Returns generation statistics and history.

---

## Security Architecture

| Layer | Implementation |
|---|---|
| Credential encryption | AES-256 + PBKDF2 (100k iterations) per field |
| Auth | Supabase Auth (JWT, secure session, refresh tokens) |
| Database access | Row Level Security — users can only see their own data |
| API protection | Session validation on every route |
| Rate limiting | 10 gen/hour per user (in-memory, upgrade to Redis for scale) |
| Transport | HTTPS enforced via Vercel / HSTS headers |
| Token exposure | Credentials decrypted server-side only, never returned to browser |
| Input validation | File type, size, content validation on every upload |
| Security headers | X-Content-Type-Options, X-Frame-Options, XSS-Protection, HSTS |

---

## Content Variants Explained

| Variant | Purpose | Best For |
|---|---|---|
| Client-Focused | Problem → Solution → ROI | Fiverr, Upwork |
| Portfolio | Skill depth & expertise | LinkedIn, Freelancer |
| Technical | Engineering detail | LinkedIn technical audience |
| Viral | Curiosity gap, engagement hook | Facebook, Instagram |
| Business Dev | Authority, lead generation | LinkedIn, all platforms |

---

## Free Tier Limits Reference

| Service | Free Limit |
|---|---|
| Anthropic Claude | $5 credit (~20M haiku tokens) |
| Supabase | 500MB DB, 2GB bandwidth, 50k MAU |
| Vercel | 100GB bandwidth, unlimited deploys |

---

## Project Structure

```
nexus-platform/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/route.ts        # File extraction endpoint
│   │   │   ├── generate/route.ts       # Content generation endpoint
│   │   │   ├── credentials/route.ts    # Encrypted credential vault
│   │   │   └── analytics/route.ts      # Usage analytics
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── signup/page.tsx
│   │   ├── dashboard/
│   │   │   ├── layout.tsx              # Sidebar navigation
│   │   │   ├── page.tsx                # Overview
│   │   │   ├── generate/page.tsx       # Main generation flow
│   │   │   ├── analytics/page.tsx
│   │   │   └── settings/page.tsx       # Credential vault UI
│   │   ├── layout.tsx
│   │   └── page.tsx                    # Landing page
│   ├── components/
│   │   └── ui/ThemeProvider.tsx        # Dark/light mode
│   ├── lib/
│   │   ├── ai/contentEngine.ts         # Claude AI integration
│   │   ├── platforms/apiIntegrations.ts # Platform API handlers
│   │   ├── encryption.ts               # AES-256 vault
│   │   └── supabase.ts                 # DB client
│   └── styles/globals.css              # Matte metallic design system
├── supabase-schema.sql                 # Run once in Supabase SQL Editor
├── .env.example                        # Environment template
├── vercel.json                         # Vercel config + security headers
├── Dockerfile                          # Docker build
├── docker-compose.yml                  # Docker Compose
└── README.md
```

---

## Troubleshooting

**"ENCRYPTION_SECRET not set" error**
→ Add `ENCRYPTION_SECRET` to `.env.local` (32+ chars)

**"Unauthorized" on all API calls**
→ Check Supabase URL and anon key. Run schema SQL if not done.

**File analysis fails**
→ Check `ANTHROPIC_API_KEY`. Ensure file is under 10MB.

**LinkedIn post fails**
→ Token may be expired (LinkedIn tokens last 60 days). Re-generate in LinkedIn Developer Portal.

**Supabase auth redirect loop**
→ Add your app URL to Supabase → Authentication → Redirect URLs

---

## License
MIT — use freely for your freelance work.
