// ============================================================
// 공통 기능: Firebase 연결, 로그인 상태, 상단/하단, 글 목록 등
// 모든 페이지가 이 파일을 불러서 씁니다.
// ============================================================
import { firebaseConfig } from "./firebase-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export { A, F };

// firebase-config.js 를 아직 안 채웠으면 false → 기본 내용만 보여줍니다
export const configured = !!(firebaseConfig && firebaseConfig.apiKey && !String(firebaseConfig.apiKey).startsWith("여기"));

export let auth = null;
export let db = null;
if (configured) {
  const app = initializeApp(firebaseConfig);
  auth = A.getAuth(app);
  db = F.getFirestore(app);
}

// ---------- 사이트 기본 내용 (관리자 모드에서 바꾼 값이 있으면 그 값이 우선) ----------
export const DEFAULTS = {
  churchName: "대전대흥교회 청소년부",
  slogan: "하나님이 보시기에 기쁘신 교회",
  subtitle: "말씀 안에서 자라고, 서로 사랑하며, 세상의 빛이 되는 청소년 공동체",
  heroImage: "",
  intro: "대전대흥교회는 대한예수교장로회(통합)에 소속된 건강한 교회입니다. 대전대흥교회 청소년부는 중·고등학생들이 하나님을 예배하고 사랑을 나누는 공동체로 하나님 나라의 확장을 위해 힘써 일하는 교회입니다. 중·고등학생이라면 누구나 함께 예배할 수 있습니다.| 담임목사 : 권신재 | 청소년부 예배 문의 : 장세아 042-123-1234",
  mission: "말씀으로 세워지고 예배로 하나 되는 청소년 공동체",
  vision: "다음 세대를 이끄는 믿음의 사람을 길러냅니다.",
  worship: "주일 예배 | 일요일 오전 11:00 | 1층 청소년/청년부실",
  verse: "",
  verseRef: "",
  newcomer: "예배에 오세요 | 일요일 오전 11:00, 청소년/청년부실로 편하게 오세요.\n환영해 드려요 | 교사와 친구들이 반갑게 맞이하고 자리를 안내해 드려요.\n소그룹과 연결돼요 | 또래 친구들과 함께하는 소그룹에서 신앙을 나눠요.",
  leaders: "회장 | 오주환\n부회장 | 김철수\n총무 | 이영희\n회계 | 이영희",
  staff: "담당 교역자 | 장세아목사\n부장 | 김영삼\n총무 | 변의백\n회계 | 이지혜\n교사 | 김정숙 김준호 백성현 양미소 오윤지 오준 황소영",
  playlist: "",
  kakao: "",
  instagram: "",
  youtube: "",
  churchUrl: "http://www.dhchurch.org/",
  address: "대전광역시 중구 충무로 11번길 46 (청소년/청년부실)",
  mapQuery: "대전광역시 중구 충무로 11번길 46",
  phone: "042-123-4567",
  email: "dhchurchyouth@gmail.com"
};

// 설교영상이 하나도 없을 때 보여주는 예시 영상 (관리자 모드에서 설교영상을 올리면 자동으로 사라져요)
export const SAMPLE_SERMON = { sample: true, title: "청소년부 소개 영상", url: "https://youtu.be/8xYoSxxNGhg", content: "" };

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

// ---------- 로그인 상태 ----------
export const session = { user: null, profile: null, isAdmin: false };
export const ready = new Promise((resolve) => {
  if (!configured) { resolve(session); return; }
  A.onAuthStateChanged(auth, async (u) => {
    session.user = u; session.profile = null; session.isAdmin = false;
    if (u) {
      try {
        const ref = F.doc(db, "users", u.uid);
        const s = await F.getDoc(ref);
        if (s.exists()) {
          session.profile = s.data();
          session.isAdmin = s.data().role === "admin";
        } else {
          // 가입 도중 문제가 있어 회원 정보가 없으면 자동으로 만들어 줍니다
          const p = { name: u.displayName || (u.email || "회원").split("@")[0], email: u.email || "", role: "member", createdAt: F.serverTimestamp() };
          await F.setDoc(ref, p);
          session.profile = p;
        }
      } catch (e) { console.warn("회원 정보를 불러오지 못했습니다", e); }
    }
    resolve(session);
  });
});
export async function logout() { await A.signOut(auth); location.href = "index.html"; }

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
    arr.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    return arr;
  } catch (e) { console.warn(e); return []; }
}
export async function addPost(type, data) {
  const u = session.user;
  return F.addDoc(F.collection(db, "posts"), {
    type, title: "", content: "", url: "", image: "", ...data,
    author: session.profile?.name || u.displayName || u.email,
    uid: u.uid,
    createdAt: F.serverTimestamp()
  });
}
export async function removePost(id) { return F.deleteDoc(F.doc(db, "posts", id)); }

function canDelete(p) {
  return session.isAdmin || (p.type === "board" && session.user && p.uid === session.user.uid);
}

function postHTML(p) {
  const url = safeUrl(p.url), img = safeImg(p.image);
  let body = "";
  if (url && ytId(url)) body += `<div class="embed"><iframe src="https://www.youtube.com/embed/${ytId(url)}" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>`;
  else if (url) body += `<p><a class="link" href="${esc(url)}" target="_blank" rel="noopener">링크 열기 →</a></p>`;
  if (img) body += `<img class="post-img" src="${img}" alt="">`;
  if (p.content) body += `<div class="prose">${nl2br(esc(p.content))}</div>`;
  if (canDelete(p)) body += `<p><button class="btn sm danger" data-del="${p.id}">삭제</button></p>`;
  return `<details class="post"><summary><span class="t">${esc(p.title)}</span>${p.type === "board" ? `<span class="a">${esc(p.author)}</span>` : ""}<span class="d">${fmtDate(p.createdAt)}</span></summary><div class="bd">${body}</div></details>`;
}

export async function renderPostList(el, type, opts = {}) {
  const { limit = 0, empty = "아직 올라온 글이 없습니다." } = opts;
  await ready;
  let list = await getPosts(type);
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">${empty}</p>`; return; }
  el.classList.add("posts");
  el.innerHTML = list.map(postHTML).join("");
  el.querySelectorAll("[data-del]").forEach((b) => {
    b.onclick = async () => {
      if (!confirm("이 글을 삭제할까요?")) return;
      await removePost(b.dataset.del);
      renderPostList(el, type, opts);
    };
  });
}

// 설교 영상 (영상을 바로 보여주는 형태)
export async function renderSermons(el, { limit = 0 } = {}) {
  await ready;
  let list = await getPosts("sermon");
  if (!list.length) list = [SAMPLE_SERMON];
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">아직 올라온 설교 영상이 없습니다.</p>`; return; }
  el.innerHTML = list.map((p) => {
    const id = ytId(p.url);
    return `<article class="sermon">${id ? `<div class="embed"><iframe src="https://www.youtube.com/embed/${id}" allowfullscreen loading="lazy" title="${esc(p.title)}"></iframe></div>` : ""}<h3>${esc(p.title)}</h3><div class="d">${fmtDate(p.createdAt)}</div>${p.content ? `<p class="note">${nl2br(esc(p.content))}</p>` : ""}${session.isAdmin && !p.sample ? `<p style="margin-top:8px"><button class="btn sm danger" data-del="${p.id}">삭제</button></p>` : ""}</article>`;
  }).join("");
  el.querySelectorAll("[data-del]").forEach((b) => {
    b.onclick = async () => {
      if (!confirm("이 영상을 삭제할까요?")) return;
      await removePost(b.dataset.del);
      renderSermons(el, { limit });
    };
  });
}

// 사진 갤러리
export async function renderGallery(el, { limit = 0 } = {}) {
  await ready;
  let list = await getPosts("gallery");
  if (limit) list = list.slice(0, limit);
  if (!list.length) { el.innerHTML = `<p class="empty">아직 올라온 사진이 없습니다.</p>`; return; }
  el.innerHTML = list.map((p) => `<figure class="shot"><img src="${safeImg(p.image)}" alt="${esc(p.title)}" loading="lazy">${p.title ? `<figcaption>${esc(p.title)}</figcaption>` : ""}${session.isAdmin ? `<button class="btn sm danger x" data-del="${p.id}">삭제</button>` : ""}</figure>`).join("");
  el.querySelectorAll(".shot img").forEach((im) => {
    im.onclick = () => {
      const box = document.createElement("div");
      box.className = "lightbox";
      box.innerHTML = `<img src="${im.src}" alt="">`;
      box.onclick = () => box.remove();
      document.body.appendChild(box);
    };
  });
  el.querySelectorAll("[data-del]").forEach((b) => {
    b.onclick = async () => {
      if (!confirm("이 사진을 삭제할까요?")) return;
      await removePost(b.dataset.del);
      renderGallery(el, { limit });
    };
  });
}

// 예배 안내 / 사람 목록 / 새친구 단계 / 오시는 길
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
export function renderSteps(text) {
  return parseRows(text).map((r, i) => `<div class="step"><span class="num">${i + 1}</span><h3>${esc(r[0] || "")}</h3><p>${esc(r[1] || "")}</p></div>`).join("");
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

export const NOT_CONFIGURED_HTML = `<div class="note-box"><strong>아직 Firebase가 연결되지 않았어요.</strong><br><code>firebase-config.js</code> 파일에 Firebase 정보를 넣으면 로그인과 관리자 기능이 켜집니다.</div>`;

// ---------- 상단 메뉴 / 하단 ----------
const NAV = [
  { key: "about", label: "교회소개", href: "about.html", sub: [["사명과 비전", "about.html#mission"], ["예배 안내", "about.html#worship"], ["학생 임원", "about.html#leaders"], ["섬기는 사람들", "about.html#staff"]] },
  { key: "sermon", label: "설교", href: "sermon.html", sub: [["설교영상", "sermon.html#video"], ["공과공부", "sermon.html#lesson"]] },
  { key: "notice", label: "공지사항", href: "notice.html", sub: [["공지", "notice.html#notice"], ["행사 안내", "notice.html#event"], ["주보", "notice.html#bulletin"]] },
  { key: "community", label: "커뮤니티", href: "community.html", sub: [["사진 갤러리", "community.html#gallery"], ["게시판", "community.html#board"]] }
];

export function mountLayout(active) {
  const hd = document.getElementById("site-header");
  if (hd) {
    hd.innerHTML = `<div class="hd"><div class="wrap">
      <a class="brand" href="index.html"><img src="logo.png" alt="" onerror="this.remove()"><span>${esc(DEFAULTS.churchName)}</span></a>
      <button class="burger" id="burger" aria-label="메뉴">메뉴</button>
      <ul class="menu" id="menu">
        ${NAV.map((n) => `<li><a href="${n.href}" class="${n.key === active ? "on" : ""}">${n.label}</a><ul class="sub">${n.sub.map((s) => `<li><a href="${s[1]}">${s[0]}</a></li>`).join("")}</ul></li>`).join("")}
        <li><a href="index.html#newcomer">새친구 안내</a></li>
        <li id="auth-slot"><a href="login.html?next=${encodeURIComponent(location.pathname.split("/").pop() || "index.html")}">로그인</a></li>
        <li id="cta-slot"></li>
      </ul></div></div>`;
    { const bg = document.getElementById("burger"); bg.setAttribute("aria-expanded", "false"); bg.onclick = () => bg.setAttribute("aria-expanded", String(hd.firstElementChild.classList.toggle("open"))); }
    ready.then(() => {
      const slot = document.getElementById("auth-slot");
      if (session.user) {
        const name = session.profile?.name || session.user.displayName || "회원";
        slot.outerHTML = `<li class="who">${esc(name)}님</li>${session.isAdmin ? `<li><a href="admin.html" class="${active === "admin" ? "on" : ""}">관리자</a></li>` : ""}<li><button id="logout-btn">로그아웃</button></li>`;
        document.getElementById("logout-btn").onclick = logout;
      }
    });
    getSite().then((s) => {
      const k = safeUrl(s.kakao);
      if (k) document.getElementById("cta-slot").innerHTML = `<a class="btn accent sm" href="${esc(k)}" target="_blank" rel="noopener">카카오톡 문의</a>`;
    });
  }
  const ft = document.getElementById("site-footer");
  if (ft) {
    getSite().then((s) => {
      const links = [["카카오톡", s.kakao], ["인스타그램", s.instagram], ["유튜브", s.youtube], ["대전대흥교회", s.churchUrl]]
        .filter(([, u]) => safeUrl(u)).map(([n, u]) => `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${n}</a>`).join("");
      ft.innerHTML = `<footer class="ft"><div class="wrap">
        <div class="ft-top"><strong>${esc(s.churchName)}</strong><div class="ft-links">${links}</div></div>
        <div class="ft-bottom"><span>${esc(s.address)}</span><span>${esc(s.phone)}</span><span>${esc(s.email)}</span><span>© ${new Date().getFullYear()} ${esc(s.churchName)}</span></div>
      </div></footer>`;
    });
  }
}

// 청소년부 안내 도우미(챗봇) — 관리자·로그인 화면에서는 자동으로 숨겨져요
import("./chatbot.js").then((m) => m.initChatbot()).catch((e) => console.warn("챗봇을 불러오지 못했습니다", e));
