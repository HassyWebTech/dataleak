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

