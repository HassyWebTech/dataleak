const MAVULY_SMART_LINK = "https://api.mavuly.com/api/v1/hackathon/launch/YOUR_REFERRAL_CODE";

let TARIFFS = null;

const DRAIN_ITEMS = [
  { id: "wa-auto", title: "Turn off WhatsApp Media Auto-Download", tip: "WhatsApp → Settings → Storage & Data → When using mobile data → Uncheck Photos, Video & Audio." },
  { id: "tt-saver", title: "Enable TikTok & Instagram Data Saver", tip: "TikTok/IG Settings → Data Saver ON. Stops HD preloading while scrolling." },
  { id: "yt-quality", title: "Lock YouTube Mobile Quality to 360p/480p", tip: "YouTube → Settings → Video quality preferences → Mobile networks → Data Saver." },
  { id: "play-updates", title: "Block Play Store Updates on Mobile Data", tip: "Play Store → Settings → Network preferences → Auto-update apps → Over Wi-Fi only." },
  { id: "cloud-sync", title: "Pause Google Photos Backup on Mobile Data", tip: "Google Photos → Backup settings → Mobile data usage → Set daily limit to No Data." },
  { id: "payg-block", title: "Disable Pay-As-You-Go (PAYG) Airtime Drain", tip: "Never browse without an active bundle—PAYG drains airtime at ₦3.07–₦4.60/MB (₦3,070–₦4,600/GB)." }
];

const DEFAULT_LEDGER = [
  { date: "Nov 28", plan: "MTN 1GB CG (30 Days)", spent: 410, saved: 90, days: 30, gb: 1.0 },
  { date: "Dec 02", plan: "MTN 5GB CG (30 Days)", spent: 1570, saved: 1930, days: 30, gb: 5.0 }
];

const fmt = (n) => "₦" + Math.round(n).toLocaleString("en-NG");
const encodeUssd = (code) => "tel:" + code.replace(/#/g, "%23");

async function init() {
  registerSW();
  updateOnlineStatus();
  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);

  const res = await fetch("tariffs.json");
  TARIFFS = await res.json();

  setupNavigation();
  setupInputs();
  renderLedger();
  renderDrainChecklist();
  runPocketAudit(); // Show instant result on load
}

function registerSW() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").then(() => {
      updateOnlineStatus();
    }).catch(() => {});
  }
}

function updateOnlineStatus() {
  const badge = document.getElementById("offline-badge");
  badge.textContent = navigator.onLine ? "Offline Ready ✓" : "Offline Mode ●";
}

const landingView = document.getElementById("landing-view");
  const appView = document.getElementById("app-view");

  document.querySelectorAll(".launch-app-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      landingView.classList.add("hidden");
      appView.classList.remove("hidden");
      window.scrollTo(0, 0);
    });
  });

  document.getElementById("back-home-btn").addEventListener("click", () => {
    appView.classList.add("hidden");
    landingView.classList.remove("hidden");
    window.scrollTo(0, 0);
  });
function setupNavigation() {
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
    });
  });

  const btnPocket = document.getElementById("btn-mode-pocket");
  const btnMonthly = document.getElementById("btn-mode-monthly");
  btnPocket.addEventListener("click", () => {
    btnPocket.classList.add("active");
    btnMonthly.classList.remove("active");
    document.getElementById("view-pocket").classList.remove("hidden");
    document.getElementById("view-monthly").classList.add("hidden");
    runPocketAudit();
  });
  btnMonthly.addEventListener("click", () => {
    btnMonthly.classList.add("active");
    btnPocket.classList.remove("active");
    document.getElementById("view-monthly").classList.remove("hidden");
    document.getElementById("view-pocket").classList.add("hidden");
    runMonthlyAudit();
  });
}

function setupInputs() {
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      document.getElementById("pocket-amount").value = chip.dataset.amt;
      runPocketAudit();
    });
  });

  document.getElementById("run-pocket-btn").addEventListener("click", runPocketAudit);
  document.getElementById("run-monthly-btn").addEventListener("click", runMonthlyAudit);
  document.getElementById("reset-ledger-btn").addEventListener("click", () => {
    localStorage.removeItem("dl_ledger");
    localStorage.removeItem("dl_active");
    renderLedger();
  });
}

function runPocketAudit() {
  const net = document.getElementById("pocket-network").value;
  const budget = Number(document.getElementById("pocket-amount").value) || 500;
  const netData = TARIFFS.networks[net];
  const affordable = netData.plans
    .filter((p) => p.price <= budget)
    .sort((a, b) => (a.price / a.daytimeGB) - (b.price / b.daytimeGB));

  const bestCG = affordable.find((p) => p.channel === "VTU / CG");
  const bestUSSD = affordable.find((p) => p.channel === "Direct USSD");
  const bestOverall = affordable[0];
  const cg5gb = TARIFFS.networks.MTN.plans.find((p) => p.id === "mtn-cg-5gb");

  let html = `<div class="card"><h2>Best Moves for ${fmt(budget)} on ${net}</h2>`;

  if (!bestOverall) {
    html += `<div class="alert alert-danger">No standard bundle under ${fmt(budget)} on ${net}. Avoid browsing on airtime (PAYG costs ${fmt(TARIFFS.paygRatesPerMB[net] * 1000)}/GB).</div>`;
  } else {
    if (bestCG) {
      html += renderPlanCard(bestCG, net, netData.ussd, Math.max(0, budget - bestCG.price), "Best Value (VTU / CG App)");
    }
    if (bestUSSD) {
      html += renderPlanCard(bestUSSD, net, netData.ussd, 0, "Best Direct Carrier USSD");
    }
  }

  // Honest 3-option liquidity bridge when budget < 1570
  if (budget < 1570) {
    const poolEach = Math.ceil(cg5gb.price / 2);
    html += `
      <div class="plan-box">
        <span class="plan-tag">Cash-Flow Survival Options</span>
        <h3>How to escape daily plans without going offline</h3>
        <p class="muted"><strong>1. Buy Today:</strong> Grab the best bundle above for ${fmt(budget)} so you stay online now.</p>
        <p class="muted"><strong>2. Pool Calculator:</strong> Split MTN 5GB CG (${fmt(cg5gb.price)}) with 1 friend → <strong>${fmt(poolEach)} each</strong> for 2.5GB (30 days).</p>
        <p class="muted"><strong>3. 3-Day Bridge:</strong> Next time you have ${fmt(cg5gb.price)} at once, jump to 5GB CG (${fmt(cg5gb.price / 5)}/GB) instead of 3 daily ₦500 plans.</p>
      </div>`;
  }

  if (net === "Glo") {
    html += `<div class="alert alert-warn"><strong>Glo Night-Data Trap:</strong> ${netData.nightTrapNote}</div>`;
  }

  const shareText = encodeURIComponent(`I just checked my ${fmt(budget)} ${net} data options on DataLeak NG so I stop overpaying for bundles. Check yours here: ${MAVULY_SMART_LINK}`);
  html += `<a class="whatsapp-btn" href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener">Share This Tip on WhatsApp</a></div>`;

  document.getElementById("audit-output").innerHTML = html;
  attachLogButtons();
}

function runMonthlyAudit() {
  const net = document.getElementById("monthly-network").value;
  const price = Number(document.getElementById("monthly-price").value) || 500;
  const gb = Number(document.getElementById("monthly-gb").value) || 1;
  const freq = Number(document.getElementById("monthly-freq").value) || 5;

  const monthlySpend = price * freq * 4;
  const monthlyGB = gb * freq * 4;
  const currentRate = price / gb;

  const netData = TARIFFS.networks[net];
  const sortedMonthly = [...netData.plans]
    .filter((p) => p.days >= 30)
    .sort((a, b) => (a.price / a.daytimeGB) - (b.price / b.daytimeGB));

  const bestCG = sortedMonthly.find((p) => p.channel === "VTU / CG");
  const bestUSSD = sortedMonthly.find((p) => p.channel === "Direct USSD" && p.price <= monthlySpend) || sortedMonthly.find((p) => p.channel === "Direct USSD");
  const benchmark = bestCG || bestUSSD;
  const benchmarkRate = benchmark.price / benchmark.daytimeGB;
  const estWaste = Math.max(0, (currentRate - benchmarkRate) * monthlyGB);

  let html = `
    <div class="card">
      <span class="label-sm">Your 30-Day Leak Card (${net})</span>
      <div class="big-num">${fmt(estWaste)}/mo</div>
      <p class="muted">Estimated overpayment. You spend <strong>${fmt(monthlySpend)}/mo</strong> for ~${monthlyGB.toFixed(1)}GB (<strong>${fmt(currentRate)}/GB</strong>).</p>
  `;

  if (bestCG) html += renderPlanCard(bestCG, net, netData.ussd, estWaste, "Best VTU / CG Benchmark");
  if (bestUSSD) html += renderPlanCard(bestUSSD, net, netData.ussd, estWaste, "Best Direct Carrier USSD");

  if (net === "Glo") {
    html += `<div class="alert alert-warn"><strong>Glo Daytime Split:</strong> ${netData.nightTrapNote}</div>`;
  }
  html += `<div class="alert alert-danger"><strong>PAYG Warning:</strong> Browsing without a bundle on ${net} costs ~${fmt(TARIFFS.paygRatesPerMB[net] * 1000)}/GB from airtime.</div>`;

  const shareText = encodeURIComponent(`I just audited my ${net} data spend on DataLeak NG — I'm paying ${fmt(currentRate)}/GB and losing ~${fmt(estWaste)}/month 😭 Check yours here: ${MAVULY_SMART_LINK}`);
  html += `<a class="whatsapp-btn" href="https://wa.me/?text=${shareText}" target="_blank" rel="noopener">Share My Leak on WhatsApp</a></div>`;

  document.getElementById("audit-output").innerHTML = html;
  attachLogButtons();
}

function renderPlanCard(plan, net, ussd, estSaved, badgeText) {
  const rate = Math.round(plan.price / plan.daytimeGB);
  const actionBtn = plan.channel === "Direct USSD"
    ? `<a class="secondary-btn" href="${encodeUssd(ussd)}">Dial ${ussd} to Buy</a>`
    : `<p class="muted" style="margin-top:8px;">Buy via trusted VTU / banking apps (not available on ${ussd}).</p>`;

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
        Log This Purchase to Ledger
      </button>
    </div>`;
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
      document.querySelector('[data-tab="ledger"]').click();
    });
  });
}

function getLedger() {
  const raw = localStorage.getItem("dl_ledger");
  return raw ? JSON.parse(raw) : DEFAULT_LEDGER;
}

function renderLedger() {
  const ledger = getLedger();
  const totalSaved = ledger.reduce((sum, item) => sum + (item.saved || 0), 0);
  document.getElementById("total-saved").textContent = fmt(totalSaved);

  const activeRaw = localStorage.getItem("dl_active");
  const active = activeRaw ? JSON.parse(activeRaw) : ledger[0];
  const activeBox = document.getElementById("active-bundle-box");

  if (active) {
    const elapsedDays = active.startedAt ? Math.floor((Date.now() - active.startedAt) / 86400000) : 3;
    const daysLeft = Math.max(0, active.days - elapsedDays);
    const dailyMB = Math.round((active.gb * 1024) / Math.max(1, active.days));
    activeBox.innerHTML = `
      <span class="label-sm">Active Bundle Countdown</span>
      <h3>${active.plan}</h3>
      <p class="muted"><strong>${daysLeft} day(s) left</strong> · Safe daily budget: <strong>${dailyMB} MB/day</strong></p>
    `;
  }

  document.getElementById("ledger-list").innerHTML = ledger.map((item) => `
    <li class="ledger-item">
      <div><strong>${item.plan}</strong><div class="muted">${item.date} · Paid ${fmt(item.spent)}</div></div>
      <strong style="color:#0f5132;">+${fmt(item.saved)}</strong>
    </li>`).join("");
}

function renderDrainChecklist() {
  const saved = JSON.parse(localStorage.getItem("dl_drain") || "{}");
  const container = document.getElementById("drain-list");
  container.innerHTML = DRAIN_ITEMS.map((item) => `
    <label class="drain-item">
      <input type="checkbox" data-id="${item.id}" ${saved[item.id] ? "checked" : ""} />
      <div><strong>${item.title}</strong><span>${item.tip}</span></div>
    </label>`).join("");

  container.querySelectorAll("input").forEach((box) => {
    box.addEventListener("change", () => {
      saved[box.dataset.id] = box.checked;
      localStorage.setItem("dl_drain", JSON.stringify(saved));
    });
  });
}

init();