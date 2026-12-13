# IT SUPPORT — Your Complete IT Troubleshooting Guide

A full-stack, public-access enterprise IT troubleshooting library, interactive learning platform, CLI command lab, networking toolkit, and AI troubleshooting assistant deployed on **Vercel** (`https://it-support-engg.vercel.app/`).

## Core Platform Capabilities
- **325 Verified IT Troubleshooting Runbooks Across 25 Domains**: Structured runbooks covering Symptoms, Root Causes, Step-by-Step Fixes, Verified Commands, Safety Warnings, Verification Checks, Real-World Examples, Common Mistakes, FAQs, and Vendor Documentation.
- **Interactive Learning Modules (Zero Login Walls)**:
  - **25 Beginner Visual Lessons (`/beginners`)** with everyday analogies, interactive flow diagrams, optional Hinglish explanations, and 3-question checkups.
  - **8 Visual Packet & Protocol Labs (`/learning-lab`)** covering DNS, DHCP DORA, UEFI Boot, Kerberos, VPN tunnels, and fault injection.
  - **10 Real-World Helpdesk Ticket Simulator Cases (`/simulator`)**.
  - **8 Quiz Modes & Daily Challenge (`/challenges`)** with XP, streaks, and earned-only skill badges saved locally.
  - **6 Career Roadmaps (`/roadmap/*`)**, **11-Track Interview Prep (`/interview-questions`)**, **CLI Commands Trainer (`/commands`)**, and **IPv4 Subnet/CIDR Toolkit (`/networking-tools`)**.
  - **User Engagement Dashboard (`/profile`)**: Weekly Learning Goal tracker (`3`, `5`, `10` per week), Recently Viewed Runbooks, and Saved Bookmarks.
- **IT SUPPORT AI (`/ai-assistant`)**: Server-side Google Gemini integration (`/api/ai/troubleshoot`) with IP rate limiting and read-only command safety guardrails.
- **Multi-Channel Feedback (`/api/feedback`)**: Accepts Name, Location, Experience/Category, and Description & Suggestions with honeypot spam protection, 2-minute deduplication, and delivery to Google Sheets, Resend email, HTTPS webhook, or fallback Google Form verification.
- **Real Newsletter System (`/api/newsletter`)**: Email capture with explicit consent, duplicate subscriber prevention, Resend welcome emails, Google Sheets persistence, and HMAC-signed one-click unsubscribe.
- **Technical SEO & Static Prerendering**: Pre-renders 357 static HTML routes into `dist/`, publishes 353 canonical URLs in `sitemap.xml`, preserves Google (`google4b0bbeb71306411b.html`) & Bing (`BingSiteAuth.xml` + `msvalidate.01`) verification, and isolates noindex utility pages.
- **Clean GA4/GTM & Consent-Gated AdSense**: Implements Consent Mode v2 before GTM (`GTM-N8XQFGK3`), internal traffic opt-out (`?internal_traffic=1`), standardized GA4 engagement events, and reusable `<AdSlot />` placements gated strictly by environment variables and user consent.

## Quick Local Setup
```bash
npm install
cp .env.example .env
npm test
npm run dev
```

## Documentation Index
- [Environment Setup](./ENVIRONMENT_SETUP.md) — Google Sheets, Resend, Gemini AI, AdSense, GA4, and secret hygiene.
- [Analytics Setup](./ANALYTICS_SETUP.md) — GTM, GA4 event schema, DebugView verification, and Singapore/Direct traffic troubleshooting.
- [SEO Checklist](./SEO_CHECKLIST.md) — Canonical URLs, Search Console verification, IndexNow security, and prerendering.
- [AdSense Readiness](./ADSENSE_READINESS.md) — Policy compliance checklist, Consent Mode v2 / CMP rules, and slot activation.
- [Deployment Guide](./DEPLOYMENT_GUIDE.md) — Exact GitHub commit & Vercel production deployment steps.
