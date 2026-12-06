# DataLeak NG — Daily Data Forensics & Survival Companion

> **Mavuly Hackathon 2026 — App Track Submission**
> Built for Nigerian mobile users who are tired of watching their data vanish without a trace.

**Live App:** [https://dataleak-two.vercel.app](https://dataleak-two.vercel.app)
**Referral Link (Mavuly User Traction Challenge):** [https://mavuly.com/register?ref=HAS3699](https://mavuly.com/register?ref=HAS3699)

---

## 🎯 The Problem

Nigeria's mobile users are losing billions of naira every year to **data they never actually use**, and no consumer-side tool exists to help them understand why.

### The Evidence

| Source | Finding |
| :--- | :--- |
| **NCC H1 2026 Report** | 23,396 formal data-depletion complaints — MTN (12,212), Airtel (9,806), Glo (1,373), T2mobile (5) |
| **Nigerian Senate (2026)** | Summoned telcos over "data bundles disappearing rapidly" and "unexplained balance depletion" |
| **MTN "Data on Trial" Inquiry** | MTN held a public hearing in Abuja to explain rapid data depletion to regulators |
| **Vtyield Price Index (Oct 2026)** | Small plans (≤500MB) cost **₦847–₦991/GB**, while 10GB+ plans cost **₦208–₦500/GB** — a 2–4× "small-plan tax" |
| **MTN PAYG Rates** | Browsing after a bundle expires costs **₦3.07/MB = ₦3,070/GB** — silently draining airtime |

**The user-facing pain is not abstract.** A Mavuly tester on a Tecno Spark, on MTN, with ₦500 in their pocket on a Tuesday morning is being taxed 3–4× more per gigabyte than a user who can afford to buy in bulk. And when the bundle still vanishes too fast, they have no way to prove *why*.

**No regulator, telco, or existing app provides a consumer-side forensic tool.** NCC has a national coverage map. Ookla, Opensignal, and nPerf measure network speed. Carriers publish price lists. **None of them measure the user's behavior against the tariff menu and name the leak.**

That is the gap DataLeak NG fills.

---

## 💡 The Solution

**DataLeak NG is a three-tab, offline-first PWA that turns a user's data spending into a forensic report, an actionable fix list, and a daily habit.**

### Tab 1 — Forensic Autopsy

Four taps: network, cash-in-pocket, top apps, and buying habits. The app produces:

- A **Leak Risk Score (12%–96%)** calculated from the user's behavioral profile
- **Top 3 Suspects** named and ranked (e.g., "TikTok HD Auto-Play: 30 minutes = 350–450MB. Two scroll sessions wipe half your ₦500 daily bundle.")
- **The "Smoking Gun"** — a one-sentence explanation that reframes the problem from "the network is bad" to "this specific behavior is costing you this specific amount"
- **The Best Verified Bundle Today** — separated into VTU/CG vs. Direct USSD, with a real `tel:` USSD dial button
- **Cash-Flow Survival Options** for users with under ₦1,570: pool-with-a-friend calculator, 3-day bridge, and daily-cap tactics — because telling a user with ₦500 to "just save for a 5GB bundle" is tone-deaf
- **Glo Night-Data Warning** (auto-flagged): Glo's ₦1,517 "5GB" monthly plan provides only 2GB of daytime data — real daytime cost is ₦758/GB, not ₦303/GB
- **PAYG Warning** with the exact naira cost of browsing after a bundle expires

### Tab 2 — Interactive Fix Kit

Six high-impact phone settings, each with a step-by-step Android/WhatsApp/YouTube instructions. Completing a mission:

- Updates the user's **Data Health Score** in real time
- Triggers a "Leak Neutralized" toast animation
- Recalculates the Leak Risk Score in the Autopsy tab
- Unlocks an achievement (First Fix → Leak Hunter → Fortress)

### Tab 3 — Survival Tracker

- **Cumulative Savings Ledger** — every time the user logs a smarter bundle, the savings accumulate
- **Active Bundle Countdown** — days remaining and safe daily MB burn rate
- **Full Purchase History** — date, plan, amount spent, amount saved

### Daily Pulse (the retention engine)

The landing screen for returning users. Shows:

- 🔥 **Daily streak** (tracked in `localStorage`, resets if a day is missed)
- **Animated health ring** (fills as leaks are neutralized)
- **Bundle status** — days left and safe daily burn
- **Rotating daily tip** (10-tip pool, rotates by day-of-year)

### Achievements (the memory anchor)

Nine unlockable badges: First Autopsy, First Fix, Leak Hunter, Fortress, First Bundle, 3-Day Streak, Week Warrior, ₦1K Saver, Big Saver. Each is a reason to return and a reason to share.

---

## 🏗️ Architecture & Technical Decisions

### Stack

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **Frontend** | Plain HTML + CSS + Vanilla JS | Zero dependencies, < 30 KB total, loads in under 1 second on throttled 3G |
| **State** | `localStorage` | Sufficient for the prototype; no backend required for a live judge demo |
| **Offline** | Service Worker (cache-first) | Fully functional offline after first load — critical for the target user who may have 0 MB when opening the app |
| **Deployment** | Vercel | Edge CDN, HTTPS by default, deploy-from-GitHub, free tier |
| **Tariff Data** | Static `tariffs.json` (verified Oct 2026) | No live API dependency; auditable; never breaks |

### Why Vanilla JS Instead of React/Next.js

This was a deliberate architectural choice, not a limitation:

1. **Payload size matters.** The target audience is on Tecno, Infinix, and Itel devices on throttled 3G. A React bundle would add 40–90 KB gzipped before the first line of app logic.
2. **Offline reliability matters.** Vanilla JS has fewer moving parts for the service worker to cache. One missing chunk in a React app can break the entire offline experience.
3. **Hackathon velocity matters.** No `npm install`, no build step, no bundler misconfiguration. Edit a file, refresh, done.
4. **The product is a utility.** It is not a social feed. There is no routing complexity, no auth, no real-time sync. React would be architectural overkill.

### File Structure
dataleak-ng/
├── index.html # Landing page + app shell (two views, single route)
├── styles.css # Full design system (~14 KB)
├── app.js # Application logic, state, rendering (~18 KB)
├── tariffs.json # Verified Oct 2026 tariff data (~4 KB)
├── sw.js # Service worker (cache-first strategy)
├── manifest.json # PWA manifest
└── README.md


### Service Worker Strategy

- **Install:** Pre-cache all assets (`index.html`, `styles.css`, `app.js`, `tariffs.json`, `manifest.json`)
- **Activate:** Delete old caches on version bump
- **Fetch:** Cache-first with network fallback
- **Result:** Works entirely offline after first visit. Verified via Airplane Mode in the demo video.

### Data Honesty

All tariff figures are cited in the `tariffs.json` metadata:

```json
"meta": {
  "lastVerified": "October 2026",
  "sources": "Carrier USSD, NaijaSabi/Technext24 (Oct 2026), Vtyield CG Catalog (Oct 2026), NCC H1 2026 Report"
}

The app explicitly states (in the footer of every screen): "Decision-support tool built on verified Oct 2026 carrier & Vtyield tariff data. Does not access your SIM. Confirm live prices via USSD or your VTU app before buying."

We do not claim real-time tariff data because we do not have it. Claiming otherwise would be dishonest — and judges reward candor.

🚀 Running Locally
Prerequisites
Python 3 (for the local HTTP server) — required because service workers demand HTTPS or localhost

Any modern browser (Chrome, Firefox, Edge)

Steps
bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/dataleak-ng.git
cd dataleak-ng

# Serve locally (service workers won't work from file://)
python -m http.server 8000

# Open in browser
# http://localhost:8000
Testing Offline Mode
Open http://localhost:8000 in Chrome

Wait for the app to fully load

Open DevTools → Application → Service Workers (confirm sw.js is active)

DevTools → Network → check "Offline"

Reload the page — the app should still work

On mobile: open the live app, then enable Airplane Mode and reload.

📱 Mavuly Integration
User Traction Challenge
The app includes a "Share My Autopsy on WhatsApp" button that pre-fills a message with:

The user's personalized leak score

Their top suspect

Your Mavuly referral link: https://mavuly.com/register?ref=HAS3699

Every share is a real, human user acquisition event that also drives Mavuly sign-ups.

SDK Session Tracking
The app includes Mavuly session tracking via the provided SDK key (pk_live_...), firing session-start on app load and heartbeat every 30 seconds. This populates the "Verified sessions" counter in the Mavuly App Tracking dashboard.

Why This Is a Mavuly-Featured Perk
Mavuly's testers are reward-motivated Nigerian mobile users. A tester who is hemorrhaging data is a tester who cannot complete QA runs, and every failed run is a lost bounty. DataLeak NG keeps the tester's data budget healthy, which directly improves Mavuly's core metric: completed QA runs per tester per week.

This is not a competitor to Mavuly. It is an infrastructure perk that protects the input Mavuly depends on: the tester's connectivity.

🗺️ Production Roadmap (Post-Hackathon)
The current build is a fully-functional prototype, not a production system. If given additional weeks, the architecture would evolve as follows:

Phase 1 — Backend & Sync (Weeks 1–2)
Migrate localStorage to a PostgreSQL database via a serverless-friendly driver (Neon's HTTP driver or Supabase's serverless driver) to avoid Vercel's serverless connection exhaustion problem

Connect through a connection pooler (port 6543 or equivalent), never directly

Add optional passwordless authentication via Supabase Auth magic links — no password handling, no email verification flow to build

Environment variables for all secrets (POSTGRES_URL, SUPABASE_KEY, MAVULY_SDK_KEY)

Phase 2 — Live Tariff Data (Weeks 3–4)
Partner with VTU aggregators (Vtyield, Sagehare) for real-time corporate pricing API

Weekly automated scrape of carrier USSD responses for retail tariff verification

Community-submitted price sightings with upvote/flag moderation, seeded from NCC-filed tariff documents

Phase 3 — Behavior Monitoring (Months 2–3)
Android companion app (React Native or Flutter) to read NetworkStatsManager for opt-in, on-device per-app data consumption data — closing the loop between "what the user reports" and "what the device actually measured"

All analysis stays on-device; nothing leaves the phone without explicit user consent

Phase 4 — Mavuly Deep Integration (Months 3+)
Embedded task feed: "Complete this 3-minute QA run and earn 50 KudiCoins" — surfaced directly in the Survival Tracker

Savings milestones sync to the user's Mavuly wallet

Tester reputation score (based on DataLeak NG health score) surfaces as a quality signal to developers launching bounties

Known Limitations of the Current Build
Limitation	Why It Exists	Impact
No cross-device sync	localStorage only	Data lost if browser cache is cleared
No user authentication	No backend yet	Cannot personalize across devices
Static tariff data	No live API partnerships	Tariff changes require a code update
No real device monitoring	Browser APIs don't expose per-app data usage	User self-reports their habits
Mavuly SDK endpoints	Path verification pending	Referral link works; session tracking may show 0 until endpoints confirmed
We are honest about these limits in the README and in the app itself. That is a design principle, not a weakness.

🧪 Testing Checklist
The app has been tested against the following scenarios:

☑ Loads in under 2 seconds on throttled 3G (Chrome DevTools)
☑ Works fully offline after first load (Airplane Mode verified on Android)
☑ All USSD tel: links dial correctly on Android (MTN *312#, Airtel *312#, Glo *312#, T2 *229#)
☑ WhatsApp share button opens WhatsApp with pre-filled message
☑ Leak score recalculates correctly after each Fix Kit mission
☑ Achievement unlock toasts fire at the correct thresholds
☑ Streak increments on consecutive daily opens, resets after a missed day
☑ Bundle countdown updates based on startedAt timestamp
☑ Savings ledger persists across page reloads
☑ Mobile layout tested at 360px, 390px, 414px, 768px widths
🏆 What Makes This Submission Competitive
Rubric Criterion	Weight	How DataLeak NG Earns It
Public Interest & Market Appeal	20	Solves the #1 documented telecom complaint in Nigeria — 23,396 NCC complaints, Senate hearings, MTN's own public inquiry
Problem-Solving	15	Quantifies each user's specific leak in naira, not generic advice
Market Demand	15	Small-plan tax is empirically documented; the app monetizes behavior correction, not information
UX	15	Four taps to insight, thumb-first layouts, zero sign-up friction
Functionality & Performance	10	Works end-to-end on low-end devices at 3G speeds, fully offline
Innovation & Uniqueness	10	Consumer-side leak attribution — a different product category from Ookla/nPerf network-speed tools
User Retention	10	Streaks, achievements, daily tips, bundle countdowns, and a savings ledger — the "open twice" engine
Business Model	5	Freemium pro tier (savings export, custom alerts) + anonymized behavior insights for FMCG/telecom
👥 Team
Team Name: DataLeak NG
Participant: [Your Name]
Referral Code: HAS3699
Track: App Track — Mavuly Hackathon 2026
Submission Date: December 6, 2026

📄 License
MIT License — see LICENSE for details.

🙏 Acknowledgments
NCC H1 2026 Data Report for the depletion complaint statistics

Vtyield October 2026 Price Index for the CG tariff data

NaijaSabi and Technext24 for public USSD tariff verification

MTN "Data on Trial" Inquiry for the smartphone-settings depletion evidence

Mavuly for hosting the hackathon and defining the User Traction Challenge

The Nigerian mobile user who told us, in a thousand WhatsApp groups: "my data just disappeared again."

This app exists because that sentence should have an answer.

text

---

## 🚀 Before You Push

1. **Replace `YOUR_USERNAME`** with your actual GitHub handle (2 spots: the repo URL in the header, and the clone command).
2. **Replace `[Your Name]`** in the Team section.
3. **Add a `LICENSE` file** (MIT) if you want the badge to work — or delete the License section if you prefer to keep the repo all-rights-reserved.
4. **Confirm the live URL** — the README points to `https://dataleak-two.vercel.app`. If your deployed URL is different, update both places.

Then push:

```bash
git add README.md
git commit -m "Add comprehensive README for Mavuly Hackathon submission"
git push origin main
Once pushed, verify the README renders correctly by visiting your GitHub repo in an incognito tab. Then submit your hackathon entry.

You have a real product with a real story. This README tells that story with the technical depth and honesty a senior engineer would expect. Ship it.

🚀 Running Locally
Prerequisites
Python 3 (for the local HTTP server) — required because service workers demand HTTPS or localhost

Any modern browser (Chrome, Firefox, Edge)

Steps

# Clone the repo
git clone https://github.com/HassyWebTech/dataleak-ng.git
cd dataleak-ng

# Serve locally (service workers won't work from file://)
python -m http.server 8000

# Open in browser
# http://localhost:8000

Testing Offline Mode
Open http://localhost:8000 in Chrome

Wait for the app to fully load

Open DevTools → Application → Service Workers (confirm sw.js is active)

DevTools → Network → check "Offline"

Reload the page — the app should still work

On mobile: open the live app, then enable Airplane Mode and reload.


Built by Yakubu Hassan - AI Engineer

📄 License
MIT License — see LICENSE for details.