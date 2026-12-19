/* Guild board: shared data. Loaded only when <html data-live> is set (the copy inside the main site).
   guildPublic/*  everyone reads, staff writes   roster (no contacts, notes or buddies), lineup (published), site (news, polls)
   guildStaff/*   staff only                     roster (full), board-*, more, hist, log
   guildVotes/*   one document per poll, one field per member
   guildInbox/*   anyone may add, staff reads    messages and profile requests
   Sections are stored as JSON text in field v: Firestore has no lists inside lists. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, addDoc, setDoc, deleteDoc, getDoc, onSnapshot } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInAnonymously, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { FIREBASE_CONFIG } from "../firebase-config.js";

const G = window.GuildBoard, app = initializeApp(FIREBASE_CONFIG), fs = getFirestore(app), auth = getAuth(app);
const part = (o, ks) => Object.fromEntries(ks.filter(k => o[k] !== undefined && o[k] !== "" && o[k] !== false && o[k] !== null).map(k => [k, o[k]]));
const SEC = {
  people: { p: ["guildPublic", "roster"], open: 1, get: S => S.members.map(m => part(m, ["id", "name", "cls", "clsX", "role", "pref", "lang", "lead", "eng", "off", ...(S.cfg.hideGp ? [] : ["gp"])])), set: (S, v) => { if (!role) S.members = v; } },
  lineup: { p: ["guildPublic", "lineup"], open: 1, get: S => S.pub, set: (S, v) => { S.pub = v; } },
  site: { p: ["guildPublic", "site"], open: 1, get: S => ({ news: S.news, polls: S.polls.map(({ votes, ...p }) => p), hideGp: !!S.cfg.hideGp }), set: (S, v) => { S.news = v.news; S.polls = v.polls; S.cfg.hideGp = v.hideGp; } },
  roster: { p: ["guildStaff", "roster"], get: S => S.members, set: (S, v) => { S.members = v; } },
  more: { p: ["guildStaff", "more"], get: S => ({ tpl: S.tpl, trash: S.trash }), set: (S, v) => { S.tpl = v.tpl; S.trash = v.trash; } },
  hist: { p: ["guildStaff", "hist"], get: S => S.hist, set: (S, v) => { S.hist = v; } },
  log: { p: ["guildStaff", "log"], get: S => S.log.slice(0, 300), set: (S, v) => { S.log = v; } }
};
G.MODES.forEach(m => { SEC["board-" + m] = { p: ["guildStaff", "board-" + m], get: S => S.boards[m], set: (S, v) => { S.boards[m] = v; G.forget(m); } }; });

let role = null, started = false, stops = [], last = {}, got = new Set(), votes = {}, inbox = [], waiting = [], timer;
const need = () => Object.keys(SEC).filter(k => role || SEC[k].open).concat("votes", role ? "inbox" : []);
const ready = () => need().every(k => got.has(k));

// votes and messages live outside the sections, so they are put back after every change
function join() {
  const S = G.S, parse = x => { try { const v = JSON.parse(x); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
  S.polls.forEach(p => { p.votes = {}; Object.entries(votes[p.id] || {}).forEach(([k, x]) => { if (k !== "by") p.votes[k] = p.groups.map((g, i) => { const a = parse(x)[i]; return Array.isArray(a) ? [...new Set(a)].filter(o => g.opts[o] !== undefined).slice(0, g.max) : []; }); }); });
  S.msgs = inbox;
}
function settle() { // incoming changes wait until a drag has finished
  clearTimeout(timer); if (G.busy()) { timer = setTimeout(settle, 150); return; }
  waiting.forEach(([k, raw]) => SEC[k].set(G.S, JSON.parse(raw))); waiting = []; join();
  G.state(ready() ? "ok" : "wait");
}
const soon = () => { clearTimeout(timer); timer = setTimeout(settle, 20); };
function trouble(e) { console.warn("guild board:", e && e.code); if (role && e && e.code === "permission-denied") check(auth.currentUser); else G.state("err"); }
function listen(k) {
  const s = SEC[k];
  stops.push(onSnapshot(doc(fs, ...s.p), { includeMetadataChanges: true }, d => {
    const raw = d.exists() ? d.data().v : null;
    if (d.metadata.hasPendingWrites || (raw === null && d.metadata.fromCache)) return; // not the server's answer yet
    got.add(k);
    if (raw === null) { if (last[k] === undefined) last[k] = JSON.stringify(s.get(G.S)); }
    else if (raw !== last[k]) { last[k] = raw; waiting.push([k, raw]); }
    else if (G.now === "ok") return;
    soon();
  }, trouble));
}
function start() {
  stops.forEach(f => f()); stops = []; last = {}; got = new Set(); votes = {}; inbox = []; waiting = []; started = true;
  G.begin(role); Object.keys(SEC).filter(k => role || SEC[k].open).forEach(listen);
  stops.push(onSnapshot(collection(fs, "guildVotes"), q => { votes = {}; q.docs.forEach(d => { votes[d.id] = d.data(); }); got.add("votes"); soon(); }, trouble));
  if (role) stops.push(onSnapshot(collection(fs, "guildInbox"), q => { inbox = q.docs.map(d => ({ ...d.data(), id: d.id })).sort((a, b) => b.at - a.at); got.add("inbox"); soon(); }, trouble));
}
let seq = 0;
async function check(user) { // same roles as the main site: owner by e-mail in the rules, helper by code
  const my = ++seq; let r = null;
  if (user) { try { await getDoc(doc(fs, "adminCheck", "me")); r = "owner"; } catch (e) { try { await getDoc(doc(fs, "helperCheck", "me")); r = "helper"; } catch (e2) {} } }
  if (my !== seq) return role; // a newer check started meanwhile
  if (!started || r !== role) { role = r; start(); }
  return r;
}
const failed = () => G.toast(G.t("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง", "Could not save. Please try again."));

G.cloud = {
  push() { // writes only the sections that changed
    if (!role || !ready()) return;
    Object.entries(SEC).forEach(([k, s]) => { const v = JSON.stringify(s.get(G.S)); if (v === last[k]) return; last[k] = v; setDoc(doc(fs, ...s.p), { v, at: Date.now() }).catch(failed); });
    const ids = G.S.polls.map(p => p.id);
    ids.filter(i => !votes[i]).forEach(i => { votes[i] = { by: "" }; setDoc(doc(fs, "guildVotes", i), { by: "" }).catch(failed); });
    Object.keys(votes).filter(i => !ids.includes(i)).forEach(i => { delete votes[i]; deleteDoc(doc(fs, "guildVotes", i)).catch(failed); });
    join();
  },
  vote: (poll, mid, v) => setDoc(doc(fs, "guildVotes", poll), { [mid]: JSON.stringify(v), by: mid }, { merge: true }),
  send: m => addDoc(collection(fs, "guildInbox"), { mid: "", text: "", data: "", ...m, at: Date.now(), done: false }),
  done: id => setDoc(doc(fs, "guildInbox", id), { done: true }, { merge: true }).catch(failed),
  drop: id => deleteDoc(doc(fs, "guildInbox", id)).catch(failed),
  async code(c) { if (!auth.currentUser) await signInAnonymously(auth); await setDoc(doc(fs, "helpers", auth.currentUser.uid), { code: c, at: Date.now() }); return check(auth.currentUser); },
  async google() { await signInWithPopup(auth, new GoogleAuthProvider()); return check(auth.currentUser); },
  async logout() { if (role === "helper" && auth.currentUser) { try { await deleteDoc(doc(fs, "helpers", auth.currentUser.uid)); } catch (e) {} } await signOut(auth); }
};
onAuthStateChanged(auth, check);
setTimeout(() => { if (G.now === "wait") G.state("slow"); }, 12000);
