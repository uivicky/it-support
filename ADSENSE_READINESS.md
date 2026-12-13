# Google AdSense Readiness & Policy Compliance (`IT SUPPORT`)

IT SUPPORT prioritizes helpful, accurate technical documentation first and implements AdSense conservatively so user trust and Core Web Vitals remain protected.

## 1. Technical Safeguards Implemented
- **Inert Until Configured**: `src/components/AdSlot.tsx` and `src/utils/adsense.ts` render **nothing (`null`)** and load **zero AdSense scripts** unless `VITE_ADSENSE_PUBLISHER_ID` (`ca-pub-...`) and the slot ID (`VITE_ADSENSE_SLOT_*`) are explicitly set.
- **Consent Mode v2 Gated**: Ad slots only load when `itsupport_privacy_consent_v1` permits advertising cookies (regional EEA/UK/CH visitors default to `ads: false` until accepted).
- **Clear Ad Separation & CLS Protection**: Enabled slots display an explicit `"Advertisement"` label above a reserved `min-h-[120px]` container with generous spacing—preventing accidental clicks and layout shifts.
- **Zero Ads on Utility/Thin/Error Screens**: No ad slots are placed on `/profile`, `/google-forms`, `/contact`, `/privacy-policy`, `/terms`, `404`, or inside interactive quizzes/forms/AI chat boxes.

## 2. Pre-Submission Checklist Before Requesting AdSense Review
1. **Substantial Organic Content Verified**: 325 structured runbooks, 7 domain guides, 6 career roadmaps, 25 beginner lessons, 8 visual labs, and 10 simulator cases are all publicly readable without login.
2. **Trust & Legal Pages Complete**: `/about`, `/contact`, `/privacy-policy` (disclosing Google AdSense, DoubleClick cookie, and opt-out links), and `/terms` are linked in every page footer.
3. **Do Not Generate Artificial Traffic**: Ensure internal traffic exclusion (`?internal_traffic=1`) is enabled on personal devices and never click your own ads once live.
4. **Optional `ads.txt` Placement**: Once Google AdSense generates your Publisher ID, create `public/ads.txt` with your exact line (`google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`) before redeploying so `/ads.txt` serves HTTP `200` on Vercel.
5. **EEA/UK/CH CMP Requirement**: Before enabling AdSense in EEA/UK/Switzerland, verify whether Google Funding Choices / a Google-certified CMP is activated in your AdSense Privacy & Messaging tab alongside this site's Consent Mode v2 banner.
6. **Activate Slots**: Add `VITE_ADSENSE_PUBLISHER_ID`, `VITE_ADSENSE_SLOT_HOME`, `VITE_ADSENSE_SLOT_ARTICLE`, and `VITE_ADSENSE_SLOT_GUIDE` in Vercel Environment Variables and redeploy.
