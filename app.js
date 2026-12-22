// ============================================================
// 공통 기능: Firebase 연결, 로그인·권한, 상단/하단, 글 목록 등
// 모든 페이지가 이 파일을 불러서 씁니다.
// 권한: guest(비로그인) / member(일반 회원) / staff(운영진) / admin(관리자)
// ※ 글 내용은 content.js, 예시 글은 samples.js 에서 고치세요.
// ============================================================
import { CONTENT } from "./content.js";
import { SHOW_SAMPLES, samplePosts } from "./samples.js";
import { firebaseConfig } from "./firebase-config.js";
import * as L from "./layout.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { A, F, CONTENT };

export const configured = !!(firebaseConfig && firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("여기"));

export let auth = null;
export let db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  // 카카오톡·인스타 같은 앱 안 브라우저에서도 로그인이 되도록 저장 방식을 여러 개 준비해요
  try {
    auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence, A.browserSessionPersistence, A.inMemoryPersistence] });
  } catch (e) { auth = A.getAuth(app); }
  // 불안정한 네트워크에서도 연결되도록 자동 감지
  try { db = F.initializeFirestore(app, { experimentalAutoDetectLongPolling: true }); } catch (e) { db = F.getFirestore(app); }
}

// 회원가입 중에는 회원 정보를 자동으로 만들지 않도록 하는 표시
export const flags = { signingUp: false };
export const status = { denied: false };
const DENIED_MSG = "글을 불러오지 못했어요. (읽기 권한 오류)";  // 글 읽기 권한이 막혀 있으면 true

export const DEFAULTS = { ...CONTENT };

// 읽기 규칙이 '로그인한 사람만'으로 되어 있어도 손님이 글을 볼 수 있게, 막히면 익명 연결로 한 번 다시 시도해요.
// (Firebase 콘솔 > Authentication > 로그인 방법 > 익명 을 켜 두면 동작해요. 새 규칙을 게시했다면 필요 없어요.)
let anonTry = null;
async function guestRetry(fn) {
  try { return await fn(); }
  catch (e) {
    if (!(e && e.code === "permission-denied") || !auth) throw e;
    await authReady;                       // 로그인 복원이 끝난 뒤에 판단해요
    if (auth.currentUser) return await fn();
    anonTry = anonTry || A.signInAnonymously(auth).catch(() => null);
    const r = await anonTry;
    if (!r) throw e;
    return await fn();
  }
}

// ---------- 사이트 내용 (관리 페이지에서 바꾼 값이 있으면 그 값이 우선) ----------
let siteCache = null;
export async function getSite() {
  if (siteCache) return siteCache;
  let data = {};
  if (configured) {
    try {
      const s = await guestRetry(() => F.getDoc(F.doc(db, "settings", "site")));
      if (s.exists()) data = s.data();
    } catch (e) { console.warn("설정을 불러오지 못했습니다", e); }
  }
  siteCache = { ...DEFAULTS, ...data };
  return siteCache;
}
export async function saveSite(obj) {
  await F.setDoc(F.doc(db, "settings", "site"), obj, { merge: true });
  siteCache = null;
}

// 큰 사진(메인, 로그인 배경)은 용량 문제를 피하려고 따로 저장해요
const imgCache = {};
export async function getSiteImage(key) {
  if (imgCache[key] !== undefined) return imgCache[key];
  let v = "";
  if (configured) {
    try {
      const s = await guestRetry(() => F.getDoc(F.doc(db, "settings", "img_" + key)));
      if (s.exists()) v = s.data().data || "";
    } catch (e) { console.warn(e); }
    if (!v) { const site = await getSite(); v = site[key] || ""; } // 이전 버전에서 저장한 사진도 인식
  }
  imgCache[key] = v;
  return v;
}
export async function saveSiteImage(key, dataUrl) {
  await F.setDoc(F.doc(db, "settings", "img_" + key), { data: dataUrl });
  await F.setDoc(F.doc(db, "settings", "site"), { [key]: "" }, { merge: true }); // 예전 위치의 큰 값을 비워 둬요
  delete imgCache[key]; siteCache = null;
}

// ---------- 로그인 상태와 권한 ----------
export const session = { user: null, profile: null, role: "guest", isAdmin: false, isStaff: false, nick: "" };

function applyProfile(u, p) {
  session.profile = p;
  session.role = p?.role || (u ? "member" : "guest");
  session.isAdmin = session.role === "admin";
  session.isStaff = session.role === "admin" || session.role === "staff";
  session.nick = (p && (p.nickname || p.name)) || u?.displayName || (u?.email || "").split("@")[0] || "";
}

export async function refreshProfile() {
  const u = auth?.currentUser;
  if (!u) return;
  const s = await F.getDoc(F.doc(db, "users", u.uid));
  if (s.exists()) applyProfile(u, s.data());
}

const listeners = [];
export function onSessionChange(fn) { listeners.push(fn); }

export const authReady = new Promise((resolve) => {
  if (!configured) { resolve(session); return; }
  let first = true;
  A.onAuthStateChanged(auth, async (u0) => {
    const u = u0 && !u0.isAnonymous ? u0 : null;   // 익명 연결은 '비로그인'으로 취급해요
    session.user = u; applyProfile(u, null);
    if (u) {
      try {
        const ref = F.doc(db, "users", u.uid);
        const s = await F.getDoc(ref);
        if (s.exists()) {
          applyProfile(u, s.data());
        } else if (!flags.signingUp) {
          // 회원 정보가 없으면 일반 회원으로 자동 생성
          const nick = u.displayName || (u.email || "회원").split("@")[0];
          const p = { name: nick, nickname: nick, email: u.email || "", church: "", youth: false, role: "member", createdAt: F.serverTimestamp() };
          await F.setDoc(ref, p);
          applyProfile(u, p);
        }
      } catch (e) { console.warn("회원 정보를 불러오지 못했습니다", e); }
    }
    if (first) { first = false; resolve(session); } else listeners.forEach((fn) => fn());
  });
});
// 로그인 확인이 오래 걸려도(앱 안 브라우저 등) 화면은 5초 안에 먼저 보여줘요
export const ready = Promise.race([authReady, new Promise((r) => setTimeout(() => r(session), 5000))]);
export async function logout() { try { await A.signOut(auth); } finally { location.href = "index.html"; } }

// ---------- 오류 안내 ----------
const ERR = {
  "auth/invalid-credential": "이메일 또는 비밀번호가 맞지 않습니다. 가입한 적이 없다면 회원가입을 먼저 해 주세요.",
  "auth/invalid-email": "이메일 형식이 올바르지 않습니다.",
  "auth/user-not-found": "가입되지 않은 이메일입니다.",
  "auth/wrong-password": "이메일 또는 비밀번호가 맞지 않습니다.",
  "auth/email-already-in-use": "이미 가입된 이메일입니다. 로그인해 주세요.",
  "auth/weak-password": "비밀번호가 너무 약합니다.",
  "auth/too-many-requests": "시도가 너무 많습니다. 잠시 후 다시 해 주세요.",
  "auth/network-request-failed": "인터넷 연결을 확인해 주세요.",
  "auth/requires-recent-login": "보안을 위해 다시 로그인한 뒤 시도해 주세요.",
  "auth/operation-not-allowed": "Firebase에서 '이메일/비밀번호' 로그인이 꺼져 있습니다.",
  "auth/operation-not-supported-in-this-environment": "이 앱 안의 브라우저에서는 로그인이 제한돼요. 크롬이나 사파리로 열어 주세요.",
  "auth/unauthorized-domain": "이 주소가 Firebase '승인된 도메인'에 없습니다.",
  "permission-denied": "권한이 없거나 Firestore 규칙이 맞지 않습니다.",
  "unavailable": "서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요."
};
export function authError(e) { return (ERR[e?.code] || "문제가 생겼습니다.") + ` (${e?.code || e?.message})`; }

// ---------- 작은 도구들 ----------
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
export function nl2br(s) { return String(s).replace(/\n/g, "<br>"); }
// 간단한 글꼴 표시: **굵게**  ==형광펜==  (엔터는 그대로 줄바꿈)
export function rich(s) {
  return esc(s || "")
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/==([^=\n]+)==/g, '<mark class="mk">$1</mark>')
    .replace(/\r?\n/g, "<br>");
}
export function safeUrl(u) { return /^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : ""; }
export function safeImg(u) { return /^data:image\/(jpeg|png|webp|gif);base64,/.test(u || "") || /^https?:\/\//i.test(u || "") ? u : ""; }
export function fmtDate(ts) {
  if (!ts || !ts.seconds) return "";
  const d = new Date(ts.seconds * 1000);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
}
export function ytId(url) {
  const m = String(url || "").match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}
export function playlistId(url) {
  const s = String(url || "").trim();
  const m = s.match(/[?&]list=([\w-]+)/);
  if (m) return m[1];
  return /^[\w-]{12,}$/.test(s) ? s : null;
}
export function parseRows(text) {
  return String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("|").map((s) => s.trim().replace(/\\n/g, "\n")));
}
export function telHref(p) { return String(p || "").replace(/[^\d+]/g, ""); }
// "2026-12-24" → { diff: 남은 일수, md: "12.24", label: "D-6" }
export function ddayInfo(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s || "")) return null;
  const [y, m, d] = s.split("-").map(Number);
  const t = new Date(y, m - 1, d);
  const n = new Date(); n.setHours(0, 0, 0, 0);
  const diff = Math.round((t - n) / 864e5);
  return { diff, md: `${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}`, label: diff === 0 ? "D-Day" : diff > 0 ? `D-${diff}` : "지난 행사" };
}
export function loginHref() {
  const page = location.pathname.split("/").pop() || "index.html";
  return /^[\w-]+\.html$/.test(page) && page !== "login.html" && page !== "signup.html" ? `login.html?next=${page}` : "login.html";
}
// 슬로건의 마지막 단어에 형광펜 표시
export function hlTitle(s) {
  const words = esc(s).split(" ").filter(Boolean);
  if (!words.length) return "";
  const last = words.pop();
  return `${words.join(" ")}${words.length ? " " : ""}<span class="hl">${last}</span>`;
}
// 비밀번호 '보기' 버튼 연결
export function bindEyes() {
  document.querySelectorAll("[data-eye]").forEach((b) => {
    b.onclick = () => {
      const i = b.previousElementSibling;
      i.type = i.type === "password" ? "text" : "password";
      b.textContent = i.type === "password" ? "보기" : "숨기기";
    };
  });
}
// 로그인·회원가입 페이지의 배경 사진 (관리 페이지에서 올린 사진 → photo-login.jpg → 기본 배경)
export async function applyAuthBackground(el) {
  const imgs = [];
  const login = safeImg(await getSiteImage("loginImage"));
  if (login) imgs.push(login);
  imgs.push("photo-login.jpg");
  const hero = safeImg(await getSiteImage("heroImage"));
  if (hero) imgs.push(hero);
  for (const src of imgs) {
    const ok = await new Promise((res) => { const i = new Image(); i.onload = () => res(true); i.onerror = () => res(false); i.src = src; });
    if (ok) { el.style.backgroundImage = `url("${src.replace(/"/g, "%22")}")`; el.classList.add("has-img"); return; }
  }
}

export function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
}
export async function copyText(text, okMsg = "복사했어요") {
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e2) {} ta.remove();
  }
  toast(okMsg);
}
export function downloadFile(name, text, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" }));
  a.download = name; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

// 사진을 줄여서 글자(데이터)로 바꿉니다. (Firebase Storage 없이 무료로 쓰기 위한 방법)
export function fileToDataURL(file, maxW = 1000, quality = 0.75, limit = 850000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const r = new FileReader();
    r.onload = () => { img.src = r.result; };
    r.onerror = reject;
    img.onerror = reject;
    img.onload = () => {
      let w = Math.min(img.width, maxW);
      let h = Math.round((img.height * w) / img.width);
      let q = quality, out = "";
      for (let i = 0; i < 8; i++) {
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        c.getContext("2d").drawImage(img, 0, 0, w, h);
        out = c.toDataURL("image/jpeg", q);
        if (out.length <= limit) break;
        q -= 0.1;
        if (q < 0.4) { w = Math.round(w * 0.8); h = Math.round(h * 0.8); q = 0.6; }
      }
      resolve(out);
    };
    r.readAsDataURL(file);
  });
}

// ---------- 사진 자리 ----------
// 파일이 없으면 '사진 자리' 표시가 나오고, 같은 이름의 파일을 올리면 자동으로 사진이 나와요.
const CAM = `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L17 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>`;
export function slot(file, alt = "", cls = "") {
  // 파일이 없으면 아무것도 보이지 않아요 (빈 칸을 남기지 않음)
  return `<figure class="slot ${cls}"><img src="${esc(file)}" alt="${esc(alt)}" loading="lazy" decoding="async" onerror="this.parentNode.remove()"></figure>`;
}

// ---------- 글(공지/행사/주보/설교/공과/게시판/갤러리) ----------
export async function getPosts(type, { samples = true } = {}) {
  let arr = [];
  if (configured) {
    try {
      const q = F.query(F.collection(db, "posts"), F.where("type", "==", type));
      const s = await guestRetry(() => F.getDocs(q));
      arr = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      arr.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.createdAt?.seconds ?? 1e12) - (a.createdAt?.seconds ?? 1e12));
    } catch (e) { console.warn(e); if (e && e.code === "permission-denied") status.denied = true; }
  }
  if (!arr.length && samples && SHOW_SAMPLES && !status.denied) arr = samplePosts()[type] || [];
  return arr;
}
export async function addPost(type, data) {
  const u = session.user;
  return F.addDoc(F.collection(db, "posts"), {
    type, title: "", content: "", url: "", image: "", pinned: false, eventDate: "", ...data,
    author: session.nick, uid: u.uid, createdAt: F.serverTimestamp()
  });
}
export async function updatePost(id, data) { return F.updateDoc(F.doc(db, "posts", id), data); }
export async function removePost(id) { return F.deleteDoc(F.doc(db, "posts", id)); }

// 행사: 다가오는 행사(가까운 순) → 날짜 없는 행사 → 지난 행사
export function sortEvents(list, upcomingOnly) {
  const up = [], none = [], past = [];
  list.forEach((p) => { const d = ddayInfo(p.eventDate); (!d ? none : d.diff >= 0 ? up : past).push(p); });
  up.sort((a, b) => a.eventDate.localeCompare(b.eventDate));
  past.sort((a, b) => b.eventDate.localeCompare(a.eventDate));
  return upcomingOnly ? [...up, ...none] : [...up, ...none, ...past];
}

// 댓글
export async function getComments(postId) {
  try {
    const s = await guestRetry(() => F.getDocs(F.query(F.collection(db, "comments"), F.where("postId", "==", postId))));
    return s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt?.seconds ?? 1e12) - (b.createdAt?.seconds ?? 1e12));
  } catch (e) { console.warn(e); return []; }
}

function canDelete(p) { return !p.sample && (session.isStaff || (p.type === "board" && session.user && p.uid === session.user.uid)); }

function icsFor(p) {
  const d = p.eventDate.replace(/-/g, "");
  const nx = new Date(p.eventDate + "T00:00:00"); nx.setDate(nx.getDate() + 1);
  const e = `${nx.getFullYear()}${String(nx.getMonth() + 1).padStart(2, "0")}${String(nx.getDate()).padStart(2, "0")}`;
  const t = (s) => String(s || "").replace(/[\\;,]/g, (m) => "\\" + m).replace(/\r?\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//DHChurch Youth//KO", "BEGIN:VEVENT", `UID:${p.id}@dhchurch-youth`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${e}`, `SUMMARY:${t(p.title)}`, `DESCRIPTION:${t(p.content)}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}

function postHTML(p) {
  const url = safeUrl(p.url), img = safeImg(p.image), ev = ddayInfo(p.eventDate);
  let body = "";
  if (url && ytId(url)) body += `<div class="embed"><iframe src="https://www.youtube.com/embed/${ytId(url)}" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>`;
  else if (url) body += `<p><a class="link" href="${esc(url)}" target="_blank" rel="noopener">링크 열기 →</a></p>`;
  if (img) body += `<img class="post-img" src="${img}" alt="" loading="lazy">`;
  if (p.content) body += `<div class="prose">${rich(p.content)}</div>`;
  if (p.type === "board" && !p.sample) body += `<div class="cm"></div>`;
  const acts = [];
  if (!p.sample) acts.push(`<button type="button" class="chip-btn" data-share="${p.id}">링크 복사</button>`);
  if (ev && ev.diff >= 0) acts.push(`<button type="button" class="chip-btn" data-ics="${p.id}">캘린더에 추가</button>`);
  if (canDelete(p)) acts.push(`<button type="button" class="chip-btn danger" data-del="${p.id}">삭제</button>`);
  if (acts.length) body += `<div class="post-acts">${acts.join("")}</div>`;
  return `<details class="post" id="p-${p.id}" data-id="${p.id}" data-type="${p.type}"><summary>${p.pinned ? '<span class="pin">고정</span>' : ""}${p.sample ? '<span class="sample">예시</span>' : ""}${ev ? `<span class="evb${ev.diff < 0 ? " past" : ""}">${ev.md} · ${ev.label}</span>` : ""}<span class="t">${esc(p.title)}</span>${p.type === "board" ? `<span class="a">${esc(p.author)}</span>` : ""}<span class="d">${fmtDate(p.createdAt)}</span></summary><div class="bd">${body}</div></details>`;
}

async function loadComments(d) {
  const postId = d.dataset.id, box = d.querySelector(".cm");
  if (!box) return;
  const list = await getComments(postId);
  box.innerHTML = `<h4>댓글 ${list.length}</h4>
    ${list.map((c) => `<div class="cmt"><div><b>${esc(c.author)}</b> <span class="mute">${fmtDate(c.createdAt)}</span>${session.isStaff || (session.user && c.uid === session.user.uid) ? ` <button type="button" class="link-btn" data-cdel="${c.id}">삭제</button>` : ""}</div><p>${rich(c.content)}</p></div>`).join("")}
    ${session.user ? `<form class="cm-form"><input type="text" maxlength="500" placeholder="댓글을 입력하세요" aria-label="댓글" required><button class="btn sm solid" type="submit">등록</button></form>` : `<p class="mute"><a class="link" href="${loginHref()}">로그인</a> 후 댓글을 쓸 수 있어요.</p>`}`;
  box.querySelectorAll("[data-cdel]").forEach((b) => (b.onclick = async () => {
    if (!(await askConfirm("댓글을 삭제할까요?"))) return;
    try { await F.deleteDoc(F.doc(db, "comments", b.dataset.cdel)); loadComments(d); } catch (e) { console.error(e); toast("삭제하지 못했어요"); }
  }));
  const form = box.querySelector(".cm-form");
  if (form) form.onsubmit = async (e) => {
    e.preventDefault();
    const input = form.querySelector("input");
    const content = input.value.trim();
    if (!content) return;
    try {
      await F.addDoc(F.collection(db, "comments"), { postId, content, author: session.nick, uid: session.user.uid, createdAt: F.serverTimestamp() });
      loadComments(d);
    } catch (err) { console.error(err); toast("댓글을 등록하지 못했어요"); }
  };
}

// 펼쳐지는 글 목록 (검색, 더보기, 링크 복사, 캘린더 추가 지원)
export async function renderPostList(el, type, opts = {}) {
  const { limit = 0, empty = "아직 올라온 글이 없습니다.", search = false, pageSize = 0, upcoming = false } = opts;
  el.innerHTML = `<div class="skel"></div><div class="skel"></div>`;
  await ready;
  let all = await getPosts(type);
  if (type === "event") all = sortEvents(all, upcoming);
  if (limit) all = all.slice(0, limit);
  if (!all.length) { el.innerHTML = `<p class="empty">${status.denied ? DENIED_MSG : empty}</p>`; return; }
  el.innerHTML = `${search && all.length > 3 ? `<div class="search-row"><input type="search" class="search" placeholder="제목·내용으로 검색" aria-label="검색"></div>` : ""}<div class="plist"></div><div class="more-wrap"></div>`;
  const listEl = el.querySelector(".plist"), moreEl = el.querySelector(".more-wrap");
  let q = "", shown = pageSize || Infinity, opened = false;
  function draw() {
    const f = all.filter((p) => !q || `${p.title} ${p.content}`.toLowerCase().includes(q));
    if (!f.length) { listEl.innerHTML = `<p class="empty">${q ? "검색 결과가 없습니다." : empty}</p>`; moreEl.innerHTML = ""; return; }
    listEl.innerHTML = f.slice(0, shown).map(postHTML).join("");
    moreEl.innerHTML = f.length > shown ? `<button class="btn" type="button">더보기 (${f.length - shown})</button>` : "";
    const mb = moreEl.querySelector("button");
    if (mb) mb.onclick = () => { shown += pageSize; draw(); };
    listEl.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
      if (!(await askConfirm("이 글을 삭제할까요?"))) return;
      try { await removePost(b.dataset.del); all = all.filter((p) => p.id !== b.dataset.del); draw(); }
      catch (e) { console.error(e); toast("삭제하지 못했어요. 권한을 확인해 주세요."); }
    }));
    listEl.querySelectorAll("[data-share]").forEach((b) => (b.onclick = () => copyText(`${location.origin}${location.pathname}#p-${b.dataset.share}`, "링크를 복사했어요")));
    listEl.querySelectorAll("[data-ics]").forEach((b) => (b.onclick = () => {
      const p = all.find((x) => x.id === b.dataset.ics);
      if (p) downloadFile(`${p.title}.ics`, icsFor(p), "text/calendar");
    }));
    listEl.querySelectorAll('details.post[data-type="board"]').forEach((d) => d.addEventListener("toggle", () => {
      if (d.open && !d.dataset.loaded) { d.dataset.loaded = "1"; loadComments(d); }
    }));
    // 공유받은 링크(#p-글번호)로 들어오면 그 글을 바로 펼쳐요
    if (!opened && location.hash.startsWith("#p-")) {
      const t = document.getElementById(location.hash.slice(1));
      if (t && listEl.contains(t)) { opened = true; t.open = true; setTimeout(() => t.scrollIntoView({ block: "center" }), 150); }
    }
  }
  const si = el.querySelector(".search");
  if (si) si.oninput = () => { q = si.value.trim().toLowerCase(); shown = pageSize || Infinity; draw(); };
  draw();
}

// 홈 화면용 한 줄 목록
export async function renderCompact(el, type, { limit = 4, upcoming = false, href = "notice.html", empty = "아직 없습니다." } = {}) {
  await ready;
  let list = await getPosts(type);
  if (type === "event") list = sortEvents(list, upcoming);
  list = list.slice(0, limit);
  el.innerHTML = list.length
    ? list.map((p) => {
        const ev = ddayInfo(p.eventDate);
        return `<a class="crow" href="${href}${p.sample ? "" : "#p-" + p.id}"><span class="t">${p.pinned ? '<span class="pin">고정</span> ' : ""}${p.sample ? '<span class="sample">예시</span> ' : ""}${esc(p.title)}</span><span class="d">${ev ? `${ev.md} · ${ev.label}` : fmtDate(p.createdAt)}</span></a>`;
      }).join("")
    : `<p class="empty">${status.denied ? DENIED_MSG : empty}</p>`;
}

// 설교: 날짜(직접 입력한 날짜 우선) 최신순, 설교자 표시
export const dotDate = (d) => String(d || "").replace(/-/g, ".");
export function sortSermons(list) {
  const key = (p) => p.sermonDate || (p.createdAt && p.createdAt.seconds ? new Date(p.createdAt.seconds * 1000).toISOString().slice(0, 10) : "");
  return [...list].sort((a, b) => key(b).localeCompare(key(a)));
}
export function sermonMeta(p) {
  const d = p.sermonDate ? dotDate(p.sermonDate) : fmtDate(p.createdAt);
  return [d, p.preacher, p.scripture].filter(Boolean).map(esc).join(" · ");
}
// 날짜 · 설교자 · 본문을 작은 알약으로
export function sermonChips(p) {
  const d = p.sermonDate ? dotDate(p.sermonDate) : fmtDate(p.createdAt);
  const c = (cls, t) => (t ? `<span class="sm-chip ${cls}">${esc(t)}</span>` : "");
  return `<div class="sm-meta">${c("d", d)}${c("p", p.preacher)}${c("s", p.scripture)}</div>`;
}
const thumbOf = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const playBtn = `<span class="play" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg></span>`;
const skelCards = (n) => Array.from({ length: n }, () => `<div class="sk-card"><div class="sk-thumb"></div><i></i><i class="s"></i></div>`).join("");

// 설교 영상: 맨 위에 최신 설교를 크게, 아래에는 지난 설교를 카드로 (눌러야 재생돼요)
export async function renderSermons(el, { limit = 0 } = {}) {
  el.className = "sm-wrap";
  el.innerHTML = `<div class="sm-latest sk"><div class="sk-thumb big"></div><div><i></i><i class="s"></i></div></div><div class="sm-grid">${skelCards(3)}</div>`;
  await ready;
  let list = sortSermons(await getPosts("sermon"));
  if (limit) list = list.slice(0, limit);
  if (!list.length) {
    el.innerHTML = status.denied
      ? `<p class="empty">${DENIED_MSG}</p>`
      : `<div class="sm-empty"><div class="sm-grid">${skelCards(3)}</div><p><b>말씀 영상을 준비하고 있어요.</b><br>곧 이곳에서 주일 말씀을 다시 만나 볼 수 있어요.</p></div>`;
    return;
  }
  const staff = (p) => (session.isStaff && !p.sample ? `<button type="button" class="chip-btn danger" data-del="${p.id}">삭제</button>` : "");
  const sample = (p) => (p.sample ? '<span class="sample">예시</span> ' : "");
  const [first, ...rest] = list;
  const fid = ytId(first.url);
  const latest = `<article class="sm-latest">
    ${fid ? `<div class="embed"><iframe src="https://www.youtube.com/embed/${fid}" allowfullscreen loading="lazy" title="${esc(first.title)}"></iframe></div>` : ""}
    <div class="sm-info"><span class="sm-badge">최신 설교</span><h3>${sample(first)}${esc(first.title)}</h3>${sermonChips(first)}${first.content ? `<p class="note">${rich(first.content)}</p>` : ""}${staff(first)}</div>
  </article>`;
  const card = (p) => {
    const id = ytId(p.url);
    return `<article class="sm-card" data-id="${id || ""}">
      <button type="button" class="sm-thumb" ${id ? "" : "disabled"} aria-label="${esc(p.title)} 재생">${id ? `<img src="${thumbOf(id)}" alt="" loading="lazy">` : ""}${playBtn}</button>
      <h4>${sample(p)}${esc(p.title)}</h4>${sermonChips(p)}${staff(p)}
    </article>`;
  };
  el.innerHTML = latest + (rest.length ? `<h3 class="sm-sub">지난 설교</h3><div class="sm-grid">${rest.map(card).join("")}</div>` : "");
  el.querySelectorAll(".sm-card .sm-thumb").forEach((b) => (b.onclick = () => {
    const id = b.closest(".sm-card").dataset.id; if (!id) return;
    b.outerHTML = `<div class="embed"><iframe src="https://www.youtube.com/embed/${id}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen title="설교 영상"></iframe></div>`;
  }));
  el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
    if (!(await askConfirm("이 영상을 삭제할까요?"))) return;
    try { await removePost(b.dataset.del); renderSermons(el, { limit }); } catch (e) { console.error(e); toast("삭제하지 못했어요"); }
  }));
}

// 사진 갤러리: 올린 사진이 없으면 '사진 자리'를 보여줘요 (photo-gallery-1.jpg ~)
export async function renderGallery(el, { limit = 0, category = "", onCats = null } = {}) {
  await ready;
  let list = await getPosts("gallery", { samples: false });
  if (onCats) onCats([...new Set(list.map((p) => p.category).filter(Boolean))]);
  if (category) list = list.filter((p) => p.category === category);
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">아직 올라온 사진이 없습니다.</p>`; return 0; }
  el.innerHTML = list.map((p) => `<figure class="shot"><img src="${safeImg(p.image)}" alt="${esc(p.title)}" loading="lazy">${p.title || p.category ? `<figcaption>${p.category ? `<span class="cat">${esc(p.category)}</span> ` : ""}${esc(p.title)}</figcaption>` : ""}${session.isStaff ? `<button type="button" class="chip-btn danger x" data-del="${p.id}">삭제</button>` : ""}</figure>`).join("");
  el.querySelectorAll(".shot img").forEach((im) => (im.onclick = () => {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = `<img src="${im.src}" alt="">`;
    box.onclick = () => box.remove();
    document.body.appendChild(box);
  }));
  el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
    if (!(await askConfirm("이 사진을 삭제할까요?"))) return;
    try { await removePost(b.dataset.del); renderGallery(el, { limit, category, onCats }); } catch (e) { console.error(e); toast("삭제하지 못했어요"); }
  }));
  return list.length;
}

// ---------- 확인 창 (삭제 전에 한 번 더 물어봐요) ----------
export function askConfirm(message, { ok = "삭제", danger = true } = {}) {
  return new Promise((resolve) => {
    const prev = document.activeElement;
    const box = document.createElement("div");
    box.className = "dlg";
    box.innerHTML = `<div class="dlg-box" role="alertdialog" aria-modal="true" aria-label="확인"><p>${esc(message).replace(/\n/g, "<br>")}</p><div class="actions"><button type="button" class="btn sm" data-n>취소</button><button type="button" class="btn sm ${danger ? "danger-solid" : "solid"}" data-y>${esc(ok)}</button></div></div>`;
    const done = (v) => { box.remove(); removeEventListener("keydown", key); prev && prev.focus && prev.focus(); resolve(v); };
    const key = (e) => { if (e.key === "Escape") done(false); };
    box.onclick = (e) => { if (e.target === box) done(false); };
    box.querySelector("[data-n]").onclick = () => done(false);
    box.querySelector("[data-y]").onclick = () => done(true);
    addEventListener("keydown", key);
    document.body.appendChild(box);
    box.querySelector("[data-n]").focus();
  });
}

// ---------- 내용 조각 ----------
export function renderTimes(worship, phone) {
  const rows = parseRows(worship).slice(0, 3);
  const cards = rows.map((r) => `<div class="tcard"><span class="k">${esc(r[0] || "")}</span><strong>${esc(r[1] || "")}</strong><span class="mute">${esc(r[2] || "")}</span></div>`);
  if (phone) cards.push(`<a class="tcard call" href="tel:${telHref(phone)}"><span class="k">문의</span><strong>${esc(phone)}</strong><span class="mute">눌러서 전화하기</span></a>`);
  return cards.join("") || `<p class="empty">준비 중입니다.</p>`;
}
export function renderWorship(text) {
  const rows = parseRows(text);
  if (!rows.length) return `<p class="empty">준비 중입니다.</p>`;
  return rows.map((r) => `<div class="row3"><strong>${esc(r[0] || "")}</strong><span>${esc(r[1] || "")}</span><span class="mute">${esc(r[2] || "")}</span></div>`).join("");
}
export function renderValues(text) {
  return parseRows(text).map((r, i) => `<article class="vcard"><span class="no">${String(i + 1).padStart(2, "0")}</span><h3>${esc(r[0] || "")}</h3><p>${rich(r[1] || "")}</p></article>`).join("");
}
export function renderActivities(text) {
  return parseRows(text).map((r, i) => `<article class="acard">${slot(`photo-activity-${i + 1}.jpg`, r[0] || "", "ac")}<div class="ab"><h3>${esc(r[0] || "")}</h3><p>${rich(r[1] || "")}</p>${r[2] ? `<span class="tag">${esc(r[2])}</span>` : ""}</div></article>`).join("");
}
export function renderTimeline(text) {
  return `<ol class="timeline">${parseRows(text).map((r) => `<li><b>${esc(r[0] || "")}</b><span>${esc(r[1] || "")}</span></li>`).join("")}</ol>`;
}
export function renderFaq(text) {
  return parseRows(text).map((r) => `<details class="faq"><summary>${esc(r[0] || "")}</summary><p>${rich(r.slice(1).join(" | "))}</p></details>`).join("");
}
export function renderPeople(staff, leaders) {
  const tbl = (title, text, cls) => {
    const rows = parseRows(text);
    if (!rows.length) return "";
    return `<section class="pt ${cls}"><h3>${title}<small>${rows.length}</small></h3><ul>${rows.map((r) => `<li><span class="role">${esc(r[0] || "")}</span><b class="nm">${esc(r[1] || "")}</b></li>`).join("")}</ul></section>`;
  };
  const a = tbl("섬기는 분들", staff, "staff"), b = tbl("학생 임원", leaders, "leaders");
  if (!a && !b) return `<p class="empty">준비 중입니다.</p>`;
  return `<div class="people-grid${a && b ? " two" : ""}">${a}${b}</div>`;
}
export function renderTransport(text) {
  const rows = parseRows(text);
  return rows.map((r) => `<div class="row2"><span>${esc(r[0] || "")}</span><strong>${esc(r.slice(1).join(" | "))}</strong></div>`).join("");
}
export function renderLocation(el, site) {
  const q = encodeURIComponent(site.mapQuery || site.address);
  el.innerHTML = `
    <div class="loc">
      <div class="map"><iframe src="https://maps.google.com/maps?q=${q}&z=17&output=embed" title="지도" loading="lazy"></iframe></div>
      <div class="loc-bar">
        <div class="loc-addr">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
          <span class="addr">${esc(site.address)}</span>
          <button type="button" class="copy" id="copy-addr" aria-label="주소 복사">복사</button>
        </div>
        <div class="loc-btns">
          <a class="btn sm kakao" target="_blank" rel="noopener" href="https://map.kakao.com/link/search/${q}">카카오맵</a>
          <a class="btn sm naver" target="_blank" rel="noopener" href="https://map.naver.com/v5/search/${q}">네이버지도</a>
        </div>
      </div>
      ${parseRows(site.transport).length ? `<div class="transport">${renderTransport(site.transport)}</div>` : ""}
    </div>`;
  const cp = el.querySelector("#copy-addr");
  cp.onclick = () => { copyText(site.address, "주소를 복사했어요"); cp.textContent = "복사됨 ✓"; cp.classList.add("done"); setTimeout(() => { cp.textContent = "복사"; cp.classList.remove("done"); }, 1600); };
}

export const NOT_CONFIGURED_HTML = `<div class="note-box"><strong>아직 Firebase가 연결되지 않았어요.</strong><br><code>firebase-config.js</code> 파일에 Firebase 정보를 넣으면 로그인과 관리 기능이 켜집니다.</div>`;

// ---------- 화면 틀 연결 (상단바·하단은 layout.js 가 먼저 그려요) ----------
export function mountLayout(active) {
  // 주소창에 #오시는길 같은 표시가 있으면, 내용이 다 그려진 뒤에 한 번 더 그 자리로 맞춰요
  if (location.hash.length > 1) {
    let moved = false;
    const stop = () => (moved = true);
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((ev) => addEventListener(ev, stop, { once: true, passive: true }));
    const fix = () => { if (moved) return; const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView({ block: "start" }); };
    [500, 1200, 2400].forEach((ms) => setTimeout(fix, ms));
    addEventListener("load", () => setTimeout(fix, 100));
  }
  const sync = () => L.setAuth(session.user ? { user: true, nick: session.nick, role: session.role } : { user: false });
  authReady.then(sync);
  onSessionChange(sync);
  document.addEventListener("dh:logout", logout);

  getSite().then(async (s) => {
    L.renderFooter(s);
    const u = safeUrl(s.churchUrl); if (u) document.querySelectorAll(".church-link").forEach((a) => (a.href = u));
    // 관리 페이지에서 올린 배너 사진
    const h = document.getElementById("page-hero");
    if (h && h.dataset.banner) { const b = safeImg(await getSiteImage("banner_" + h.dataset.banner)); if (b) L.setBanner(b); }
    window.DH = { getSite, getPosts, session, CONTENT, esc, rich, site: s };
    document.dispatchEvent(new CustomEvent("dh:ready", { detail: window.DH }));
    // 챗봇: 화면·디자인·답변은 모두 chatbot.js 한 파일에 있어요
    import("./chatbot.js").then((m) => m.default && m.default({ CONTENT, DH: window.DH, site: s })).catch((e) => console.warn("chatbot.js", e));
  });
}
