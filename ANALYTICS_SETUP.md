# Analytics & GA4 Verification Guide (`IT SUPPORT`)

IT SUPPORT uses **Google Tag Manager (`GTM-N8XQFGK3`)** initialized with **Google Consent Mode v2** defaults in `index.html`, plus standardized client tracking helpers in `src/utils/analytics.ts`.

## 1. Avoiding Duplicate Pageviews (GTM vs Direct GA4)
- `index.html` loads `GTM-N8XQFGK3`.
- Keep `VITE_GA_MEASUREMENT_ID` **blank** in Vercel when your GA4 Google Tag is configured inside GTM.
- SPA route transitions push a single `virtual_page_view` event **only after** `usePageSEO` updates `document.title`, eliminating race conditions and duplicate triggers.

## 2. Standardized Events Tracked
All custom events automatically attach sanitized `page_location`, `page_title`, `content_category`, and scrub `?q=`, email addresses, and phone numbers:
- `virtual_page_view` — SPA navigation with resolved title and category.
- `scroll_depth` — `25%`, `50%`, `75%`, `90%` milestones per page.
- `search_used` / `search_result_clicked` — Home Quick Search and `/issues` searches.
- `runbook_opened` / `troubleshooting_completed` — Issue page views & full checklist verification.
- `beginner_lesson_started` / `beginner_lesson_completed` — 25 visual lessons.
- `quiz_started` / `quiz_completed` — Quizzes and Daily Challenge.
- `simulation_started` / `simulation_completed` — Visual Labs & Helpdesk Ticket Simulator.
- `ai_assistant_used` — IT SUPPORT AI prompt submissions.
- `feedback_opened` / `feedback_submitted` — Feedback modal open and verified delivery.
- `newsletter_subscribed` — Real email newsletter opt-ins.
- `internal_navigation_clicked` — Primary header & footer guide clicks.

## 3. Verifying Real Traffic & Auditing "Direct / Singapore" Anomalies
If you see unexplained **Direct** sessions from **Singapore** (`ap-southeast-1`) or bots in GA4:
1. **Localhost, Vercel Previews, & WebDriver Bots are Already Blocked in Code**: `isAnalyticsAllowedEnvironment()` drops events from `localhost`, `*.vercel.app` non-canonical preview URLs, `navigator.webdriver === true`, `HeadlessChrome`, `Lighthouse`, and search bots.
2. **Exclude Yourself as Internal Traffic**:
   Visit `https://it-support-engg.vercel.app/?internal_traffic=1` once from your browsers/devices. This stores `itsupport_internal_traffic=1` in `localStorage` so your own visits stop firing GTM/GA4 events. Pass `?internal_traffic=0` to re-enable.
3. **Configure GA4 Internal IP Filters**: In **GA4 Admin → Data Streams → Configure tag settings → Define internal traffic**, add your office/home static IPs and activate the Data Filter.
4. **Check GTM Preview & GA4 DebugView**:
   - Open [Tag Manager](https://tagmanager.google.com/) → **Preview** against `https://it-support-engg.vercel.app/`.
   - Confirm Consent Initialization executes before GTM container load (`gtag('consent', 'default', ...)`).
   - Inspect **GA4 → Admin → DebugView** while clicking a runbook, scrolling past 75%, submitting feedback, and running a search.
5. **Check Unwanted Referrals**: Under **Data Streams → Configure tag settings → List unwanted referrals**, confirm external auth/payment/form redirect domains (if any) aren't resetting session attribution to Direct.
6. **Confirm Server/Monitor Traffic Is Not Hitting JS**: Synthetic uptime monitors that execute headless Chromium in Singapore (`sin1` / AWS `ap-southeast-1`) will appear as Singapore Direct sessions unless they set `DNT: 1`, `navigator.webdriver`, or a non-browser User-Agent. Disable synthetic browser checks or add `?internal_traffic=1` to monitor URLs if needed.
