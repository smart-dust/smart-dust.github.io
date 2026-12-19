// ============================================================
// 공통 기능: Firebase 연결, 로그인·권한, 상단/하단, 글 목록 등
// 모든 페이지가 이 파일을 불러서 씁니다.
// 권한: guest(비로그인) / member(일반 회원) / staff(운영진) / admin(관리자)
// ============================================================
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { A, F };

export const configured = !!(firebaseConfig && firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("여기"));

export let auth = null;
export let db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  auth = A.getAuth(app);
  db = F.getFirestore(app);
}

// 회원가입 중에는 회원 정보를 자동으로 만들지 않도록 하는 표시
export const flags = { signingUp: false };

// ---------- 사이트 기본 내용 (관리 페이지에서 바꾼 값이 있으면 그 값이 우선) ----------
export const DEFAULTS = {
  churchName: "대전대흥교회 청소년부",
  slogan: "하나님이 보시기에 기쁘신 교회",
  subtitle: "말씀 안에서 자라고, 서로 사랑하며, 세상의 빛이 되는 청소년 공동체",
  heroImage: "",
  loginImage: "",
  intro: "대전대흥교회 청소년부는 청소년들이 말씀 안에서 자라고, 서로 사랑하며, 세상 속에서 빛이 되도록 돕는 공동체입니다.",
  mission: "말씀으로 세워지고 예배로 하나 되는 청소년 공동체",
  vision: "다음 세대를 이끄는 믿음의 사람을 길러냅니다.",
  worship: "주일 예배 | 일요일 오전 11:00 | 교육선교관 2층\n금요 모임 | 금요일 저녁 7:30 | 교육선교관 2층",
  verse: "",
  verseRef: "",
  newcomer: "예배에 오세요 | 일요일 오전 11:00, 교육선교관 2층으로 편하게 오세요.\n환영해 드려요 | 교사와 친구들이 반갑게 맞이하고 자리를 안내해 드려요.\n소그룹과 연결돼요 | 또래 친구들과 함께하는 소그룹에서 신앙을 나눠요.",
  leaders: "회장 | 홍길동\n부회장 | 김철수\n총무 | 이영희",
  staff: "담당 교역자 | 김목사\n부장 | 이집사\n교사 | 박선생",
  playlist: "",
  kakao: "",
  instagram: "",
  youtube: "",
  churchUrl: "http://www.dhchurch.org/",
  address: "대전광역시 중구 충무로 11번길 43 (교육선교관 2층)",
  mapQuery: "대전광역시 중구 충무로 11번길 43",
  phone: "042-123-4567",
  email: "youth@dhchurch.org"
};

let siteCache = null;
export async function getSite() {
  if (siteCache) return siteCache;
  let data = {};
  if (configured) {
    try {
      const s = await F.getDoc(F.doc(db, "settings", "site"));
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

export const ready = new Promise((resolve) => {
  if (!configured) { resolve(session); return; }
  A.onAuthStateChanged(auth, async (u) => {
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
    resolve(session);
  });
});
export async function logout() { await A.signOut(auth); location.href = "index.html"; }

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
  return String(text || "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("|").map((s) => s.trim()));
}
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
  return /^[\w-]+\.html$/.test(page) ? `login.html?next=${page}` : "login.html";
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
// 로그인·회원가입 페이지의 배경 사진
export async function applyAuthBackground(el) {
  const s = await getSite();
  const img = safeImg(s.loginImage) || safeImg(s.heroImage);
  if (img) { el.style.backgroundImage = `url("${img.replace(/"/g, "%22")}")`; el.classList.add("has-img"); }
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

// ---------- 글(공지/행사/주보/설교/공과/게시판/갤러리) ----------
export async function getPosts(type) {
  if (!configured) return [];
  try {
    const q = F.query(F.collection(db, "posts"), F.where("type", "==", type));
    const s = await F.getDocs(q);
    const arr = s.docs.map((d) => ({ id: d.id, ...d.data() }));
    arr.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.createdAt?.seconds ?? 1e12) - (a.createdAt?.seconds ?? 1e12));
    return arr;
  } catch (e) { console.warn(e); return []; }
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
    const s = await F.getDocs(F.query(F.collection(db, "comments"), F.where("postId", "==", postId)));
    return s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt?.seconds ?? 1e12) - (b.createdAt?.seconds ?? 1e12));
  } catch (e) { console.warn(e); return []; }
}

function canDelete(p) { return session.isStaff || (p.type === "board" && session.user && p.uid === session.user.uid); }

function postHTML(p) {
  const url = safeUrl(p.url), img = safeImg(p.image), ev = ddayInfo(p.eventDate);
  let body = "";
  if (url && ytId(url)) body += `<div class="embed"><iframe src="https://www.youtube.com/embed/${ytId(url)}" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>`;
  else if (url) body += `<p><a class="link" href="${esc(url)}" target="_blank" rel="noopener">링크 열기 →</a></p>`;
  if (img) body += `<img class="post-img" src="${img}" alt="">`;
  if (p.content) body += `<div class="prose">${nl2br(esc(p.content))}</div>`;
  if (p.type === "board") body += `<div class="cm"></div>`;
  if (canDelete(p)) body += `<p><button class="btn sm danger" data-del="${p.id}">삭제</button></p>`;
  return `<details class="post" data-id="${p.id}" data-type="${p.type}"><summary>${p.pinned ? '<span class="pin">고정</span>' : ""}${ev ? `<span class="evb${ev.diff < 0 ? " past" : ""}">${ev.md} · ${ev.label}</span>` : ""}<span class="t">${esc(p.title)}</span>${p.type === "board" ? `<span class="a">${esc(p.author)}</span>` : ""}<span class="d">${fmtDate(p.createdAt)}</span></summary><div class="bd">${body}</div></details>`;
}

async function loadComments(d) {
  const postId = d.dataset.id, box = d.querySelector(".cm");
  if (!box) return;
  const list = await getComments(postId);
  box.innerHTML = `<h4>댓글 ${list.length}</h4>
    ${list.map((c) => `<div class="cmt"><div><b>${esc(c.author)}</b> <span class="mute">${fmtDate(c.createdAt)}</span>${session.isStaff || (session.user && c.uid === session.user.uid) ? ` <button class="link-btn" data-cdel="${c.id}">삭제</button>` : ""}</div><p>${nl2br(esc(c.content))}</p></div>`).join("")}
    ${session.user ? `<form class="cm-form"><input type="text" maxlength="500" placeholder="댓글을 입력하세요" required><button class="btn sm solid" type="submit">등록</button></form>` : `<p class="mute"><a class="link" href="${loginHref()}">로그인</a> 후 댓글을 쓸 수 있어요.</p>`}`;
  box.querySelectorAll("[data-cdel]").forEach((b) => (b.onclick = async () => {
    if (!confirm("댓글을 삭제할까요?")) return;
    await F.deleteDoc(F.doc(db, "comments", b.dataset.cdel));
    loadComments(d);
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
    } catch (err) { console.error(err); alert("댓글을 등록하지 못했습니다."); }
  };
}

// 펼쳐지는 글 목록 (검색, 더보기 지원)
export async function renderPostList(el, type, opts = {}) {
  const { limit = 0, empty = "아직 올라온 글이 없습니다.", search = false, pageSize = 0, upcoming = false } = opts;
  await ready;
  let all = await getPosts(type);
  if (type === "event") all = sortEvents(all, upcoming);
  if (limit) all = all.slice(0, limit);
  if (!all.length) { el.innerHTML = `<p class="empty">${empty}</p>`; return; }
  el.innerHTML = `${search ? `<div class="search-row"><input type="search" class="search" placeholder="제목·내용으로 검색" aria-label="검색"></div>` : ""}<div class="plist"></div><div class="more-wrap"></div>`;
  const listEl = el.querySelector(".plist"), moreEl = el.querySelector(".more-wrap");
  let q = "", shown = pageSize || Infinity;
  function draw() {
    const f = all.filter((p) => !q || `${p.title} ${p.content}`.toLowerCase().includes(q));
    if (!f.length) { listEl.innerHTML = `<p class="empty">${q ? "검색 결과가 없습니다." : empty}</p>`; moreEl.innerHTML = ""; return; }
    listEl.innerHTML = f.slice(0, shown).map(postHTML).join("");
    moreEl.innerHTML = f.length > shown ? `<button class="btn" type="button">더보기 (${f.length - shown})</button>` : "";
    const mb = moreEl.querySelector("button");
    if (mb) mb.onclick = () => { shown += pageSize; draw(); };
    listEl.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
      if (!confirm("이 글을 삭제할까요?")) return;
      await removePost(b.dataset.del);
      all = all.filter((p) => p.id !== b.dataset.del);
      draw();
    }));
    listEl.querySelectorAll('details.post[data-type="board"]').forEach((d) => d.addEventListener("toggle", () => {
      if (d.open && !d.dataset.loaded) { d.dataset.loaded = "1"; loadComments(d); }
    }));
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
        return `<a class="crow" href="${href}"><span class="t">${p.pinned ? '<span class="pin">고정</span> ' : ""}${esc(p.title)}</span><span class="d">${ev ? `${ev.md} · ${ev.label}` : fmtDate(p.createdAt)}</span></a>`;
      }).join("")
    : `<p class="empty">${empty}</p>`;
}

// 설교 영상
export async function renderSermons(el, { limit = 0 } = {}) {
  await ready;
  let list = await getPosts("sermon");
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">아직 올라온 설교 영상이 없습니다.</p>`; return; }
  el.innerHTML = list.map((p) => {
    const id = ytId(p.url);
    return `<article class="sermon">${id ? `<div class="embed"><iframe src="https://www.youtube.com/embed/${id}" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>` : ""}<h3>${esc(p.title)}</h3><div class="d">${fmtDate(p.createdAt)}</div>${p.content ? `<p class="note">${nl2br(esc(p.content))}</p>` : ""}${session.isStaff ? `<p style="margin-top:8px"><button class="btn sm danger" data-del="${p.id}">삭제</button></p>` : ""}</article>`;
  }).join("");
  el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
    if (!confirm("이 영상을 삭제할까요?")) return;
    await removePost(b.dataset.del);
    renderSermons(el, { limit });
  }));
}

// 사진 갤러리
export async function renderGallery(el, { limit = 0 } = {}) {
  await ready;
  let list = await getPosts("gallery");
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">아직 올라온 사진이 없습니다.</p>`; return; }
  el.innerHTML = list.map((p) => `<figure class="shot"><img src="${safeImg(p.image)}" alt="${esc(p.title)}" loading="lazy">${p.title ? `<figcaption>${esc(p.title)}</figcaption>` : ""}${session.isStaff ? `<button class="btn sm danger x" data-del="${p.id}">삭제</button>` : ""}</figure>`).join("");
  el.querySelectorAll(".shot img").forEach((im) => (im.onclick = () => {
    const box = document.createElement("div");
    box.className = "lightbox";
    box.innerHTML = `<img src="${im.src}" alt="">`;
    box.onclick = () => box.remove();
    document.body.appendChild(box);
  }));
  el.querySelectorAll("[data-del]").forEach((b) => (b.onclick = async () => {
    if (!confirm("이 사진을 삭제할까요?")) return;
    await removePost(b.dataset.del);
    renderGallery(el, { limit });
  }));
}

// 예배 안내 / 사람 목록 / 오시는 길
export function renderWorship(text) {
  const rows = parseRows(text);
  if (!rows.length) return `<p class="empty">준비 중입니다.</p>`;
  return rows.map((r) => `<div class="row3"><strong>${esc(r[0] || "")}</strong><span>${esc(r[1] || "")}</span><span class="mute">${esc(r[2] || "")}</span></div>`).join("");
}
export function renderPeople(text) {
  const rows = parseRows(text);
  if (!rows.length) return `<p class="empty">준비 중입니다.</p>`;
  return rows.map((r) => `<div class="row2"><span>${esc(r[0] || "")}</span><strong>${esc(r[1] || "")}</strong></div>`).join("");
}
export function renderLocation(el, site) {
  const q = encodeURIComponent(site.mapQuery || site.address);
  el.innerHTML = `
    <p class="addr">${esc(site.address)}</p>
    <div class="map"><iframe src="https://maps.google.com/maps?q=${q}&z=17&output=embed" title="지도" loading="lazy"></iframe></div>
    <div class="actions">
      <a class="btn" target="_blank" rel="noopener" href="https://map.kakao.com/link/search/${q}">카카오맵</a>
      <a class="btn" target="_blank" rel="noopener" href="https://map.naver.com/v5/search/${q}">네이버지도</a>
    </div>`;
}

export const NOT_CONFIGURED_HTML = `<div class="note-box"><strong>아직 Firebase가 연결되지 않았어요.</strong><br><code>firebase-config.js</code> 파일에 Firebase 정보를 넣으면 로그인과 관리 기능이 켜집니다.</div>`;

// ---------- 상단 메뉴 / 하단 ----------
const NAV = [
  { key: "about", label: "교회소개", href: "about.html", sub: [["사명과 비전", "about.html#mission"], ["예배 안내", "about.html#worship"], ["학생 임원", "about.html#leaders"], ["섬기는 사람들", "about.html#staff"], ["오시는 길", "about.html#location"]] },
  { key: "sermon", label: "설교", href: "sermon.html", sub: [["설교영상", "sermon.html#video"], ["공과공부", "sermon.html#lesson"]] },
  { key: "notice", label: "공지사항", href: "notice.html", sub: [["공지", "notice.html#notice"], ["행사 안내", "notice.html#event"], ["주보", "notice.html#bulletin"]] },
  { key: "community", label: "커뮤니티", href: "community.html", sub: [["사진 갤러리", "community.html#gallery"], ["게시판", "community.html#board"]] }
];
const ROLE_LABEL = { admin: "관리자", staff: "운영진", member: "일반 회원" };

export function mountLayout(active) {
  if (!document.querySelector('link[rel~="icon"]')) {
    const l = document.createElement("link"); l.rel = "icon"; l.href = "logo.png"; document.head.appendChild(l);
  }
  const hd = document.getElementById("site-header");
  if (hd) {
    hd.innerHTML = `<div class="hd" id="hd"><div class="wrap">
      <a class="brand" href="index.html"><img src="logo.png" alt="" onerror="this.remove()"><span>${esc(DEFAULTS.churchName)}</span></a>
      <button class="burger" id="burger" aria-expanded="false">메뉴</button>
      <ul class="menu" id="menu">
        ${NAV.map((n) => `<li><a href="${n.href}" class="${n.key === active ? "on" : ""}">${n.label}</a><ul class="sub">${n.sub.map((s) => `<li><a href="${s[1]}">${s[0]}</a></li>`).join("")}</ul></li>`).join("")}
        <li class="auth-li"><a href="${loginHref()}" class="${active === "login" ? "on" : ""}">로그인</a></li>
        <li class="auth-li"><a href="signup.html" class="${active === "signup" ? "on" : ""}">회원가입</a></li>
        <li class="ext"><a class="btn sm solid" id="church-link" href="${esc(DEFAULTS.churchUrl)}" target="_blank" rel="noopener">본교 바로가기 ↗</a></li>
      </ul></div></div>`;
    const burger = document.getElementById("burger");
    burger.onclick = () => {
      const open = document.getElementById("hd").classList.toggle("open");
      burger.setAttribute("aria-expanded", open);
    };
    hd.querySelectorAll(".menu a").forEach((a) => a.addEventListener("click", () => document.getElementById("hd").classList.remove("open")));
    ready.then(() => {
      if (!session.user) return;
      const lis = hd.querySelectorAll(".auth-li");
      lis[0].outerHTML = `<li class="user"><a href="mypage.html" class="${active === "mypage" ? "on" : ""}">${esc(session.nick)}님</a><ul class="sub">
        <li><span class="role-tag">${ROLE_LABEL[session.role] || "일반 회원"}</span></li>
        <li><a href="mypage.html">내 정보</a></li>
        ${session.isStaff ? `<li><a href="admin.html">관리 페이지</a></li>` : ""}
        <li><button type="button" id="logout-btn">로그아웃</button></li></ul></li>`;
      lis[1].remove();
      document.getElementById("logout-btn").onclick = logout;
    });
    getSite().then((s) => { const u = safeUrl(s.churchUrl); if (u) document.getElementById("church-link").href = u; });
  }

  // 스크롤: 상단바 그림자 + 맨 위로 버튼
  const top = document.createElement("button");
  top.className = "totop"; top.setAttribute("aria-label", "맨 위로"); top.textContent = "↑";
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(top);
  const onScroll = () => {
    document.getElementById("hd")?.classList.toggle("scrolled", scrollY > 8);
    top.classList.toggle("show", scrollY > 500);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 스크롤 등장 효과: 화면 아래에 있는 .rv 영역만 숨겼다가 보이면 나타나게 해요
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".rv").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rv-pre"); io.observe(el); }
    });
  }

  const ft = document.getElementById("site-footer");
  if (ft) {
    getSite().then((s) => {
      const links = [["카카오톡", s.kakao], ["인스타그램", s.instagram], ["유튜브", s.youtube], ["대전대흥교회", s.churchUrl]]
        .filter(([, u]) => safeUrl(u)).map(([n, u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${n}</a>`).join("");
      ft.innerHTML = `<footer class="ft"><div class="wrap">
        <div class="ft-top"><strong>${esc(s.churchName)}</strong><div class="ft-links">${links}</div></div>
        <div class="ft-bottom"><span>${esc(s.address)}</span><span>${esc(s.phone)}</span><span>${esc(s.email)}</span></div>
        <div class="ft-bottom ft-small"><a href="policy.html#privacy">개인정보처리방침</a><a href="policy.html#terms">이용약관</a><span>© ${new Date().getFullYear()} ${esc(s.churchName)}</span></div>
      </div></footer>`;
    });
  }
}

// 청소년부 안내 도우미(챗봇) — 관리자·로그인 화면에서는 자동으로 숨겨져요
import("./chatbot.js").then((m) => m.initChatbot()).catch((e) => console.warn("챗봇을 불러오지 못했습니다", e));
