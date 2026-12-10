# AlgoRhythm — egress fixes & Supabase keys (copy/paste)

Project: **AlgoRhythm-Production** (`tmpdjywsnwzivetqludd`)  
Site: **https://myalgorhythm.online** (Vercel)

---

## 1) Add `SUPABASE_SERVICE_ROLE_KEY` on Vercel (required for server features)

The service role key is **secret** — never put it in the browser, GitHub, or a public file.

### Step A — Copy the key from Supabase

1. Open: https://supabase.com/dashboard/project/tmpdjywsnwzivetqludd/settings/api  
2. Under **Project API keys**, find **`service_role`** (labeled *secret*).  
3. Click **Reveal**, then **Copy**.  
   - It starts with `eyJ` and is a long JWT string.

### Step B — Paste into Vercel

1. Open [Vercel → algorhythm → Settings → Environment Variables](https://vercel.com/toma-shops-2025/algorhythm/settings/environment-variables).  
2. Add (or confirm) for **Production**, **Preview**, and **Development**:

| Key | Value |
|-----|--------|
| `SUPABASE_SERVICE_ROLE_KEY` | *(paste the service_role key)* |

3. **Save**, then redeploy production so server functions pick up the key.

### Also confirm these Vercel vars exist

| Key | Example / where to get it |
|-----|---------------------------|
| `SUPABASE_URL` | `https://tmpdjywsnwzivetqludd.supabase.co` |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase → Settings → API → **anon** `public` key |
| `VITE_SUPABASE_URL` | Same URL as above |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Same anon key as above |
| `PUBLIC_APP_URL` | `https://myalgorhythm.online` |

Copy any remaining secrets from your old Netlify site (Stripe, R2, webhooks, `GEMINI_API_KEY`, etc.) into the same Vercel project.

---

## 2) Run the egress audit on your PC (optional)

Paste into **PowerShell** (replace the two `PASTE_...` parts with keys from Supabase → Settings → API):

```powershell
$env:SUPABASE_URL = "https://tmpdjywsnwzivetqludd.supabase.co"
$env:SUPABASE_ANON_KEY = "PASTE_ANON_PUBLIC_KEY_HERE"
$env:SUPABASE_SERVICE_ROLE_KEY = "PASTE_SERVICE_ROLE_KEY_HERE"
cd C:\Users\SexyMimi\Desktop\algorhythm
node scripts/audit-egress.mjs
```

`SUPABASE_SERVICE_ROLE_KEY` is optional for the script but helps list exact storage file sizes.

---

## 3) Find huge videos in Supabase SQL Editor

Run `scripts/audit-egress.sql` in Supabase → **SQL Editor**, or just the “largest files” section at the bottom.

Posts over **25 MB** should be re-compressed (HandBrake, [videocompress.ai](https://videocompress.ai)) and re-uploaded, or unpublished until fixed.

---

## 4) What we changed in the app (egress savings)

- **Feed**: only the visible post loads video/audio (`preload="none"` for off-screen items).  
- **Discover**: no longer mounts hidden `<video>` elements for thumbnails.  
- **Post page**: `preload="metadata"` instead of `auto`.  
- **Upload**: new videos capped at **25 MB** (audio still up to 50 MB).

These changes cut repeat downloads; your two existing **~48 MB** videos are still the biggest cost until you replace them.

---

## ViralSnap (separate project)

ViralSnap is already on **Vercel** (`viralsnap.online`). If you need the service role key:

- Supabase project: `ylfrcrigmazlptxnlzqm`  
- Same steps: Settings → API → **service_role** → Reveal → copy  
- Vercel (**viralsnap** project): add `SUPABASE_SERVICE_ROLE_KEY` with that project’s key  

Each Supabase project has its **own** service role key — do not mix them.

---

## 5) Cloudflare R2 (media hosting — kills Supabase egress bills)

Posts/auth stay on **free Supabase**. Audio/video files go to **Cloudflare R2** (no egress fees).

### Create bucket + API token (once)

1. https://dash.cloudflare.com → **R2 Object Storage** → **Create bucket**  
   - Name: `toma-media` (or anything; use the same name in env)
2. Open the bucket → **Settings** → **Public access** → allow public bucket / connect **R2.dev** subdomain  
   - Copy the public URL, e.g. `https://pub-xxxxxxxx.r2.dev`
3. R2 → **Manage R2 API Tokens** → **Create API token**  
   - Permission: Object Read & Write  
   - Apply to `toma-media`  
   - Copy **Access Key ID**, **Secret Access Key**, and note your **Account ID**

### CORS (required for browser uploads)

Bucket → **Settings** → **CORS policy** → paste:

```json
[
  {
    "AllowedOrigins": [
      "https://myalgorhythm.online",
      "https://viralsnap.online",
      "http://localhost:5173",
      "http://localhost:3000"
    ],
    "AllowedMethods": ["GET", "PUT", "HEAD"],
    "AllowedHeaders": ["*"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

### Vercel env vars (both sites)

| Key | Value |
|-----|--------|
| `R2_ACCOUNT_ID` | Cloudflare account id |
| `R2_ACCESS_KEY_ID` | from API token |
| `R2_SECRET_ACCESS_KEY` | from API token |
| `R2_BUCKET` | `toma-media` |
| `R2_PUBLIC_URL` | `https://pub-xxxxxxxx.r2.dev` (no trailing slash) |

Redeploy after saving env vars.

### Migrate existing files off Supabase Storage

```powershell
# AlgoRhythm
$env:APP="algorhythm"
$env:SUPABASE_URL="https://tmpdjywsnwzivetqludd.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="..."
$env:R2_ACCOUNT_ID="..."
$env:R2_ACCESS_KEY_ID="..."
$env:R2_SECRET_ACCESS_KEY="..."
$env:R2_BUCKET="toma-media"
$env:R2_PUBLIC_URL="https://pub-xxxxxxxx.r2.dev"
cd C:\Users\SexyMimi\Desktop\algorhythm
node scripts/migrate-media-to-r2.mjs --dry-run
node scripts/migrate-media-to-r2.mjs

# ViralSnap — same R2_* vars, different Supabase
$env:APP="viralsnap"
$env:SUPABASE_URL="https://ylfrcrigmazlptxnlzqm.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="(ViralSnap service role)"
cd C:\Users\SexyMimi\Desktop\viralsnap
node scripts/migrate-media-to-r2.mjs --dry-run
node scripts/migrate-media-to-r2.mjs
```

After migration + a week of healthy feeds, you can empty the old Supabase Storage buckets so egress stops.