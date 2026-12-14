# Free partner keys for Seasonal OHQ

Put values only in [Cursor App Secrets](https://cursor.com/dashboard/apps/security/secrets). Never paste into chat.

## Already done

| Secret | Status |
| --- | --- |
| `GEMINI_API_KEY` | Bound — use **Gemini Decision 1**, not Gemma. Free tier: ~200 RPM / 10k RPD. |

## Claim next (browser)

### 1. Cloudflare (free Workers + Workers AI)

1. Open https://dash.cloudflare.com/sign-up (or Sign in with Google/GitHub).
2. Ctrl+K → “Copy Account ID” → App Secret `CLOUDFLARE_ACCOUNT_ID`.
3. My Profile → API Tokens → Create Token → **Edit Cloudflare Workers** template → `CLOUDFLARE_API_TOKEN`.
4. Free plan includes Workers AI (daily Neurons quota).

### 2. DigitalOcean (MLH)

1. https://mlh.link/digitalocean-signup
2. Create **Model access key** in Model Studio → `DO_MODEL_ACCESS_KEY` (Jev backup).
3. MLH page may show small starter credits; ask MLH Coach / Discord for more if needed.

### 3. Presage

1. https://mlh.link/presage-signup (or physiology.presagetech.com/auth/register)
2. Confirm email → Developer Portal → API key → `PRESAGE_API_KEY`
3. Optional until we wire real camera SDK; local vitals sim works without it.

### 4. MyMLH OAuth

1. Sign in at https://www.mlh.com/developers → MyMLH developer apps
2. Create app, redirect `http://127.0.0.1:3457/api/auth/mymlh/callback`
3. Copy → `MYMLH_CLIENT_ID`, `MYMLH_CLIENT_SECRET`

## Fast path for this agent

Sign into **Cloudflare** and **MLH** in the VM Chrome window (Google/GitHub), then tell the agent — it will finish token creation clicks (you still paste secrets into App Secrets yourself).
