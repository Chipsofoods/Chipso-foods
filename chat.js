// Chipso shared chat module (used by bulk.html for shops and admin.html for the owner)
import { collection, doc, addDoc, setDoc, updateDoc, deleteField, onSnapshot, query, orderBy, limitToLast }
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
.cx-card{display:flex;flex-direction:column;padding:0;max-height:88%;overflow:hidden}
.cx-card h3{margin:0;padding:16px 18px 8px}
.cx-sbody{flex:1;min-height:0;overflow-y:auto;padding:0 18px 8px;-webkit-overflow-scrolling:touch}
.cx-sfoot{padding:10px 18px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(249,115,22,.25);background:#fff}
.cx-sfoot .row{display:flex;gap:10px;margin:0}
.cx-sfoot .cx-btn{flex:1}
.cx-p img{width:42px;height:42px;object-fit:contain;border-radius:10px;background:#fff7ed;margin-right:10px;flex:0 0 auto}
.cx-p b{flex:1;min-width:0}
.cx-row{touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.cx-row.center{justify-content:center}
.cx-row.center .cx-b.ord{max-width:min(94%,440px);width:100%;background:#fff;border:1.5px solid #fdba74;border-left:6px solid #ea580c;border-radius:16px;color:#1f2937;box-shadow:0 4px 14px rgba(234,88,12,.12)}
.cx-ord .cx-dl{margin:4px 0;font-size:.86rem;font-weight:700;color:#166534}
.cx-sysmsg{display:inline-block;max-width:92%;background:rgba(15,23,42,.08);color:#334155;font-size:.78rem;font-weight:700;padding:5px 14px;border-radius:16px;text-align:center}
.cx-quote{border-left:4px solid #f59e0b;background:rgba(0,0,0,.07);border-radius:8px;padding:4px 8px;margin-bottom:4px;font-size:.8rem;cursor:pointer;max-width:100%}
.mine .cx-quote{background:rgba(255,255,255,.22);border-left-color:#fff}
.cx-quote b{display:block;font-size:.72rem;opacity:.9}
.cx-quote span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:.85}
.cx-del{font-style:italic;opacity:.7}
.cx-t a{color:inherit;text-decoration:underline;word-break:break-all}
.cx-react{display:flex;gap:2px;margin:4px 0 -14px;justify-content:flex-start}
.mine .cx-react{justify-content:flex-end}
.cx-react span{background:#fff;color:#1f2937;border:1px solid rgba(15,23,42,.12);border-radius:12px;padding:0 6px;font-size:.82rem;box-shadow:0 1px 3px rgba(0,0,0,.15)}
.cx-row.hasr{margin-bottom:14px}
.cx-chev{position:absolute;top:2px;right:4px;border:0;background:rgba(255,255,255,.0);color:inherit;opacity:0;font-size:.8rem;cursor:pointer;padding:0 4px}
.cx-b:hover .cx-chev{opacity:.7}
.cx-row.flash .cx-b{animation:cxf 1.2s}
@keyframes cxf{0%,60%{box-shadow:0 0 0 4px rgba(245,158,11,.55)}100%{box-shadow:0 1px 2px rgba(15,23,42,.12)}}
.cx-pop{position:absolute;inset:0;z-index:12;background:rgba(15,23,42,.45);display:flex;align-items:flex-end;justify-content:center}
.cx-pcard{background:#fff;width:100%;border-radius:22px 22px 0 0;padding:12px 12px calc(12px + env(safe-area-inset-bottom,0px))}
.cx-reacts{display:flex;justify-content:space-around;background:#fff7ed;border-radius:30px;padding:6px;margin-bottom:8px}
.cx-reacts button{border:0;background:none;font-size:1.7rem;cursor:pointer;border-radius:50%;width:46px;height:46px}
.cx-reacts button.on{background:#fed7aa}
.cx-pcard .it{display:block;width:100%;text-align:left;border:0;background:none;padding:13px 14px;font:inherit;font-weight:700;cursor:pointer;border-radius:12px}
.cx-pcard .it:hover{background:#fff7ed}.cx-pcard .it.red{color:#b91c1c}
.cx-replybar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#fff7ed;border-top:1px solid rgba(249,115,22,.25)}
.cx-replybar .cx-quote{flex:1;margin:0;min-width:0;cursor:default;background:#fff}
.cx-replybar button{border:0;background:none;font-size:1.2rem;cursor:pointer;width:36px;height:36px}
.cx-down{position:absolute;right:12px;bottom:78px;width:42px;height:42px;border-radius:50%;border:0;background:#fff;color:#ea580c;font-size:1.2rem;font-weight:800;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer;z-index:4}
.cx-down i{position:absolute;top:-6px;right:-4px;font-style:normal;background:#ef4444;color:#fff;border-radius:10px;padding:0 6px;font-size:.66rem}
.cx-loc,.cx-file{display:flex;align-items:center;gap:10px;min-width:200px;text-decoration:none;color:inherit}
.cx-loc .ico,.cx-file .ico{width:44px;height:44px;border-radius:12px;background:rgba(0,0,0,.1);display:grid;place-items:center;font-size:1.4rem;flex:0 0 auto}
.cx-loc small,.cx-file small{display:block;opacity:.8;font-size:.74rem}
.cx-loc b,.cx-file b{display:block;font-size:.9rem;word-break:break-all}
.cx-dlg{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:18px;font-family:'Outfit',system-ui,sans-serif}
.cx-dlg .box{background:#fff;border-radius:22px;padding:20px;width:100%;max-width:380px;box-shadow:0 30px 60px rgba(0,0,0,.4)}
.cx-dlg h3{margin:0 0 4px}.cx-dlg p{margin:0 0 12px;color:#64748b;font-size:.86rem}
.cx-dlg input[type=date]{width:100%;padding:12px;border:1.5px solid #e2e8f0;border-radius:12px;font:inherit;font-size:16px}
.cx-dlg .chips{display:flex;gap:6px;margin:10px 0}
.cx-dlg .chips button{flex:1;border:1.5px solid #fdba74;background:#fff7ed;color:#c2410c;border-radius:20px;padding:8px 4px;font:inherit;font-weight:800;font-size:.8rem;cursor:pointer}
.cx-dlg .row{display:flex;gap:10px;margin-top:14px}.cx-dlg .row .cx-btn{flex:1}
`;


let cssDone = false;
export function injectCSS() { if (cssDone) return; const s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); cssDone = true; }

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

const EMOJIS = "😀😁😂🤣😊😍😘😎🤩🥳😇🙂😉😌😋🤗🤔😅😢😭😡👍👎👏🙏💪🙌🤝👌✌️❤️🧡💛💚💙💜🔥✨🎉🎁💯✅❌⭐🌟🍌🥥🍿🥔🌶️🚚📦🛒💰📞📍⏰".match(/\p{Extended_Pictographic}️?/gu) || [];
const REACTS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const fmtDur = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const hhmm = ms => new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const okData = (d, p) => typeof d === "string" && d.startsWith(p);
const hash = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
const SYS = t => t === "order" || t === "sys";
export const fmtDate = iso => { if (!iso) return ""; const d = new Date(iso + "T00:00:00"); return isNaN(d) ? iso : d.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", year: "numeric" }); };
const isoDay = off => { const d = new Date(); d.setDate(d.getDate() + off); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

function linkify(text) {
  const f = document.createDocumentFragment();
  String(text).split(/((?:https?:\/\/|www\.)[^\s]+)/g).forEach(p => {
    if (/^(https?:\/\/|www\.)/.test(p)) { const a = el("a", null, p); a.href = p.startsWith("www.") ? "https://" + p : p; a.target = "_blank"; a.rel = "noopener noreferrer"; f.appendChild(a); }
    else if (p) f.appendChild(document.createTextNode(p));
  });
  return f;
}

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

/* ---------- delivery date dialog + order status helpers (shared with admin.html) ---------- */
export function pickDelivery(title, def, cb) {
  injectCSS();
  const d = el("div", "cx-dlg"), box = el("div", "box"); d.appendChild(box);
  box.append(el("h3", null, title), el("p", null, "The shop will see this date in chat and in My orders."));
  const inp = el("input"); inp.type = "date"; inp.min = isoDay(0); inp.value = def && def >= isoDay(0) ? def : isoDay(1);
  const chips = el("div", "chips");
  [["Today", 0], ["Tomorrow", 1], ["In 2 days", 2]].forEach(([l, o]) => { const b = el("button", null, l); b.type = "button"; b.onclick = () => { inp.value = isoDay(o); }; chips.appendChild(b); });
  const row = el("div", "row"), c = el("button", "cx-btn alt", "Cancel"), ok = el("button", "cx-btn", "Confirm");
  c.type = ok.type = "button"; c.onclick = () => d.remove();
  ok.onclick = () => { if (!inp.value) return; d.remove(); cb(inp.value); };
  row.append(c, ok); box.append(inp, chips, row); document.body.appendChild(d);
}
export async function postSys(db, shopId, text) {
  await addDoc(collection(db, "chats", shopId, "messages"), { from: "admin", type: "sys", text, createdMs: Date.now() });
}
/** Admin: confirm an order (asks for delivery date) or change the date. order = {id, shopId, deliveryDate?, status} */
export function confirmOrder(db, order, done) {
  const again = order.status === "confirmed" && order.deliveryDate;
  pickDelivery(again ? "📅 Change delivery date" : "✅ Confirm order — delivery date", order.deliveryDate, async date => {
    try {
      await updateDoc(doc(db, "orders", order.id), { status: "confirmed", deliveryDate: date, updatedMs: Date.now() });
      await postSys(db, order.shopId, again ? `📅 Delivery date changed: ${fmtDate(date)}` : `✅ Order confirmed · Delivery on ${fmtDate(date)}`);
      if (done) done(true);
    } catch (e) { alert("Could not update: " + e.message); if (done) done(false); }
  });
}
export async function setOrderStatus(db, order, status) {
  const msg = { delivered: "🚚 Order delivered. Thank you!", cancelled: "✖ Order cancelled. Please contact us if needed." }[status];
  const extra = status === "delivered" ? { deliveredMs: Date.now() } : {};
  await updateDoc(doc(db, "orders", order.id), { status, updatedMs: Date.now(), ...extra });
  if (msg) await postSys(db, order.shopId, msg);
}

/**
 * mountChat(root, opts)
 * opts: { db, role:'shop'|'admin', shopId, shopName, shop, products, header:{title,sub}, quick:[], onIncoming(), onPresence(text) }
 */
export function mountChat(root, o) {
  injectCSS();
  const { db, role, shopId } = o;
  const other = role === "admin" ? "shop" : "admin";
  const metaRef = doc(db, "chats", shopId);
  const msgsCol = collection(db, "chats", shopId, "messages");
  const openedAt = Date.now();
  const nodes = new Map(), subs = [];
  const hideKey = `cx-hide-${shopId}-${role}`;
  let hidden = new Set(); try { hidden = new Set(JSON.parse(localStorage.getItem(hideKey) || "[]")); } catch (e) { }
  let lastDay = "", active = true, otherSeen = 0, seenT = 0, currentAudio = null, pendingImage = null;
  let rec = null, recStream = null, recChunks = [], recStart = 0, recTimer = null;
  let replyTo = null, editing = null, typingT = 0, otherTyping = 0, otherOnline = 0, newBelow = 0, statusT = null, typingClear = null;

  root.replaceChildren();
  const cx = el("div", "cx");
  cx.innerHTML = `
  <div class="cx-head" hidden><div class="cx-av"></div><div class="cx-ht"><b></b><small></small></div><div class="cx-actions"></div></div>
  <div class="cx-msgs"><div class="cx-empty">No messages yet. Say hello 👋</div></div>
  <button class="cx-down" type="button" hidden>⌄</button>
  <div class="cx-quick" hidden></div>
  <div class="cx-emoji" hidden></div>
  <div class="cx-menu" hidden><button data-a="photo" type="button">🖼 Gallery</button><button data-a="camera" type="button">📷 Camera</button><button data-a="file" type="button">📄 Document</button><button data-a="loc" type="button">📍 Location</button><button data-a="order" type="button">🛒 Place order</button></div>
  <div class="cx-rec" hidden><button class="cx-rc" type="button" title="Cancel">🗑</button><span class="cx-dot"></span><b class="cx-rt">0:00</b><span class="cx-rh">Recording… tap ➤ to send</span><button class="cx-rs" type="button" title="Send">➤</button></div>
  <div class="cx-replybar" hidden></div>
  <div class="cx-bar"><button class="cx-ic" data-a="emoji" type="button">😊</button><button class="cx-ic" data-a="attach" type="button">📎</button><textarea rows="1" maxlength="1000" placeholder="Type a message"></textarea><button class="cx-go" data-a="go" type="button">🎤</button></div>
  <input type="file" accept="image/*" hidden data-k="photo"><input type="file" accept="image/*" capture="environment" hidden data-k="camera"><input type="file" hidden data-k="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,.txt,.zip,.ppt,.pptx">`;
  root.appendChild(cx);
  const $ = s => cx.querySelector(s);
  const msgsEl = $(".cx-msgs"), ta = $("textarea"), go = $(".cx-go"), downBtn = $(".cx-down"), replyBar = $(".cx-replybar");
  const emojiEl = $(".cx-emoji"), menuEl = $(".cx-menu"), recEl = $(".cx-rec"), barEl = $(".cx-bar"), quickEl = $(".cx-quick");
  if (role === "admin") menuEl.querySelector('[data-a="order"]').remove();

  const api = { actions: $(".cx-actions"), destroy, setActive, post: f => post(f) };
  const baseSub = o.header && o.header.sub || "";
  if (o.header) {
    const h = $(".cx-head"); h.hidden = false;
    $(".cx-av").textContent = (o.header.title || "?").trim().charAt(0).toUpperCase();
    $(".cx-ht b").textContent = o.header.title || ""; $(".cx-ht small").textContent = baseSub;
  }
  if (o.quick && o.quick.length) {
    quickEl.hidden = false;
    o.quick.forEach(t => { const b = el("button", null, t); b.type = "button"; b.onclick = () => post({ type: "text", text: t }); quickEl.appendChild(b); });
  }
  EMOJIS.forEach(e => { const b = el("button", null, e); b.type = "button"; b.onclick = () => { ta.value += e; ta.dispatchEvent(new Event("input")); ta.focus(); }; emojiEl.appendChild(b); });

  function toast(t) { const d = el("div", "cx-toast", t); cx.appendChild(d); setTimeout(() => d.remove(), 2600); }
  const who = f => f === role ? "You" : (role === "admin" ? (o.shopName || "Shop") : "Chipso");

  /* ---------- presence / typing ---------- */
  function statusText() {
    const n = Date.now();
    if (n - otherTyping < 5000) return "typing…";
    if (n - otherOnline < 70000) return "online";
    if (otherOnline) { const d = new Date(otherOnline), t = d.toDateString() === new Date().toDateString(); return "last seen " + (t ? "today " : d.toLocaleDateString([], { day: "numeric", month: "short" }) + " ") + hhmm(otherOnline); }
    return "";
  }
  function paintStatus() {
    const s = statusText();
    if (o.header) $(".cx-ht small").textContent = s || baseSub;
    if (o.onPresence) o.onPresence(s);
  }
  function beat() { if (document.visibilityState === "visible") setDoc(metaRef, { shopId, [role + "OnlineMs"]: Date.now() }, { merge: true }).catch(() => { }); }
  beat(); const beatT = setInterval(beat, 30000); statusT = setInterval(paintStatus, 15000);

  /* ---------- sending ---------- */
  const preview = f => f.deleted ? "🚫 Deleted" : f.type === "image" ? "📷 " + (f.text || "Photo") : f.type === "voice" ? "🎤 Voice message" : f.type === "file" ? "📄 " + (f.fileName || "Document") : f.type === "location" ? "📍 Location" : f.type === "order" ? `🛒 Order · ${f.total} packs` : String(f.text || "").slice(0, 70);
  async function post(f) {
    const ms = Date.now();
    const msg = { from: role, type: "text", createdMs: ms, ...f };
    if (replyTo && !SYS(msg.type)) { msg.reply = { id: replyTo.id, from: replyTo.from, type: replyTo.type || "text", text: preview(replyTo).slice(0, 90) }; }
    clearReply();
    try {
      await addDoc(msgsCol, msg);
      if (SYS(msg.type)) await setDoc(metaRef, { shopId, shopName: o.shopName || "", [role + "OnlineMs"]: ms }, { merge: true });
      else await setDoc(metaRef, { shopId, shopName: o.shopName || "", lastText: preview(msg), lastFrom: role, lastMs: ms, [role + "SeenMs"]: ms, [role + "TypingMs"]: 0 }, { merge: true });
    } catch (e) { toast(e.code === "permission-denied" ? "Not allowed (shop not approved / rules)" : "Could not send. Check internet."); }
  }
  async function sendText() {
    const t = ta.value.trim(); if (!t) return;
    if (editing) {
      const id = editing.id; clearReply(); ta.value = ""; ta.dispatchEvent(new Event("input"));
      try { await updateDoc(doc(msgsCol, id), { text: t, edited: true }); } catch (e) { toast("Could not edit"); }
      return;
    }
    ta.value = ""; ta.dispatchEvent(new Event("input")); post({ type: "text", text: t });
  }

  function showReplyBar() {
    replyBar.replaceChildren(); const m = editing || replyTo; if (!m) { replyBar.hidden = true; return; }
    const q = el("div", "cx-quote"); q.append(el("b", null, editing ? "✏️ Editing message" : "↩ " + who(m.from)), el("span", null, preview(m)));
    const x = el("button", null, "✕"); x.type = "button"; x.onclick = () => { if (editing) ta.value = ""; clearReply(); };
    replyBar.append(q, x); replyBar.hidden = false; ta.focus();
  }
  function clearReply() { replyTo = null; editing = null; showReplyBar(); }

  ta.addEventListener("input", () => {
    ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    go.textContent = ta.value.trim() ? "➤" : "🎤";
    const n = Date.now(); if (ta.value.trim() && n - typingT > 2500) { typingT = n; setDoc(metaRef, { shopId, [role + "TypingMs"]: n }, { merge: true }).catch(() => { }); }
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
    if (a === "photo") $('input[data-k="photo"]').click(); else if (a === "camera") $('input[data-k="camera"]').click();
    else if (a === "file") $('input[data-k="file"]').click(); else if (a === "loc") sendLocation(); else if (a === "order") openOrderSheet();
  };

  /* ---------- images / files / location ---------- */
  cx.querySelectorAll('input[data-k="photo"],input[data-k="camera"]').forEach(inp => inp.onchange = async () => {
    const f = inp.files[0]; inp.value = ""; if (!f) return;
    if (!f.type.startsWith("image/")) return toast("Please choose an image");
    try { toast("Preparing photo…"); pendingImage = await compressImage(f); showPreview(); } catch (e) { toast("Photo is too large"); }
  });
  $('input[data-k="file"]').onchange = async e => {
    const inp = e.target, f = inp.files[0]; inp.value = ""; if (!f) return;
    if (f.size > 650000) return toast("File too large (max 650 KB)");
    try { const data = await blobToData(f); post({ type: "file", data, fileName: f.name.slice(0, 80), size: f.size }); } catch (x) { toast("Could not read file"); }
  };
  function sendLocation() {
    if (!navigator.geolocation) return toast("Location not supported");
    toast("Getting location…");
    navigator.geolocation.getCurrentPosition(p => post({ type: "location", lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6) }), () => toast("Could not get location. Allow location access."), { enableHighAccuracy: true, timeout: 12000 });
  }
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

  /* ---------- order sheet (shop): products scroll, buttons stay fixed ---------- */
  function openOrderSheet() {
    const prods = o.products || [], qty = {}; prods.forEach(p => qty[p.id] = 0);
    const sheet = el("div", "cx-sheet"), card = el("div", "cx-card"); sheet.appendChild(card);
    card.appendChild(el("h3", null, "🛒 Place an order"));
    const body = el("div", "cx-sbody"), foot = el("div", "cx-sfoot"); card.append(body, foot);
    const tot = el("div", null, ""); tot.style.cssText = "font-size:.85rem;color:#64748b;margin:8px 0 6px";
    const upd = () => { tot.textContent = `Total: ${Object.values(qty).reduce((a, b) => a + b, 0)} packs (150g)`; };
    prods.forEach(p => {
      const row = el("div", "cx-p");
      if (p.img) { const im = el("img"); im.src = p.img; im.alt = ""; im.onerror = () => im.remove(); row.appendChild(im); }
      row.appendChild(el("b", null, p.name));
      const q = el("div", "cx-q"), m = el("button", null, "−"), i = el("input"), a = el("button", null, "+");
      m.type = a.type = "button"; i.type = "number"; i.min = 0; i.value = 0; i.inputMode = "numeric";
      const set = v => { v = Math.max(0, Math.min(9999, parseInt(v, 10) || 0)); qty[p.id] = v; i.value = v; upd(); };
      m.onclick = () => set(Math.max(0, qty[p.id] - 10)); a.onclick = () => set(qty[p.id] + 10); i.oninput = () => set(i.value);
      q.append(m, i, a); row.appendChild(q); body.appendChild(row);
    });
    const note = el("textarea", "cx-note"); note.rows = 2; note.maxLength = 300; note.placeholder = "Note (delivery day, request…)";
    body.append(tot, note);
    const err = el("div", "cx-err"); const row = el("div", "row");
    const c = el("button", "cx-btn alt", "Cancel"), s = el("button", "cx-btn", "Send order");
    c.type = s.type = "button"; c.onclick = () => sheet.remove();
    s.onclick = async () => {
      const items = prods.filter(p => qty[p.id] > 0).map(p => ({ name: p.name, qty: qty[p.id] }));
      const total = items.reduce((a, b) => a + b.qty, 0);
      if (!items.length) return err.textContent = "Choose at least one product.";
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
    row.append(c, s); foot.append(err, row); upd(); cx.appendChild(sheet);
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
    const dl = el("div", "cx-dl"); dl.hidden = true;
    const st = el("span", "cx-st s-new", ST.new), acts = el("div", "cx-oacts"); c.append(dl, st, acts);
    const build = ord => {
      acts.replaceChildren(); if (role !== "admin" || !m.orderId) return;
      const status = ord.status || "new", full = { id: m.orderId, shopId, status, deliveryDate: ord.deliveryDate };
      const add = (label, fn) => { const b = el("button", null, label); b.type = "button"; b.onclick = async () => { try { await fn(); } catch (e) { toast("Could not update"); } }; acts.appendChild(b); };
      if (status === "new") add("✔ Confirm", () => confirmOrder(db, full));
      if (status === "confirmed") add("📅 Date", () => confirmOrder(db, full));
      if (status === "new" || status === "confirmed") add("🚚 Delivered", () => setOrderStatus(db, full, "delivered"));
      if (status !== "cancelled" && status !== "delivered") add("✖ Cancel", () => { if (confirm("Cancel this order?")) return setOrderStatus(db, full, "cancelled"); });
    };
    build({});
    if (m.orderId) subs.push(onSnapshot(doc(db, "orders", m.orderId), s => {
      const d = s.data() || {}, status = d.status || "new"; st.textContent = ST[status] || status; st.className = "cx-st s-" + status;
      dl.hidden = !d.deliveryDate || status === "cancelled"; dl.textContent = d.deliveryDate ? "📅 Delivery: " + fmtDate(d.deliveryDate) : ""; build(d);
    }, () => { }));
    return c;
  }
  function quoteNode(r) {
    const q = el("div", "cx-quote"); q.append(el("b", null, who(r.from)), el("span", null, r.text || ""));
    q.onclick = e => { e.stopPropagation(); const n = nodes.get(r.id); if (n) { n.scrollIntoView({ block: "center", behavior: "smooth" }); n.classList.add("flash"); setTimeout(() => n.classList.remove("flash"), 1300); } };
    return q;
  }
  function buildBody(m) {
    const b = el("div", "cx-body");
    if (m.deleted) { b.appendChild(el("div", "cx-t cx-del", "🚫 This message was deleted")); return b; }
    if (m.type === "image") {
      if (okData(m.data, "data:image/")) { const im = el("img", "cx-img"); im.src = m.data; im.alt = "photo"; im.onclick = () => lightbox(m.data); b.appendChild(im); }
      if (m.text) b.appendChild(el("div", "cx-t", m.text));
    } else if (m.type === "voice") b.appendChild(voiceNode(m));
    else if (m.type === "file") {
      const a = el("a", "cx-file"); a.href = okData(m.data, "data:") ? m.data : "#"; a.download = m.fileName || "file";
      const t = el("div"); t.append(el("b", null, m.fileName || "Document"), el("small", null, (m.size ? Math.round(m.size / 1024) + " KB · " : "") + "Tap to download"));
      a.append(el("div", "ico", "📄"), t); b.appendChild(a);
    } else if (m.type === "location") {
      const a = el("a", "cx-loc"); a.href = `https://maps.google.com/?q=${encodeURIComponent(m.lat + "," + m.lng)}`; a.target = "_blank"; a.rel = "noopener";
      const t = el("div"); t.append(el("b", null, "📍 Shared location"), el("small", null, "Tap to open in Google Maps")); a.append(el("div", "ico", "🗺"), t); b.appendChild(a);
    } else { const t = el("div", "cx-t"); t.appendChild(linkify(m.text || "")); b.appendChild(t); }
    return b;
  }
  function paintReacts(row) {
    const r = row._m.reactions || {}, list = Object.values(r).filter(Boolean);
    row._react.replaceChildren(); row.classList.toggle("hasr", list.length > 0 && !row._center);
    if (list.length) { const s = el("span", null, list.join("") + (list.length > 1 ? " " + list.length : "")); row._react.appendChild(s); }
  }
  function addNode(m, pending) {
    if (nodes.has(m.id) || hidden.has(m.id)) return;
    const empty = msgsEl.querySelector(".cx-empty"); if (empty) empty.remove();
    const day = new Date(m.createdMs).toDateString();
    if (day !== lastDay) { const d = el("div", "cx-day"); d.appendChild(el("span", null, dayLabel(m.createdMs))); msgsEl.appendChild(d); lastDay = day; }
    if (m.type === "sys") {
      const row = el("div", "cx-row center"); row.appendChild(el("span", "cx-sysmsg", m.text || "")); msgsEl.appendChild(row); row._m = m; row._center = true; nodes.set(m.id, row); return;
    }
    const isOrder = m.type === "order", mine = !isOrder && m.from === role;
    const row = el("div", "cx-row " + (isOrder ? "center" : mine ? "mine" : "theirs")), b = el("div", "cx-b" + (isOrder ? " ord" : ""));
    if (m.reply && !m.deleted) b.appendChild(quoteNode(m.reply));
    const body = isOrder ? orderNode(m) : buildBody(m); b.appendChild(body);
    const meta = el("div", "cx-meta"), edited = el("span", null, m.edited ? "edited" : ""); meta.append(edited, el("span", null, hhmm(m.createdMs)));
    const tick = el("span", "cx-tick"); if (mine) meta.appendChild(tick);
    const react = el("div", "cx-react"); b.append(meta, react); row.appendChild(b); msgsEl.appendChild(row);
    row._m = m; row._pending = pending; row._body = body; row._react = react; row._edited = edited; row._center = isOrder; row._bubble = b;
    row._refresh = () => { if (!mine) return; if (row._pending) { tick.textContent = "🕓"; tick.className = "cx-tick"; } else if (row._m.createdMs <= otherSeen) { tick.textContent = "✓✓"; tick.className = "cx-tick seen"; } else { tick.textContent = "✓"; tick.className = "cx-tick"; } };
    row._refresh(); paintReacts(row); nodes.set(m.id, row);
    if (!isOrder) attachGestures(row, b);
  }
  function updateNode(m, pend) {
    const row = nodes.get(m.id); if (!row || row._center) { if (row) row._m = m; return; }
    const was = row._m; row._m = m; row._pending = pend;
    if (!!was.deleted !== !!m.deleted || was.text !== m.text) { const nb = buildBody(m); row._body.replaceWith(nb); row._body = nb; if (m.deleted) { const q = row._bubble.querySelector(".cx-quote"); if (q) q.remove(); } }
    row._edited.textContent = m.edited && !m.deleted ? "edited" : ""; paintReacts(row); row._refresh();
  }

  /* ---------- message actions: long-press / right-click / swipe to reply ---------- */
  function attachGestures(row, b) {
    const chev = el("button", "cx-chev", "⌄"); chev.type = "button"; chev.onclick = e => { e.stopPropagation(); openMsgMenu(row); }; b.appendChild(chev);
    b.addEventListener("contextmenu", e => { e.preventDefault(); openMsgMenu(row); });
    let t0 = null, x0 = 0, y0 = 0, lp = null, dx = 0, swiping = false;
    b.addEventListener("touchstart", e => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; dx = 0; swiping = false; lp = setTimeout(() => { lp = null; swiping = false; openMsgMenu(row); if (navigator.vibrate) navigator.vibrate(15); }, 480); }, { passive: true });
    b.addEventListener("touchmove", e => {
      const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
      if (Math.abs(mx) > 8 || Math.abs(my) > 8) { clearTimeout(lp); lp = null; }
      if (Math.abs(mx) > Math.abs(my) * 1.5 && mx > 0) { swiping = true; dx = Math.min(mx, 90); b.style.transform = `translateX(${dx}px)`; }
    }, { passive: true });
    const end = () => { clearTimeout(lp); lp = null; if (swiping && dx > 60) startReply(row._m); b.style.transition = "transform .15s"; b.style.transform = ""; setTimeout(() => b.style.transition = "", 170); swiping = false; dx = 0; };
    b.addEventListener("touchend", end); b.addEventListener("touchcancel", end);
  }
  function startReply(m) { if (m.deleted) return; editing = null; replyTo = { id: m.id, from: m.from, type: m.type, text: m.text, fileName: m.fileName, deleted: m.deleted }; showReplyBar(); }
  function copyText(t) { try { navigator.clipboard.writeText(t).then(() => toast("Copied"), () => toast("Could not copy")); } catch (e) { toast("Could not copy"); } }
  function openMsgMenu(row) {
    const m = row._m; if (!m || SYS(m.type)) return;
    const pop = el("div", "cx-pop"), card = el("div", "cx-pcard"); pop.appendChild(card);
    const close = () => pop.remove(); pop.onclick = e => { if (e.target === pop) close(); };
    if (!m.deleted) {
      const rr = el("div", "cx-reacts"), mine = (m.reactions || {})[role];
      REACTS.forEach(e => { const b = el("button", mine === e ? "on" : null, e); b.type = "button"; b.onclick = () => { close(); updateDoc(doc(msgsCol, m.id), { ["reactions." + role]: mine === e ? deleteField() : e }).catch(() => toast("Could not react")); }; rr.appendChild(b); });
      card.appendChild(rr);
    }
    const item = (label, fn, red) => { const b = el("button", "it" + (red ? " red" : ""), label); b.type = "button"; b.onclick = () => { close(); fn(); }; card.appendChild(b); };
    if (!m.deleted) item("↩ Reply", () => startReply(m));
    if (!m.deleted && m.type === "text") item("📋 Copy", () => copyText(m.text || ""));
    if (!m.deleted && m.type === "text" && m.from === role && Date.now() - m.createdMs < 15 * 60000) item("✏️ Edit", () => { replyTo = null; editing = m; ta.value = m.text; ta.dispatchEvent(new Event("input")); showReplyBar(); });
    item("🗑 Delete for me", () => { hidden.add(m.id); try { localStorage.setItem(hideKey, JSON.stringify([...hidden])); } catch (e) { } const n = nodes.get(m.id); if (n) n.remove(); nodes.delete(m.id); }, true);
    if (m.from === role && !m.deleted) item("🗑 Delete for everyone", () => { if (confirm("Delete this message for everyone?")) updateDoc(doc(msgsCol, m.id), { deleted: true, text: "", data: "", reactions: {} }).catch(() => toast("Could not delete")); }, true);
    cx.appendChild(pop);
  }

  function atBottom() { return msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 140; }
  function toBottom() { msgsEl.scrollTop = msgsEl.scrollHeight; newBelow = 0; downBtn.hidden = true; }
  function paintDown() { downBtn.hidden = atBottom(); downBtn.replaceChildren(document.createTextNode("⌄")); if (newBelow && !downBtn.hidden) downBtn.appendChild(el("i", null, String(newBelow))); if (atBottom()) newBelow = 0; }
  msgsEl.addEventListener("scroll", paintDown); downBtn.onclick = toBottom;

  /* ---------- seen / listeners ---------- */
  function markSeen() { if (!active || document.visibilityState !== "visible") return; const n = Date.now(); if (n - seenT < 1500) return; seenT = n; setDoc(metaRef, { [role + "SeenMs"]: n }, { merge: true }).catch(() => { }); }
  const vis = () => { markSeen(); beat(); }; document.addEventListener("visibilitychange", vis);

  subs.push(onSnapshot(metaRef, s => {
    const d = s.data() || {}; otherSeen = d[other + "SeenMs"] || 0; otherOnline = d[other + "OnlineMs"] || 0; otherTyping = d[other + "TypingMs"] || 0;
    nodes.forEach(r => r._refresh && r._refresh()); paintStatus();
    clearTimeout(typingClear); if (otherTyping && Date.now() - otherTyping < 5000) typingClear = setTimeout(paintStatus, 5200);
  }, () => { }));
  subs.push(onSnapshot(query(msgsCol, orderBy("createdMs"), limitToLast(150)), { includeMetadataChanges: true }, snap => {
    const stick = atBottom(); let incoming = false, mineNew = false, inc = 0;
    snap.docChanges().forEach(ch => {
      const m = { id: ch.doc.id, ...ch.doc.data() }, pend = ch.doc.metadata.hasPendingWrites;
      if (ch.type === "added") { addNode(m, pend); if (m.from !== role && m.createdMs > openedAt && !SYS(m.type)) { incoming = true; inc++; } if (m.from === role) mineNew = true; }
      else if (ch.type === "modified") updateNode(m, pend);
      else if (ch.type === "removed") { const n = nodes.get(m.id); if (n) n.remove(); nodes.delete(m.id); }
    });
    if (stick || mineNew) toBottom(); else if (inc) { newBelow += inc; paintDown(); }
    if (incoming) { if (o.onIncoming) o.onIncoming(); }
    if (snap.docs.some(d => d.data().from !== role && !SYS(d.data().type))) markSeen();
  }, e => { msgsEl.replaceChildren(el("div", "cx-empty", e.code === "permission-denied" ? "Chat is available after your shop is approved." : "Could not load chat.")); }));
  setTimeout(toBottom, 300);

  function setActive(b) { active = b; if (b) { markSeen(); setTimeout(toBottom, 50); } }
  function destroy() {
    subs.forEach(u => { try { u(); } catch (e) { } }); document.removeEventListener("visibilitychange", vis);
    clearInterval(recTimer); clearInterval(beatT); clearInterval(statusT); clearTimeout(typingClear); if (recStream) recStream.getTracks().forEach(t => t.stop());
    nodes.forEach(r => { const a = r.querySelector && r.querySelector(".cx-voice"); if (a && a._audio) a._audio.pause(); });
    if (o.onPresence) o.onPresence("");
    root.replaceChildren();
  }
  return api;
}