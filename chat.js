// Chipso shared chat module (used by bulk.html for shops and admin.html for the owner)
import { collection, doc, addDoc, setDoc, updateDoc, onSnapshot, query, orderBy, limitToLast }
  from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const CSS = `
.cx{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;background:#fdf6ee;font-family:'Outfit',system-ui,sans-serif;color:#1f2937}
.cx *{box-sizing:border-box}
.cx [hidden]{display:none!important}
.cx-head{display:flex;align-items:center;gap:12px;padding:10px 14px;background:linear-gradient(135deg,#1e293b,#0f172a);color:#fff;border-bottom:3px solid #ea580c}
.cx-av{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;background:linear-gradient(135deg,#f59e0b,#ea580c);flex:0 0 auto}
.cx-ht{flex:1;min-width:0}.cx-ht b{display:block;font-size:1rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cx-ht small{opacity:.75;font-size:.76rem}
.cx-actions{display:flex;gap:6px}
.cx-msgs{flex:1;min-height:0;overflow-y:auto;padding:14px 12px 8px;background-color:#fdf6ee;background-image:radial-gradient(rgba(234,88,12,.07) 1.2px,transparent 1.2px);background-size:18px 18px;scroll-behavior:smooth;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.cx button,.cx textarea{touch-action:manipulation}
.cx-empty{text-align:center;color:#94a3b8;margin:40px 20px;font-size:.9rem}
.cx-day{text-align:center;margin:12px 0}.cx-day span{background:rgba(15,23,42,.08);color:#475569;font-size:.72rem;font-weight:700;padding:4px 12px;border-radius:20px}
.cx-row{display:flex;margin:3px 0}.cx-row.mine{justify-content:flex-end}
.cx-b{max-width:min(86%,420px);padding:7px 10px 5px;border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,.12);position:relative;word-wrap:break-word;overflow-wrap:anywhere}
.theirs .cx-b{background:#fff;border-top-left-radius:4px}
.mine .cx-b{background:linear-gradient(135deg,#fb923c,#ea580c);color:#fff;border-top-right-radius:4px}
.cx-t{white-space:pre-wrap;font-size:.93rem;line-height:1.4}
.cx-meta{display:flex;justify-content:flex-end;align-items:center;gap:4px;font-size:.66rem;opacity:.8;margin-top:2px}
.cx-tick.seen{color:#7dd3fc;opacity:1;font-weight:800}
.cx-img{display:block;max-width:100%;max-height:300px;border-radius:12px;cursor:zoom-in;margin-bottom:3px}
.cx-voice{display:flex;align-items:center;gap:8px;min-width:210px;padding:2px 0}
.cx-play{width:36px;height:36px;border-radius:50%;border:0;cursor:pointer;font-size:.95rem;background:#fff;color:#ea580c;flex:0 0 auto;box-shadow:0 1px 3px rgba(0,0,0,.2)}
.theirs .cx-play{background:#ea580c;color:#fff}
.cx-wave{display:flex;align-items:center;gap:2px;height:30px;flex:1}
.cx-wave i{display:block;width:3px;border-radius:2px;background:currentColor;opacity:.35}
.cx-wave i.on{opacity:1}
.cx-vd{font-size:.72rem;min-width:30px;text-align:right}
.cx-spd{border:0;background:rgba(0,0,0,.12);color:inherit;border-radius:10px;font-size:.66rem;font-weight:800;padding:2px 6px;cursor:pointer}
.cx-ord{min-width:210px}
.cx-ord h4{margin:0 0 4px;font-size:.92rem}
.cx-ord ul{margin:0 0 4px;padding-left:18px;font-size:.88rem}
.cx-st{display:inline-block;padding:2px 10px;border-radius:12px;font-size:.7rem;font-weight:800;background:#fff;color:#1e40af}
.cx-st.s-confirmed{color:#92400e}.cx-st.s-delivered{color:#166534}.cx-st.s-cancelled{color:#991b1b}
.cx-oacts{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.cx-oacts button{border:0;border-radius:14px;padding:5px 11px;font-weight:800;font-size:.75rem;cursor:pointer;background:#fff;color:#ea580c}
.cx-quick{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;background:#fff7ed;border-top:1px solid rgba(249,115,22,.2)}
.cx-quick button{flex:0 0 auto;border:1px solid rgba(249,115,22,.4);background:#fff;color:#c2410c;border-radius:18px;padding:8px 14px;font-size:.82rem;font-weight:700;cursor:pointer;white-space:nowrap}
.cx-bar{display:flex;align-items:flex-end;gap:6px;padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid rgba(249,115,22,.2)}
.cx-bar textarea{flex:1;resize:none;border:1.5px solid #e2e8f0;border-radius:22px;padding:11px 14px;font:inherit;font-size:16px;max-height:120px;outline:none;background:#f8fafc}
.cx-bar textarea:focus{border-color:#ea580c;background:#fff}
.cx-ic{width:44px;height:44px;border-radius:50%;border:0;background:transparent;font-size:1.3rem;cursor:pointer;flex:0 0 auto}
.cx-ic:hover{background:#fff7ed}
.cx-go{width:44px;height:44px;border-radius:50%;border:0;cursor:pointer;color:#fff;font-size:1.15rem;background:linear-gradient(135deg,#f59e0b,#ea580c);box-shadow:0 4px 12px rgba(234,88,12,.35);flex:0 0 auto}
.cx-rec{display:flex;align-items:center;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));background:#fff;border-top:1px solid rgba(249,115,22,.2)}
.cx-rec .cx-dot{width:11px;height:11px;border-radius:50%;background:#dc2626;animation:cxp 1s infinite}
@keyframes cxp{50%{opacity:.25}}
.cx-rec .cx-rh{flex:1;color:#64748b;font-size:.85rem}
.cx-rec button{width:42px;height:42px;border-radius:50%;border:0;cursor:pointer;font-size:1.1rem}
.cx-rc{background:#fee2e2}.cx-rs{background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff}
.cx-emoji{position:absolute;left:8px;right:8px;bottom:64px;background:#fff;border:1px solid rgba(249,115,22,.3);border-radius:16px;box-shadow:0 12px 30px rgba(0,0,0,.18);padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:2px;max-height:200px;overflow:auto;z-index:5}
.cx-emoji button{border:0;background:none;font-size:1.4rem;cursor:pointer;border-radius:8px;padding:4px}.cx-emoji button:hover{background:#fff7ed}
.cx-menu{position:absolute;left:50px;bottom:64px;background:#fff;border-radius:14px;box-shadow:0 12px 30px rgba(0,0,0,.2);border:1px solid rgba(249,115,22,.3);padding:6px;z-index:6;display:flex;flex-direction:column}
.cx-menu button{border:0;background:none;text-align:left;padding:14px 18px;font:inherit;font-weight:700;cursor:pointer;border-radius:10px}.cx-menu button:hover{background:#fff7ed}
.cx-sheet,.cx-prev{position:absolute;inset:0;background:rgba(15,23,42,.55);z-index:10;display:flex;align-items:flex-end;justify-content:center}
.cx-prev{align-items:center;background:rgba(15,23,42,.9);flex-direction:column;gap:12px;padding:16px}
.cx-prev img{max-width:100%;max-height:60%;border-radius:14px}
.cx-prev input{width:100%;max-width:420px;padding:12px 16px;border-radius:24px;border:0;font:inherit}
.cx-prev .row,.cx-sheet .row{display:flex;gap:10px}
.cx-card{background:#fff;width:100%;max-height:85%;overflow:auto;border-radius:22px 22px 0 0;padding:18px}
.cx-card h3{margin:0 0 10px}
.cx-p{display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px dashed rgba(249,115,22,.3)}
.cx-q{display:flex;align-items:center;gap:6px;background:#fff7ed;border:1px solid rgba(249,115,22,.3);border-radius:30px;padding:3px 6px}
.cx-q button{width:38px;height:38px;border-radius:50%;border:1px solid #ea580c;background:#fff;color:#ea580c;font-weight:800;cursor:pointer}
.cx-q input{width:54px;text-align:center;border:0;background:transparent;font-weight:800;font:inherit}
.cx-btn{border:0;cursor:pointer;font:inherit;font-weight:800;color:#fff;background:linear-gradient(135deg,#f59e0b,#ea580c);padding:11px 22px;border-radius:30px}
.cx-btn.alt{background:#fff;color:#ea580c;border:2px solid #ea580c}
.cx-note{width:100%;border:1.5px solid #e2e8f0;border-radius:12px;padding:10px;font:inherit;margin-top:10px}
.cx-err{color:#b91c1c;font-weight:700;font-size:.85rem;min-height:1.2em;margin:6px 0}
.cx-toast{position:absolute;left:50%;top:70px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 16px;border-radius:20px;font-size:.82rem;z-index:20}
.cx-lb{position:fixed;inset:0;background:rgba(0,0,0,.92);z-index:99999;display:grid;place-items:center;cursor:zoom-out}
.cx-lb img{max-width:96vw;max-height:92vh;border-radius:8px}
`;

let cssDone = false;
function injectCSS() { if (cssDone) return; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); cssDone = true; }

let actx;
export function beep() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(880, t); o.frequency.setValueAtTime(1175, t + .09);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.2, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + .32);
  } catch (e) { /* ignore */ }
}

const EMOJIS = "😀😁😂🤣😊😍😘😎🤩🥳😇🙂😉😌😋🤗🤔😅😢😭😡👍👎👏🙏💪🙌🤝👌✌️❤️🧡💛💚💙💜🔥✨🎉🎁💯✅❌⭐🌟🍌🥥🍿🥔🌶️🚚📦🛒💰📞📍⏰".match(/\p{Extended_Pictographic}\uFE0F?/gu) || [];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const hhmm = ms => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const okData = (d, p) => typeof d === "string" && d.startsWith(p);
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });

async function compressImage(file) {
  let img = await createImageBitmap(file).catch(() => null);
  if (!img) img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
  const w0 = img.width || img.naturalWidth, h0 = img.height || img.naturalHeight;
  let max = 1100, q = .75;
  for (let k = 0; k < 6; k++) {
    const sc = Math.min(1, max / Math.max(w0, h0));
    const c = document.createElement("canvas"); c.width = Math.round(w0 * sc); c.height = Math.round(h0 * sc);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/jpeg", q);
    if (url.length < 650000) return url;
    max *= .8; q -= .07;
  }
  throw new Error("Image too large");
}

/**
 * mountChat(root, opts)
 * opts: { db, role:'shop'|'admin', shopId, shopName, shop, products, minPacks, header:{title,sub}, quick:[], onIncoming() }
 */
export function mountChat(root, o) {
  injectCSS();
  const { db, role, shopId } = o;
  const other = role === "admin" ? "shop" : "admin";
  const metaRef = doc(db, "chats", shopId);
  const msgsCol = collection(db, "chats", shopId, "messages");
  const openedAt = Date.now();
  const nodes = new Map(), subs = [];
  let lastDay = "", active = true, otherSeen = 0, seenT = 0, currentAudio = null, pendingImage = null;
  let rec = null, recStream = null, recChunks = [], recStart = 0, recTimer = null;

  root.replaceChildren();
  const cx = el("div", "cx");
  cx.innerHTML = `
  <div class="cx-head" hidden><div class="cx-av"></div><div class="cx-ht"><b></b><small></small></div><div class="cx-actions"></div></div>
  <div class="cx-msgs"><div class="cx-empty">No messages yet. Say hello 👋</div></div>
  <div class="cx-quick" hidden></div>
  <div class="cx-emoji" hidden></div>
  <div class="cx-menu" hidden><button data-a="photo" type="button">📷 Photo</button><button data-a="order" type="button">🛒 Place order</button></div>
  <div class="cx-rec" hidden><button class="cx-rc" type="button" title="Cancel">🗑</button><span class="cx-dot"></span><b class="cx-rt">0:00</b><span class="cx-rh">Recording… tap ➤ to send</span><button class="cx-rs" type="button" title="Send">➤</button></div>
  <div class="cx-bar"><button class="cx-ic" data-a="emoji" type="button">😊</button><button class="cx-ic" data-a="attach" type="button">📎</button><textarea rows="1" maxlength="1000" placeholder="Type a message"></textarea><button class="cx-go" data-a="go" type="button">🎤</button></div>
  <input type="file" accept="image/*" hidden>`;
  root.appendChild(cx);
  const $ = s => cx.querySelector(s);
  const msgsEl = $(".cx-msgs"), ta = $("textarea"), go = $(".cx-go"), fileIn = $("input[type=file]");
  const emojiEl = $(".cx-emoji"), menuEl = $(".cx-menu"), recEl = $(".cx-rec"), barEl = $(".cx-bar"), quickEl = $(".cx-quick");
  if (role === "admin") menuEl.querySelector('[data-a="order"]').remove();

  const api = { actions: $(".cx-actions"), destroy, setActive, post: f => post(f) };
  if (o.header) {
    const h = $(".cx-head"); h.hidden = false;
    $(".cx-av").textContent = (o.header.title || "?").trim().charAt(0).toUpperCase();
    $(".cx-ht b").textContent = o.header.title || ""; $(".cx-ht small").textContent = o.header.sub || "";
  }
  if (o.quick && o.quick.length) {
    quickEl.hidden = false;
    o.quick.forEach(t => { const b = el("button", null, t); b.type = "button"; b.onclick = () => post({ type: "text", text: t }); quickEl.appendChild(b); });
  }
  EMOJIS.forEach(e => { const b = el("button", null, e); b.type = "button"; b.onclick = () => { ta.value += e; ta.dispatchEvent(new Event("input")); ta.focus(); }; emojiEl.appendChild(b); });

  function toast(t) { const d = el("div", "cx-toast", t); cx.appendChild(d); setTimeout(() => d.remove(), 2600); }

  /* ---------- sending ---------- */
  const preview = f => f.type === "image" ? "📷 " + (f.text || "Photo") : f.type === "voice" ? "🎤 Voice message" : f.type === "order" ? `🛒 Order · ${f.total} packs` : String(f.text || "").slice(0, 70);
  async function post(f) {
    const ms = Date.now();
    const msg = { from: role, type: "text", createdMs: ms, ...f };
    try {
      await addDoc(msgsCol, msg);
      await setDoc(metaRef, { shopId, shopName: o.shopName || "", lastText: preview(msg), lastFrom: role, lastMs: ms, [role + "SeenMs"]: ms }, { merge: true });
    } catch (e) { toast(e.code === "permission-denied" ? "Not allowed (shop not approved / rules)" : "Could not send. Check internet."); }
  }
  function sendText() { const t = ta.value.trim(); if (!t) return; ta.value = ""; ta.dispatchEvent(new Event("input")); post({ type: "text", text: t }); }

  ta.addEventListener("input", () => {
    ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    go.textContent = ta.value.trim() ? "➤" : "🎤";
  });
  ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !matchMedia("(pointer:coarse)").matches) { e.preventDefault(); sendText(); } });
  ta.addEventListener("focus", () => { emojiEl.hidden = true; menuEl.hidden = true; });
  go.onclick = () => { if (ta.value.trim()) sendText(); else startRec(); };
  cx.querySelectorAll(".cx-ic").forEach(b => b.onclick = () => {
    if (b.dataset.a === "emoji") { emojiEl.hidden = !emojiEl.hidden; menuEl.hidden = true; }
    else { menuEl.hidden = !menuEl.hidden; emojiEl.hidden = true; }
  });
  menuEl.onclick = e => {
    const a = e.target.dataset && e.target.dataset.a; if (!a) return; menuEl.hidden = true;
    if (a === "photo") fileIn.click(); else if (a === "order") openOrderSheet();
  };

  /* ---------- images ---------- */
  fileIn.onchange = async () => {
    const f = fileIn.files[0]; fileIn.value = ""; if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image");
    try { toast("Preparing photo…"); pendingImage = await compressImage(f); showPreview(); } catch (e) { toast("Photo is too large"); }
  };
  function showPreview() {
    const p = el("div", "cx-prev"); const im = el("img"); im.src = pendingImage;
    const cap = el("input"); cap.placeholder = "Add a caption…"; cap.maxLength = 200;
    const row = el("div", "row"); const c = el("button", "cx-btn alt", "Cancel"), s = el("button", "cx-btn", "Send ➤");
    c.type = s.type = "button"; c.onclick = () => { p.remove(); pendingImage = null; };
    s.onclick = () => { const d = pendingImage; p.remove(); pendingImage = null; post({ type: "image", data: d, text: cap.value.trim() }); };
    row.append(c, s); p.append(im, cap, row); cx.appendChild(p);
  }
  function lightbox(src) { const d = el("div", "cx-lb"); const i = el("img"); i.src = src; d.appendChild(i); d.onclick = () => d.remove(); document.body.appendChild(d); }

  /* ---------- voice ---------- */
  async function startRec() {
    if (!navigator.mediaDevices || !window.MediaRecorder) return toast("Voice not supported on this browser");
    try { recStream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast("Allow microphone to send voice"); }
    const mt = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find(t => MediaRecorder.isTypeSupported(t)) || "";
    rec = new MediaRecorder(recStream, mt ? { mimeType: mt, audioBitsPerSecond: 24000 } : { audioBitsPerSecond: 24000 });
    recChunks = []; rec.ondataavailable = e => { if (e.data && e.data.size) recChunks.push(e.data); };
    rec.start(250); recStart = Date.now();
    barEl.hidden = true; recEl.hidden = false; emojiEl.hidden = menuEl.hidden = true;
    recTimer = setInterval(() => { const s = (Date.now() - recStart) / 1000; $(".cx-rt").textContent = fmtDur(s); if (s >= 60) stopRec(true); }, 250);
  }
  function stopRec(send) {
    if (!rec) return; clearInterval(recTimer);
    const r = rec, dur = Math.round((Date.now() - recStart) / 1000); rec = null;
    r.onstop = async () => {
      recStream && recStream.getTracks().forEach(t => t.stop());
      recEl.hidden = true; barEl.hidden = false;
      if (!send) return;
      if (dur < 1) return toast("Too short");
      const data = await blobToData(new Blob(recChunks, { type: r.mimeType || "audio/webm" }));
      if (data.length > 900000) return toast("Voice message too long");
      post({ type: "voice", data, dur });
    };
    try { r.stop(); } catch (e) { recEl.hidden = true; barEl.hidden = false; }
  }
  $(".cx-rc").onclick = () => stopRec(false);
  $(".cx-rs").onclick = () => stopRec(true);

  /* ---------- order sheet (shop) ---------- */
  function openOrderSheet() {
    const prods = o.products || [], qty = {}; prods.forEach(p => qty[p.id] = 0);
    const sheet = el("div", "cx-sheet"), card = el("div", "cx-card"); sheet.appendChild(card);
    card.appendChild(el("h3", null, "🛒 Place an order"));
    const tot = el("div", null, ""); tot.style.cssText = "font-size:.85rem;color:#64748b;margin-top:8px";
    const upd = () => { tot.textContent = `Total: ${Object.values(qty).reduce((a, b) => a + b, 0)} packs (150g) · minimum ${o.minPacks || 1}`; };
    prods.forEach(p => {
      const row = el("div", "cx-p"); row.appendChild(el("b", null, p.name));
      const q = el("div", "cx-q"), m = el("button", null, "−"), i = el("input"), a = el("button", null, "+");
      m.type = a.type = "button"; i.type = "number"; i.min = 0; i.value = 0; i.inputMode = "numeric";
      const set = v => { v = Math.max(0, Math.min(9999, parseInt(v, 10) || 0)); qty[p.id] = v; i.value = v; upd(); };
      m.onclick = () => set(Math.max(0, qty[p.id] - 10)); a.onclick = () => set(qty[p.id] + 10); i.oninput = () => set(i.value);
      q.append(m, i, a); row.appendChild(q); card.appendChild(row);
    });
    const note = el("textarea", "cx-note"); note.rows = 2; note.maxLength = 300; note.placeholder = "Note (delivery day, request…)";
    const err = el("div", "cx-err"); const row = el("div", "row"); row.style.marginTop = "8px";
    const c = el("button", "cx-btn alt", "Cancel"), s = el("button", "cx-btn", "Send order");
    c.type = s.type = "button"; c.onclick = () => sheet.remove();
    s.onclick = async () => {
      const items = prods.filter(p => qty[p.id] > 0).map(p => ({ name: p.name, qty: qty[p.id] }));
      const total = items.reduce((a, b) => a + b.qty, 0);
      if (!items.length) return err.textContent = "Choose at least one product.";
      if (total < (o.minPacks || 1)) return err.textContent = `Minimum order is ${o.minPacks} packs.`;
      s.disabled = true;
      try {
        const sh = o.shop || {};
        const ref = await addDoc(collection(db, "orders"), {
          shopId, shopName: sh.shopName || o.shopName || "", ownerName: sh.ownerName || "", phone: sh.phone || "", location: sh.location || "", mapLink: sh.mapLink || "",
          items, totalPacks: total, note: note.value.trim(), status: "new", createdMs: Date.now()
        });
        sheet.remove();
        await post({ type: "order", items, total, note: note.value.trim(), orderId: ref.id });
      } catch (e) { err.textContent = "Could not send. Is your shop approved?"; s.disabled = false; }
    };
    row.append(c, s); card.append(tot, note, err, row); upd(); cx.appendChild(sheet);
  }

  /* ---------- rendering ---------- */
  function dayLabel(ms) {
    const d = new Date(ms), t = new Date(), y = new Date(Date.now() - 864e5);
    if (d.toDateString() === t.toDateString()) return "Today"; if (d.toDateString() === y.toDateString()) return "Yesterday";
    return d.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
  }
  function voiceNode(m) {
    const w = el("div", "cx-voice"), b = el("button", "cx-play", "▶"), wave = el("div", "cx-wave"), d = el("span", "cx-vd", fmtDur(m.dur || 0)), sp = el("button", "cx-spd", "1x");
    b.type = sp.type = "button"; const N = 26, h0 = hash(m.id || m.createdMs);
    for (let i = 0; i < N; i++) { const bar = el("i"); bar.style.height = (6 + ((h0 >> (i % 20)) + i * 7) % 20) + "px"; wave.appendChild(bar); }
    if (!okData(m.data, "data:audio/")) { w.textContent = "⚠ Invalid audio"; return w; }
    const a = new Audio(); a.preload = "metadata"; a.src = m.data;
    b.onclick = () => { if (a.paused) { if (currentAudio && currentAudio !== a) currentAudio.pause(); currentAudio = a; a.play().catch(() => toast("Cannot play audio")); } else a.pause(); };
    a.onplay = () => b.textContent = "⏸"; a.onpause = () => b.textContent = "▶";
    a.onended = () => { b.textContent = "▶"; wave.querySelectorAll("i").forEach(x => x.classList.remove("on")); d.textContent = fmtDur(m.dur || 0); };
    a.ontimeupdate = () => { const t = m.dur || a.duration || 1, f = Math.min(1, a.currentTime / t); wave.querySelectorAll("i").forEach((x, i) => x.classList.toggle("on", i < f * N)); d.textContent = fmtDur(a.currentTime); };
    sp.onclick = () => { const n = a.playbackRate === 1 ? 1.5 : a.playbackRate === 1.5 ? 2 : 1; a.playbackRate = n; sp.textContent = n + "x"; };
    w._audio = a; w.append(b, wave, d, sp); return w;
  }
  const ST = { new: "🆕 New", confirmed: "✅ Confirmed", delivered: "🚚 Delivered", cancelled: "✖ Cancelled" };
  function orderNode(m) {
    const c = el("div", "cx-ord"); c.appendChild(el("h4", null, `🛒 Order · ${m.total} packs`));
    const ul = el("ul"); (m.items || []).forEach(i => ul.appendChild(el("li", null, `${i.name} × ${i.qty}`))); c.appendChild(ul);
    if (m.note) c.appendChild(el("div", "cx-t", "Note: " + m.note));
    const st = el("span", "cx-st s-new", ST.new), acts = el("div", "cx-oacts"); c.append(st, acts);
    const msgs = { confirmed: "✅ Your order is confirmed. Thank you!", delivered: "🚚 Your order has been delivered. Thank you!", cancelled: "✖ Your order was cancelled. Please contact us if needed." };
    const build = status => {
      acts.replaceChildren(); if (role !== "admin" || !m.orderId) return;
      const add = (label, next) => { const b = el("button", null, label); b.type = "button"; b.onclick = async () => { try { await updateDoc(doc(db, "orders", m.orderId), { status: next, updatedMs: Date.now() }); post({ type: "text", text: msgs[next] }); } catch (e) { toast("Could not update"); } }; acts.appendChild(b); };
      if (status === "new") add("✔ Confirm", "confirmed");
      if (status === "new" || status === "confirmed") add("🚚 Delivered", "delivered");
      if (status !== "cancelled" && status !== "delivered") add("✖ Cancel", "cancelled");
    };
    build("new");
    if (m.orderId) subs.push(onSnapshot(doc(db, "orders", m.orderId), s => {
      const status = (s.data() || {}).status || "new"; st.textContent = ST[status] || status; st.className = "cx-st s-" + status; build(status);
    }, () => { }));
    return c;
  }
  function addNode(m, pending) {
    if (nodes.has(m.id)) return;
    const empty = msgsEl.querySelector(".cx-empty"); if (empty) empty.remove();
    const day = new Date(m.createdMs).toDateString();
    if (day !== lastDay) { const d = el("div", "cx-day"); d.appendChild(el("span", null, dayLabel(m.createdMs))); msgsEl.appendChild(d); lastDay = day; }
    const mine = m.from === role, row = el("div", "cx-row " + (mine ? "mine" : "theirs")), b = el("div", "cx-b");
    if (m.type === "image") {
      if (okData(m.data, "data:image/")) { const im = el("img", "cx-img"); im.src = m.data; im.alt = "photo"; im.onclick = () => lightbox(m.data); b.appendChild(im); }
      if (m.text) b.appendChild(el("div", "cx-t", m.text));
    } else if (m.type === "voice") b.appendChild(voiceNode(m));
    else if (m.type === "order") b.appendChild(orderNode(m));
    else b.appendChild(el("div", "cx-t", m.text || ""));
    const meta = el("div", "cx-meta"); meta.appendChild(el("span", null, hhmm(m.createdMs)));
    const tick = el("span", "cx-tick"); if (mine) meta.appendChild(tick);
    b.appendChild(meta); row.appendChild(b); msgsEl.appendChild(row);
    row._m = m; row._pending = pending;
    row._refresh = () => { if (!mine) return; if (row._pending) { tick.textContent = "🕓"; tick.className = "cx-tick"; } else if (row._m.createdMs <= otherSeen) { tick.textContent = "✓✓"; tick.className = "cx-tick seen"; } else { tick.textContent = "✓"; tick.className = "cx-tick"; } };
    row._refresh(); nodes.set(m.id, row);
  }
  function atBottom() { return msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 140; }
  function toBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; }

  /* ---------- seen / listeners ---------- */
  function markSeen() { if (!active || document.visibilityState !== "visible") return; const n = Date.now(); if (n - seenT < 1500) return; seenT = n; setDoc(metaRef, { [role + "SeenMs"]: n }, { merge: true }).catch(() => { }); }
  const vis = () => markSeen(); document.addEventListener("visibilitychange", vis);

  subs.push(onSnapshot(metaRef, s => { const d = s.data() || {}; otherSeen = d[other + "SeenMs"] || 0; nodes.forEach(r => r._refresh && r._refresh()); }, () => { }));
  subs.push(onSnapshot(query(msgsCol, orderBy("createdMs"), limitToLast(120)), { includeMetadataChanges: true }, snap => {
    const stick = atBottom(); let incoming = false, mineNew = false;
    snap.docChanges().forEach(ch => {
      const m = { id: ch.doc.id, ...ch.doc.data() }, pend = ch.doc.metadata.hasPendingWrites;
      if (ch.type === "added") { addNode(m, pend); if (m.from !== role && m.createdMs > openedAt) incoming = true; if (m.from === role) mineNew = true; }
      else if (ch.type === "modified") { const n = nodes.get(m.id); if (n) { n._m = m; n._pending = pend; n._refresh(); } }
      else if (ch.type === "removed") { const n = nodes.get(m.id); if (n) n.remove(); nodes.delete(m.id); }
    });
    if (stick || mineNew) toBottom();
    if (incoming) { if (o.onIncoming) o.onIncoming(); }
    if (snap.docs.some(d => d.data().from !== role)) markSeen();
  }, e => { msgsEl.replaceChildren(el("div", "cx-empty", e.code === "permission-denied" ? "Chat is available after your shop is approved." : "Could not load chat.")); }));
  setTimeout(toBottom, 300);

  function setActive(b) { active = b; if (b) { markSeen(); setTimeout(toBottom, 50); } }
  function destroy() {
    subs.forEach(u => { try { u(); } catch (e) { } }); document.removeEventListener("visibilitychange", vis);
    clearInterval(recTimer); if (recStream) recStream.getTracks().forEach(t => t.stop());
    nodes.forEach(r => { const a = r.querySelector(".cx-voice"); if (a && a._audio) a._audio.pause(); });
    root.replaceChildren();
  }
  return api;
}
