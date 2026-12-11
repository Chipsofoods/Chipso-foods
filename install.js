// Chipso shared "Install app" helper (used by bulk.html and admin.html)
// - shows an install card with a progress bar while Chrome installs the app
// - works even when Chrome gives no install prompt (shows manual steps)
// - warns when Chrome "Desktop site" mode is on (page looks tiny)

const CSS = `
.ix-card{position:fixed;left:12px;right:12px;bottom:12px;max-width:460px;margin:0 auto;z-index:99990;background:#fff;border:1px solid rgba(249,115,22,.3);border-radius:22px;box-shadow:0 20px 50px rgba(15,23,42,.35);padding:14px;font-family:'Outfit',system-ui,sans-serif;color:#0f172a;animation:ixUp .35s ease}
.ix-card[hidden]{display:none}
@keyframes ixUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.ix-row{display:flex;align-items:center;gap:12px}
.ix-ic{width:52px;height:52px;border-radius:14px;object-fit:cover;background:#fff7ed;flex:0 0 auto;border:1px solid rgba(249,115,22,.25)}
.ix-tx{flex:1;min-width:0}
.ix-tx b{display:block;font-size:1rem;line-height:1.25}
.ix-tx span{display:block;font-size:.8rem;color:#64748b;line-height:1.35;margin-top:2px}
.ix-acts{display:flex;gap:8px;margin-top:12px}
.ix-btn{flex:1;min-height:44px;border:0;cursor:pointer;font:inherit;font-weight:800;padding:10px 14px;border-radius:30px;color:#fff;background:linear-gradient(135deg,#f59e0b,#ea580c);box-shadow:0 6px 16px rgba(234,88,12,.28)}
.ix-btn.alt{background:#fff;color:#ea580c;border:2px solid #ea580c;box-shadow:none}
.ix-bar{height:10px;border-radius:10px;background:#ffedd5;overflow:hidden;margin-top:14px}
.ix-bar i{display:block;height:100%;width:0;border-radius:10px;background:linear-gradient(90deg,#f59e0b,#ea580c);transition:width .5s ease}
.ix-pct{font-size:.76rem;color:#64748b;margin-top:6px;text-align:right}
.ix-steps{margin:10px 0 0;padding-left:20px;font-size:.88rem;color:#334155;line-height:1.55}
.ix-note{margin-top:8px;font-size:.8rem;color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:8px 10px;line-height:1.4}
.ix-warn{position:fixed;top:0;left:0;right:0;z-index:99995;background:linear-gradient(135deg,#dc2626,#ea580c);color:#fff;padding:10px 44px 10px 14px;font:700 .8rem/1.4 'Outfit',system-ui,sans-serif}
.ix-warn button{position:absolute;right:6px;top:6px;border:0;background:rgba(255,255,255,.22);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-size:1rem}
`;

const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } },
  sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
  sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { } }
};
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

/**
 * initInstall({ name, icon, key, offset })
 *  name   - app name shown in the card
 *  icon   - icon url
 *  key    - storage key suffix (so admin and shop remember separately)
 *  offset - () => px the card should sit above the bottom edge
 * returns { open, bindButton, isStandalone }
 */
export function initInstall(opts = {}) {
  const name = opts.name || "Chipso";
  const icon = opts.icon || "logo.png";
  const dkey = "ix-dismissed-" + (opts.key || "app");
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const standalone = () => {
    try { return matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true; } catch (e) { return false; }
  };
  const desktopMode = () => Math.min(screen.width, screen.height) <= 700 && innerWidth >= 900 && navigator.maxTouchPoints > 0;
  const dismissed = () => (Date.now() - (+store.get(dkey) || 0)) < 12 * 3600 * 1000;

  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
  const card = el("div", "ix-card"); card.hidden = true; card.setAttribute("role", "dialog"); card.setAttribute("aria-label", "Install app");
  document.body.appendChild(card);

  let deferred = null, state = "idle", installed = false, barEl = null, pctEl = null, pct = 0, tick = null, slowT = null;
  const buttons = [];

  function pos() { card.style.bottom = `calc(${opts.offset ? opts.offset() : 12}px + env(safe-area-inset-bottom,0px))`; }
  function show() { pos(); card.hidden = false; }
  function hide() { card.hidden = true; }
  function updateButtons() { buttons.forEach(b => { b.hidden = standalone() || installed; }); }
  window.addEventListener("resize", () => { if (!card.hidden) pos(); });

  function head(title, sub) {
    const r = el("div", "ix-row"), im = el("img", "ix-ic"); im.src = icon; im.alt = ""; im.onerror = () => { im.style.visibility = "hidden"; };
    const t = el("div", "ix-tx"); t.append(el("b", null, title), el("span", null, sub)); r.append(im, t); return r;
  }
  function btn(label, alt, fn) { const b = el("button", "ix-btn" + (alt ? " alt" : ""), label); b.type = "button"; b.onclick = fn; return b; }
  function notNow() { store.set(dkey, String(Date.now())); hide(); }

  function render() {
    card.replaceChildren(); barEl = pctEl = null;
    if (state === "installing" || state === "slow") {
      card.appendChild(head(state === "slow" ? "Still installing…" : "Installing " + name + "…", state === "slow" ? "This is taking longer than usual. Check your home screen or notifications — it may already be done." : "Please wait a few seconds. Do not close this page."));
      const bar = el("div", "ix-bar"); barEl = el("i"); bar.appendChild(barEl); pctEl = el("div", "ix-pct", Math.round(pct) + "%");
      barEl.style.width = pct + "%"; card.append(bar, pctEl);
      if (state === "slow") { const a = el("div", "ix-acts"); a.appendChild(btn("OK", false, () => { state = "idle"; hide(); })); card.appendChild(a); }
    } else if (state === "done") {
      card.appendChild(head("✅ " + name + " app installed", "Open it from the " + name + " icon on your home screen. Next time you do not need the browser."));
      const bar = el("div", "ix-bar"); const i = el("i"); i.style.width = "100%"; bar.appendChild(i); card.appendChild(bar);
      const a = el("div", "ix-acts"); a.appendChild(btn("OK", false, () => { state = "idle"; hide(); })); card.appendChild(a);
    } else if (deferred) {
      card.appendChild(head("Install " + name + " app", "Opens like a real app from your home screen, in full screen and faster."));
      const a = el("div", "ix-acts"); a.append(btn("⬇ Install", false, doInstall), btn("Not now", true, notNow)); card.appendChild(a);
    } else {
      card.appendChild(head("Install " + name + " app", "Add it to your home screen to open it like a real app."));
      const ol = el("ol", "ix-steps");
      const steps = isIOS ? ["Open this page in Safari.", "Tap the Share button.", "Choose “Add to Home Screen”."]
        : isAndroid ? ["Tap the ⋮ menu at the top of Chrome.", "Choose “Install app” (or “Add to Home screen”).", "Tap Install and wait for it to finish."]
          : ["Click the install icon at the right of the address bar.", "Choose Install."];
      steps.forEach(s => ol.appendChild(el("li", null, s))); card.appendChild(ol);
      if (desktopMode()) card.appendChild(el("div", "ix-note", "⚠ “Desktop site” is ON. Turn it OFF first (⋮ menu → untick Desktop site), otherwise the app will open in a tiny desktop layout."));
      else if (isAndroid) card.appendChild(el("div", "ix-note", "If you do not see “Install app”, wait a few seconds on this page and open the ⋮ menu again."));
      const a = el("div", "ix-acts"); a.appendChild(btn("Got it", false, notNow)); card.appendChild(a);
    }
  }

  function startProgress() {
    pct = 6; clearInterval(tick); clearTimeout(slowT);
    tick = setInterval(() => { pct = Math.min(93, pct + (93 - pct) * 0.07); if (barEl) barEl.style.width = pct + "%"; if (pctEl) pctEl.textContent = Math.round(pct) + "%"; }, 500);
    slowT = setTimeout(() => { if (state === "installing") { state = "slow"; render(); } }, 60000);
  }
  function stopProgress() { clearInterval(tick); clearTimeout(slowT); }

  async function doInstall() {
    if (!deferred) return;
    const d = deferred; deferred = null;
    try {
      d.prompt();
      const c = await d.userChoice;
      if (c && c.outcome === "accepted") { if (!installed) { state = "installing"; startProgress(); render(); show(); } }
      else { notNow(); }
    } catch (e) { state = "idle"; render(); }
  }

  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); deferred = e; updateButtons();
    if (!standalone() && !installed && !dismissed()) setTimeout(() => { if (state === "idle" && deferred) { render(); show(); } }, 1200);
  });
  window.addEventListener("appinstalled", () => {
    installed = true; deferred = null; stopProgress(); pct = 100; state = "done"; render(); show(); updateButtons();
  });
  if (isIOS && !standalone() && !dismissed()) setTimeout(() => { if (state === "idle") { render(); show(); } }, 2500);

  function warn() {
    if (!desktopMode() || store.sget("ix-warn-off") === "1") return;
    const w = el("div", "ix-warn", "⚠ “Desktop site” is turned ON in Chrome, so this page looks tiny. Open Chrome’s ⋮ menu, untick “Desktop site”, then reopen the page or app.");
    const x = el("button", null, "✕"); x.type = "button"; x.onclick = () => { store.sset("ix-warn-off", "1"); w.remove(); }; w.appendChild(x);
    document.body.appendChild(w);
  }
  warn();

  function open() { if (state === "idle") render(); show(); }
  function bindButton(b) { if (!b) return; buttons.push(b); b.onclick = open; b.hidden = standalone() || installed; }
  return { open, bindButton, isStandalone: standalone };
}