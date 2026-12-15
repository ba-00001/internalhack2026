# Cloudflare edge (canonical demo URL)

Judges should open the Cloudflare-hosted URL when available. The Next.js app is the product UI; this folder holds the Workers AI stub for partner evidence.

## Intent

- Deploy app logic / AI assist on **Cloudflare Workers**
- Use **Workers AI** for a meaningful path (e.g. short eligibility summary)
- Link the Worker URL as `demo_url` on the submission form

## Local hybrid

Until Wrangler deploy credentials are present, the Next.js app runs locally and accepts a `*.workers.dev` demo URL in the submit form for Decisions eligibility scoring.

## Next deploy step

```bash
npx wrangler login
npx wrangler deploy
```

Bind `PRESAGE_API_KEY` / model tokens via Cloudflare secrets, not the repo.
