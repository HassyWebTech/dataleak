const MAVULY_APP_KEY = "pk_live_a459ecf92e2bfe4145d2a65039e12c59";
const MAVULY_API_BASE = "https://api.mavuly.com/api/v1/hackathon/sdk";

let mavulySessionId = null;
let mavulyHeartbeatTimer = null;

function getOrCreateDeviceId() {
  let id = localStorage.getItem("dl_mavuly_device_id");
  if (!id || id.length < 6) {
    id = "dlng_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem("dl_mavuly_device_id", id);
  }
  return id;
}

async function trackMavulySessionStart() {
  try {
    const res = await fetch(`${MAVULY_API_BASE}/session-start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appKey: MAVULY_APP_KEY,
        deviceId: getOrCreateDeviceId()
      })
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data.sessionId) {
      mavulySessionId = data.sessionId;
      startMavulyHeartbeat();
    }
  } catch (_) {}
}

function startMavulyHeartbeat() {
  if (mavulyHeartbeatTimer) clearInterval(mavulyHeartbeatTimer);
  mavulyHeartbeatTimer = setInterval(() => {
    if (!mavulySessionId || document.visibilityState !== "visible") return;
    fetch(`${MAVULY_API_BASE}/heartbeat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: mavulySessionId })
    }).catch(() => {});
  }, 30000);
}
const MAVULY_SMART_LINK = "https://api.mavuly.com/api/v1/hackathon/launch/HAS3699";

let TARIFFS = null;

const SUSPECT_MAP = {
  tiktok: { name: "TikTok / Instagram Reels HD Auto-Play", risk: 28, detail: "30 minutes of HD short-form video burns ~350–450MB. On a ₦500 daily bundle, two scroll sessions wipe half your data." },
  whatsapp: { name: "WhatsApp Group Media Auto-Download", risk: 22, detail: "Active Nigerian group chats push videos & voice notes silently in the background—easily 200–500MB/day without you opening them." },
  dailies: { name: "The Small-Plan Tax (Frequent ₦350–₦500 Dailies)", risk: 24, detail: "Small bundles cost 2–4× more per GB than 30-day VTU/CG plans. Buying ₦500 5×/week equals ₦10,000/mo for data that costs ~₦3,000–₦4,500 in bulk." },
  youtube: { name: "Unrestricted YouTube Mobile Quality", risk: 18, detail: "Auto 720p/1080p streaming burns up to 1.5GB/hour. Locking mobile playback to 360p/480p cuts burn by over 60%." },
  updates: { name: "Background Play Store & Cloud Sync", risk: 16, detail: "App updates and Google Photos backups silently drain 300MB–1GB in the background the moment mobile data connects." },
  payg: { name: "Pay-As-You-Go (PAYG) Airtime Drain", risk: 26, detail: "Browsing even briefly after a bundle expires charges ₦3.00–₦4.60/MB (₦3,000–₦4,600 per GB) directly from your airtime." }
};

const FIX_MISSIONS = [
  { id: "wa-auto", title: "Neutralize WhatsApp Auto-Download", tip: "WhatsApp → Settings → Storage & Data → When using mobile data → Uncheck Photos, Video & Audio." },
  { id: "tt-saver", title: "Enable TikTok & IG Data Saver", tip: "TikTok/IG Settings → Data Saver ON. Stops HD preloading while scrolling." },
  { id: "yt-quality", title: "Lock YouTube Mobile to Data Saver", tip: "YouTube → Settings → Video quality preferences → On mobile networks → Data Saver." },
  { id: "play-updates", title: "Block Play Store Updates on Mobile", tip: "Play Store → Settings → Network preferences → Auto-update apps → Over Wi-Fi only." },
  { id: "cloud-sync", title: "Pause Cloud Photo Backup on Mobile", tip: "Google Photos → Backup settings → Mobile data usage → Set daily limit to No Data." },
  { id: "payg-block", title: "Stop Pay-As-You-Go Airtime Drain", tip: "Always check bundle balance before opening apps—avoid ₦3,070–₦4,600/GB PAYG charges." }
];

const DAILY_TIPS = [
  "Turn off WhatsApp auto-download before your next group chat opens. Can save 200–500MB/day.",
  "TikTok's Data Saver cuts video quality to 480p — saves ~60% data with barely any visual difference.",
  "Never buy ₦500 dailies more than 3× in a row. Save to ₦1,570 and buy the 5GB CG bundle instead.",
  "Google Photos backing up on mobile data can eat 1GB+ silently. Set to Wi-Fi only.",
  "Dial *312# to check your real balance before ANY top-up. Never assume.",
  "Glo bundles split day/night. Read the fine print — you may be paying for night data you can't use.",
  "Browse on airtime after your bundle runs out at your own risk: ₦3,070–₦4,600/GB.",
  "YouTube → Settings → Video quality preferences → Data Saver. 60% less burn, same content.",
  "Play Store auto-updates in the background on mobile data? That's 300MB gone.",
  "Split a 5GB CG bundle with one friend. Same price, half each. Group buying is Nigerian financial intelligence."
];

const ACHIEVEMENTS = [
  { id: "first_autopsy", name: "First Autopsy", icon: "🔍", desc: "Ran your first data autopsy", check: () => localStorage.getItem("dl_first_autopsy") === "1" },
  { id: "first_fix", name: "First Fix", icon: "🛡️", desc: "Neutralized your first leak", check: () => getFixedCount() >= 1 },
  { id: "leak_hunter", name: "Leak Hunter", icon: "🎯", desc: "Fixed 3 background leaks", check: () => getFixedCount() >= 3 },
  { id: "fortress", name: "Fortress", icon: "🏰", desc: "All 6 leaks neutralized", check: () => getFixedCount() >= 6 },
  { id: "first_log", name: "First Bundle", icon: "📦", desc: "Logged your first bundle", check: () => getLedger().length > 0 },
  { id: "streak_3", name: "3-Day Streak", icon: "🔥", desc: "Opened 3 days in a row", check: () => getStreak() >= 3 },
  { id: "streak_7", name: "Week Warrior", icon: "⭐", desc: "7-day streak achieved", check: () => getStreak() >= 7 },
  { id: "saver_1k", name: "₦1K Saver", icon: "💰", desc: "Saved ₦1,000+ total", check: () => getTotalSaved() >= 1000 },
  { id: "saver_5k", name: "Big Saver", icon: "🏆", desc: "Saved ₦5,000+ total", check: () => getTotalSaved() >= 5000 }
];

const DEFAULT_LEDGER = [
  { date: "Nov 28", plan: "MTN 1GB CG (30 Days)", spent: 410, saved: 90, days: 30, gb: 1.0, startedAt: Date.now() - 5 * 86400000 },
  { date: "Dec 02", plan: "MTN 5GB CG (30 Days)", spent: 1570, saved: 1930, days: 30, gb: 5.0, startedAt: Date.now() - 2 * 86400000 }
];

const fmt = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
const encodeUssd = (code) => "tel:" + code.replace(/#/g, "%23");
const getShareUrl = () => MAVULY_SMART_LINK.trim() || window.location.href;

async function init() {
  registerSW();
  updateOnlineStatus();
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);

  const res = await fetch("tariffs.json");
  TARIFFS = await res.json();

  updateStreak();
  setupTabs();
  setupAutopsyControls();
  renderDailyPulse();
  renderFixKit();
  renderLedger();
  renderAchievements();
  checkAchievements();
}

/* ========== SERVICE WORKER & STATUS ========== */
function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
function updateOnlineStatus() {
  const badge = document.getElementById("offline-badge");
  badge.textContent = navigator.onLine ? "Offline Ready ✓" : "Offline Mode ●";
}

/* ========== NAVIGATION ========== */
function setupTabs() {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });
    // View switching between landing and app
  document.querySelectorAll(".launch-app-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("landing-view").classList.add("hidden");
      document.getElementById("app-view").classList.remove("hidden");
      window.scrollTo(0, 0);
    });
  });

  document.getElementById("back-home-btn")?.addEventListener("click", () => {
    document.getElementById("app-view").classList.add("hidden");
    document.getElementById("landing-view").classList.remove("hidden");
    window.scrollTo(0, 0);
  });
}
function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("active", p.id === "tab-" + tabName));
  window.scrollTo(0, 0);
}

/* ========== STREAK SYSTEM ========== */
function updateStreak() {
  const today = new Date().toDateString();
  const lastOpen = localStorage.getItem("dl_last_open");
  let streak = Number(localStorage.getItem("dl_streak") || 0);

  if (lastOpen !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    streak = lastOpen === yesterday.toDateString() ? streak + 1 : 1;
    localStorage.setItem("dl_streak", streak);
    localStorage.setItem("dl_last_open", today);
  }

  const longest = Math.max(streak, Number(localStorage.getItem("dl_longest") || 0));
  localStorage.setItem("dl_longest", longest);

  document.getElementById("streak-pill").textContent = `🔥 ${streak}-day streak`;
}
function getStreak() {
  return Number(localStorage.getItem("dl_streak") || 0);
}
function getLongest() {
  return Number(localStorage.getItem("dl_longest") || 0);
}

/* ========== DAILY PULSE CARD ========== */
function renderDailyPulse() {
  // Greeting by hour
  const h = new Date().getHours();
  const greeting = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  document.getElementById("pulse-greeting").textContent = greeting;

  // Title based on state
  const fixed = getFixedCount();
  const streak = getStreak();
  const totalSaved = getTotalSaved();
  let title;
  if (fixed === 0) title = "Let's find where your data is leaking.";
  else if (fixed < 6) title = `${fixed} leaks neutralized. Keep going.`;
  else if (streak >= 7) title = `🔥 ${streak}-day streak. You're unstoppable.`;
  else title = `${fixed}/6 leaks fixed. Your data is safer.`;
  document.getElementById("pulse-title").textContent = title;

  // Health ring
  const pct = Math.round((fixed / FIX_MISSIONS.length) * 100);
  updateRing(pct);
  animateCounter(document.getElementById("ring-pct"), 0, pct, 700, "%");

  // Bundle status
  const bundleEl = document.getElementById("pulse-bundle");
  const activeRaw = localStorage.getItem("dl_active");
  const active = activeRaw ? JSON.parse(activeRaw) : null;
  if (active) {
    const elapsed = Math.floor((Date.now() - active.startedAt) / 86400000);
    const daysLeft = Math.max(0, active.days - elapsed);
    const dailyMB = Math.round((active.gb * 1024) / Math.max(1, active.days));
    const status = daysLeft <= 1 ? "⚠️" : daysLeft <= 3 ? "⏳" : "✅";
    bundleEl.innerHTML = `${status} <strong>${active.plan}</strong> — ${daysLeft} day${daysLeft === 1 ? "" : "s"} left · safe burn: ${dailyMB} MB/day`;
  } else {
    bundleEl.innerHTML = `📦 No active bundle logged yet. Log one in <strong>Survival</strong> to see daily budget.`;
  }

  // Today's tip (rotates by day of year)
  const dayIndex = Math.floor(Date.now() / 86400000) % DAILY_TIPS.length;
  document.getElementById("pulse-tip-text").textContent = DAILY_TIPS[dayIndex];
}

function updateRing(pct) {
  const ring = document.getElementById("ring-fill");
  const circ = 2 * Math.PI * 34; // r=34
  const offset = circ - (pct / 100) * circ;
  ring.style.strokeDashoffset = offset;
}

/* ========== ANIMATED COUNTER ========== */
function animateCounter(el, from, to, duration = 600, suffix = "") {
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(from + (to - from) * eased) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ========== AUTOPSY CONTROLS ========== */
function setupAutopsyControls() {
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      document.getElementById("auto-budget").value = chip.dataset.amt;
    });
  });
  document.querySelectorAll(".habit-pill").forEach((pill) => {
    pill.addEventListener("click", () => pill.classList.toggle("active"));
  });

  document.getElementById("run-autopsy-btn").addEventListener("click", () => {
    document.getElementById("autopsy-input-card").classList.remove("hidden");
    setTimeout(() => document.getElementById("autopsy-input-card").scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  });

  document.getElementById("calculate-autopsy-btn").addEventListener("click", runAutopsy);
  document.getElementById("reset-ledger-btn").addEventListener("click", () => {
    if (!confirm("Reset your savings ledger? This cannot be undone.")) return;
    localStorage.removeItem("dl_ledger");
    localStorage.removeItem("dl_active");
    renderLedger();
    renderDailyPulse();
    checkAchievements();
  });
}

function runAutopsy() {
  const net = document.getElementById("auto-network").value;
  const budget = Number(document.getElementById("auto-budget").value) || 500;
  const selectedHabits = [...document.querySelectorAll(".habit-pill.active")].map((p) => p.dataset.habit);

  localStorage.setItem("dl_first_autopsy", "1");

  const rawRisk = selectedHabits.reduce((sum, h) => sum + (SUSPECT_MAP[h]?.risk || 0), 15);
  const fixedReduction = getFixedCount() * 8;
  const leakScore = Math.max(12, Math.min(96, rawRisk - fixedReduction));
  const scoreClass = leakScore >= 70 ? "alert-danger" : leakScore >= 40 ? "alert-warn" : "";

  const topSuspects = selectedHabits
    .map((h) => SUSPECT_MAP[h])
    .filter(Boolean)
    .sort((a, b) => b.risk - a.risk)
    .slice(0, 3);

  const netData = TARIFFS.networks[net];
  const affordable = netData.plans
    .filter((p) => p.price <= budget)
    .sort((a, b) => (a.price / a.daytimeGB) - (b.price / b.daytimeGB));
  const bestCG = affordable.find((p) => p.channel === "VTU / CG");
  const bestUSSD = affordable.find((p) => p.channel === "Direct USSD");
  const cg5gb = TARIFFS.networks.MTN.plans.find((p) => p.id === "mtn-cg-5gb");
  const topSuspectName = topSuspects[0]?.name || "Small-Plan Pricing";

  let html = `
    <div class="card">
      <span class="label-sm">Forensic Report · ${net}</span>
      <div class="big-num" style="color:${leakScore >= 70 ? "var(--danger-text)" : leakScore >= 40 ? "var(--warn-text)" : "var(--primary)"};">${leakScore}% Leak Risk</div>
      <p class="muted"><strong>Smoking Gun:</strong> On a ${fmt(budget)} top-up, high-drain apps + short-validity bundles deplete your data before you notice. Top culprit: <strong>${topSuspectName}</strong>.</p>
      <h3>Top Suspects</h3>
      ${topSuspects.length
        ? topSuspects.map((s, i) => `
            <div class="suspect-item">
              <strong>Suspect #${i + 1}: ${s.name}</strong>
              <span>${s.detail}</span>
            </div>`).join("")
        : `<p class="muted">No high-risk habits selected. Keep your Fix Kit missions checked to stay protected.</p>`}
      <button id="jump-fix-btn" class="primary-btn">🛡️ Neutralize These Leaks →</button>
    </div>

    <div class="card">
      <span class="label-sm">Smartest Move for ${fmt(budget)} Today</span>
      <h2>Best Verified ${net} Options</h2>
  `;

  if (!bestCG && !bestUSSD) {
    html += `<div class="alert alert-danger">No standard bundle under ${fmt(budget)} on ${net}. Avoid PAYG airtime browsing (~${fmt(TARIFFS.paygRatesPerMB[net] * 1000)}/GB).</div>`;
  } else {
    if (bestCG) html += renderPlanCard(bestCG, net, netData.ussd, Math.max(90, budget - bestCG.price), "Best Value (VTU / CG App)");
    if (bestUSSD) html += renderPlanCard(bestUSSD, net, netData.ussd, 0, "Best Direct Carrier USSD");
  }

  if (budget < 1570) {
    const poolEach = Math.ceil(cg5gb.price / 2);
    html += `
      <div class="plan-box">
        <span class="plan-tag">Cash-Flow Survival</span>
        <p class="muted" style="margin-bottom:6px;"><strong>• Pool with 1 friend:</strong> Split MTN 5GB CG (${fmt(cg5gb.price)}) → <strong>${fmt(poolEach)} each</strong> for 2.5GB (30 days).</p>
        <p class="muted" style="margin-bottom:0;"><strong>• Escape dailies:</strong> Next time you have ${fmt(cg5gb.price)}, jump to 5GB CG (${fmt(cg5gb.price / 5)}/GB) instead of 3 daily ₦500 plans.</p>
      </div>`;
  }

  if (net === "Glo") {
    html += `<div class="alert alert-warn"><strong>Glo Night-Data Trap:</strong> ${netData.nightTrapNote}</div>`;
  }

  const shareText = encodeURIComponent(`My DataLeak NG autopsy: ${leakScore}% leak risk. Top suspect: ${topSuspectName}. Check yours: ${getShareUrl()}`);
  html += `<a class="whatsapp-btn" href="https://api.mavuly.com/api/v1/hackathon/launch/HAS3699" target="_blank" rel="noopener">Share Autopsy on WhatsApp</a></div>`;

  document.getElementById("autopsy-report").innerHTML = html;

  document.getElementById("jump-fix-btn").addEventListener("click", () => switchTab("fix"));
  attachLogButtons();
  checkAchievements();
}

function renderPlanCard(plan, net, ussd, estSaved, badgeText) {
  const rate = Math.round(plan.price / plan.daytimeGB);
  const actionBtn = plan.channel === "Direct USSD"
    ? `<a class="secondary-btn" href="${encodeUssd(ussd)}">📞 Dial ${ussd} to Buy</a>`
    : `<p class="muted" style="margin-top:8px;">Buy via trusted VTU / banking apps (not sold on ${ussd}).</p>`;

  return `
    <div class="plan-box">
      <span class="plan-tag">${badgeText}</span>
      <div class="row-between">
        <strong>${net} ${plan.name}</strong>
        <strong>${fmt(plan.price)}</strong>
      </div>
      <p class="muted">${plan.daytimeGB}GB daytime · ${plan.days} day(s) · <strong>${fmt(rate)}/daytime GB</strong></p>
      ${actionBtn}
      <button class="primary-btn log-plan-btn"
        data-plan="${net} ${plan.name}"
        data-spent="${plan.price}"
        data-saved="${Math.round(estSaved)}"
        data-days="${plan.days}"
        data-gb="${plan.daytimeGB}">
        📦 Log This Bundle
      </button>
    </div>`;
}

/* ========== FIX KIT ========== */
function getFixedCount() {
  const saved = JSON.parse(localStorage.getItem("dl_fixes") || "{}");
  return FIX_MISSIONS.filter((m) => saved[m.id]).length;
}

function renderFixKit() {
  const saved = JSON.parse(localStorage.getItem("dl_fixes") || "{}");
  const container = document.getElementById("fix-list");
  container.innerHTML = FIX_MISSIONS.map((m) => {
    const done = !!saved[m.id];
    return `
      <label class="drain-item ${done ? "done" : ""}">
        <input type="checkbox" data-id="${m.id}" ${done ? "checked" : ""} />
        <div>
          <strong>${m.title}</strong>
          <span>${m.tip}</span>
          ${done ? `<span class="mission-badge">✓ Leak Neutralized</span>` : ""}
        </div>
      </label>`;
  }).join("");

  updateHealthUI();

  container.querySelectorAll("input").forEach((box) => {
    box.addEventListener("change", () => {
      saved[box.dataset.id] = box.checked;
      localStorage.setItem("dl_fixes", JSON.stringify(saved));
      renderFixKit();
      renderDailyPulse();
      if (box.checked) showToast("✓ Leak Neutralized! Health score updated.");
      checkAchievements();
    });
  });
}

function updateHealthUI() {
  const fixed = getFixedCount();
  const pct = Math.round((fixed / FIX_MISSIONS.length) * 100);
  document.getElementById("health-score-text").textContent = `${fixed}/${FIX_MISSIONS.length}`;
  document.getElementById("health-bar").style.width = `${pct}%`;
  const msg = document.getElementById("health-status-msg");
  if (pct === 100) msg.textContent = "All leaks neutralized. Your bundles will stretch significantly longer.";
  else if (pct >= 50) msg.textContent = "Solid progress. Neutralize the remaining missions to lock down your data.";
  else msg.textContent = "High background exposure. Complete missions below to protect every MB.";
}

function showToast(text) {
  const toast = document.getElementById("toast-banner");
  toast.textContent = text;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

/* ========== LEDGER ========== */
function getLedger() {
  const raw = localStorage.getItem("dl_ledger");
  return raw ? JSON.parse(raw) : DEFAULT_LEDGER;
}
function getTotalSaved() {
  return getLedger().reduce((sum, item) => sum + (item.saved || 0), 0);
}

function attachLogButtons() {
  document.querySelectorAll(".log-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const entry = {
        date: new Date().toLocaleDateString("en-NG", { month: "short", day: "2-digit" }),
        plan: btn.dataset.plan,
        spent: Number(btn.dataset.spent),
        saved: Number(btn.dataset.saved),
        days: Number(btn.dataset.days),
        gb: Number(btn.dataset.gb),
        startedAt: Date.now()
      };
      const ledger = getLedger();
      ledger.unshift(entry);
      localStorage.setItem("dl_ledger", JSON.stringify(ledger));
      localStorage.setItem("dl_active", JSON.stringify(entry));
      renderLedger();
      renderDailyPulse();
      showToast("📦 Bundle logged. Survival tracker updated.");
      switchTab("survival");
      checkAchievements();
    });
  });
}

function renderLedger() {
  const ledger = getLedger();
  const totalSaved = getTotalSaved();
  animateCounter(document.getElementById("total-saved"), 0, totalSaved, 800, "", true);

  const activeRaw = localStorage.getItem("dl_active");
  const active = activeRaw ? JSON.parse(activeRaw) : ledger[0];
  const activeBox = document.getElementById("active-bundle-box");

  if (active) {
    const elapsed = active.startedAt ? Math.floor((Date.now() - active.startedAt) / 86400000) : 3;
    const daysLeft = Math.max(0, active.days - elapsed);
    const dailyMB = Math.round((active.gb * 1024) / Math.max(1, active.days));
    activeBox.innerHTML = `
      <span class="label-sm">Active Bundle</span>
      <h3>${active.plan}</h3>
      <p class="muted" style="margin-bottom:0;"><strong>${daysLeft} day(s) left</strong> · Safe daily burn: <strong>${dailyMB} MB/day</strong></p>
    `;
  }

  document.getElementById("ledger-list").innerHTML = ledger.map((item) => `
    <li class="ledger-item">
      <div><strong>${item.plan}</strong><div class="muted" style="margin-bottom:0;">${item.date} · Paid ${fmt(item.spent)}</div></div>
      <strong style="color:var(--primary);">+${fmt(item.saved)}</strong>
    </li>`).join("");
}

/* Animated money counter (fmt-aware) */
function animateCounter(el, from, to, duration, suffix = "", isMoney = false) {
  const start = performance.now();
  function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(from + (to - from) * eased);
    el.textContent = isMoney ? fmt(val) : val + suffix;
    if (p < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/* ========== ACHIEVEMENTS ========== */
function getUnlocked() {
  return JSON.parse(localStorage.getItem("dl_achievements") || "{}");
}

function renderAchievements() {
  const unlocked = getUnlocked();
  const grid = document.getElementById("achievement-grid");
  const count = ACHIEVEMENTS.filter((a) => unlocked[a.id]).length;

  document.getElementById("achievement-count").textContent = `${count}/${ACHIEVEMENTS.length}`;
  document.getElementById("longest-streak").textContent = `${getLongest()} days`;

  grid.innerHTML = ACHIEVEMENTS.map((a) => {
    const isUnlocked = !!unlocked[a.id];
    return `
      <div class="ach-badge ${isUnlocked ? "unlocked" : ""}" data-id="${a.id}">
        <span class="ach-icon">${isUnlocked ? a.icon : "🔒"}</span>
        <span class="ach-name">${a.name}</span>
      </div>`;
  }).join("");

  grid.querySelectorAll(".ach-badge").forEach((badge) => {
    badge.addEventListener("click", () => {
      const a = ACHIEVEMENTS.find((x) => x.id === badge.dataset.id);
      showToast(unlocked[a.id] ? `${a.icon} ${a.name}: ${a.desc}` : `🔒 ${a.name}: ${a.desc}`);
    });
  });
}

function checkAchievements() {
  const unlocked = getUnlocked();
  let newlyUnlocked = [];
  ACHIEVEMENTS.forEach((a) => {
    if (!unlocked[a.id] && a.check()) {
      unlocked[a.id] = true;
      newlyUnlocked.push(a);
    }
  });
  if (newlyUnlocked.length) {
    localStorage.setItem("dl_achievements", JSON.stringify(unlocked));
    newlyUnlocked.forEach((a) => {
      showToast(`🏆 Achievement unlocked: ${a.icon} ${a.name}`);
    });
    renderAchievements();
  }
}

init();