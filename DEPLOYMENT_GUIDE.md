# GitHub & Vercel Deployment Guide (`IT SUPPORT`)

Follow these exact steps to commit your verified changes to GitHub and deploy to Vercel (`https://it-support-engg.vercel.app/`).

## 1. Pre-Deployment Verification Commands (Run Locally)
Ensure all automated tests, linting, and static SSR prerendering pass before pushing:
```bash
npm test
npm run lint
npm run build
```
Verify the build generated `dist/` with prerendered HTML files and zero secrets committed:
```bash
git status
```
Confirm `.env` is **not** staged (only `.env.example` should be committed).

## 2. Exact GitHub Commit & Push Commands
```bash
git add .
git commit -m "feat: production feedback storage, newsletter API, GA4 event schema, engagement upgrades, and consent-gated AdSense"
git push origin main
```

## 3. Vercel Project Configuration
In **Vercel Dashboard → Project Settings**:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Node.js Version**: `20.x` or `22.x`

### Required / Recommended Environment Variables
Set these in **Vercel → Settings → Environment Variables** (Production & Preview as needed):
1. **AI Assistant**: `GEMINI_API_KEY`, `APP_URL=https://it-support-engg.vercel.app`
2. **Feedback & Newsletter Storage**: `GOOGLE_SHEETS_SPREADSHEET_ID`, `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_SHEETS_FEEDBACK_TAB=Feedback`, `GOOGLE_SHEETS_NEWSLETTER_TAB=Newsletter`
3. **Email & Unsubscribe**: `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `FEEDBACK_NOTIFY_EMAIL`, `NEWSLETTER_UNSUBSCRIBE_SECRET` (optional: `RESEND_AUDIENCE_ID`, `NEWSLETTER_NOTIFY_EMAIL`)
4. **Contact & Webhooks (Optional)**: `CONTACT_WEBHOOK_URL`, `FEEDBACK_WEBHOOK_URL`, `NEWSLETTER_WEBHOOK_URL`, `VITE_CONTACT_EMAIL`
5. **AdSense (Only once approved)**: `VITE_ADSENSE_PUBLISHER_ID`, `VITE_ADSENSE_SLOT_HOME`, `VITE_ADSENSE_SLOT_ARTICLE`, `VITE_ADSENSE_SLOT_GUIDE`

## 4. Post-Deployment Smoke Test
After Vercel finishes deploying:
1. Check `/api/health` in browser JSON — confirm `ok: true`, `aiConfigured`, `feedbackConfigured`, and `newsletterConfigured`.
2. Submit a test feedback item in the Feedback modal and confirm a `Submission ID` (`FB-...`) appears and lands in your Google Sheet / Resend inbox.
3. Subscribe a test email in the Newsletter form, verify welcome email delivery, and test the signed one-click Unsubscribe link.
4. Visit `https://it-support-engg.vercel.app/?internal_traffic=1` on your personal devices to exclude your visits from GA4.
5. Inspect `https://it-support-engg.vercel.app/sitemap.xml` and `https://it-support-engg.vercel.app/robots.txt`.
