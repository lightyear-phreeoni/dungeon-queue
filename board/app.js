/* LIGHTYEAR guild board.
   Opened on its own it is a local prototype: all data in localStorage (KEY), no login, no network.
   With <html data-live> (inside the main site) cloud.js keeps the data in Firestore and the staff page needs a staff login. */
(() => {
"use strict";
const KEY = "lab-guild-board-v1", MEKEY = "lab-guild-board-me", LKEY = "lang";
const $ = s => document.querySelector(s);
const h = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = o => JSON.parse(JSON.stringify(o));
const uid = () => Math.random().toString(36).slice(2, 9);
const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
const HOME = document.documentElement.dataset.home || ""; // set when the board sits inside the main site
if (HOME) try { sessionStorage.setItem("seenBoard", "1"); } catch (e) {} // the main site then skips its opening chooser
const LIVE = "live" in document.documentElement.dataset, PREF = "guild-board-view"; // PREF: how this device shows the board
let role = null, now = "wait"; // live only: who is signed in, and whether the shared data has arrived
let lang = ls.get(LKEY) === "en" ? "en" : "th";
const t = (th, en) => lang === "en" ? en : th;

/* ---------- constants ---------- */
const PATHS = {
  board: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", map: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  users: "M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.8M16 2.2a4 4 0 0 1 0 7.6",
  leave: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M9.5 13l5 5M14.5 13l-5 5", news: "M3 11v3l12 5V6zM15 9a3.5 3.5 0 0 1 0 7M6 15v5h3v-4",
  hammer: "M14 4l6 6-3 3-6-6zM12.5 8.5 3 18l3 3 9.5-9.5", cal: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", undo: "M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3", redo: "M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3",
  edit: "M4 20h4L19 9l-4-4L4 16z", del: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14", plus: "M12 5v14M5 12h14", crown: "M3 18h18M4 15 3 6l5 4 4-6 4 6 5-4-1 9z",
  more: "M5 12h.01M12 12h.01M19 12h.01", find: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-4-4", img: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6", copy: "M9 9h11v11H9zM5 15H4V4h11v1", warn: "M12 3 2 20h20zM12 10v4M12 17v.01", link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1",
  msg: "M4 4h16v12H9l-5 4z", pin: "M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4", x: "M6 6l12 12M18 6 6 18", up: "M12 4v12M7 9l5-5 5 5M4 20h16",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6", wand: "M4 20 15 9M13 7l4 4M18 2v4M16 4h4M7 3v4M5 5h4M19 14v4M17 16h4", tune: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5", bars: "M4 4v16h16M9 16v-4M13 16V8M17 16v-6", down: "M12 4v12M7 11l5 5 5-5M4 20h16",
  aup: "M12 20V4M6 10l6-6 6 6", adn: "M12 4v16M6 14l6 6 6-6", fold: "M6 9l6 6 6-6", star: "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z",
  cam: "M3 8h4l2-3h6l2 3h4v12H3zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7", gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"
};
const ic = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
const CLS = {
  LK: ["Lord Knight", "#c4242b"], PD: ["Paladin", "#c4242b"], HW: ["High Wizard", "#2b6cb8"], SC: ["Scholar", "#2b6cb8"], SN: ["Sniper", "#d08212"], BD: ["Bard / Clown", "#d08212"], DG: ["Dancer / Gypsy", "#d08212"],
  HP: ["High Priest", "#3c9430"], CH: ["Champion", "#3c9430"], WS: ["Whitesmith", "#b9501f"], CR: ["Creator", "#b9501f"], AX: ["Assassin Cross", "#7a45b8"], ST: ["Stalker", "#7a45b8"], AL: ["Alithea", "#1f8078"], AW: ["Alithea Wolf", "#1f8078"], AA: ["Alithea Arcanist", "#1f8078"], AR: ["Alithea Raptor", "#1f8078"], GS: ["Gunslinger", "#7d3b38"], NW: ["Night Walker", "#4a4f8a"], "??": ["-", "#6b7690"]
};
const ALIAS = { professor: "SC", sage: "SC", pf: "SC", "bard / dancer": "BD", minstrel: "BD", bard: "BD", clown: "BD", dancer: "DG", gypsy: "DG", "อาลิเทีย": "AL", "nightwalker": "NW" }; // other names people type or older saves used
const clsOf = m => CLS[m.cls] ? m.cls : "??";
// sections the guild turned off; set to true to bring one back (its saved data is kept)
const ON = { plan: false, leave: false, auction: false, events: false };
const HEAL = ["HP"];
const COLORS = ["#d18a10", "#d8453a", "#2f6fe0", "#25935a", "#8a4fd0", "#1c2f66", "#d42e7c"];
const MODES = ["siege", "league", "polar"];
const modeN = m => ({ siege: "Siege", league: "Guild League", polar: "Polarity" }[m]);
const DAYS = () => lang === "en" ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] : ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
const CATS = () => ({ card: t("การ์ด", "Cards"), gear: t("อุปกรณ์", "Gear"), relic: t("เรลิก", "Relics"), pet: t("สัตว์เลี้ยง", "Pets"), other: t("อื่น ๆ", "Other") });
const ROLES = () => ({ ATK: t("บุก", "Attack"), DEF: t("รับ", "Defend"), SUP: t("ซัพพอร์ต", "Support"), FLEX: "FLEX" });
const PREFS = () => ({ main: "Main", sub: "Sub", any: t("ได้ทั้งคู่", "Either") }); // which field a member wants to play
const prefOf = m => m.pref || "any";
const QMAX = 3;

const clsN = m => clsOf(m) === "??" && m.clsX || CLS[clsOf(m)][0];
const LANGS = () => ({ th: t("ไทย", "Thai"), en: t("อังกฤษ", "English"), id: t("อินโดนีเซีย", "Indonesian"), ph: t("ฟิลิปปินส์", "Filipino"), other: t("อื่น ๆ", "Other") });

/* ---------- dates ---------- */
const p2 = n => String(n).padStart(2, "0");
const ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const fmtD = s => { const d = new Date(s + "T12:00"); return isNaN(d) ? "-" : d.toLocaleDateString(lang === "en" ? "en-GB" : "th-TH", { weekday: "short", day: "numeric", month: "short" }); };
const fmtT = n => new Date(n).toLocaleString(lang === "en" ? "en-GB" : "th-TH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const TH = 7 * 36e5, thDay = d => new Date(+d + TH).toISOString().slice(0, 10); // event times are Thai time wherever the viewer is
function nextOf(ev) { // next start of a weekly event
  const n = new Date(Date.now() + TH), [H, M] = ev.s.split(":").map(Number); // read n through its UTC fields
  let at = Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate() + (ev.day - n.getUTCDay() + 7) % 7, H, M) - TH;
  if (at <= Date.now()) at += 7 * 864e5;
  return new Date(at);
}
function nextWar(mode, st = S) {
  return st.events.filter(e => e.kind === "war" && !e.off && (!mode || e.mode === mode)).map(e => ({ e, at: nextOf(e) })).sort((a, b) => a.at - b.at)[0] || null;
}

/* ---------- sample data ---------- */
const newParty = () => ({ s: [null, null, null, null, null], lead: null });
const newRaid = (name, n, color, note) => ({ id: uid(), name, color, note: note || "", parties: Array.from({ length: n }, newParty) });
function seed() {
  const names = "Aria Kaito Mochi Ragna Luna Zephyr Nyx Pudding Sora Valky Ember Frost Kuro Shiro Milky Tora Hikari Raven Blaze Yuna Kirin Yuki Akane Ren Bento Saber Lancer Ozzy Pumpkin Cocoa Miko Jade Storm Nami Taro Onyx Peach Ginger Salt Wasabi Toffee Maple".split(" ");
  const cyc = ["LK", "SN", "HP", "AX", "SC", "PD", "HW", "HP", "CH", "ST", "WS", "BD", "HP", "CR", "DG"];
  const members = names.map((name, i) => ({ id: "m" + i, name, cls: cyc[i % cyc.length], gp: 42000 + (i * 7919) % 31000, role: ["HP", "BD", "SC"].includes(cyc[i % cyc.length]) ? "SUP" : i % 4 === 1 ? "DEF" : "ATK", buddy: null }));
  members[6].buddy = "m7"; members[7].buddy = "m6"; members[38].buddy = "m39"; members[39].buddy = "m38";
  const st = { members, boards: {}, pub: {}, hist: [], tpl: [], leaves: [], news: [], polls: [], auction: [], aulog: [], events: [], msgs: [], log: [], maps: {}, cfg: { hideGp: false } };
  const E = (day, s, e, th, en, kind, mode) => st.events.push({ id: uid(), day, s, e, th, en, kind, mode: mode || null, off: false });
  E(2, "21:00", "21:20", "งานเลี้ยงกิลด์", "Guild Banquet", "game"); E(2, "21:30", "21:55", "Guild League รอบ 1", "Guild League R1", "war", "league"); E(2, "22:00", "22:25", "Guild League รอบ 2", "Guild League R2", "war", "league");
  E(3, "21:30", "22:15", "Ancient Ruins (PvP ทีม)", "Ancient Ruins (Team PvP)", "game"); E(4, "21:00", "21:15", "Mirror World", "Mirror World", "game"); E(4, "22:00", "22:25", "Guild League", "Guild League", "war", "league");
  E(5, "20:30", "21:00", "นัดล่า MVP", "MVP hunt", "guild"); E(6, "13:00", "23:59", "War of Kings", "War of Kings", "game"); E(6, "20:00", "20:50", "Clash of the Chosen", "Clash of the Chosen", "game");
  E(0, "19:00", "21:00", "Polarity Zone", "Polarity Zone", "war", "polar"); E(0, "20:30", "20:50", "ประชุมกิลด์", "Guild meeting", "guild"); E(0, "21:00", "22:00", "Castle Siege", "Castle Siege", "war", "siege");
  const fill = (raids, skip) => { let i = 0; raids.forEach(r => r.parties.forEach(p => { for (let s = 0; s < 5; s++) { while (skip.includes(i)) i++; if (members[i]) p.s[s] = members[i].id; i++; } p.lead = p.s[0]; })); return raids; };
  const B = (mode, raids) => { const w = nextWar(mode, st); st.boards[mode] = { date: thDay(w ? w.at : new Date()), raids, plan: [{ name: "1", items: [] }] }; };
  B("siege", fill([newRaid("ทัพหลัก", 6, COLORS[0], "บุกประตูซ้าย · ฮีลอยู่หลังตี้ 1"), newRaid("ทีมป้องกัน", 2, COLORS[1], "เฝ้าลานกลาง")], [12, 38, 39]));
  B("league", fill([newRaid("ทีมบุก", 4, COLORS[0]), newRaid("ทีมรับ", 2, COLORS[1])], [38, 39]));
  B("polar", [newRaid("ห้อง Star Polar", 10, COLORS[4]), newRaid("ห้องปกติ", 2, COLORS[2])]);
  const sg = st.boards.siege;
  sg.plan = [{ name: "เปิดเกม", items: [
    { id: uid(), k: "box", x: 400, y: 560, w: 190, h: 100, text: "ทัพหลัก", c: COLORS[0] }, { id: uid(), k: "box", x: 420, y: 300, w: 170, h: 90, text: "ทีมป้องกัน", c: COLORS[1] },
    { id: uid(), k: "arrow", x: 400, y: 600, x2: 215, y2: 330, cx: 220, cy: 520, text: "อ้อมซ้าย", c: COLORS[3] }] },
    { name: "เข้าปราสาท", items: [{ id: uid(), k: "arrow", x: 500, y: 340, x2: 500, y2: 175, cx: 500, cy: 255, text: "บุก!", c: COLORS[0] }] }];
  const now = Date.now();
  ["siege", "league"].forEach(m => { st.pub[m] = { at: now - 36e5, date: st.boards[m].date, raids: clone(st.boards[m].raids), plan: clone(st.boards[m].plan) }; });
  st.leaves.push({ id: uid(), mid: "m9", date: sg.date, why: "ทำงานดึก", at: now - 72e5 }, { id: uid(), mid: "m20", date: st.boards.league.date, why: "ติดสอบ", at: now - 5e6 });
  st.news.push({ id: uid(), title: "วอร์อาทิตย์นี้ 21:00", body: "เช็กตำแหน่งตัวเองก่อน 20:30 นะทุกคน", pin: true, at: now - 4e6 });
  const mini = ["Eclipse", "Dragon Fly", "Angeling", "Choco"], mvp = ["Baphomet", "Osiris", "Maya", "Eddga", "Orc Hero", "Phreeoni", "Pharaoh", "Mistress"];
  st.polls.push({ id: uid(), title: "บอสสัปดาห์หน้า", open: true, at: now - 3e6, groups: [{ name: "Mini", max: 2, opts: mini }, { name: "MVP", max: 3, opts: mvp }], votes: { m0: [[0, 1], [0, 2]], m1: [[0], [0, 1, 4]], m3: [[2], [2, 4]] } });
  [["การ์ดมายา Mistress", "card", ["m1", "m6", "m11"]], ["การ์ดมายา Orc Hero", "card", ["m2", "m9"]], ["การ์ดมายา Angeling", "card", []], ["เครื่องประดับ Royal", "gear", ["m4"]], ["Blade of Ruin", "relic", ["m0", "m25"]], ["Luminous Aegis", "relic", []], ["ไข่สัตว์เลี้ยงกิลด์", "pet", []]]
    .forEach(([name, cat, q]) => st.auction.push({ id: uid(), name, cat, q, last: null }));
  st.msgs.push({ id: uid(), mid: "m2", text: "ขอย้ายไปตี้เดียวกับ Luna ได้ไหม", at: now - 2e6, done: false });
  st.log.push({ at: now, who: "ระบบ", tx: "สร้างข้อมูลตัวอย่าง" });
  return st;
}

// no people, empty raids
function blank() { const s = seed(); ["members", "leaves", "news", "polls", "msgs", "log", "hist", "tpl"].forEach(k => { s[k] = []; }); s.pub = {}; s.trash = []; s.auction.forEach(a => { a.q = []; }); MODES.forEach(m => { s.boards[m].raids = [0, 1, 2].slice(0, m === "siege" ? 3 : 2).map(i => newRaid(`Raid ${i + 1}`, 8, COLORS[i])); s.boards[m].plan = [{ name: "1", items: [] }]; }); s.boards.polar.raids = [newRaid("Star Polar 1", 5, COLORS[4]), newRaid("Star Polar 2", 5, COLORS[6]), newRaid("Normal 1", 8, COLORS[2])];
  if (LIVE) try { Object.assign(s.cfg, JSON.parse(ls.get(PREF))); } catch (e) {} return s; }

/* ---------- store ---------- */
let S;
function load() { try { const s = JSON.parse(ls.get(KEY)); if (s && s.members && s.boards) return s; } catch (e) {} return null; }
function save() { if (LIVE) { const { noGp, psort, noStats } = S.cfg; ls.set(PREF, JSON.stringify({ noGp, psort, noStats })); if (cloud()) cloud().push(); return; } if (!ls.set(KEY, JSON.stringify(S))) toast(t("บันทึกไม่สำเร็จ พื้นที่เก็บข้อมูลเต็ม", "Could not save: storage is full")); }
const cloud = () => window.GuildBoard && window.GuildBoard.cloud;
if (LIVE) S = blank(); else { S = load(); if (!S) { S = seed(); save(); } }
queueMicrotask(() => { upgrade(S); render(); });
const UI = { view: "member", tab: "board", mode: "siege", sel: null, q: "", fc: "", fr: "", rq: "", acat: "", pstep: 0, tool: "select", pc: COLORS[1], psel: null, stamp: null, mmode: "siege", mq: "", lq: "", lk: "", lf: "", lt: "", flt: false, rc: "", rp: "", rr: "", rs: "", sort: "gp", dir: -1 };
const picks = new Set(); // ticked rows on the member list
let me = ls.get(MEKEY);
const hist = {}; // undo stacks, keyed by board mode or "plan-"+mode
const stack = k => hist[k] = hist[k] || { u: [], r: [] };
const M = id => S.members.find(m => m.id === id);
const nameOf = id => (M(id) || { name: t("(ออกแล้ว)", "(left)") }).name;
const log = (tx, who, names) => { S.log.unshift({ at: Date.now(), who: who || t("ทีมงาน", "Staff"), tx, k: who ? "self" : UI.tab, names }); S.log.length = Math.min(S.log.length, 500); };
const B = () => S.boards[UI.mode];
const awayOn = date => new Set(!ON.leave ? [] : S.leaves.filter(l => l.date === date).map(l => l.mid));
function commit(fn, tx) { const st = stack(UI.mode); st.u.push(JSON.stringify(B().raids)); if (st.u.length > 50) st.u.shift(); st.r = []; fn(B().raids); B().raids.forEach(r => r.parties.forEach(fixLead)); if (tx) log(`[${modeN(UI.mode)}] ${tx}`); save(); render(); }
function timeTravel(key, from, to, get, set) { const st = stack(key); if (!st[from].length) return; st[to].push(JSON.stringify(get())); set(JSON.parse(st[from].pop())); save(); render(); }
const find = (raids, mid) => { for (let r = 0; r < raids.length; r++) for (let p = 0; p < raids[r].parties.length; p++) { const s = raids[r].parties[p].s.indexOf(mid); if (s >= 0) return { r, p, s }; } return null; };
const at = (raids, o) => raids[o.r].parties[o.p];
const fixLead = p => { p.lead = p.s[0]; }; // the first slot is the party leader
const leadFirst = raids => raids.forEach(r => r.parties.forEach(p => { const i = p.s.indexOf(p.lead); if (i > 0) [p.s[0], p.s[i]] = [p.s[i], p.s[0]]; fixLead(p); })); // older saves kept the leader in any slot
function upgrade(s) { Object.values(s.boards).concat(Object.values(s.pub || {}), s.hist || [], s.tpl || []).forEach(b => leadFirst(b.raids)); s.members.forEach(m => { if (m.cls === "PF") m.cls = "SC"; }); s.trash = s.trash || []; if (!s.v2) { s.members.forEach(m => { if (m.cls === "AW") m.cls = "AL"; }); s.v2 = 1; } if (!s.v3) { (s.events || []).forEach(e => { if (e.mode === "polar" && e.day === 0 && e.s === "12:00") e.s = "19:00"; }); s.v3 = 1; } return s; }
const placedSet = raids => new Set(raids.flatMap(r => r.parties.flatMap(p => p.s.filter(Boolean))));
function place(raids, mid, to) {
  const from = find(raids, mid), tp = at(raids, to), old = tp.s[to.s];
  if (old === mid) return;
  if (from) at(raids, from).s[from.s] = old || null;
  tp.s[to.s] = mid;
  if (from) fixLead(at(raids, from));
  fixLead(tp);
  const bud = (M(mid) || {}).buddy; // an unplaced buddy follows into the same party
  if (!from && bud && M(bud) && !find(raids, bud)) { const e = tp.s.indexOf(null); if (e >= 0) tp.s[e] = bud; }
}
function bench(raids, mid) { const f = find(raids, mid); if (f) { at(raids, f).s[f.s] = null; fixLead(at(raids, f)); } }
function warnOf(p, away) { const ids = p.s.filter(Boolean); if (!ids.length) return []; const w = []; if (!ids.some(i => HEAL.includes((M(i) || {}).cls))) w.push(t("ไม่มีฮีล", "No healer")); const n = ids.filter(i => away.has(i)).length; if (n) w.push(t(`ลา ${n}`, `${n} away`)); return w; }

/* ---------- dialog, toast ---------- */
const dlg = $("#dlg"); const toastEl = $("#toast"); let onOk = null, toastT;
function toast(s) { const e = toastEl; e.textContent = s; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 2600); if (dlg.open) dlg.append(e); else document.body.append(e); }
function open(title, body, ok, okTxt, wide) {
  document.body.append(toastEl); onOk = ok; dlg.className = wide ? "wide" : "";
  dlg.innerHTML = `<form method="dialog"><div class="row hd"><h2 id="dlgt">${title}</h2><span class="sp"></span><button type="button" class="ib" data-a="close" aria-label="${t("ปิด", "Close")}">${ic("x")}</button></div>${body}<div class="err" role="alert"></div>${ok ? `<div class="da"><button type="button" class="btn" data-a="close">${t("ยกเลิก", "Cancel")}</button><button class="btn gold">${okTxt || t("บันทึก", "Save")}</button></div>` : ""}</form>`;
  dlg.setAttribute("aria-labelledby", "dlgt"); if (!dlg.open) dlg.showModal();
}
const close = () => { if (dlg.open) dlg.close(); };
const ask = (tx, fn, btn) => open(t("ยืนยัน", "Confirm"), `<p>${h(tx)}</p>`, () => { fn(); }, btn || t("ยืนยัน", "Confirm"));
dlg.addEventListener("close", () => { document.body.append(toastEl); });
dlg.addEventListener("submit", e => { e.preventDefault(); if (!onOk) return; const f = Object.fromEntries(new FormData(e.target)); const er = onOk(f, e.target); if (er) e.target.querySelector(".err").textContent = er; else if (er !== false) close(); });
const fld = (l, x) => `<label class="fld">${l}${x}</label>`;
const inp = (n, v, x) => `<input type="text" name="${n}" value="${h(v)}" ${x || 'maxlength="60"'}>`;
const sel = (n, o, v, x) => `<select name="${n}" ${x || ""}>${o.map(([k, l]) => `<option value="${h(k)}" ${k === v ? "selected" : ""}>${h(l)}</option>`).join("")}</select>`;
const chips = (n, o, v) => `<div class="rcs">${Object.entries(o).map(([k, l]) => `<label><input type="radio" name="${n}" value="${k}" ${k === v ? "checked" : ""}>${l}</label>`).join("")}</div>`;
const grp = (l, x) => `<div class="fld" role="group" aria-label="${l}">${l}${x}</div>`;
const cpHead = (k, x) => k && k !== "??" ? `<span class="cb" style="--c:${CLS[k][1]}">${k}</span><span>${CLS[k][0]}</span>` : `<span class="cb" style="--c:#6b7690">?</span><span>${h(x) || t("เลือกอาชีพ", "Choose a class")}</span>`;
const clsPick = m => { const k = m ? clsOf(m) : "??", x = m && m.clsX || ""; return `<div class="fld">${t("อาชีพ", "Class")} *<details class="cp"><summary>${cpHead(k, x)}</summary><div class="cpb"><input type="text" data-i="csearch" placeholder="${t("ค้นหาอาชีพ…", "Search class…")}" aria-label="${t("ค้นหาอาชีพ", "Search class")}"><div class="cpg">${Object.entries(CLS).filter(([c]) => c !== "??").sort((a, b) => a[1][0].localeCompare(b[1][0])).map(([c, [n, col]]) => `<label style="--c:${col}"><input type="radio" name="cls" value="${c}" data-c="pcls" ${c === k ? "checked" : ""}><i></i>${n}</label>`).join("")}</div><label class="cpx">${t("อาชีพอื่น (พิมพ์เอง)", "Other class (type it)")}<input type="text" name="clsX" data-i="clsx" maxlength="24" value="${h(k === "??" ? x : "")}"></label></div></details></div>`; };
const clsOpts = () => Object.keys(CLS).map(k => [k, k === "??" ? t("ไม่ระบุ", "Unknown") : CLS[k][0]]);

/* ---------- shared pieces ---------- */
const cb = (m, big) => `<span class="cb ${big ? "big" : ""}" style="--c:${CLS[clsOf(m)][1]}" title="${clsN(m)}">${clsOf(m)}</span>`;
function mcard(id, o = {}) {
  const m = M(id) || { id, name: nameOf(id), cls: "??", gp: 0 }, gp = m.gp && !(o.ro ? S.cfg.hideGp : S.cfg.noGp) ? m.gp.toLocaleString() : "", cn = clsN(m);
  const ex = o.ro || o.drop ? "" : [["ATK", "DEF"].includes(m.role) && ROLES()[m.role], prefOf(m) !== "any" && PREFS()[prefOf(m)]].filter(Boolean).map(x => " · " + x).join("");
  const inner = `<span class="tx"><span class="nm">${o.lead ? `<span class="crown" title="${o.lead === "crown" ? t("หัวหน้าทัพ", "Raid leader") : t("หัวหน้าตี้", "Party leader")}">${ic(o.lead)}</span>` : ""}${h(m.name)}</span><span class="sb"><span class="cl">${o.away ? t("ลา", "Away") + " · " : ""}<span class="cf">${cn}</span><span class="cs">${clsOf(m)}</span>${ex}</span>${gp ? `<b class="num">${gp}</b>` : ""}</span></span>${!o.ro && m.buddy ? `<span class="bud" title="${t("คู่หู", "Buddy")}: ${h(nameOf(m.buddy))}">${ic("link")}</span>` : ""}`;
  const c = `mc ${o.away ? "away" : ""} ${o.sel ? "sel" : ""} ${o.me ? "me" : ""}`, st = `style="--c:${CLS[clsOf(m)][1]}"`;
  return o.ro ? `<div class="${c}" ${st}>${inner}</div>` : `<button class="${c}" ${st} title="${h(m.name)} · ${cn}${gp ? " · " + gp : ""}" draggable="true" data-a="mem" data-m="${id}" ${o.drop || ""}>${inner}${o.drop ? `<span class="outx" data-a="outx" data-m="${id}" title="${t("เอาออกจากทัพ", "Take out")}" aria-hidden="true">${ic("x")}</span>` : ""}</button>`;
}
const avgGp = ids => { const g = ids.map(i => i && (M(i) || {}).gp || 0).filter(Boolean); return g.length ? Math.round(g.reduce((a, b) => a + b, 0) / g.length) : 0; };
const folded = new Set();
// small drop-down for the actions that are not needed all the time
const menu = (label, items, txt) => `<details class="mn"><summary class="${txt ? "tb" : "ib"}" aria-label="${label}" title="${label}">${ic("more")}${txt || ""}</summary><div class="mp">${items}</div></details>`;
const mi = (a, i, l, x) => `<button type="button" data-a="${a}" ${x || ""}>${ic(i)}${l}</button>`;
const maxPt = () => UI.mode === "polar" ? 10 : 8;
function raidsHtml(raids, date, ro) {
  const away = awayOn(date);
  return raids.map((r, ri) => {
    const n = r.parties.reduce((a, p) => a + p.s.filter(Boolean).length, 0), hid = ro ? S.cfg.hideGp : S.cfg.noGp, ra = hid ? 0 : avgGp(r.parties.flatMap(p => p.s)), off = folded.has(r.id), R = `data-r="${ri}"`;
    return `<section class="raid ${r.parties.length > 8 ? "p10" : ""}" style="--rc:${r.color}"><div class="rh"><i class="rd"></i><h3>${h(r.name)}</h3><span class="rm num">${n}/${r.parties.length * 5}${ra ? `<span title="${t("GP เฉลี่ย", "Average GP")}"> · Ø ${ra.toLocaleString()}</span>` : ""}</span><span class="sp"></span>${ro ? "" : `<button class="ib" data-a="raidImg" ${R} title="${t("บันทึกรูปทัพนี้", "Picture of this raid")}" aria-label="${t("บันทึกรูปทัพนี้", "Picture of this raid")} ${h(r.name)}">${ic("cam")}</button>${menu(t("ตัวเลือกของ ", "Options for ") + h(r.name), `${mi("raidEdit", "edit", t("เปลี่ยนชื่อ / สี", "Rename / colour"), R + ' data-f="name"')}${mi("raidEdit", "news", r.note ? t("แก้กลยุทธ์", "Edit strategy") : t("เพิ่มกลยุทธ์", "Add strategy"), R + ' data-f="note"')}<label>${ic("users")}${t("จำนวนปาร์ตี้", "Parties")}${sel("", Array.from({ length: Math.max(maxPt(), r.parties.length) }, (_, i) => [String(i + 1), String(i + 1)]), String(r.parties.length), `data-c="rparties" ${R} aria-label="${t("จำนวนปาร์ตี้", "Parties")} ${h(r.name)}"`)}</label>${mi("raidUp", "aup", t("เลื่อนขึ้น", "Move up"), R + (ri ? "" : " disabled"))}${mi("raidDown", "adn", t("เลื่อนลง", "Move down"), R + (ri < raids.length - 1 ? "" : " disabled"))}${mi("raidDel", "del", t("ลบทัพ", "Delete raid"), R + ' class="dng"')}`)}`}<button class="ib fold" data-a="fold" data-id="${r.id}" aria-expanded="${!off}" aria-label="${t("ย่อ/ขยาย", "Fold")} ${h(r.name)}" title="${t("ย่อ/ขยาย", "Fold")}">${ic("fold")}</button></div>${off ? "" : `${!r.note ? "" : ro ? `<p class="rnote">${h(r.note)}</p>` : `<button class="rnote" data-a="raidEdit" ${R} data-f="note" title="${t("แก้กลยุทธ์", "Edit strategy")}">${h(r.note)}</button>`}
    <div class="parties">${r.parties.map((p, pi) => {
      const ids = p.s.filter(Boolean), w = ro ? [] : warnOf(p, away), av = hid ? 0 : avgGp(ids), li = pi ? "star" : "crown";
      return `<div class="party"><div class="ph"><span>${t("ปาร์ตี้", "Party")} ${pi + 1}</span><span class="num" title="${ids.length}/5${av ? " · " + t("GP เฉลี่ย", "Average GP") + " " + av.toLocaleString() : ""}">${ids.length === 5 && av ? `Ø ${(av / 1000).toFixed(1)}k` : ids.length + "/5"}</span></div>${p.s.map((id, si) => {
        const d = `data-drop="${ri},${pi},${si}"`, ld = si ? "" : li;
        return id ? mcard(id, { ro, away: away.has(id), lead: ld, sel: !ro && UI.sel === id, me: ro && id === me, drop: d }) : ro ? `<div class="slot ro ${ld && "ld"}">${ld ? ic(ld) : ""}</div>` : `<button class="slot ${ld && "ld"}" data-a="slot" ${d} aria-label="${h(r.name)} ${t("ปาร์ตี้", "party")} ${pi + 1} ${t("ช่อง", "slot")} ${si + 1} ${t("ว่าง", "empty")}">${ld ? ic(ld) : ""}<span class="pl">${ic("plus")}</span></button>`;
      }).join("")}${w.length ? `<div class="pf w">${ic("warn")}${w.join(" · ")}</div>` : ""}</div>`;
    }).join("")}</div>`}</section>`;
  }).join("");
}
const modeSw = (cur, a) => `<div class="sw flat">${MODES.map(m => `<button data-a="${a}" data-v="${m}" class="${m === cur ? "on" : ""}" aria-pressed="${m === cur}">${modeN(m)}</button>`).join("")}</div>`;
function weekHtml(ed) {
  const now = new Date(), mon = new Date(now); mon.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return `<div class="week">${[1, 2, 3, 4, 5, 6, 0].map((d, i) => {
    const dt = new Date(mon); dt.setDate(mon.getDate() + i);
    const ev = S.events.filter(e => e.day === d && (ed || !e.off)).sort((a, b) => a.s.localeCompare(b.s));
    return `<div class="day ${ymd(dt) === ymd(now) ? "today" : ""}"><div class="dh">${DAYS()[d]} ${dt.getDate()}</div><div>${ev.map(e => { const x = `<i class="num">${e.s}–${e.e}</i>${h(lang === "en" ? e.en || e.th : e.th)}`, c = `ev ${e.kind} ${e.off ? "off" : ""}`; return ed ? `<button class="${c}" data-a="evEdit" data-id="${e.id}">${x}</button>` : `<div class="${c}">${x}</div>`; }).join("") || `<span class="mut">-</span>`}</div></div>`;
  }).join("")}</div><p class="mut" style="margin-top:9px"><span class="pill red">${t("วอร์", "War")}</span> <span class="pill warn">${t("กิลด์นัด", "Guild")}</span> <span class="pill">${t("กิจกรรมเกม", "Game")}</span></p>`;
}
const newsHtml = ed => S.news.slice().sort((a, b) => (b.pin - a.pin) || b.at - a.at).map(n => `<div class="li"><div class="row"><h3>${h(n.title)}</h3>${n.pin ? `<span class="pill warn">${t("ปักหมุด", "Pinned")}</span>` : ""}<span class="sp"></span>${ed ? `<button class="ib" data-a="newsEdit" data-id="${n.id}" aria-label="${t("แก้ไข", "Edit")}">${ic("edit")}</button><button class="ib" data-a="newsDel" data-id="${n.id}" aria-label="${t("ลบ", "Delete")}">${ic("del")}</button>` : ""}</div><p style="white-space:pre-wrap">${h(n.body)}</p><p class="mut">${fmtT(n.at)}</p></div>`).join("") || `<p class="empty">${t("ยังไม่มีข่าว", "No news yet")}</p>`;
function pollHtml(p, ed) {
  const voters = Object.keys(p.votes).filter(M), mine = draft[p.id] || p.votes[me] || p.groups.map(() => []);
  return `<div class="li"><div class="row"><h3>${h(p.title)}</h3><span class="pill ${p.open ? "ok" : "red"}">${p.open ? t("เปิดโหวต", "Open") : t("ปิดแล้ว", "Closed")}</span><span class="mut">${t(`${voters.length} คนโหวต`, `${voters.length} voted`)}</span></div>
  ${p.groups.map((g, gi) => { const cnt = g.opts.map((_, oi) => voters.filter(v => (p.votes[v][gi] || []).includes(oi)).length), mx = Math.max(1, voters.length);
    return `<div class="row" style="margin-top:8px"><b>${h(g.name)}</b><span class="mut">${t(`เลือกได้ ${g.max}`, `pick up to ${g.max}`)}</span></div><div class="opts">${g.opts.map((o, oi) => { const on = !ed && mine[gi] && mine[gi].includes(oi), x = `<u style="width:${cnt[oi] / mx * 100}%"></u><span>${h(o)}</span><small>${cnt[oi]} ${t("เสียง", "votes")}</small>`; return ed || !p.open ? `<div class="opt ${on ? "on" : ""}">${x}</div>` : `<button class="opt ${on ? "on" : ""}" aria-pressed="${!!on}" data-a="pick" data-id="${p.id}" data-g="${gi}" data-o="${oi}">${x}</button>`; }).join("")}</div>`; }).join("")}
  ${ed ? `<p class="mut">${voters.map(v => h(nameOf(v))).join(", ")}</p><div class="row" style="margin-top:8px"><button class="btn" data-a="pollTog" data-id="${p.id}">${p.open ? t("ปิดโหวต", "Close poll") : t("เปิดโหวตใหม่", "Reopen")}</button><button class="btn red" data-a="pollDel" data-id="${p.id}">${t("ลบ", "Delete")}</button></div>` : p.open ? `<button class="btn gold" data-a="vote" data-id="${p.id}" ${draft[p.id] ? "" : "disabled"}>${p.votes[me] ? t("แก้โหวต", "Update vote") : t("ส่งโหวต", "Vote")}</button>` : ""}</div>`;
}
const draft = {};
function auctionHtml(ed) {
  const c = CATS(), items = S.auction.filter(a => !UI.acat || a.cat === UI.acat);
  return `<div class="row hd">${[["", t("ทั้งหมด", "All")], ...Object.entries(c)].map(([k, l]) => `<button class="btn ${UI.acat === k ? "gold" : ""}" data-a="acat" data-v="${k}" aria-pressed="${UI.acat === k}">${l}</button>`).join("")}</div>
  <div class="au">${items.map(a => { const pos = a.q.indexOf(me);
    return `<div class="li"><div class="row" style="flex-wrap:nowrap"><span class="ai">${ic("hammer")}</span><div style="flex:1;min-width:0"><h3>${h(a.name)}</h3><span class="mut">${a.last ? t("ล่าสุด: ", "Last: ") + h(nameOf(a.last.mid)) + " · " + fmtT(a.last.at) : c[a.cat] || ""}</span></div>${ed ? `<button class="ib" data-a="auEdit" data-id="${a.id}" aria-label="${t("แก้ไข", "Edit")}">${ic("edit")}</button>` : ""}</div>
    <div class="q">${a.q.length ? a.q.slice(0, ed ? 99 : 5).map((x, i) => `${i + 1}. ${x === me && !ed ? `<b>${t("คุณ", "you")}</b>` : h(nameOf(x))}`).join(" · ") + (!ed && a.q.length > 5 ? ` +${a.q.length - 5}` : "") : `<span class="mut">${t("ยังไม่มีคิว", "No queue yet")}</span>`}</div>
    <div class="row" style="margin-top:10px">${ed ? (a.q.length ? `<button class="btn gold" data-a="auGot" data-id="${a.id}">${t("คิวแรกได้แล้ว", "First got it")}</button><button class="btn" data-a="auSkip" data-id="${a.id}">${t("ข้าม", "Skip")}</button>` : "") : pos >= 0 ? `<span class="pill ${pos ? "" : "warn"}">${pos ? t(`คุณคิวที่ ${pos + 1}`, `You're #${pos + 1}`) : t("คุณคิวแรก!", "You're first!")}</span><button class="btn red" data-a="auJoin" data-id="${a.id}">${t("ออกจากคิว", "Leave queue")}</button>` : `<button class="btn" data-a="auJoin" data-id="${a.id}">${ic("plus")}${t("ต่อคิว", "Join queue")}</button>`}</div></div>`; }).join("") || `<p class="empty">${t("ไม่มีรายการในหมวดนี้", "Nothing in this category")}</p>`}</div>`;
}

/* ---------- war plan drawing ---------- */
const W = 1000, H = 720;
function baseMap(mode) {
  if (S.maps[mode]) return `<image href="${h(S.maps[mode])}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet"/>`;
  const pt = (x, y, l) => `<circle cx="${x}" cy="${y}" r="19" fill="#26344f" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 7}" font-size="19" fill="#fff" text-anchor="middle">${l}</text>`;
  if (mode === "siege") return `<rect width="1000" height="720" fill="#587a55"/><path d="M420 720V600h160v120z" fill="#c9b48a"/><rect x="150" y="70" width="700" height="540" fill="#d6c6a3"/><g fill="none" stroke="#6d5a48" stroke-width="20"><path d="M430 610H150V70h700v540H570"/><path d="M150 420h190M660 420h190M340 420V240h110M550 240h110v180"/></g><rect x="410" y="95" width="180" height="90" rx="8" fill="#b98f5a"/><g fill="#584739">${[[150, 70], [850, 70], [150, 610], [850, 610], [430, 610], [570, 610], [340, 420], [660, 420]].map(([x, y]) => `<rect x="${x - 22}" y="${y - 22}" width="44" height="44" rx="6"/>`).join("")}</g>${pt(500, 140, 5)}${pt(500, 440, 1)}${pt(240, 250, 2)}${pt(760, 250, 3)}${pt(500, 300, 4)}`;
  return `<rect width="1000" height="720" fill="#587a55"/><path d="M130 360 300 130h400l170 230-170 230H300z" fill="none" stroke="#d6c6a3" stroke-width="74" stroke-linejoin="round"/><path d="M130 360h740M500 130v460" stroke="#d6c6a3" stroke-width="64"/><circle cx="120" cy="360" r="82" fill="#5b8edc"/><circle cx="880" cy="360" r="82" fill="#d8776a"/>${pt(120, 360, "1")}${pt(880, 360, "2")}${pt(500, 130, "A")}${pt(500, 360, "B")}${pt(500, 590, "C")}`;
}
const tw = s => [...String(s)].filter(c => !/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/.test(c)).length * 13 + 20;
const tag = (x, y, s, c, anchor) => s ? `<g transform="translate(${x - (anchor ? 0 : tw(s) / 2)},${y - 16})"><rect width="${tw(s)}" height="32" rx="9" fill="${c}"/><text x="${tw(s) / 2}" y="23" font-size="20" fill="#fff" text-anchor="middle">${h(s)}</text></g>` : "";
function itemSvg(i, ed) {
  const s = ed && UI.psel === i.id, dot = (x, y, k) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#1c2f66" stroke-width="4" data-hd="${k}"/>`;
  if (i.k === "box") return `<g data-it="${i.id}"><rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="12" fill="${i.c}" fill-opacity=".3" stroke="${i.c}" stroke-width="${s ? 8 : 5}"/>${tag(i.x + 8, i.y + 24, i.text, i.c, 1)}${s ? dot(i.x + i.w, i.y + i.h, "wh") : ""}</g>`;
  if (i.k === "text") return `<g data-it="${i.id}">${tag(i.x, i.y, i.text || "…", i.c)}${s ? `<rect x="${i.x - tw(i.text) / 2 - 5}" y="${i.y - 21}" width="${tw(i.text) + 10}" height="42" rx="12" fill="none" stroke="#fff" stroke-width="4"/>` : ""}</g>`;
  const a = Math.atan2(i.y2 - i.cy, i.x2 - i.cx), q = (d, r) => `${i.x2 + Math.cos(a + d) * r},${i.y2 + Math.sin(a + d) * r}`, bx = i.x2 - Math.cos(a) * 24, by = i.y2 - Math.sin(a) * 24, d = `M${i.x} ${i.y}Q${i.cx} ${i.cy} ${bx} ${by}`, mx = (i.x + 2 * i.cx + i.x2) / 4, my = (i.y + 2 * i.cy + i.y2) / 4;
  return `<g data-it="${i.id}"><path d="${d}" stroke="transparent" stroke-width="40" fill="none"/><path d="${d}" stroke="#fff" stroke-width="17" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${i.c}" stroke-width="10" fill="none" stroke-linecap="round"/><polygon points="${i.x2},${i.y2} ${q(Math.PI - .5, 42)} ${q(Math.PI + .5, 42)}" fill="${i.c}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>${tag(mx, my, i.text, i.c)}${s ? dot(i.x, i.y, "a") + dot(i.x2, i.y2, "b") + dot(mx, i.text ? my + 32 : my, "c") : ""}</g>`;
}
const planSvg = (mode, step, ed) => `<svg class="psvg ${ed ? "ed" : ""}" ${ed ? 'id="psvg"' : ""} viewBox="0 0 ${W} ${H}" role="img" aria-label="${t("แผนที่วอร์", "War map")}">${baseMap(mode)}<g class="layer">${step.items.map(i => itemSvg(i, ed)).join("")}</g></svg>`;
const plan = () => B().plan, step = () => plan()[UI.pstep] || plan()[UI.pstep = 0];
const pItem = () => step().items.find(i => i.id === UI.psel);
function planPush() { const st = stack("plan-" + UI.mode); st.u.push(JSON.stringify(plan())); if (st.u.length > 50) st.u.shift(); st.r = []; }

/* ---------- staff views ---------- */
const dirty = m => { const p = S.pub[m], b = S.boards[m]; return !p || JSON.stringify([p.raids, p.date, p.plan]) !== JSON.stringify([b.raids, b.date, b.plan]); };
function pubBar() {
  const p = S.pub[UI.mode], d = dirty(UI.mode);
  return `<div class="card row"><div style="flex:1 1 240px"><h3>${p ? t("เผยแพร่ให้สมาชิกเห็นแล้ว", "Live on the member page") : t("สมาชิกยังไม่เห็นทัพนี้", "Members can't see this yet")}</h3><p class="mut">${p ? t("ฉบับเมื่อ ", "Version from ") + fmtT(p.at) : ""} ${p && d ? `<span class="pill warn">${t("มีการแก้ที่ยังไม่เผยแพร่", "Unpublished changes")}</span>` : ""}</p></div>${p ? `<button class="btn" data-a="unpub">${t("ซ่อน", "Unpublish")}</button>` : ""}<button class="btn gold" data-a="publish" ${d ? "" : "disabled"}>${ic("up")}${ON.plan ? t("เผยแพร่ทัพและแผน", "Publish lineup & plan") : t("เผยแพร่ทัพ", "Publish lineup")}</button></div>`;
}
const ord = m => Object.keys(CLS).indexOf(clsOf(m));
const SORTS = () => ({ gp: t("ค่าพลังมาก → น้อย", "GP high to low"), gpUp: t("ค่าพลังน้อย → มาก", "GP low to high"), cls: t("อาชีพ", "Class"), name: t("ชื่อ", "Name") });
const bySort = k => (a, b) => (k === "cls" ? ord(a) - ord(b) || clsN(a).localeCompare(clsN(b)) : k === "gpUp" ? (a.gp || 0) - (b.gp || 0) : k === "name" ? a.name.localeCompare(b.name, "th") : 0) || (b.gp || 0) - (a.gp || 0) || a.name.localeCompare(b.name, "th");
const active = () => S.members.filter(m => !m.off);
function poolList() {
  const pl = placedSet(B().raids), away = awayOn(B().date), q = UI.q.toLowerCase();
  const l = active().filter(m => !pl.has(m.id) && (!q || (m.name + " " + clsN(m)).toLowerCase().includes(q)) && (!UI.fc || clsOf(m) === UI.fc) && (!UI.fr || m.role === UI.fr)).sort(bySort(S.cfg.psort || "gp"));
  return l.map(m => mcard(m.id, { away: away.has(m.id), sel: UI.sel === m.id })).join("") || `<p class="mut">${UI.q || UI.fc || UI.fr ? t("ไม่พบ", "Nothing found") : t("วางครบทุกคนแล้ว", "Everyone is placed")}</p>`;
}
const V = {
  board() {
    const b = B(), pl = [...placedSet(b.raids)].filter(M).length, tot = active().length, rest = active().filter(m => !find(b.raids, m.id)).length, w = nextWar(UI.mode), aw = awayOn(b.date).size, st = stack(UI.mode), p = S.pub[UI.mode], d = dirty(UI.mode), hrs = w ? Math.max(0, Math.floor((w.at - Date.now()) / 36e5)) : 0;
    const T = (a, i, l, x) => `<button class="tb" data-a="${a}" ${x || ""}>${ic(i)}${l}</button>`, IB = (a, l, off) => `<button class="ib" data-a="${a}" ${off ? "disabled" : ""} title="${l}" aria-label="${l}">${ic(a)}</button>`;
    const more = `${mi("tpl", "board", t("เทมเพลตและทัพเก่า", "Templates and past lineups"))}${mi("txt", "copy", t("คัดลอกเป็นข้อความ", "Copy as text"))}${mi("gpShow", "eye", S.cfg.noGp ? t("แสดงค่าพลัง", "Show GP") : t("ซ่อนค่าพลัง", "Hide GP"))}${p ? mi("unpub", "x", t("ซ่อนทัพจากสมาชิก", "Hide from members")) : ""}${mi("clear", "users", t("เอาทุกคนออกจากทัพ", "Take everyone out"), 'class="dng"')}`;
    return `<div class="bh"><div class="row bh1">${modeSw(UI.mode, "mode")}<span class="sp"></span><div class="row bt">${IB("undo", t("ย้อนกลับ", "Undo"), !st.u.length)}${IB("redo", t("ทำซ้ำ", "Redo"), !st.r.length)}${T("autofill", "wand", t("จัดอัตโนมัติ", "Auto-fill"))}${T("img", "cam", t("บันทึกรูป", "Save image"))}${menu(t("ตัวเลือกเพิ่มเติม", "More options"), more)}</div><button class="btn gold" data-a="publish" ${d ? "" : "disabled"}>${d ? t("เผยแพร่ให้สมาชิก", "Publish") : t("เผยแพร่แล้ว", "Published")}</button></div>
    <div class="row bh2"><label class="bd">${ic("cal")}<span>${t("วันวอร์", "War date")}</span><input class="auto" type="date" data-c="bdate" value="${b.date}"></label>${w ? `<span>${t("เริ่ม", "Starts")} ${DAYS()[w.e.day]} ${w.e.s} · ${t(`อีก ${Math.floor(hrs / 24)} วัน ${hrs % 24} ชม.`, `in ${Math.floor(hrs / 24)}d ${hrs % 24}h`)}</span>` : ""}<span class="pg num"><i><u style="width:${tot ? Math.round(pl / tot * 100) : 0}%"></u></i>${t(`วางแล้ว ${pl} จาก ${tot} คน`, `${pl} of ${tot} placed`)}</span>${ON.leave ? `<span>${t("ลา", "Away")} ${aw}</span>` : ""}<span class="sp"></span><span class="ps"><span class="dot ${p ? d ? "w" : "g" : ""}"></span>${p ? d ? t("มีการแก้ที่สมาชิกยังไม่เห็น", "Changes members can't see yet") : t("สมาชิกเห็นทัพล่าสุดแล้ว", "Members see the latest") : t("สมาชิกยังไม่เห็นทัพนี้", "Members can't see this yet")}</span></div></div>
    <div class="bgrid"><aside class="pool" data-drop="pool"><div class="pt"><h3>${t("ยังไม่ได้วาง", "Not placed")}</h3><span class="num mut">${rest}</span><span class="sp"></span><button class="ib" data-a="memEdit" aria-label="${t("เพิ่มสมาชิก", "Add member")}" title="${t("เพิ่มสมาชิก", "Add member")}">${ic("plus")}</button></div><label class="pq">${ic("find")}<input type="text" data-i="q" value="${h(UI.q)}" placeholder="${t("ค้นหาชื่อ / อาชีพ", "Name or class")}" aria-label="${t("ค้นหาชื่อหรืออาชีพ", "Search name or class")}"></label><div class="pf2">${sel("", Object.entries(SORTS()), S.cfg.psort || "gp", `data-c="psort" aria-label="${t("เรียงตาม", "Sort by")}" title="${t("เรียงตาม", "Sort by")}"`)}<button class="ib ${UI.fc || UI.fr ? "on" : ""}" data-a="flt" aria-expanded="${UI.flt}" aria-label="${t("ตัวกรอง", "Filters")}" title="${t("ตัวกรอง", "Filters")}">${ic("tune")}</button></div>${UI.flt ? `<div class="flt">${sel("", [["", t("ทุกอาชีพ", "All classes")], ...clsOpts()], UI.fc, `data-c="fc" aria-label="${t("อาชีพ", "Class")}"`)}${sel("", [["", t("ทุกสไตล์", "All styles")], ...Object.entries(ROLES())], UI.fr, `data-c="fr" aria-label="${t("สไตล์การเล่น", "Play style")}"`)}</div>` : ""}<div class="plist" id="plist">${poolList()}</div></aside><div class="rl">${pl ? "" : `<p class="tip">${t("ลากชื่อทางซ้ายมาวางในช่อง หรือกดที่ช่องว่างเพื่อเลือกคน บนมือถือแตะชื่อแล้วแตะช่อง", "Drag a name into a slot, or press an empty slot to choose someone. On a phone, tap a name, then a slot.")}</p>`}${raidsHtml(b.raids, b.date)}<button class="addr" data-a="raidAdd">${ic("plus")}${t("เพิ่มทัพ", "Add raid")}</button></div></div>${selBar()}`;
  },
  plan() {
    const st = stack("plan-" + UI.mode), s = step(), it = pItem(), T = [["select", t("เลือก", "Select")], ["box", t("กล่อง", "Box")], ["arrow", t("ลูกศร", "Arrow")], ["text", t("ข้อความ", "Text")]];
    const hint = { select: t("แตะของบนแผนที่เพื่อเลือก แล้วลากเพื่อย้าย", "Tap something on the map, then drag to move it"), box: t("ลากบนแผนที่เพื่อวาดพื้นที่", "Drag on the map to draw an area"), arrow: t("ลากจากจุดเริ่มไปจุดหมาย", "Drag from start to target"), text: t("แตะจุดที่จะวางข้อความ", "Tap where the text goes"), stamp: t("แตะแผนที่เพื่อวางทัพ", "Tap the map to place it") }[UI.tool];
    return `<div class="card"><div class="row">${modeSw(UI.mode, "mode")}<span class="sp"></span><label class="btn">${ic("img")}${t("ใช้ภาพแผนที่ของเรา", "Use our own map")}<input type="file" accept="image/*" data-c="mapimg" hidden></label><span class="mut">${t("หรือแคปแผนที่ในเกมแล้วกด Ctrl+V ในหน้านี้", "or capture the in-game map and press Ctrl+V here")}</span>${S.maps[UI.mode] ? `<button class="btn red" data-a="mapReset">${t("เอาภาพออก", "Remove image")}</button>` : ""}</div></div>${pubBar()}
    <div class="pgrid"><div class="card"><div class="row hd">${plan().map((p, i) => `<button class="btn ${i === UI.pstep ? "gold" : ""}" data-a="pstep" data-i="${i}" aria-pressed="${i === UI.pstep}">${i + 1}. ${h(p.name)}</button>`).join("")}<button class="btn" data-a="pstepAdd">${ic("plus")}${t("เพิ่มขั้น", "Add step")}</button><button class="ib" data-a="pstepEdit" aria-label="${t("แก้ขั้นนี้", "Edit step")}">${ic("edit")}</button></div>
    <div class="row hd"><div class="sw flat">${T.map(([k, l]) => `<button data-a="tool" data-v="${k}" class="${UI.tool === k ? "on" : ""}" aria-pressed="${UI.tool === k}">${l}</button>`).join("")}</div><button class="ib" data-a="pundo" ${st.u.length ? "" : "disabled"} aria-label="${t("ย้อนกลับ", "Undo")}">${ic("undo")}</button><button class="ib" data-a="predo" ${st.r.length ? "" : "disabled"} aria-label="${t("ทำซ้ำ", "Redo")}">${ic("redo")}</button></div><p class="mut" style="margin-bottom:8px">${hint}</p>${planSvg(UI.mode, s, true)}</div>
    <div class="card"><h3>${it ? t("แก้ของที่เลือก", "Selected item") : t("สีของชิ้นใหม่", "Colour for new items")}</h3><div class="sws">${COLORS.map((c, i) => `<button style="background:${c}" data-a="pcolor" data-v="${c}" class="${(it ? it.c : UI.pc) === c ? "on" : ""}" aria-label="${t("สี", "Colour")} ${i + 1}"></button>`).join("")}</div>${it ? `${fld(t("ข้อความ", "Label"), `<input type="text" maxlength="24" data-i="ptext" value="${h(it.text)}">`)}<button class="btn red" data-a="pdel">${ic("del")}${t("ลบชิ้นนี้", "Delete")}</button>` : `<h3 style="margin-top:14px">${t("วางทัพลงแผนที่", "Place a raid")}</h3>${B().raids.map((r, ri) => `<div class="li" style="border-left:6px solid ${r.color}"><b>${h(r.name)}</b><div class="row" style="margin-top:8px;gap:7px"><button class="btn ${UI.stamp === ri + ",-1" ? "gold" : ""}" data-a="stamp" data-v="${ri},-1">${t("ทั้งทัพ", "Whole raid")}</button>${r.parties.map((_, pi) => `<button class="btn ${UI.stamp === ri + "," + pi ? "gold" : ""}" data-a="stamp" data-v="${ri},${pi}">P${pi + 1}</button>`).join("")}</div></div>`).join("")}`}</div></div>`;
  },
  roster() {
    const ms = S.members, g = ms.map(m => m.gp || 0).filter(Boolean).sort((a, b) => a - b), sum = g.reduce((a, b) => a + b, 0), N = n => Math.round(n).toLocaleString(), K = n => (n / 1000).toFixed(1) + "K";
    const med = g.length ? (g[(g.length - 1) >> 1] + g[g.length >> 1]) / 2 : 0, top = ms.filter(m => m.gp).sort((a, b) => b.gp - a.gp).slice(0, 5), by = {};
    ms.forEach(m => { const k = clsOf(m); (by[k] = by[k] || []).push(m.id); });
    const mx = Math.max(1, ...Object.values(by).map(a => a.length)), box = (l, v) => `<div class="sbx"><span>${l}</span><b class="num">${v}</b></div>`;
    const split = (title, opts, of, col) => { const n = k => ms.filter(m => of(m) === k).length; return `<div class="card"><p class="mut">${title}</p><div class="sbar">${Object.keys(opts).map(k => `<i style="flex:${n(k)} 0 0;background:${col[k]}"></i>`).join("")}</div><div class="lg">${Object.entries(opts).map(([k, l]) => `<span><i style="background:${col[k]}"></i>${l} <b class="num">${n(k)}</b></span>`).join("")}</div></div>`; };
    const stats = !ms.length ? "" : `<button class="card sth" data-a="stats" aria-expanded="${!S.cfg.noStats}">${ic("bars")}<b>${t("สถิติสมาชิก", "Member stats")}</b><span class="sp"></span><span class="num">${t(`${ms.length} คน`, `${ms.length} members`)}</span>${ic("fold")}</button>${S.cfg.noStats ? "" : `
    <div class="card gpc"><div><p class="mut">${t("GP รวมของกิลด์", "Guild total GP")}</p><div class="big num">${N(sum)}</div></div><div class="sbs">${box(t("เฉลี่ยต่อคน", "Average"), N(g.length ? sum / g.length : 0))}${box(t("ค่ากลาง", "Median"), N(med))}${box(t("สูงสุด", "Highest"), N(g[g.length - 1] || 0))}${box(t("กรอก GP แล้ว", "GP filled in"), `${g.length}/${ms.length}`)}</div><div><p class="mut">${t("GP สูงสุด 5 อันดับ", "Top 5 GP")}</p><ol class="top5">${top.map(m => `<li><i style="background:${CLS[clsOf(m)][1]}"></i><b>${h(m.name)}</b><span class="num">${K(m.gp)}</span></li>`).join("")}</ol></div></div>
    <div class="c3">${split(t("สนามที่อยากลง", "Preferred field"), PREFS(), prefOf, { main: "#d08212", sub: "#2b6cb8", any: "#64748b" })}${split(t("สไตล์การเล่น", "Play style"), ROLES(), m => m.role, { ATK: "#c4242b", DEF: "#2b6cb8", SUP: "#3c9430", FLEX: "#7a45b8" })}<div class="card"><p class="mut">${t("สรุป", "Summary")}</p><p>${ic("crown")} ${t("ยินดีเป็นหัวปาร์ตี้", "Happy to lead")} <b class="num">${ms.filter(m => m.lead).length}</b></p><p>${ic("users")} Active <b class="num">${ms.filter(m => !m.off).length}/${ms.length}</b></p><p>${ic("msg")} ${t("มีช่องทางติดต่อ", "Have contact info")} <b class="num">${ms.filter(m => m.dc || m.line).length}</b></p></div></div>
    <div class="card"><p class="row"><b>${t("อาชีพ", "Classes")}</b><span class="mut">${t(`${Object.keys(by).length} อาชีพ · กดเพื่อกรอง`, `${Object.keys(by).length} classes · tap to filter`)}</span></p><div class="cbs">${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([k, a]) => `<button data-a="clsF" data-v="${k}" class="${UI.rc === k ? "on" : ""}" aria-pressed="${UI.rc === k}"><i style="background:${CLS[k][1]}"></i><span>${k === "??" ? t("ไม่ระบุ", "Unknown") : CLS[k][0]}</span><u><u style="width:${a.length / mx * 100}%;background:${CLS[k][1]}"></u></u><b class="num">${a.length}</b><small class="num">${avgGp(a) ? "Ø" + K(avgGp(a)) : ""}</small></button>`).join("")}</div></div>`}`;
    return `<div class="row rtop"><div><h2>${t("รายชื่อสมาชิก", "Members")}</h2><p><span class="mut num">${t(`${ms.length} คน`, `${ms.length} members`)}</span>${sum ? ` <span class="pill warn num">${t("GP รวม", "Total GP")} ${N(sum)}</span>` : ""}</p></div><span class="sp"></span><button class="btn" data-a="import">${ic("up")}${t("วางรายชื่อ / นำเข้า", "Paste / import")}</button><button class="btn" data-a="csvOut" ${ms.length ? "" : "disabled"}>${ic("down")}${t("ส่งออก", "Export")}</button><button class="btn" data-a="trash">${ic("del")}${t("ถังขยะ", "Trash")} (${(S.trash || []).length})</button><button class="btn gold" data-a="memEdit">${ic("plus")}${t("เพิ่มสมาชิก", "Add member")}</button></div>${stats}
    <div class="rf"><input type="text" data-i="rq" value="${h(UI.rq)}" placeholder="${t("ค้นหาชื่อหรืออาชีพ", "Search name or class")}" aria-label="${t("ค้นหา", "Search")}">${sel("", [["", t("ทุกอาชีพ", "All classes")], ...clsOpts()], UI.rc, `data-c="rc" aria-label="${t("อาชีพ", "Class")}"`)}${sel("", [["", t("ทุกสนาม", "Any field")], ...Object.entries(PREFS())], UI.rp, `data-c="rp" aria-label="${t("สนามที่อยากลง", "Preferred field")}"`)}${sel("", [["", t("ทุกสไตล์", "All styles")], ...Object.entries(ROLES())], UI.rr, `data-c="rr" aria-label="${t("สไตล์การเล่น", "Play style")}"`)}${sel("", [["", t("ทุกสถานะ", "Any status")], ["on", "Active"], ["off", t("พักอยู่", "Inactive")]], UI.rs, `data-c="rs" aria-label="${t("สถานะ", "Status")}"`)}${sel("", Object.entries(SORTS()).map(([k, l]) => [k, t("เรียง: ", "Sort: ") + l]), UI.sort === "gp" && UI.dir > 0 ? "gpUp" : UI.sort, `data-c="rsort" aria-label="${t("เรียงตาม", "Sort by")}"`)}</div>
    <div id="rows">${rosterRows()}</div><label class="ck"><input type="checkbox" data-c="hidegp" ${S.cfg.hideGp ? "checked" : ""}>${t("ซ่อนค่า GP จากหน้าสมาชิก", "Hide GP on the member page")}</label>`;
  },
  leave() {
    const td = ymd(new Date()), l = S.leaves.slice().sort((a, b) => a.date.localeCompare(b.date)), up = l.filter(x => x.date >= td), past = l.filter(x => x.date < td).reverse().slice(0, 20);
    const rw = x => `<div class="li row"><div style="flex:1 1 200px"><b>${h(nameOf(x.mid))}</b> · ${fmtD(x.date)}<p class="mut">${h(x.why) || "-"}</p></div><button class="btn red" data-a="leaveDel" data-id="${x.id}">${t("ยกเลิกใบลา", "Remove")}</button></div>`;
    return `<div class="${ON.leave ? "cols2" : ""}">${!ON.leave ? "" : `<div class="card"><div class="row"><h2>${t("แจ้งลา", "Leave")}</h2><span class="sp"></span><button class="btn gold" data-a="leaveAdd">${ic("plus")}${t("ลงลาแทนสมาชิก", "Add for a member")}</button></div>${up.map(rw).join("") || `<p class="empty">${t("ยังไม่มีคนลา", "Nobody is away")}</p>`}${past.length ? `<h3 style="margin-top:18px">${t("ผ่านไปแล้ว", "Past")}</h3>${past.map(rw).join("")}` : ""}</div>`}
    <div class="card"><h2>${t("ข้อความจากสมาชิก", "Messages from members")}</h2>${S.msgs.map(m => `<div class="li"><b>${h(m.mid ? nameOf(m.mid) : t("คนที่ยังไม่มีชื่อ", "Not on the list"))}</b> <span class="mut">${fmtT(m.at)}</span>${m.data ? reqHtml(m) : ""}<p style="white-space:pre-wrap">${h(m.text)}</p><div class="row" style="margin-top:6px">${m.done ? `<span class="pill ok">${t("จัดการแล้ว", "Done")}</span>` : `${m.data ? `<button class="btn gold" data-a="msgUse" data-id="${m.id}">${t("ใช้ข้อมูลนี้", "Use this")}</button>` : ""}<button class="btn" data-a="msgDone" data-id="${m.id}">${t("จัดการแล้ว", "Mark done")}</button>`}<button class="ib" data-a="msgDel" data-id="${m.id}" aria-label="${t("ลบ", "Delete")}">${ic("del")}</button></div></div>`).join("") || `<p class="empty">${t("ไม่มีข้อความ", "No messages")}</p>`}</div></div>`;
  },
  news: () => `<div class="cols2"><div class="card"><div class="row"><h2>${t("ข่าวกิลด์", "Guild news")}</h2><span class="sp"></span><button class="btn gold" data-a="newsEdit">${ic("plus")}${t("เขียนข่าว", "Write news")}</button></div>${newsHtml(true)}</div><div class="card"><div class="row"><h2>${t("โหวต", "Polls")}</h2><span class="sp"></span><button class="btn gold" data-a="pollAdd">${ic("plus")}${t("สร้างโหวต", "New poll")}</button></div>${S.polls.map(p => pollHtml(p, true)).join("") || `<p class="empty">${t("ยังไม่มีโหวต", "No polls yet")}</p>`}</div></div>`,
  auction: () => `<div class="card"><div class="row hd"><h2>${t("คิวประมูลกิลด์", "Guild auction queue")}</h2><span class="sp"></span><button class="btn gold" data-a="auEdit">${ic("plus")}${t("เพิ่มไอเทม", "Add item")}</button></div>${auctionHtml(true)}</div><div class="card"><h2>${t("ประวัติคนได้ของ", "Who got what")}</h2>${S.aulog.map(a => `<div class="li"><b>${h(a.name)}</b> → ${h(nameOf(a.mid))} <span class="mut">${fmtT(a.at)}</span></div>`).join("") || `<p class="empty">${t("ยังไม่มีประวัติ", "Nothing yet")}</p>`}</div>`,
  events: () => `<div class="card"><div class="row hd"><h2>${t("ตารางกิจกรรมประจำสัปดาห์", "Weekly events")}</h2><span class="sp"></span><button class="btn gold" data-a="evEdit">${ic("plus")}${t("เพิ่มกิจกรรม", "Add event")}</button></div><p class="mut hd">${t("แตะกิจกรรมเพื่อแก้เวลา ซ่อน หรือลบ", "Tap an event to edit, hide or delete it")}</p>${weekHtml(true)}</div>`,
  log: () => `<div class="row rtop"><h2>${t("ประวัติการแก้ไข", "Activity")}</h2><span class="sp"></span><label class="row"><span class="mut">${t("ตั้งแต่", "From")}</span><input class="auto" type="date" data-c="lf" value="${UI.lf}"></label><label class="row"><span class="mut">${t("ถึง", "To")}</span><input class="auto" type="date" data-c="lt" value="${UI.lt}"></label></div><input type="text" class="lq" data-i="lq" value="${h(UI.lq)}" placeholder="${t("ค้นหาชื่อหรือสิ่งที่ทำ", "Search name or action")}" aria-label="${t("ค้นหา", "Search")}"><div class="chips">${[["", t("ทั้งหมด", "All")], ["board", t("กระดาน", "Board")], ["roster", t("รายชื่อ", "Members")], ["news", t("ข่าว / โหวต", "News / polls")], ["events", t("ตาราง", "Events")], ["self", t("สมาชิกทำเอง", "By members")]].filter(x => ON[x[0]] !== false).map(([k, l]) => `<button data-a="lkind" data-v="${k}" class="${UI.lk === k ? "on" : ""}" aria-pressed="${UI.lk === k}">${l}</button>`).join("")}</div><div id="logs">${logRows()}</div>`
};
const kindOf = l => l.k || (l.tx[0] === "[" ? "board" : "");
function logRows() {
  const q = UI.lq.toLowerCase(), l = S.log.filter(x => (x.who + " " + x.tx + " " + (x.names || []).join(" ")).toLowerCase().includes(q) && (!UI.lk || kindOf(x) === UI.lk) && (!UI.lf || ymd(new Date(x.at)) >= UI.lf) && (!UI.lt || ymd(new Date(x.at)) <= UI.lt)).slice(0, 200), days = [];
  l.forEach(x => { const d = ymd(new Date(x.at)); if (!days.length || days[days.length - 1][0] !== d) days.push([d, []]); days[days.length - 1][1].push(x); });
  const I = { board: "board", roster: "users", news: "news", events: "cal", self: "msg" };
  return days.map(([d, a]) => `<section class="lday"><h3>${new Date(d + "T12:00").toLocaleDateString(lang === "en" ? "en-GB" : "th-TH", { day: "numeric", month: "short", year: "numeric" })}</h3>${a.map(x => { const m = x.tx.match(/^\[([^\]]+)\] (.*)$/s), z = new Date(x.at); return `<div class="lrow"><time class="num">${p2(z.getHours())}:${p2(z.getMinutes())}</time>${ic(I[kindOf(x)] || "clock")}<div><b>${h(x.who)}</b> ${h(m ? m[2] : x.tx)}${m ? ` (${h(m[1])})` : ""}${x.names && x.names.length ? `<details><summary>${t(`ดูรายชื่อทั้งหมด ${x.names.length} คน`, `See all ${x.names.length} names`)}</summary>${x.names.map(h).join(", ")}</details>` : ""}</div></div>`; }).join("")}</section>`).join("") || `<p class="card empty">${t("ไม่พบ", "Nothing found")}</p>`;
}
const rosterList = () => { const q = UI.rq.toLowerCase(), k = UI.sort === "gp" && UI.dir > 0 ? "gpUp" : UI.sort;
  const l = S.members.filter(m => (m.name + " " + clsN(m)).toLowerCase().includes(q) && (!UI.rc || clsOf(m) === UI.rc) && (!UI.rp || prefOf(m) === UI.rp) && (!UI.rr || m.role === UI.rr) && (!UI.rs || (UI.rs === "off") === !!m.off)).sort(bySort(k));
  return UI.sort !== "gp" && UI.dir < 0 ? l.reverse() : l; };
const bulkBar = () => picks.size ? `<b>${t(`เลือก ${picks.size} คน`, `${picks.size} selected`)}</b>${sel("", [["", t("ตั้งสนาม…", "Set field…")], ...Object.entries(PREFS())], "", `data-c="bulkP" aria-label="${t("ตั้งสนามที่อยากลง", "Set preferred field")}"`)}${sel("", [["", t("ตั้งสไตล์…", "Set style…")], ...Object.entries(ROLES())], "", `data-c="bulkR" aria-label="${t("ตั้งสไตล์การเล่น", "Set play style")}"`)}<button class="btn red" data-a="bulkDel">${ic("del")}${t("ย้ายไปถังขยะ", "Move to trash")}</button><button class="lnk" data-a="unpick">${t("ยกเลิก", "Cancel")}</button>` : "";
function rosterRows() {
  const l = rosterList(), th = (k, n, c) => `<th class="${c || ""}" aria-sort="${UI.sort === k ? UI.dir > 0 ? "ascending" : "descending" : "none"}"><button data-a="sort" data-v="${k}">${n} ${UI.sort === k ? UI.dir > 0 ? "▲" : "▼" : ""}</button></th>`;
  [...picks].forEach(i => { if (!M(i)) picks.delete(i); });
  const team = id => MODES.map(k => { const f = find(S.boards[k].raids, id); return f ? `<span class="tag">${modeN(k)} · ${h(S.boards[k].raids[f.r].name)} ${t("ตี้", "P")} ${f.p + 1}</span>` : ""; }).join("") || "-";
  return `<div class="row sall"><label class="ck"><input type="checkbox" data-c="pickAll" ${l.length && l.every(m => picks.has(m.id)) ? "checked" : ""}>${t(`เลือกทั้งหมดที่แสดง (${l.length})`, `Select all shown (${l.length})`)}</label><div class="row" id="bulk">${bulkBar()}</div></div>
  <div class="tw"><table class="rt2"><thead><tr><th></th>${th("name", t("ชื่อในเกม", "Name"))}${th("cls", t("อาชีพ", "Class"))}<th>${t("สนามที่อยากลง", "Field")}</th><th>${t("สไตล์การเล่น", "Style")}</th>${th("gp", "GP", "r")}<th>${t("ทีมในกระดาน", "On the boards")}</th><th>${t("คู่หู", "Buddy")}</th><th>${t("ภาษา", "Language")}</th><th>${t("ติดต่อ", "Contact")}</th><th></th></tr></thead><tbody>${l.map(m => `<tr style="--c:${CLS[clsOf(m)][1]}" class="${m.off ? "offr" : ""}"><td><input type="checkbox" data-c="pick" data-id="${m.id}" ${picks.has(m.id) ? "checked" : ""} aria-label="${t("เลือก", "Select")} ${h(m.name)}"></td><td><b>${h(m.name)}</b>${m.lead ? ` <span class="crown" title="${t("ยินดีเป็นหัวปาร์ตี้", "Happy to lead")}">${ic("crown")}</span>` : ""}${m.off ? ` <span class="tag">${t("พักอยู่", "Inactive")}</span>` : ""}${m.note ? `<small class="nt">${h(m.note)}</small>` : ""}</td><td><i class="sq"></i>${clsN(m)}</td><td><span class="tag">${PREFS()[prefOf(m)]}</span></td><td><span class="tag s${m.role}">${ROLES()[m.role] || "-"}</span></td><td class="num r">${m.gp ? m.gp.toLocaleString() : "-"}</td><td>${team(m.id)}</td><td>${m.buddy ? h(nameOf(m.buddy)) : "-"}</td><td>${LANGS()[m.lang || "th"]}</td><td>${[m.dc && "Discord: " + h(m.dc), m.line && "LINE: " + h(m.line)].filter(Boolean).join("<br>") || "-"}</td><td class="r"><button class="tb" data-a="memEdit" data-id="${m.id}" aria-label="${t("แก้ไข", "Edit")} ${h(m.name)}">${ic("edit")}${t("แก้ไข", "Edit")}</button></td></tr>`).join("") || `<tr><td colspan="11" class="empty">${S.members.length ? t("ไม่พบ", "Nothing found") : t("ยังไม่มีสมาชิก กดวางรายชื่อเพื่อเริ่ม", "No members yet. Paste a list to start.")}</td></tr>`}</tbody></table></div>`;
}
function selBar() {
  const m = UI.sel && M(UI.sel); if (!m) return "";
  const f = find(B().raids, m.id), lead = f && at(B().raids, f).lead === m.id;
  return `<div class="selbar"><b>${h(m.name)}</b><span>${t("แตะช่องที่จะวาง", "Tap a slot")}</span>${f && !lead ? `<button class="btn" data-a="lead">${t("ตั้งหัวหน้าตี้", "Make leader")}</button>` : ""}${f ? `<button class="btn red" data-a="benchSel">${t("เอาออก", "Take out")}</button>` : ""}<button class="btn" data-a="unsel">${t("ยกเลิก", "Cancel")}</button></div>`;
}

/* ---------- member view ---------- */
function memberView() {
  const w = nextWar(), m = M(me), pin = S.news.find(n => n.pin), p = S.pub[UI.mmode];
  const hall = `<section class="card hall"><h2>LIGHTYEAR</h2><p class="mut">${t(`สมาชิก ${S.members.length} คน`, `${S.members.length} members`)}</p>${pin ? `<div class="strat"><b>${h(pin.title)}</b>\n${h(pin.body)}</div>` : ""}${w ? `<h3 style="margin-top:14px">${t("วอร์ถัดไป", "Next war")} · ${h(lang === "en" ? w.e.en || w.e.th : w.e.th)}</h3><p class="mut">${fmtD(thDay(w.at))} · ${w.e.s} ${t("น. (เวลาไทย)", "Thai time")}</p><div class="cd" data-at="${+w.at}">${[["d", t("วัน", "days")], ["h", t("ชั่วโมง", "hrs")], ["m", t("นาที", "min")], ["s", t("วินาที", "sec")]].map(([k, l]) => `<div><b data-k="${k}">--</b><span>${l}</span></div>`).join("")}</div>` : ""}</section>`;
  let mine;
  if (!m) mine = `<section class="card"><h2>${t("คุณคือใคร?", "Who are you?")}</h2><p class="mut hd">${t("เลือกชื่อครั้งเดียว เครื่องนี้จะจำไว้", "Pick your name once; this device remembers it")}</p><input type="text" data-i="mq" value="${h(UI.mq)}" placeholder="${t("พิมพ์ชื่อในเกม", "Type your in-game name")}" aria-label="${t("ชื่อในเกม", "In-game name")}"><div class="opts" id="whos">${whoList()}</div><button class="btn" data-a="register">${ic("plus")}${t("ยังไม่มีชื่อ? เพิ่มตัวเอง", "Not listed? Add yourself")}</button></section>`;
  else {
    const spots = MODES.filter(x => S.pub[x]).map(x => { const f = find(S.pub[x].raids, me); return { x, f, r: f && S.pub[x].raids[f.r], p: f && at(S.pub[x].raids, f) }; });
    const first = spots.find(s => s.f && w && s.x === w.e.mode) || spots.find(s => s.f), lv = !ON.leave ? [] : S.leaves.filter(l => l.mid === me && l.date >= ymd(new Date())).sort((a, b) => a.date.localeCompare(b.date));
    mine = `<section class="card"><div class="row">${cb(m, true)}<div style="flex:1;min-width:0"><h2>${h(m.name)}</h2><p class="mut">${clsN(m)}${m.gp ? " · GP " + m.gp.toLocaleString() : ""}</p></div><button class="btn" data-a="whoami">${t("เปลี่ยนคน", "Change")}</button></div>${spots.map(s => `<div class="spot"><span>${modeN(s.x)} · ${fmtD(S.pub[s.x].date)}</span><b>${s.f ? `${h(s.r.name)} · ${t("ตี้", "Party")} ${s.f.p + 1}` : t("ยังไม่มีตำแหน่ง", "No spot yet")}</b></div>`).join("") || `<p class="empty">${t("ทีมงานยังไม่เผยแพร่ทัพ", "No lineup published yet")}</p>`}
    ${first ? `<div class="mates">${first.p.s.filter(Boolean).map(i => `<div class="${i === me ? "you" : ""}">${cb(M(i) || { cls: "??" })}<span>${i === me ? t("คุณ", "You") : h(nameOf(i))}${first.p.lead === i ? ` <span class="crown">${ic("crown")}</span>` : ""}</span></div>`).join("")}</div>` : ""}
    ${lv.map(l => `<div class="li row"><span class="pill red">${t("ลา", "Away")}</span>${fmtD(l.date)} <span class="mut">${h(l.why)}</span><span class="sp"></span><button class="btn" data-a="leaveDel" data-id="${l.id}" data-self="1">${t("กลับมาได้แล้ว", "I can come")}</button></div>`).join("")}
    <div class="acts" ${ON.leave ? "" : 'style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"'}>${ON.leave ? `<button class="btn gold" data-a="leaveMe">${ic("leave")}${t("แจ้งลา", "Report leave")}</button>` : ""}<button class="btn" data-a="go" data-v="lineup">${ic("board")}${t("ดูทัพ", "See lineup")}</button><button class="btn" data-a="memEdit" data-id="${m.id}" data-self="1">${ic("edit")}${t("แก้ข้อมูล", "Edit profile")}</button><button class="btn" data-a="msgAdd">${ic("msg")}${t("ส่งข้อความ", "Message")}</button></div></section>`;
  }
  const si = Math.min(UI.pstep, p && p.plan ? p.plan.length - 1 : 0), hasPlan = ON.plan && p && p.plan && p.plan.some(x => x.items.length);
  return `<div class="cols2">${hall}${mine}</div>
  <section class="card" id="lineup"><div class="row"><h2>${t("ทัพวอร์", "War lineup")}</h2>${modeSw(UI.mmode, "mmode")}${p ? `<span class="mut">${fmtD(p.date)} · ${t("อัปเดต", "updated")} ${fmtT(p.at)}</span>` : ""}</div>${p ? "" : `<p class="empty">${t("ทีมงานยังไม่เผยแพร่ทัพนี้", "Not published yet")}</p>`}</section>${p ? raidsHtml(p.raids, p.date, true) : ""}
  ${hasPlan ? `<section class="card"><h2 class="hd">${t("แผนวอร์", "War plan")} · ${modeN(UI.mmode)}</h2><div class="row hd">${p.plan.map((x, i) => `<button class="btn ${i === si ? "gold" : ""}" data-a="pstep" data-i="${i}" aria-pressed="${i === si}">${i + 1}. ${h(x.name)}</button>`).join("")}</div>${planSvg(UI.mmode, p.plan[si])}</section>` : ""}
  <div class="cols2"><section class="card"><h2>${t("ข่าวกิลด์", "Guild news")}</h2>${newsHtml()}</section><section class="card"><h2>${t("โหวต", "Polls")}</h2>${S.polls.map(x => pollHtml(x)).join("") || `<p class="empty">${t("ยังไม่มีโหวต", "No polls yet")}</p>`}</section></div>
  ${ON.auction ? `<section class="card"><h2>${t("คิวประมูลกิลด์", "Guild auction queue")}</h2><p class="mut hd">${t(`ต่อคิวได้คนละ ${QMAX} รายการ`, `Up to ${QMAX} queues each`)}</p>${auctionHtml()}</section>` : ""}
  ${ON.events ? `<section class="card"><h2 class="hd">${t("ตารางสัปดาห์นี้", "This week")}</h2>${weekHtml()}</section>` : ""}`;
}
const whoList = () => S.members.filter(m => m.name.toLowerCase().includes(UI.mq.toLowerCase())).slice(0, 12).map(m => `<button class="opt" data-a="iam" data-id="${m.id}"><span>${h(m.name)}</span><small>${clsN(m)}</small></button>`).join("") || `<p class="mut">${t("ไม่พบชื่อนี้", "No such name")}</p>`;

/* ---------- shared data (live only, see cloud.js) ---------- */
if (LIVE) window.GuildBoard = {
  MODES, t, toast, cloud: null, get S() { return S; }, get now() { return now; }, busy: () => !!(dragId || dropJob), forget: m => { delete hist[m]; },
  begin(r) { role = r; now = "wait"; S = upgrade(blank()); picks.clear(); UI.sel = null; Object.keys(hist).forEach(k => delete hist[k]); render(); },
  state(s) { now = s; if (UI.sel && !M(UI.sel)) UI.sel = null; render(); }
};
const stateCard = () => `<section class="card empty" role="status">${now === "wait" ? t("กำลังโหลด…", "Loading…") : `<p>${now === "slow" ? t("เชื่อมต่อช้ากว่าปกติ กำลังรอข้อมูล…", "The connection is slow. Still waiting…") : t("โหลดข้อมูลกิลด์ไม่ได้ ลองรีเฟรชหน้านี้อีกครั้ง", "Could not load the guild data. Please refresh.")}</p><button class="btn" data-a="reload" style="margin-top:12px">${t("รีเฟรช", "Refresh")}</button>`}</section>`;
const loginCard = () => `<section class="card lgn"><h2>${t("เข้าสู่ระบบทีมงาน", "Staff sign-in")}</h2><p class="mut">${t("ใช้รหัสผู้ช่วยหรือบัญชีเดียวกับหน้าจองคิว", "Use the same helper code or account as the booking page")}</p><form id="lgf">${fld(t("รหัสผู้ช่วย", "Helper code"), `<input type="password" name="code" maxlength="64" autocomplete="off">`)}<div class="err" role="alert"></div><button class="btn gold">${t("เข้าสู่ระบบ", "Sign in")}</button> <button type="button" class="btn" data-a="google">${t("เจ้าของเว็บ: ใช้ Google", "Site owner: use Google")}</button></form></section>`;
async function signIn(fn) { const er = x => { const e = $("#lgf .err"); if (e) e.textContent = x; }; er("");
  try { if (!await fn()) er(t("บัญชีหรือรหัสนี้ไม่มีสิทธิ์ทีมงาน", "This account or code is not staff")); } catch (e) { if (!/popup-closed|cancelled-popup/.test(e && e.code)) er(t("เข้าสู่ระบบไม่สำเร็จ ตรวจรหัสแล้วลองใหม่", "Sign-in failed. Check the code and try again.")); } }
document.addEventListener("submit", e => { if (e.target.id !== "lgf") return; e.preventDefault(); const c = e.target.code.value.trim(); if (c && cloud()) signIn(() => cloud().code(c)); });

/* ---------- render ---------- */
function render() {
  const fo = document.activeElement, fk = fo && fo.closest("#app") && fo.dataset.i, fs = fk && [fo.selectionStart, fo.selectionEnd], lc = $("#lgf input"), lv = lc && lc.value, staff = UI.view === "staff", off = LIVE && staff && !role;
  const keep = ["plist"].map(i => { const e = document.getElementById(i); return e && [i, e.scrollTop, e.scrollLeft]; }).filter(Boolean), tb = $(".tabs"), tx = tb ? tb.scrollLeft : 0;
  const open = S.msgs.filter(m => !m.done).length;
  const TB = [["board", "board", t("กระดาน", "Board")], ["plan", "map", t("แผนวอร์", "War plan")], ["roster", "users", t("รายชื่อ", "Members")], ["leave", ON.leave ? "leave" : "msg", ON.leave ? t("ลา / ข้อความ", "Leave / inbox") : t("ข้อความ", "Inbox"), open], ["news", "news", t("ข่าว / โหวต", "News / polls")], ["auction", "hammer", t("ประมูล", "Auction")], ["events", "cal", t("ตาราง", "Events")], ["log", "clock", t("ประวัติ", "Activity")]].filter(x => x[0] === "leave" || ON[x[0]] !== false);
  document.documentElement.lang = lang; document.body.classList.toggle("flat", UI.view === "staff");
  $("#app").innerHTML = `${!LIVE ? `<div class="g-lab"><span>${t("ฉบับทดลอง ข้อมูลอยู่ในเครื่องนี้เท่านั้น", "Prototype: data stays on this device")}</span>${UI.view === "staff" ? `<button data-a="backup">${t("สำรองข้อมูล", "Back up")}</button><button data-a="empty">${t("เริ่มแบบว่าง", "Start empty")}</button><button data-a="reset">${t("คืนข้อมูลตัวอย่าง", "Reset to sample")}</button>` : ""}</div>` : role && staff ? `<div class="g-lab"><span>${role === "owner" ? t("เข้าใช้เป็นเจ้าของเว็บ", "Signed in as site owner") : t("เข้าใช้เป็นผู้ช่วย", "Signed in as helper")}</span><button data-a="backup">${t("สำรองข้อมูล", "Back up")}</button><button data-a="logout">${t("ออกจากระบบ", "Sign out")}</button></div>` : ""}
  <header class="g-top">${HOME ? `<a class="btn home" href="${h(HOME)}">← ${t("หน้าหลัก", "Main site")}</a>` : ""}<img src="../img/logo.png" alt="Lightyear"><h1>GUILD BOARD</h1><div class="sw vw"><button data-a="view" data-v="member" class="${UI.view === "member" ? "on" : ""}" aria-pressed="${UI.view === "member"}">${t("หน้าสมาชิก", "Member page")}</button><button data-a="view" data-v="staff" class="${UI.view === "staff" ? "on" : ""}" aria-pressed="${UI.view === "staff"}">${t("หน้าทีมงาน", "Staff page")}</button></div><div class="sw"><button data-a="lang" data-v="th" class="${lang === "th" ? "on" : ""}">TH</button><button data-a="lang" data-v="en" class="${lang === "en" ? "on" : ""}">EN</button></div></header>
  ${LIVE && now !== "ok" ? `<main>${stateCard()}</main>` : off ? `<main>${loginCard()}</main>` : staff ? `<nav class="tabs">${TB.map(([k, i, l, n]) => `<button data-a="tab" data-v="${k}" class="${UI.tab === k ? "on" : ""}" ${UI.tab === k ? 'aria-current="page"' : ""}>${ic(i)}${l}${n ? `<span class="bdg">${n}</span>` : ""}</button>`).join("")}</nav><main>${V[UI.tab]()}</main>` : `<main>${memberView()}</main>`}`;
  keep.forEach(([i, a, b]) => { const e = document.getElementById(i); if (e) { e.scrollTop = a; e.scrollLeft = b; } });
  const nt = $(".tabs"), on = nt && nt.querySelector(".on");
  if (on) { nt.scrollLeft = tx; const b = on.getBoundingClientRect(), n = nt.getBoundingClientRect(); if (b.left < n.left || b.right > n.right) nt.scrollLeft += b.left - n.left - (n.width - b.width) / 2; }
  if (fk) { const e = document.querySelector(`#app [data-i="${fk}"]`); if (e) { e.focus(); try { e.setSelectionRange(...fs); } catch (x) {} } }
  if (lv && $("#lgf input")) $("#lgf input").value = lv;
  tick();
}
function tick() { const c = $(".cd"); if (!c) return; let s = Math.floor((c.dataset.at - Date.now()) / 1000); if (s < 0) { render(); return; } const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 }; c.querySelectorAll("b").forEach(b => { b.textContent = p2(v[b.dataset.k]); }); }
setInterval(tick, 1000);
const setHash = () => history.replaceState(null, "", UI.view === "staff" ? "#staff-" + UI.tab : "#member");
function readHash() { const m = location.hash.match(/^#staff-(\w+)$/); if (m && V[m[1]] && (m[1] === "leave" || ON[m[1]] !== false)) { UI.view = "staff"; UI.tab = m[1]; } else { UI.view = m ? "staff" : "member"; UI.tab = "board"; } }

/* ---------- lineup as text and picture ---------- */
const lineText = () => `${modeN(UI.mode)} · ${fmtD(B().date)}\n` + B().raids.map(r => `\n【${r.name}】${r.note ? "\n" + r.note : ""}\n` + r.parties.map((p, i) => p.s.some(Boolean) ? `${t("ตี้", "P")} ${i + 1}: ` + p.s.filter(Boolean).map(id => `${p.lead === id ? "★" : ""}${nameOf(id)} (${clsOf(M(id) || {})})`).join(", ") : "").filter(Boolean).join("\n")).join("\n");
const loadImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
// draws the raid tables the way they look on the board, without the buttons
async function lineImage(raids) {
  const F = '"LINE Seed",sans-serif';
  const [logo] = await Promise.all([loadImg("../img/logo.png"), ...[400, 700, 800].map(w => document.fonts.load(w + " 16px " + F, "กA")), document.fonts.ready]);
  const cw = 196, gap = 10, pad = 20, sh = 56, sg = 7, out = 14, hide = S.cfg.noGp;
  const perOf = r => r.parties.length > 8 ? 5 : r.parties.length, ph = 40 + 5 * (sh + sg) + 4;
  const wid = Math.max(640, ...raids.map(r => pad * 2 + perOf(r) * (cw + gap) - gap)), c = document.createElement("canvas"), x = c.getContext("2d");
  const font = f => { x.font = f + " " + F; };
  const lines = r => { font("400 15px"); const o = []; for (const p of (r.note || "").split("\n")) { let l = ""; for (const ch of p) { if (x.measureText(l + ch).width > wid - pad * 2 - 28) { o.push(l); l = ""; } l += ch; } if (l) o.push(l); } return o; };
  const rows = raids.map(r => { const n = lines(r), k = Math.ceil(r.parties.length / perOf(r)); return { r, n, hei: 88 + (n.length ? n.length * 22 + 28 : 0) + k * (ph + gap) - gap + pad }; });
  const hei = rows.reduce((a, b) => a + b.hei + out, -out), k = Math.min(2, 8000 / hei, 8000 / wid);
  c.width = Math.round(wid * k); c.height = Math.round(hei * k); x.scale(k, k); x.fillStyle = "#ffffff"; x.fillRect(0, 0, wid, hei); x.textBaseline = "middle";
  const tx = (v, a, b, f, col, mw) => { font(f); x.fillStyle = col; let q = [...String(v)]; if (mw && x.measureText(q.join("")).width > mw) { while (q.length > 1 && x.measureText(q.join("") + "…").width > mw) q.pop(); q.push("…"); } v = q.join(""); x.fillText(v, a, b); return x.measureText(v).width; };
  const right = (v, b, y, f, col) => { font(f); const w = x.measureText(v).width; tx(v, b - w, y, f, col); return w; };
  const box = (a, b, w, hh, r, fill, line, dash) => { x.beginPath(); x.roundRect(a, b, w, hh, r); if (fill) { x.fillStyle = fill; x.fill(); } if (line) { x.setLineDash(dash || []); x.lineWidth = 1.2; x.strokeStyle = line; x.stroke(); x.setLineDash([]); } };
  const icon = (n, a, b, z, col) => { x.save(); x.translate(a, b); x.scale(z / 24, z / 24); x.lineWidth = 2; x.lineJoin = x.lineCap = "round"; x.strokeStyle = col; x.stroke(new Path2D(PATHS[n])); x.restore(); };
  const pill = (v, a, b) => { font("700 15px"); const w = x.measureText(v).width + 26; box(a, b - 16, w, 32, 16, "#ffffff", "#cfd6e4"); tx(v, a + 13, b + 1, "700 15px", "#1b2540"); return w + 8; };
  let y = 0;
  rows.forEach(({ r, n, hei: rhh }) => {
    x.save(); x.beginPath(); x.roundRect(0, y, wid, rhh, 16); x.clip(); x.fillStyle = "#f4f6fb"; x.fillRect(0, y, wid, rhh); x.fillStyle = r.color; x.fillRect(0, y, wid, 6); x.restore(); box(.6, y + .6, wid - 1.2, rhh - 1.2, 16, null, "#dfe4ef");
    const lw = logo ? 46 * logo.width / logo.height : 0; if (logo) x.drawImage(logo, wid - pad - lw, y + 20, lw, 46);
    const ids = r.parties.flatMap(p => p.s).filter(Boolean), av = hide ? 0 : avgGp(ids), room = wid - pad * 2 - lw - 240;
    tx(modeN(UI.mode) + " · " + fmtD(B().date), pad, y + 29, "400 14px", "#5a6785", wid - pad * 2 - lw - 20);
    let a = pad + tx(r.name, pad, y + 58, "800 25px", r.color, room) + 16; a += pill(ids.length + "/" + r.parties.length * 5, a, y + 57); if (av) pill("Ø " + av.toLocaleString(), a, y + 57);
    let top = y + 88;
    if (n.length) { box(pad, top, wid - pad * 2, n.length * 22 + 16, 10, r.color + "18", r.color + "77", [4, 3]); n.forEach((l, q) => tx(l, pad + 14, top + 19 + q * 22, "400 15px", "#2b3550")); top += n.length * 22 + 28; }
    r.parties.forEach((p, pi) => {
      const per = perOf(r), px = pad + pi % per * (cw + gap), py = top + Math.floor(pi / per) * (ph + gap), got = p.s.filter(Boolean), pa = hide ? 0 : avgGp(got);
      box(px, py, cw, ph, 12, "#f8f9fd", "#dde2ee"); tx(t("ปาร์ตี้", "Party") + " " + (pi + 1), px + 11, py + 21, "700 15px", "#3d4964");
      const w = right(got.length + "/5", px + cw - 11, py + 21, "700 14px", "#5a6785"); if (pa) right("Ø" + (pa / 1000).toFixed(1) + "k", px + cw - 19 - w, py + 21, "400 13px", "#5a6785");
      p.s.forEach((id, si) => {
        const sx = px + 8, sy = py + 38 + si * (sh + sg), sw = cw - 16, m = M(id), ld = si ? "" : pi ? "star" : "crown";
        if (!m) { box(sx, sy, sw, sh, 9, ld ? r.color + "1c" : null, "#c3cadb", [4, 3]); if (ld) icon(ld, sx + 7, sy + sh / 2 - 9, 18, "#c07a0a"); return; }
        const col = CLS[clsOf(m)][1], ix = sx + (ld ? 31 : 13), iw = sx + sw - 8 - ix;
        x.save(); x.beginPath(); x.roundRect(sx, sy, sw, sh, 9); x.clip(); x.fillStyle = "#ffffff"; x.fillRect(sx, sy, sw, sh); x.fillStyle = col + "2e"; x.fillRect(sx, sy, sw, sh); x.fillStyle = col; x.fillRect(sx, sy, 5, sh); x.restore(); box(sx, sy, sw, sh, 9, null, col + "8c");
        if (ld) icon(ld, sx + 10, sy + sh / 2 - 8, 17, "#c07a0a");
        tx(m.name, ix, sy + 20, "700 15px", "#1b2540", iw); const gw = !hide && m.gp ? right(m.gp.toLocaleString(), sx + sw - 8, sy + 40, "700 13px", "#8f4a06") + 6 : 0; tx(clsN(m), ix, sy + 40, "400 12.5px", "#4a5672", iw - gw);
      });
    });
    y += rhh + out;
  });
  return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error("png")), "image/png"));
}
let shot = null; // the picture on show: { u, blob, name }
async function copyShot(p) { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": p })]); return true; } catch (e) { return false; } }

/* ---------- import ---------- */
function parseImport(tx) {
  const guess = s => { const u = s.trim().toLowerCase().replace(/\s*\/\s*/g, " / "); return ALIAS[u] || Object.keys(CLS).find(k => k !== "??" && (k.toLowerCase() === u || CLS[k][0].toLowerCase() === u || (u.length > 3 && CLS[k][0].toLowerCase().split(" / ").includes(u)))); };
  const cells = (l, sp) => { const out = []; let q = false, c = ""; for (const ch of l) { if (ch === '"') q = !q; else if (!q && sp.includes(ch)) { out.push(c.trim()); c = ""; } else c += ch; } out.push(c.trim()); return out; };
  const num = x => { const n = (x || "").replace(/[\s,]/g, "").replace(/\.0+$/, ""); return /^\d+$/.test(n) ? Math.min(+n, 9999999) : null; };
  const rows = tx.replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim()).map(l => cells(l, l.includes("\t") ? "\t" : ",;|")).filter(c => c.some(Boolean));
  // a heading row says which column is which; without one the order is name, class, GP
  const hd = (rows[0] || []).map(x => x.toLowerCase()), col = re => hd.findIndex(x => re.test(x));
  const iN = col(/^(ชื่อ.*|(character|char|player|member|in-?game)?[ _]*name|ign|member|player)$/), iC = col(/^(อาชีพ.*|คลาส.*|class.*|job.*)$/), iG = col(/^(gp.*|gear.*|คะแนน ?gear.*|cp|power|combat power|พลัง.*|ค่าพลัง.*)$/);
  return (iN >= 0 ? rows.slice(1) : rows).map(c => {
    if (iN >= 0) return { name: (c[iN] || "").replace(/^'(?=[=+\-@])/, "").slice(0, 30), cls: (iC >= 0 ? guess(c[iC] || "") : c.filter((_, i) => i !== iN).map(guess).find(Boolean)) || null, gp: iG >= 0 ? num(c[iG]) : null };
    if (c.length > 1 && /^\d{1,3}[.)]?$/.test(c[0]) && num(c[1]) == null) c = c.slice(1); // running number column
    const o = { name: c[0].replace(/^\d+[.)]\s*/, "").replace(/^'(?=[=+\-@])/, "").slice(0, 30), cls: null, gp: null };
    let rest = c.slice(1); const k = rest.findIndex(guess); if (k >= 0) { o.cls = guess(rest[k]); rest = rest.slice(k + 1); }
    o.gp = num(rest.join("")); if (o.gp == null) o.gp = rest.map(num).find(n => n != null) ?? null; // 52,300 split by the comma is joined back
    return o;
  }).filter(o => o.name);
}
// Excel on Thai Windows saves plain "CSV" as windows-874, not UTF-8
async function readText(f) {
  const b = new Uint8Array(await f.arrayBuffer());
  if (b[0] === 0x50 && b[1] === 0x4B) throw new Error("xlsx");
  if (b[0] === 0xFF && b[1] === 0xFE) return new TextDecoder("utf-16le").decode(b);
  try { return new TextDecoder("utf-8", { fatal: true }).decode(b); } catch (x) { return new TextDecoder("windows-874").decode(b); }
}
function setBuddy(m, id) { S.members.forEach(x => { if (x.buddy === m.id || (id && x.buddy === id)) x.buddy = null; }); m.buddy = id || null; if (id) { const b = M(id); if (b) b.buddy = m.id; } }
function removeMember(id) {
  const gone = M(id); if (gone) { S.trash.unshift({ ...gone, buddy: null, gone: Date.now() }); S.trash.length = Math.min(S.trash.length, 200); } picks.delete(id);
  MODES.forEach(k => { bench(S.boards[k].raids, id); hist[k] = null; });
  S.members.forEach(m => { if (m.buddy === id) m.buddy = null; }); S.auction.forEach(a => { a.q = a.q.filter(x => x !== id); });
  S.leaves = S.leaves.filter(l => l.mid !== id); S.polls.forEach(p => { delete p.votes[id]; }); S.members = S.members.filter(m => m.id !== id);
  if (me === id) { me = null; ls.set(MEKEY, ""); }
}
// a member's profile request: text from outside, so only known fields and values get through
function request(m) { let q; try { q = JSON.parse(m.data); } catch (e) { return null; } if (!q || typeof q.name !== "string" || !q.name.trim()) return null;
  const s = (v, n) => typeof v === "string" ? v.trim().slice(0, n) : "", one = (v, o, d) => Object.keys(o).includes(v) ? v : d, r = { name: s(q.name, 30), cls: one(q.cls, CLS, "??"), clsX: s(q.clsX, 24), role: one(q.role, ROLES(), "FLEX"), pref: one(q.pref, PREFS(), "any"), lang: one(q.lang, LANGS(), "th"), eng: !!q.eng, lead: !!q.lead };
  if (q.gp > 0) r.gp = Math.min(9999999, Math.round(+q.gp)); if (q.dc) r.dc = s(q.dc, 40); if (q.line) r.line = s(q.line, 40); return r; }
const reqHtml = m => { const q = request(m); return q ? `<p><span class="pill warn">${m.mid ? t("ขอแก้ข้อมูล", "Profile change") : t("ขอเพิ่มชื่อ", "Wants to join")}</span> ${[h(q.name), h(clsN(q)), q.gp && "GP " + q.gp.toLocaleString(), PREFS()[q.pref], ROLES()[q.role], LANGS()[q.lang], q.lead && t("ยินดีเป็นหัวปาร์ตี้", "happy to lead"), q.dc && "Discord: " + h(q.dc), q.line && "LINE: " + h(q.line)].filter(Boolean).join(" · ")}</p>` : ""; };
const sendMsg = (m, ok) => cloud().send(m).then(() => toast(ok), () => toast(t("ส่งไม่สำเร็จ ลองใหม่อีกครั้ง", "Could not send. Please try again.")));
const saveR = () => { save(); render(); };
const byId = (a, id) => a.find(x => x.id === id);
function leaveDlg(mid, self) {
  const ds = [...new Set(MODES.map(m => nextWar(m)).filter(Boolean).map(w => thDay(w.at)))].sort();
  open(t("แจ้งลา", "Report leave"), `${self ? "" : fld(t("สมาชิก", "Member"), sel("mid", S.members.map(m => [m.id, m.name]), mid))}${fld(t("ลาวันไหน", "Which day"), `<input type="date" name="date" required min="${ymd(new Date())}" value="${ds[0] || ymd(new Date())}">`)}${fld(t("เหตุผล (ไม่ใส่ก็ได้)", "Reason (optional)"), inp("why", "", 'maxlength="80"'))}`, f => {
    const id = self ? mid : f.mid; if (!f.date) return t("เลือกวันก่อน", "Pick a day"); if (!M(id)) return t("เลือกสมาชิกก่อน", "Pick a member"); if (S.leaves.some(l => l.mid === id && l.date === f.date)) return t("แจ้งลาวันนี้ไว้แล้ว", "Already reported for this day");
    S.leaves.push({ id: uid(), mid: id, date: f.date, why: f.why.trim(), at: Date.now() }); log(`${t("แจ้งลา", "reported leave")} ${f.date}${self ? "" : " · " + nameOf(id)}`, self ? nameOf(id) : null); saveR(); toast(t("แจ้งลาแล้ว", "Leave reported"));
  }, t("แจ้งลา", "Report"));
}
function download(name, href) { const a = document.createElement("a"); a.href = href; a.download = name; a.click(); }

/* ---------- actions ---------- */
const A = {
  close, view(d) { UI.view = d.v; UI.sel = null; UI.pstep = 0; setHash(); render(); scrollTo(0, 0); }, tab(d) { UI.tab = d.v; UI.sel = UI.psel = null; UI.pstep = 0; setHash(); render(); }, lang(d) { lang = d.v; ls.set(LKEY, lang); render(); },
  mode(d) { UI.mode = d.v; UI.sel = UI.psel = UI.stamp = null; UI.pstep = 0; if (UI.tool === "stamp") UI.tool = "select"; render(); }, mmode(d) { UI.mmode = d.v; UI.pstep = 0; render(); }, acat(d) { UI.acat = d.v; render(); },
  undo() { UI.sel = null; timeTravel(UI.mode, "u", "r", () => B().raids, v => { B().raids = v; }); }, redo() { UI.sel = null; timeTravel(UI.mode, "r", "u", () => B().raids, v => { B().raids = v; }); },
  mem(d, el) { const id = d.m; if (UI.sel && UI.sel !== id && d.drop) { const s = UI.sel; UI.sel = null; dropOn(s, d.drop); } else { UI.sel = UI.sel === id ? null : id; render(); } },
  slot(d) { if (UI.sel) { const s = UI.sel; UI.sel = null; dropOn(s, d.drop); return; }
    const pl = placedSet(B().raids), aw = awayOn(B().date), l = active().filter(m => !pl.has(m.id)).sort(bySort(S.cfg.psort || "gp"));
    open(t("เลือกคนลงช่องนี้", "Choose a member"), l.length ? `<div class="opts">${l.map(m => `<button type="button" class="opt" data-a="pickFor" data-m="${m.id}" data-drop="${d.drop}"><span>${h(m.name)}</span><small>${clsN(m)}${aw.has(m.id) ? " · " + t("ลา", "Away") : ""}</small></button>`).join("")}</div>` : `<p class="empty">${t("วางครบทุกคนแล้ว", "Everyone is placed")}</p>`); },
  pickFor(d) { close(); dropOn(d.m, d.drop); }, unsel() { UI.sel = null; render(); },
  outx(d) { if (UI.sel === d.m) UI.sel = null; dropOn(d.m, "pool"); },
  benchSel() { const s = UI.sel; UI.sel = null; dropOn(s, "pool"); },
  lead() { const s = UI.sel; UI.sel = null; commit(r => { const f = find(r, s), p = at(r, f); [p.s[0], p.s[f.s]] = [p.s[f.s], p.s[0]]; }, t(`ตั้ง ${nameOf(s)} เป็นหัวหน้าตี้`, `made ${nameOf(s)} party leader`)); },
  clear() { ask(t("ล้างคนออกจากทัพนี้ทั้งหมด? กดย้อนกลับได้", "Take everyone off this board? You can undo."), () => commit(r => r.forEach(x => x.parties.forEach(p => { p.s = newParty().s; p.lead = null; })), t("ล้างทัพ", "cleared the board"))); },
  autofill() { commit(r => {
    const aw = awayOn(B().date), pl = placedSet(r), free = active().filter(m => !pl.has(m.id) && !aw.has(m.id)).sort((a, b) => b.gp - a.gp), ps = r.flatMap(x => x.parties);
    const take = fn => { const i = free.findIndex(fn); return i < 0 ? null : free.splice(i, 1)[0]; };
    const put = (p, m, last) => { p.s[last ? p.s.lastIndexOf(null) : p.s.indexOf(null)] = m.id; if (m.buddy && p.s.includes(null)) { const b = take(x => x.id === m.buddy); if (b) p.s[p.s.indexOf(null)] = b.id; } };
    ps.forEach(p => { if (p.s.includes(null) && !p.s.some(i => HEAL.includes((M(i) || {}).cls))) { const m = take(x => HEAL.includes(x.cls)); if (m) put(p, m, true); } }); // healers go to the back, not the leader slot
    ps.forEach(p => { while (p.s.includes(null) && free.length) put(p, free.shift()); });
  }, t("จัดทัพอัตโนมัติ", "auto-filled")); toast(ON.leave ? t("เติมช่องว่างแล้ว ข้ามคนที่ลา", "Filled empty slots, skipping members on leave") : t("เติมช่องว่างแล้ว", "Filled empty slots")); },
  raidAdd() { commit(r => r.push(newRaid(`Raid ${r.length + 1}`, 8, COLORS[r.length % COLORS.length])), t("เพิ่มทัพ", "added a raid")); },
  raidEdit(d) { const r = B().raids[d.r]; setTimeout(() => { const e = d.f && dlg.querySelector(`[name=${d.f}]`); if (e) e.focus(); }); open(t("ตั้งค่าทัพ", "Edit raid"), `${fld(t("ชื่อทัพ", "Name"), inp("name", r.name, 'maxlength="30" required'))}${fld(t("จำนวนปาร์ตี้", "Parties"), sel("n", Array.from({ length: Math.max(maxPt(), r.parties.length) }, (_, i) => [String(i + 1), String(i + 1)]), String(r.parties.length)))}${fld(t("กลยุทธ์", "Strategy"), `<textarea name="note" rows="3" maxlength="300">${h(r.note)}</textarea>`)}${fld(t("สี", "Colour"), sel("color", COLORS.map((c, i) => [c, [t("ทอง", "Gold"), t("แดง", "Red"), t("น้ำเงิน", "Blue"), t("เขียว", "Green"), t("ม่วง", "Purple"), t("กรมท่า", "Navy"), t("ชมพู", "Pink")][i]]), r.color))}<button type="button" class="btn red" data-a="raidDel" data-r="${d.r}">${t("ลบทัพนี้", "Delete raid")}</button>`, f => { if (!f.name.trim()) return t("ใส่ชื่อทัพก่อน", "Enter a name");
      commit(rs => { const x = rs[d.r], n = +f.n; x.name = f.name.trim(); x.note = f.note.trim(); x.color = f.color; while (x.parties.length < n) x.parties.push(newParty()); x.parties.length = n; }, t("แก้ทัพ ", "edited raid ") + f.name); }); },
  fold(d) { folded.has(d.id) ? folded.delete(d.id) : folded.add(d.id); render(); },
  raidUp(d) { const i = +d.r; commit(r => r.splice(i - 1, 0, r.splice(i, 1)[0]), t("เลื่อนทัพ", "moved a raid")); }, raidDown(d) { A.raidUp({ r: +d.r + 1 }); },
  raidImg(d) { A.img({ r: d.r }); },
  raidDel(d) { close(); commit(r => r.splice(d.r, 1), t("ลบทัพ", "deleted a raid")); toast(t("ลบแล้ว กดย้อนกลับได้", "Deleted. You can undo.")); },
  publish() { const b = B(); S.pub[UI.mode] = { at: Date.now(), date: b.date, raids: clone(b.raids), plan: clone(b.plan) }; S.hist.unshift({ id: uid(), at: Date.now(), mode: UI.mode, date: b.date, raids: clone(b.raids) }); S.hist.length = Math.min(S.hist.length, 20); log(`[${modeN(UI.mode)}] ${ON.plan ? t("เผยแพร่ทัพและแผน", "published lineup and plan") : t("เผยแพร่ทัพ", "published the lineup")}`); saveR(); toast(t("เผยแพร่แล้ว สมาชิกเห็นทันที", "Published")); },
  unpub() { delete S.pub[UI.mode]; log(`[${modeN(UI.mode)}] ${t("ซ่อนทัพ", "unpublished")}`); saveR(); },
  async img(d = {}) {
    const one = d.r != null ? B().raids[d.r] : null; if (!one && !B().raids.length) return toast(t("ยังไม่มีทัพ", "No raids yet"));
    const p = lineImage(one ? [one] : B().raids), cp = copyShot(p); let blob; // the copy starts inside the click, browsers refuse it later
    try { blob = await p; } catch (e) { return toast(t("สร้างรูปไม่สำเร็จ", "Could not make the picture")); }
    if (shot) URL.revokeObjectURL(shot.u); shot = { blob, u: URL.createObjectURL(blob), name: `lightyear-${UI.mode}-${B().date}${one ? "-" + one.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-") : ""}.png` };
    open(one ? h(one.name) : t("รูปทัพ", "Lineup picture"), `<img class="shot" src="${shot.u}" alt="${t("รูปทัพ", "Lineup")}"><p class="mut" id="shotm" role="status"></p><div class="da"><button type="button" class="btn" data-a="shotCopy">${ic("copy")}${t("คัดลอกรูป", "Copy picture")}</button><button type="button" class="btn gold" data-a="shotSave">${ic("down")}${t("ดาวน์โหลด", "Download")}</button></div>`, null, null, true);
    const ok = await cp, e = $("#shotm"); if (e) e.textContent = ok ? t("คัดลอกรูปแล้ว กด Ctrl+V วางในแชตได้เลย", "Copied. Press Ctrl+V to paste it in a chat.") : t("กดคัดลอกรูป หรือดาวน์โหลด", "Copy the picture or download it");
  },
  async shotCopy() { const ok = await copyShot(shot.blob), m = ok ? t("คัดลอกรูปแล้ว", "Picture copied") : t("เบราว์เซอร์นี้คัดลอกรูปไม่ได้ ให้ดาวน์โหลดแทน", "This browser can't copy pictures; download it instead"); toast(m); const e = $("#shotm"); if (e) e.textContent = m; },
  shotSave() { download(shot.name, shot.u); toast(t("ดาวน์โหลดแล้ว", "Downloaded")); },
  txt() { open(t("ข้อความทัพ", "Lineup text"), `<textarea id="lt" rows="14" readonly>${h(lineText())}</textarea><div class="da"><button type="button" class="btn gold" data-a="copy">${ic("copy")}${t("คัดลอก", "Copy")}</button></div>`); },
  async copy() { const e = $("#lt"); e.select(); try { await navigator.clipboard.writeText(e.value); toast(t("คัดลอกแล้ว", "Copied")); } catch (x) { toast(document.execCommand("copy") ? t("คัดลอกแล้ว", "Copied") : t("กด Ctrl+C เพื่อคัดลอก", "Press Ctrl+C to copy")); } },
  tpl() { const L = (a, k) => a.filter(x => x.mode === UI.mode).map(x => `<div class="li row"><div style="flex:1 1 150px"><b>${h(x.name || fmtD(x.date))}</b><p class="mut">${fmtT(x.at)}</p></div><button type="button" class="btn" data-a="tplUse" data-k="${k}" data-id="${x.id}">${t("ใช้", "Use")}</button>${k === "tpl" ? `<button type="button" class="ib" data-a="tplDel" data-id="${x.id}" aria-label="${t("ลบ", "Delete")}">${ic("del")}</button>` : ""}</div>`).join("") || `<p class="empty">-</p>`;
    open(t("เทมเพลตและทัพเก่า", "Templates & past lineups"), `${fld(t("บันทึกทัพตอนนี้เป็นเทมเพลต ชื่อ", "Save current lineup as"), inp("name", "", 'maxlength="30"'))}<h3>${t("เทมเพลต", "Templates")}</h3>${L(S.tpl, "tpl")}<h3 style="margin-top:14px">${t("เผยแพร่ครั้งก่อน", "Past publishes")}</h3>${L(S.hist, "hist")}`, f => { if (!f.name.trim()) return t("ใส่ชื่อเทมเพลตก่อน", "Enter a name"); S.tpl.unshift({ id: uid(), at: Date.now(), mode: UI.mode, name: f.name.trim(), raids: clone(B().raids) }); save(); toast(t("บันทึกเทมเพลตแล้ว", "Template saved")); }, t("บันทึกเทมเพลต", "Save template")); },
  tplUse(d) { const x = byId(S[d.k], d.id); close(); commit(() => { B().raids = clone(x.raids); B().raids.forEach(r => r.parties.forEach(p => { p.s = p.s.map(i => M(i) ? i : null); fixLead(p); })); }, t("เรียกทัพเก่ามาใช้", "restored a lineup")); },
  tplDel(d) { S.tpl = S.tpl.filter(x => x.id !== d.id); save(); A.tpl(); },
  /* plan */
  pstep(d) { UI.pstep = +d.i; UI.psel = null; render(); }, tool(d) { UI.tool = d.v; UI.psel = UI.stamp = null; render(); }, stamp(d) { UI.stamp = d.v; UI.tool = "stamp"; render(); },
  pstepAdd() { planPush(); plan().push({ name: t("ขั้นใหม่", "New step"), items: [] }); UI.pstep = plan().length - 1; UI.psel = null; saveR(); },
  pstepEdit() { open(t("แก้ขั้นนี้", "Edit step"), `${fld(t("ชื่อขั้น", "Name"), inp("name", step().name, 'maxlength="24"'))}${plan().length > 1 ? `<button type="button" class="btn red" data-a="pstepDel">${t("ลบขั้นนี้", "Delete step")}</button>` : ""}`, f => { if (!f.name.trim()) return t("ใส่ชื่อก่อน", "Enter a name"); planPush(); step().name = f.name.trim(); saveR(); }); },
  pstepDel() { close(); planPush(); plan().splice(UI.pstep, 1); UI.pstep = 0; UI.psel = null; saveR(); },
  pundo() { UI.psel = null; timeTravel("plan-" + UI.mode, "u", "r", plan, v => { B().plan = v; }); }, predo() { UI.psel = null; timeTravel("plan-" + UI.mode, "r", "u", plan, v => { B().plan = v; }); },
  pcolor(d) { UI.pc = d.v; const i = pItem(); if (i) { planPush(); i.c = d.v; save(); } render(); }, pdel() { planPush(); step().items = step().items.filter(i => i.id !== UI.psel); UI.psel = null; saveR(); }, mapReset() { delete S.maps[UI.mode]; saveR(); },
  /* roster */
  memEdit(d) { let m = d.id ? M(d.id) : null; const self = d.self; let next = false;
    open(m ? t("แก้ข้อมูลสมาชิก", "Edit member") : t("เพิ่มสมาชิก", "Add member"), `${fld(t("ชื่อในเกม", "In-game name") + " *", inp("name", m ? m.name : "", 'maxlength="30" required'))}${clsPick(m)}
      ${grp(t("สนามที่อยากลง", "Preferred field"), chips("pref", PREFS(), m ? prefOf(m) : "any"))}${grp(t("สไตล์การเล่น", "Play style"), chips("role", ROLES(), m ? m.role : "FLEX"))}${grp(t("ภาษาหลัก", "Main language"), chips("lang", LANGS(), m && m.lang || "th"))}
      ${fld(t("คะแนน Gear (GP) · ไม่บังคับ", "Gear Score (GP) · optional"), `<input type="number" name="gp" min="0" max="9999999" inputmode="numeric" placeholder="${t("เช่น 45000", "e.g. 45000")}" value="${m && m.gp || ""}">`)}
      <label class="ck"><input type="checkbox" name="eng" ${m ? m.eng ? "checked" : "" : ""}>${t("ฟังภาษาอังกฤษเข้าใจ", "Understands spoken English")}</label><label class="ck"><input type="checkbox" name="lead" ${m && m.lead ? "checked" : ""}>${t("ยินดีเป็นหัวปาร์ตี้", "Happy to lead a party")} <span class="crown">${ic("crown")}</span></label>
      <div class="two" style="margin-top:8px">${fld("Discord", inp("dc", m && m.dc, 'maxlength="40"'))}${fld("LINE ID", inp("line", m && m.line, 'maxlength="40"'))}</div>
      ${self ? "" : `${fld(t("คู่หู (อยู่ตี้เดียวกัน)", "Buddy (same party)"), sel("buddy", [["", t("ไม่มี", "None")], ...S.members.filter(x => !m || x.id !== m.id).sort(bySort("name")).map(x => [x.id, x.name])], m && m.buddy || ""))}${fld(t("หมายเหตุ", "Note"), `<textarea name="note" rows="2" maxlength="200">${h(m && m.note)}</textarea>`)}<label class="ck"><input type="checkbox" name="act" ${m && m.off ? "" : "checked"}>${t("สมาชิก Active (ถ้าไม่ติ๊ก จะไม่อยู่ในรายการจัดทัพ)", "Active member (untick to leave them out of lineups)")}</label>`}
      ${m && !self ? `<button type="button" class="btn red" data-a="memDel" data-id="${m.id}">${t("ลบสมาชิก", "Remove member")}</button>` : ""}`, f => {
      const again = next; next = false;
      const n = f.name.trim(), cx = (f.clsX || "").trim(); if (!n) return t("ใส่ชื่อก่อน", "Enter a name"); if (S.members.some(x => x.id !== d.id && x.name.toLowerCase() === n.toLowerCase())) return t("มีชื่อนี้อยู่แล้ว", "That name already exists");
      if (d.id && !self) { m = M(d.id); if (!m) return t("สมาชิกคนนี้ถูกลบไปแล้ว", "This member has been removed"); } // the list may have been refreshed while this was open
      if (!m && !f.cls && !cx) { dlg.querySelector(".cp").open = true; return t("เลือกอาชีพก่อน", "Choose a class"); }
      if (LIVE && (self || d.reg)) { const q = { name: n, cls: f.cls || "??", clsX: f.cls ? "" : cx, role: f.role, pref: f.pref, lang: f.lang, eng: !!f.eng, lead: !!f.lead }; if (+f.gp > 0) q.gp = Math.round(+f.gp); if (f.dc.trim()) q.dc = f.dc.trim(); if (f.line.trim()) q.line = f.line.trim(); sendMsg({ mid: m ? m.id : "", data: JSON.stringify(q) }, t("ส่งให้ทีมงานแล้ว ข้อมูลจะเปลี่ยนเมื่อทีมงานกดรับ", "Sent. It changes once the staff accept it.")); return; }
      const x = m || { id: uid(), buddy: null }; Object.assign(x, { name: n, cls: f.cls || "??", clsX: f.cls ? "" : cx, role: f.role, pref: f.pref, lang: f.lang, gp: Math.max(0, Math.min(9999999, Math.round(+f.gp || 0))), eng: !!f.eng, lead: !!f.lead, dc: f.dc.trim(), line: f.line.trim() }); if (!m) S.members.push(x);
      if (!self) { setBuddy(x, f.buddy); x.note = f.note.trim(); x.off = !f.act; if (x.off) MODES.forEach(k => bench(S.boards[k].raids, x.id)); }
      if (d.reg) { me = x.id; ls.set(MEKEY, me); } log((m ? t("แก้ข้อมูล ", "edited ") : t("เพิ่มสมาชิก ", "added ")) + n, self || d.reg ? n : null); saveR();
      if (again) { A.memEdit({}); toast(t(`เพิ่ม ${n} แล้ว`, `Added ${n}`)); return false; } toast(t("บันทึกแล้ว", "Saved")); });
    if (!m && !self && !d.reg) { dlg.querySelector(".da .gold").insertAdjacentHTML("beforebegin", `<button type="button" class="btn nx">${ic("plus")}${t("บันทึกแล้วเพิ่มคนต่อไป", "Save and add another")}</button>`); dlg.querySelector(".nx").onclick = () => { next = true; const fm = dlg.querySelector("form"); fm.requestSubmit(); if (!fm.checkValidity()) next = false; }; }
    dlg.scrollTop = 0; if (!m) dlg.querySelector("[name=name]").focus(); },
  memDel(d) { const n = nameOf(d.id); ask(ON.auction ? t(`ลบ ${n} ออกจากรายชื่อ? จะหายจากทัพและคิวประมูลด้วย`, `Remove ${n}? They also leave every lineup and queue.`) : t(`ลบ ${n} ออกจากรายชื่อ? จะหายจากทัพด้วย แต่กู้ชื่อคืนจากถังขยะได้`, `Remove ${n}? They leave every lineup, but can be restored from the trash.`), () => { removeMember(d.id); log(t("ลบสมาชิก ", "removed ") + n); saveR(); }, t("ลบ", "Remove")); },
  stats() { S.cfg.noStats = !S.cfg.noStats; saveR(); }, gpShow() { S.cfg.noGp = !S.cfg.noGp; saveR(); }, flt() { UI.flt = !UI.flt; if (!UI.flt) UI.fc = UI.fr = ""; render(); }, lkind(d) { UI.lk = d.v; render(); },
  clsF(d) { UI.rc = UI.rc === d.v ? "" : d.v; render(); }, sort(d) { if (UI.sort === d.v) UI.dir = -UI.dir; else { UI.sort = d.v; UI.dir = d.v === "gp" ? -1 : 1; } render(); },
  unpick() { picks.clear(); $("#rows").innerHTML = rosterRows(); },
  bulkDel() { const l = [...picks]; ask(t(`ย้าย ${l.length} คนไปถังขยะ? จะหายจากทัพด้วย แต่กู้ชื่อคืนได้`, `Move ${l.length} to the trash? They leave every lineup, but can be restored.`), () => { const n = l.map(nameOf); l.forEach(removeMember); log(t(`ย้าย ${n.length} คนไปถังขยะ`, `moved ${n.length} to the trash`), null, n); saveR(); }, t("ย้าย", "Move")); },
  trash() { open(t("ถังขยะ", "Trash"), S.trash.length ? `${S.trash.map(m => `<div class="li row"><div style="flex:1 1 150px"><b>${h(m.name)}</b><p class="mut">${clsN(m)} · ${fmtT(m.gone)}</p></div><button type="button" class="btn" data-a="restoreM" data-id="${m.id}">${t("กู้คืน", "Restore")}</button></div>`).join("")}<div class="da"><button type="button" class="btn red" data-a="trashClear">${t("ล้างถังขยะ", "Empty trash")}</button></div>` : `<p class="empty">${t("ถังขยะว่าง", "Trash is empty")}</p>`); },
  restoreM(d) { const m = byId(S.trash, d.id); if (S.members.some(x => x.name.toLowerCase() === m.name.toLowerCase())) { toast(t("มีชื่อนี้อยู่แล้ว", "That name already exists")); return; } S.trash = S.trash.filter(x => x !== m); const { gone, ...x } = m; S.members.push(x); log(t("กู้คืน ", "restored ") + m.name); saveR(); A.trash(); },
  trashClear() { ask(t(`ลบ ${S.trash.length} คนในถังขยะถาวร? กู้คืนไม่ได้`, `Permanently delete ${S.trash.length} from the trash? This can't be undone.`), () => { S.trash = []; saveR(); }, t("ลบถาวร", "Delete forever")); },
  csvOut() { const q = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`, u = URL.createObjectURL(new Blob(["\ufeff" + [["ชื่อ", "อาชีพ", "GP", "สไตล์", "สนาม"], ...S.members.map(m => [m.name, m.cls === "??" ? "" : clsN(m), m.gp || "", ROLES()[m.role] || "", PREFS()[prefOf(m)]])].map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" })); download("lightyear-members.csv", u); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  import() { open(t("นำเข้าหลายคน", "Import members"), `<p class="mut hd">${t("วางจาก Excel หรือพิมพ์บรรทัดละคน: ชื่อ, อาชีพ, GP ถ้าชื่อซ้ำจะอัปเดตข้อมูลให้", "Paste from Excel or one per line: name, class, GP. Existing names are updated.")}</p>${fld(t("รายชื่อ", "List"), `<textarea name="tx" rows="9" placeholder="Mochi, High Priest, 52300"></textarea>`)}<label class="btn">${t("เลือกไฟล์ CSV", "Choose CSV file")}<input type="file" accept=".csv,.txt,.tsv" data-c="csv" hidden></label>`, f => {
      const l = parseImport(f.tx); if (!l.length) return t("ยังไม่มีรายชื่อ", "Nothing to import"); const low = new Set(l.map(x => x.name.toLowerCase())); let add = 0, up = 0; const gone = S.members.filter(m => !low.has(m.name.toLowerCase())).map(m => m.name);
      l.forEach(o => { const m = S.members.find(x => x.name.toLowerCase() === o.name.toLowerCase()); if (m) { if (o.cls && !(o.cls === "AL" && ["AW", "AA", "AR"].includes(m.cls))) m.cls = o.cls; if (o.gp != null) m.gp = o.gp; up++; } else { S.members.push({ id: uid(), name: o.name, cls: o.cls || "??", gp: o.gp || 0, role: HEAL.includes(o.cls) ? "SUP" : "FLEX", buddy: null }); add++; } });
      const bad = l.filter(o => !o.cls && clsOf(S.members.find(m => m.name.toLowerCase() === o.name.toLowerCase())) === "??").map(o => o.name);
      log(t(`นำเข้า เพิ่ม ${add} อัปเดต ${up}`, `imported: ${add} new, ${up} updated`), null, l.map(o => o.name)); saveR();
      open(t("นำเข้าแล้ว", "Imported"), `<p>${t(`เพิ่ม ${add} คน อัปเดต ${up} คน`, `${add} added, ${up} updated`)}</p>${bad.length ? `<p style="margin-top:10px"><b>${t(`ยังไม่รู้อาชีพ ${bad.length} คน กดแก้ไขในหน้าสมาชิกได้`, `Class not recognised for ${bad.length}. Edit them in Members`)}</b></p><p class="mut">${bad.map(h).join(", ")}</p>` : ""}${gone.length ? `<p style="margin-top:10px"><b>${t(`ไม่อยู่ในรายชื่อที่วาง ${gone.length} คน (ยังไม่ได้ลบ)`, `${gone.length} not in your list (kept)`)}</b></p><p class="mut">${gone.map(h).join(", ")}</p>` : ""}`); return false; }, t("นำเข้า", "Import")); },
  /* leave + messages */
  leaveMe() { leaveDlg(me, true); }, leaveAdd() { leaveDlg("", false); },
  leaveDel(d) { const l = byId(S.leaves, d.id); if (!l) return; S.leaves = S.leaves.filter(x => x !== l); log(`${t("ยกเลิกลา", "cancelled leave")} ${l.date}${d.self ? "" : " · " + nameOf(l.mid)}`, d.self ? nameOf(l.mid) : null); saveR(); },
  msgAdd() { open(t("ส่งข้อความถึงทีมงาน", "Message the staff"), fld(t("ข้อความ", "Message"), `<textarea name="tx" rows="4" maxlength="300"></textarea>`), f => { if (!f.tx.trim()) return t("พิมพ์ข้อความก่อน", "Type a message"); if (LIVE) { sendMsg({ mid: me, text: f.tx.trim() }, t("ส่งแล้ว", "Sent")); return; } S.msgs.unshift({ id: uid(), mid: me, text: f.tx.trim(), at: Date.now(), done: false }); saveR(); toast(t("ส่งแล้ว", "Sent")); }, t("ส่ง", "Send")); },
  reload() { location.reload(); }, google() { if (cloud()) signIn(cloud().google); }, logout() { cloud().logout(); },
  msgUse(d) { const q = request(byId(S.msgs, d.id)), g = byId(S.msgs, d.id); if (!q) return; const m = g.mid ? M(g.mid) : null; if (g.mid && !m) return toast(t("สมาชิกคนนี้ถูกลบไปแล้ว", "This member has been removed")); if (S.members.some(x => x !== m && x.name.toLowerCase() === q.name.toLowerCase())) return toast(t("มีชื่อนี้อยู่แล้ว", "That name already exists")); if (m) Object.assign(m, q); else S.members.push({ id: uid(), buddy: null, gp: 0, ...q }); log((m ? t("รับข้อมูลใหม่ของ ", "accepted new details for ") : t("เพิ่มสมาชิก ", "added ")) + q.name, null, [q.name]); cloud().done(g.id); saveR(); toast(t("บันทึกแล้ว", "Saved")); },
  msgDone(d) { if (LIVE) { cloud().done(d.id); return; } byId(S.msgs, d.id).done = true; saveR(); }, msgDel(d) { if (LIVE) { cloud().drop(d.id); return; } S.msgs = S.msgs.filter(m => m.id !== d.id); saveR(); },
  /* news + polls */
  newsEdit(d) { let n = d.id ? byId(S.news, d.id) : null; open(n ? t("แก้ข่าว", "Edit news") : t("เขียนข่าว", "Write news"), `${fld(t("หัวข้อ", "Title"), inp("title", n ? n.title : "", 'maxlength="60" required'))}${fld(t("เนื้อหา", "Text"), `<textarea name="body" rows="4" maxlength="600">${h(n ? n.body : "")}</textarea>`)}<label class="ck"><input type="checkbox" name="pin" ${n && n.pin ? "checked" : ""}>${t("ปักหมุดไว้บนสุด", "Pin to the top")}</label>`, f => { if (!f.title.trim()) return t("ใส่หัวข้อก่อน", "Enter a title"); n = d.id ? byId(S.news, d.id) : null; const x = n || { id: uid(), at: Date.now() }; if (f.pin) S.news.forEach(y => { y.pin = false; }); Object.assign(x, { title: f.title.trim(), body: f.body.trim(), pin: !!f.pin }); if (!n) S.news.push(x); log(t("ข่าว: ", "news: ") + x.title); saveR(); }, n ? null : t("โพสต์", "Post")); },
  newsDel(d) { ask(t("ลบข่าวนี้?", "Delete this news?"), () => { S.news = S.news.filter(n => n.id !== d.id); saveR(); }, t("ลบ", "Delete")); },
  pollAdd() { const g = (i, n, m, o) => `<div class="li hd">${fld(t("หมวด", "Section") + " " + i, inp("n" + i, n, 'maxlength="30"'))}${fld(t("เลือกได้กี่ข้อ", "Max picks"), `<input type="number" name="m${i}" min="1" max="20" value="${m}">`)}${fld(t("ตัวเลือก บรรทัดละข้อ", "Options, one per line"), `<textarea name="o${i}" rows="4">${o}</textarea>`)}</div>`;
    open(t("สร้างโหวต", "New poll"), `${fld(t("คำถาม", "Question"), inp("title", "", 'maxlength="60" required'))}${g(1, "Mini", 2, "Eclipse\nDragon Fly\nAngeling\nChoco")}${g(2, "MVP", 3, "Baphomet\nOsiris\nMaya\nEddga\nOrc Hero\nPhreeoni\nPharaoh\nMistress")}<p class="mut">${t("ถ้าใช้หมวดเดียว ลบตัวเลือกในหมวด 2 ให้ว่าง", "For one section only, clear the options in section 2")}</p>`, f => {
      const gs = [1, 2].map(i => { const opts = [...new Set(f["o" + i].split("\n").map(s => s.trim().slice(0, 40)).filter(Boolean))].slice(0, 30); return { name: f["n" + i].trim() || t("ตัวเลือก", "Options"), max: Math.max(1, Math.min(+f["m" + i] || 1, opts.length)), opts }; }).filter(x => x.opts.length);
      if (!f.title.trim()) return t("ใส่คำถามก่อน", "Enter a question"); if (!gs.some(x => x.opts.length > 1)) return t("ใส่ตัวเลือกอย่างน้อย 2 ข้อ", "Add at least 2 options"); S.polls.unshift({ id: uid(), title: f.title.trim(), open: true, at: Date.now(), groups: gs, votes: {} }); log(t("สร้างโหวต: ", "new poll: ") + f.title); saveR(); }, t("สร้าง", "Create")); },
  pollTog(d) { const p = byId(S.polls, d.id); p.open = !p.open; saveR(); }, pollDel(d) { ask(t("ลบโหวตนี้และผลทั้งหมด?", "Delete this poll and its results?"), () => { S.polls = S.polls.filter(p => p.id !== d.id); saveR(); }, t("ลบ", "Delete")); },
  pick(d) { if (!needMe()) return; const p = byId(S.polls, d.id), v = draft[p.id] = draft[p.id] || clone(p.votes[me] || p.groups.map(() => [])), g = v[d.g], o = +d.o, i = g.indexOf(o), mx = p.groups[d.g].max; if (i >= 0) g.splice(i, 1); else if (g.length < mx) g.push(o); else if (mx === 1) v[d.g] = [o]; else toast(t(`เลือกได้ ${mx} ข้อ เอาออกก่อน 1 ข้อ`, `Pick up to ${mx}. Remove one first.`)); render(); },
  vote(d) { if (!needMe()) return; const p = byId(S.polls, d.id), v = draft[p.id]; if (!v || !v.some(g => g.length)) { toast(t("เลือกอย่างน้อย 1 ข้อ", "Pick at least one")); return; } if (LIVE) { cloud().vote(p.id, me, v).then(() => { delete draft[p.id]; render(); toast(t("บันทึกโหวตแล้ว", "Vote saved")); }, () => toast(t("บันทึกโหวตไม่สำเร็จ ลองใหม่", "Could not save the vote. Try again."))); return; } p.votes[me] = v; delete draft[p.id]; log(t("โหวต: ", "voted: ") + p.title, nameOf(me)); saveR(); toast(t("บันทึกโหวตแล้ว", "Vote saved")); },
  /* auction */
  auJoin(d) { if (!needMe()) return; const a = byId(S.auction, d.id), i = a.q.indexOf(me); if (i >= 0) a.q.splice(i, 1); else { if (S.auction.filter(x => x.q.includes(me)).length >= QMAX) { toast(t(`ต่อได้ ${QMAX} คิว ออกจากคิวอื่นก่อน`, `Limit is ${QMAX} queues. Leave one first.`)); return; } a.q.push(me); } log((i >= 0 ? t("ออกจากคิว ", "left queue ") : t("ต่อคิว ", "joined queue ")) + a.name, nameOf(me)); saveR(); },
  auGot(d) { const a = byId(S.auction, d.id), m = a.q.shift(); a.last = { mid: m, at: Date.now() }; S.aulog.unshift({ name: a.name, mid: m, at: Date.now() }); S.aulog.length = Math.min(S.aulog.length, 100); log(`${nameOf(m)} ${t("ได้", "got")} ${a.name}`); saveR(); toast(t(`${nameOf(m)} ได้ของแล้ว`, `${nameOf(m)} got it`)); },
  auSkip(d) { const a = byId(S.auction, d.id); if (a.q.length > 1) { a.q.splice(1, 0, a.q.shift()); log(t("ข้ามคิว ", "skipped in ") + a.name); saveR(); } else toast(t("มีคิวเดียว ข้ามไม่ได้", "Only one in the queue")); },
  auEdit(d) { const a = d.id ? byId(S.auction, d.id) : null; open(a ? t("แก้ไอเทม", "Edit item") : t("เพิ่มไอเทม", "Add item"), `${fld(t("ชื่อไอเทม", "Item name"), inp("name", a ? a.name : "", 'maxlength="50" required'))}${fld(t("หมวด", "Category"), sel("cat", Object.entries(CATS()), a ? a.cat : "card"))}${a ? `<button type="button" class="btn red" data-a="auDel" data-id="${a.id}">${t("ลบไอเทม", "Delete item")}</button>` : ""}`, f => { if (!f.name.trim()) return t("ใส่ชื่อก่อน", "Enter a name"); if (a) Object.assign(a, { name: f.name.trim(), cat: f.cat }); else S.auction.push({ id: uid(), name: f.name.trim(), cat: f.cat, q: [], last: null }); saveR(); }); },
  auDel(d) { ask(t("ลบไอเทมนี้พร้อมคิวทั้งหมด?", "Delete this item and its queue?"), () => { S.auction = S.auction.filter(a => a.id !== d.id); saveR(); }, t("ลบ", "Delete")); },
  /* events */
  evEdit(d) { const e = d.id ? byId(S.events, d.id) : null; open(e ? t("แก้กิจกรรม", "Edit event") : t("เพิ่มกิจกรรม", "Add event"), `${fld(t("ชื่อ", "Name"), inp("th", e ? e.th : "", 'maxlength="50" required'))}${fld(t("ชื่อภาษาอังกฤษ (ไม่ใส่ก็ได้)", "English name (optional)"), inp("en", e ? e.en : "", 'maxlength="50"'))}${fld(t("วัน", "Day"), sel("day", [1, 2, 3, 4, 5, 6, 0].map(i => [String(i), DAYS()[i]]), e ? String(e.day) : "1"))}<div class="two">${fld(t("เริ่ม", "Start"), `<input type="time" name="s" required value="${e ? e.s : "20:00"}">`)}${fld(t("จบ", "End"), `<input type="time" name="e" required value="${e ? e.e : "21:00"}">`)}</div>${fld(t("ประเภท", "Type"), sel("k", [["guild", t("กิลด์นัด", "Guild")], ["game", t("กิจกรรมเกม", "Game")], ...MODES.map(m => ["war:" + m, t("วอร์ ", "War: ") + modeN(m)])], e ? (e.kind === "war" ? "war:" + e.mode : e.kind) : "guild"))}<label class="ck"><input type="checkbox" name="off" ${e && e.off ? "checked" : ""}>${t("ซ่อนจากหน้าสมาชิก", "Hide from members")}</label>${e ? `<button type="button" class="btn red" data-a="evDel" data-id="${e.id}">${t("ลบกิจกรรม", "Delete event")}</button>` : ""}`, f => {
      if (!f.th.trim() || !f.s || !f.e) return t("กรอกชื่อและเวลาให้ครบ", "Fill in name and times"); const [kind, mode] = f.k.split(":"), x = e || { id: uid() }; Object.assign(x, { th: f.th.trim(), en: f.en.trim(), day: +f.day, s: f.s, e: f.e, kind, mode: mode || null, off: !!f.off }); if (!e) S.events.push(x); log(t("กิจกรรม: ", "event: ") + x.th); saveR(); }); },
  evDel(d) { close(); S.events = S.events.filter(e => e.id !== d.id); saveR(); },
  /* member */
  iam(d) { me = d.id; ls.set(MEKEY, me); UI.mq = ""; Object.keys(draft).forEach(k => delete draft[k]); render(); }, whoami() { me = null; ls.set(MEKEY, ""); Object.keys(draft).forEach(k => delete draft[k]); render(); }, register() { A.memEdit({ reg: 1 }); }, go(d) { document.getElementById(d.v).scrollIntoView({ behavior: "smooth" }); },
  /* data */
  backup() { open(t("สำรองข้อมูล", "Back up"), `<p class="hd">${t("บันทึกข้อมูลทั้งหมดเป็นไฟล์ หรือเปิดไฟล์ที่เคยบันทึก", "Save everything to a file, or open a saved one")}</p><div class="row"><button type="button" class="btn gold" data-a="export">${t("บันทึกเป็นไฟล์", "Save to file")}</button><label class="btn">${t("เปิดไฟล์สำรอง", "Open a backup")}<input type="file" accept=".json" data-c="restore" hidden></label></div>`); },
  export() { const u = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" })); download("lightyear-guild-board.json", u); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  reset() { ask(t("ทิ้งข้อมูลตอนนี้แล้วกลับไปใช้ข้อมูลตัวอย่าง?", "Discard current data and load the sample?"), () => fresh(seed())); },
  empty() { ask(ON.events ? t("ลบสมาชิก ทัพ ข่าว โหวต และข้อความทั้งหมด? ตารางกิจกรรมยังอยู่", "Clear members, lineups, news, polls and messages? Events stay.") : t("ลบสมาชิก ทัพ ข่าว โหวต และข้อความทั้งหมด?", "Clear members, lineups, news, polls and messages?"), () => { fresh(blank()); }, t("เริ่มแบบว่าง", "Start empty")); }
};
function fresh(s) { picks.clear(); S = upgrade(s); me = null; ls.set(MEKEY, ""); Object.keys(hist).forEach(k => delete hist[k]); Object.keys(draft).forEach(k => delete draft[k]); UI.sel = UI.psel = null; UI.pstep = 0; saveR(); }
function needMe() { if (M(me)) return true; toast(t("เลือกชื่อของคุณด้านบนก่อน", "Pick your name at the top first")); scrollTo({ top: 0, behavior: "smooth" }); return false; }
function dropOn(mid, drop) {
  if (drop === "pool") { if (find(B().raids, mid)) commit(r => bench(r, mid), t("เอาออก ", "took out ") + nameOf(mid)); else render(); return; }
  const [r, p, s] = drop.split(",").map(Number); if (at(B().raids, { r, p }).s[s] === mid) { render(); return; }
  commit(x => place(x, mid, { r, p, s }), `${t("วาง", "placed")} ${nameOf(mid)} ${t("ที่", "in")} ${B().raids[r].name} · ${t("ปาร์ตี้", "party")} ${p + 1}`);
}

/* ---------- events ---------- */
// whole-roster actions belong to the staff page; on the live site the same rule must also be in the Firestore rules
const STAFF_ONLY = new Set(["import", "csvOut", "backup", "export", "empty", "reset", "trash", "restoreM", "bulkDel", "memDel"]);
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && STAFF_ONLY.has(b.dataset.a) && (UI.view !== "staff" || LIVE && !role)) return; if (b && A[b.dataset.a]) { const m = b.closest(".mn"); if (m) m.open = false; A[b.dataset.a](b.dataset, b); } });
const shutMenus = x => document.querySelectorAll(".mn[open]").forEach(m => { if (!x || !m.contains(x)) m.open = false; });
document.addEventListener("pointerdown", e => shutMenus(e.target));
document.addEventListener("keydown", e => { const m = e.key === "Escape" && document.querySelector(".mn[open]"); if (m) { m.open = false; m.querySelector("summary").focus(); e.stopImmediatePropagation(); } });
document.addEventListener("input", e => { const k = e.target.dataset.i; if (!k || e.target.tagName === "BUTTON") return; const v = e.target.value;
  if (k === "ptext") { const i = pItem(); if (i) { if (!e.target._p) { planPush(); e.target._p = 1; } i.text = v; save(); paint(); } return; }
  if (k === "csearch") { dlg.querySelectorAll(".cpg label").forEach(l => { l.hidden = !l.textContent.toLowerCase().includes(v.trim().toLowerCase()); }); return; }
  if (k === "clsx") { const on = dlg.querySelector("[name=cls]:checked"); if (v.trim() && on) on.checked = false; dlg.querySelector(".cp summary").innerHTML = cpHead("??", v.trim()); return; }
  UI[k] = v; if (k === "q") $("#plist").innerHTML = poolList(); if (k === "rq") $("#rows").innerHTML = rosterRows(); if (k === "mq") $("#whos").innerHTML = whoList(); if (k === "lq") $("#logs").innerHTML = logRows(); });
document.addEventListener("change", async e => { const k = e.target.dataset.c, v = e.target.value, f = e.target.files && e.target.files[0]; if (!k) return;
  if (k === "psort") { S.cfg.psort = v; save(); $("#plist").innerHTML = poolList(); $("#plist").scrollTop = 0; }
  if (k === "rsort") { UI.sort = v === "gpUp" ? "gp" : v; UI.dir = v === "gp" ? -1 : 1; render(); }
  if (k === "pcls") { const d = dlg.querySelector(".cp"); dlg.querySelector("[name=clsX]").value = ""; d.querySelector("summary").innerHTML = cpHead(v, ""); d.open = false; d.querySelector("summary").focus(); }
  if (k === "rs" || k === "rc" || k === "rp" || k === "rr" || k === "lf" || k === "lt") { UI[k] = v; render(); }
  if (k === "pick" || k === "pickAll") { const on = e.target.checked; (k === "pick" ? [e.target.dataset.id] : rosterList().map(m => m.id)).forEach(i => on ? picks.add(i) : picks.delete(i)); if (k === "pickAll") document.querySelectorAll("[data-c=pick]").forEach(x => { x.checked = on; }); else $("[data-c=pickAll]").checked = rosterList().every(m => picks.has(m.id)); $("#bulk").innerHTML = bulkBar(); }
  if ((k === "bulkP" || k === "bulkR") && v) { const l = [...picks].map(M).filter(Boolean); l.forEach(m => { m[k === "bulkP" ? "pref" : "role"] = v; }); log(t(`ตั้งค่า ${l.length} คนเป็น `, `set ${l.length} members to `) + (k === "bulkP" ? PREFS() : ROLES())[v], null, l.map(m => m.name)); saveR(); }
  if (k === "fc" || k === "fr") { UI[k] = v; $("#plist").innerHTML = poolList(); }
  if (k === "bdate" && v) { B().date = v; saveR(); } if (k === "hidegp") { S.cfg.hideGp = e.target.checked; save(); }
  if (k === "rparties") { const r = B().raids[e.target.dataset.r], n = +v, out = r.parties.slice(n).reduce((a, p) => a + p.s.filter(Boolean).length, 0); commit(rs => { const x = rs[e.target.dataset.r]; while (x.parties.length < n) x.parties.push(newParty()); x.parties.length = n; }, t("เปลี่ยนจำนวนปาร์ตี้ ", "changed parties in ") + r.name); if (out) toast(t(`เอา ${out} คนกลับไปรอวาง กดย้อนกลับได้`, `${out} back to the pool. You can undo.`)); }
  if ((k === "csv" || k === "restore") && UI.view !== "staff") return;
  if (k === "csv" && f) { const inpt = e.target; try { const tx = await readText(f), a = dlg.querySelector("textarea[name=tx]"); if (a) a.value = tx; toast(t(`อ่านได้ ${parseImport(tx).length} คน กดนำเข้าเพื่อยืนยัน`, `${parseImport(tx).length} members read. Press Import to confirm`)); } catch (x) { toast(t("ไฟล์นี้เป็น Excel ให้บันทึกเป็น CSV ก่อน", "This is an Excel file. Save it as CSV first")); } inpt.value = ""; }
  if (k === "restore" && f) { try { const s = JSON.parse(await f.text()), d = seed(); if (!Array.isArray(s.members) || !s.boards || !MODES.every(m => s.boards[m] && Array.isArray(s.boards[m].raids))) throw 0; close(); fresh(Object.assign(d, s)); toast(t("เปิดไฟล์สำรองแล้ว", "Backup restored")); } catch (x) { toast(t("ไฟล์นี้ใช้ไม่ได้", "This file can't be used")); } }
  if (k === "mapimg" && f) { e.target.value = ""; useMap(f); } });
async function useMap(f) {
  const mode = UI.mode;
  try { const b = await createImageBitmap(f), z = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement("canvas"); c.width = Math.round(b.width * z); c.height = Math.round(b.height * z); c.getContext("2d").drawImage(b, 0, 0, c.width, c.height); S.maps[mode] = c.toDataURL("image/jpeg", .82); saveR(); toast(t("ใส่ภาพแผนที่แล้ว", "Map picture added")); }
  catch (x) { toast(t("เปิดรูปนี้ไม่ได้", "Could not open this picture")); }
}
// paste a screenshot straight onto the war plan
document.addEventListener("paste", e => { if (UI.view !== "staff" || UI.tab !== "plan" || dlg.open) return; const i = [...(e.clipboardData ? e.clipboardData.items : [])].find(x => x.type.startsWith("image/")); if (i) { e.preventDefault(); useMap(i.getAsFile()); } });
let dragId = null, dropJob = null; // redraw only after the browser has finished the drag, or the next drag can get stuck
document.addEventListener("dragstart", e => { const c = e.target.closest && e.target.closest("[data-m][draggable]"); if (!c) return; dragId = c.dataset.m; e.dataTransfer.setData("text/plain", dragId); e.dataTransfer.effectAllowed = "move"; });
const over = el => { document.querySelectorAll(".over").forEach(x => x !== el && x.classList.remove("over")); if (el) el.classList.add("over"); };
document.addEventListener("dragover", e => { const d = dragId && e.target.closest("[data-drop]"); over(d); if (d) e.preventDefault(); });
document.addEventListener("drop", e => { const d = dragId && e.target.closest("[data-drop]"); if (!d) return; e.preventDefault(); const m = dragId, to = d.dataset.drop; dragId = null; over(null); dropJob = () => { dropJob = null; UI.sel = null; dropOn(m, to); }; setTimeout(() => dropJob && dropJob(), 80); });
document.addEventListener("dragend", () => { dragId = null; over(null); if (dropJob) setTimeout(() => dropJob && dropJob()); });
document.addEventListener("keydown", e => { if (UI.view !== "staff" || dlg.open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const P = UI.tab === "plan"; if (UI.tab !== "board" && !P) return;
  if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") { e.preventDefault(); A[(P ? "p" : "") + (e.shiftKey ? "redo" : "undo")](); } else if ((e.ctrlKey || e.metaKey) && e.code === "KeyY") { e.preventDefault(); A[P ? "predo" : "redo"](); } else if (e.key === "Escape") { UI.sel = UI.psel = null; render(); } else if (P && e.key === "Delete" && pItem()) A.pdel(); });
window.addEventListener("storage", e => { if (!LIVE && e.key === KEY && !dlg.open) { const n = load(); if (n) S = upgrade(n); render(); } });
window.addEventListener("hashchange", () => { readHash(); render(); });

/* drawing on the war map */
const paint = () => { const g = $("#psvg .layer"); if (g) g.innerHTML = step().items.map(i => itemSvg(i, true)).join(""); };
let dr = null;
const xy = e => { const r = $("#psvg").getBoundingClientRect(); return { x: Math.round(Math.max(0, Math.min(W, (e.clientX - r.left) * W / r.width))), y: Math.round(Math.max(0, Math.min(H, (e.clientY - r.top) * H / r.height))) }; };
document.addEventListener("pointerdown", e => {
  const svg = e.target.closest && e.target.closest("#psvg"); if (!svg || (e.button && e.pointerType === "mouse")) return; e.preventDefault();
  if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  const p = xy(e), add = i => { planPush(); i.id = uid(); i.c = i.c || UI.pc; step().items.push(i); UI.psel = i.id; return i; };
  if (UI.tool === "select") { const hd = e.target.closest("[data-hd]"), g = e.target.closest("[data-it]"); if (!g) { if (UI.psel) { UI.psel = null; render(); } return; } UI.psel = g.dataset.it; dr = { k: hd ? hd.dataset.hd : "mv", i: pItem(), p, o: clone(pItem()), before: JSON.stringify(plan()), moved: false }; paint(); }
  else if (UI.tool === "text") { add({ k: "text", x: p.x, y: p.y, text: t("ข้อความ", "Text") }); UI.tool = "select"; saveR(); const i = $("[data-i=ptext]"); if (i) { i.focus(); i.select(); } }
  else if (UI.tool === "stamp") { const [r, q] = UI.stamp.split(",").map(Number), R = B().raids[r]; if (!R) return; const w = q < 0 ? 190 : 130, hh = q < 0 ? 110 : 80; add({ k: "box", x: Math.max(0, Math.min(W - w, p.x - w / 2)), y: Math.max(0, Math.min(H - hh, p.y - hh / 2)), w, h: hh, text: q < 0 ? R.name : `${R.name} P${q + 1}`, c: R.color }); UI.stamp = null; UI.tool = "select"; saveR(); }
  else { const box = UI.tool === "box"; dr = { k: box ? "wh" : "new", i: add(box ? { k: "box", x: p.x, y: p.y, w: 50, h: 50, text: "" } : { k: "arrow", x: p.x, y: p.y, x2: p.x + 1, y2: p.y, cx: p.x, cy: p.y, text: "" }), p, fresh: true }; paint(); }
});
document.addEventListener("pointermove", e => {
  if (!dr || !$("#psvg")) return; const p = xy(e), i = dr.i, o = dr.o, dx = p.x - dr.p.x, dy = p.y - dr.p.y; if (Math.hypot(dx, dy) > 3) dr.moved = true; if (!dr.moved) return;
  if (dr.k === "mv") { i.x = o.x + dx; i.y = o.y + dy; if (i.k === "arrow") { i.x2 = o.x2 + dx; i.y2 = o.y2 + dy; i.cx = o.cx + dx; i.cy = o.cy + dy; } }
  if (dr.k === "wh") { i.w = Math.max(50, p.x - i.x); i.h = Math.max(50, p.y - i.y); }
  if (dr.k === "new") { i.x2 = p.x; i.y2 = p.y; i.cx = (i.x + p.x) / 2; i.cy = (i.y + p.y) / 2; }
  if (dr.k === "a") { i.x = p.x; i.y = p.y; } if (dr.k === "b") { i.x2 = p.x; i.y2 = p.y; } if (dr.k === "c") { i.cx = o.cx + 2 * dx; i.cy = o.cy + 2 * dy; }
  paint();
});
const endDraw = () => { if (!dr) return; const d = dr; dr = null;
  if (d.fresh && d.k === "new" && Math.hypot(d.i.x2 - d.i.x, d.i.y2 - d.i.y) < 30) { step().items = step().items.filter(x => x !== d.i); stack("plan-" + UI.mode).u.pop(); UI.psel = null; toast(t("ลากให้ยาวกว่านี้", "Drag a little further")); }
  else if (d.fresh) UI.tool = "select"; else if (d.moved) { const st = stack("plan-" + UI.mode); st.u.push(d.before); st.r = []; }
  saveR(); };
document.addEventListener("pointerup", endDraw); document.addEventListener("pointercancel", endDraw);

readHash(); render();
})();
