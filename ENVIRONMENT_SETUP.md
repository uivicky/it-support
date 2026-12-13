# Environment Setup Guide (`IT SUPPORT`)

Copy `.env.example` to `.env` locally, and configure production keys inside **Vercel → Project Settings → Environment Variables**.

> **Security Rule:** Never place private keys, API tokens, or webhooks inside `VITE_*` variables. Any variable prefixed with `VITE_` is embedded into public browser JavaScript.

## 1. AI Troubleshooting (`GEMINI_API_KEY`)
| Variable | Scope | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server only | Google Gemini API key used by `/api/ai/troubleshoot`. |
| `APP_URL` | Server / Build | Canonical origin (`https://it-support-engg.vercel.app`). |

## 2. Primary Feedback (Google Forms) & Newsletter Storage (Google Sheets)
1. **Primary Feedback (Google Forms)**:
   - `/api/feedback` submits directly to the configured 3-field Google Form (`GOOGLE_FEEDBACK_FORM_URL` / `VITE_GOOGLE_FEEDBACK_FORM_URL`) containing **Name**, **Location (City, Country)**, and **Suggestion / Idea** (all 3 required, anonymous, no sign-in required).
   - Optional entry overrides: `GOOGLE_FORM_ENTRY_NAME`, `GOOGLE_FORM_ENTRY_LOCATION`, `GOOGLE_FORM_ENTRY_DESCRIPTION` (auto-extracted when the Google Form is open).
2. **Newsletter Storage & Optional Mirror (Google Sheets)**:
   - Open [Google Cloud Console](https://console.cloud.google.com/) and enable the **Google Sheets API**.
   - Create a **Service Account** and generate a JSON key (`client_email` and `private_key`).
   - Create a Google Spreadsheet with a **`Newsletter`** tab (and optional **`Feedback`** mirror tab):
     - `Newsletter` tab row 1: `Subscriber ID | Email | Topic | Subscribed At | Status | Source`
     - `Feedback` tab row 1 (optional mirror): `Submission ID | Timestamp | Name | Location | Suggestion / Idea | Status`
   - Click **Share** on the spreadsheet and grant **Editor** access to `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
   - Set in Vercel:
     - `GOOGLE_SHEETS_SPREADSHEET_ID` (from the Sheet URL `/d/<ID>/edit`)
     - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
     - `GOOGLE_PRIVATE_KEY` (paste PEM key; escaped `\n` newlines are supported automatically)
     - `GOOGLE_SHEETS_FEEDBACK_TAB=Feedback`
     - `GOOGLE_SHEETS_NEWSLETTER_TAB=Newsletter`

## 3. Email Alerts & Welcome Emails: Resend (`RESEND_API_KEY`)
1. Verify your sending domain in [Resend](https://resend.com/).
2. Set:
   - `RESEND_API_KEY`
   - `RESEND_FROM_EMAIL` (e.g., `IT SUPPORT <noreply@yourdomain.com>`)
   - `FEEDBACK_NOTIFY_EMAIL` (admin inbox that receives feedback notifications)
   - `NEWSLETTER_NOTIFY_EMAIL` (optional admin alert for new newsletter signups)
   - `RESEND_AUDIENCE_ID` (optional Resend Audience ID to sync contact subscribe/unsubscribe states)
   - `NEWSLETTER_UNSUBSCRIBE_SECRET` (random 32+ character string used to HMAC-sign one-click unsubscribe links)

## 4. Optional Webhooks & Contact Form
- `FEEDBACK_WEBHOOK_URL`: HTTPS-only webhook receiving structured feedback JSON (`https://...`, public hosts only).
- `NEWSLETTER_WEBHOOK_URL`: HTTPS-only webhook receiving subscribe/unsubscribe payloads.
- `CONTACT_WEBHOOK_URL`: HTTPS-only webhook powering `/api/contact`.
- `VITE_CONTACT_EMAIL`: Public editorial contact email displayed on `/contact` and `/privacy-policy`.

## 5. Google AdSense & Analytics (Client Public IDs)
- `VITE_GA_MEASUREMENT_ID`: Keep **blank** if GA4 is fired via GTM (`GTM-N8XQFGK3`). Only set `G-XXXXXXXXXX` if firing GA4 directly without GTM.
- `VITE_ADSENSE_PUBLISHER_ID`: Public AdSense publisher ID (`ca-pub-...`) — leave empty until approved.
- `VITE_ADSENSE_SLOT_HOME`, `VITE_ADSENSE_SLOT_ARTICLE`, `VITE_ADSENSE_SLOT_GUIDE`: Numeric AdSense ad unit slot IDs (`6-20` digits).

## 6. IndexNow (Server-Side Protected)
- `INDEXNOW_ADMIN_SECRET`: Strong private Bearer secret required by `POST /api/indexnow`.
- `INDEXNOW_API_KEY`: Set only after `INDEXNOW_ADMIN_SECRET` is configured in Vercel.
