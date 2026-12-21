// ============================================================
// 화면 틀(상단바·하단·맨 위로 버튼·챗봇)
// Firebase 없이 바로 그려져서, 페이지를 옮겨도 상단바가 깜빡이지 않아요.
// ============================================================
import { CONTENT } from "./content.js";

const NAV = [
  { key: "about", label: "교회소개", href: "about.html", sub: [["사명과 비전", "about.html#mission"], ["우리가 하는 일", "about.html#activities"], ["섬기는 사람들", "about.html#people"], ["오시는 길", "about.html#location"]] },
  { key: "sermon", label: "설교", href: "sermon.html", sub: [["설교영상", "sermon.html#video"], ["공과공부", "sermon.html#lesson"]] },
  { key: "notice", label: "공지사항", href: "notice.html", sub: [["공지", "notice.html#notice"], ["행사 안내", "notice.html#event"], ["주보", "notice.html#bulletin"]] },
  { key: "community", label: "커뮤니티", href: "community.html", sub: [["사진 갤러리", "community.html#gallery"], ["게시판", "community.html#board"]] }
];
const ROLE_LABEL = { admin: "관리자", staff: "운영진", member: "일반 회원" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "").trim()) ? String(u).trim() : "");
const KEY = "dh_session";
const page = document.body.dataset.page || "";

function cached() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
function saveCache(s) { try { s.user ? localStorage.setItem(KEY, JSON.stringify(s)) : localStorage.removeItem(KEY); } catch (e) {} }
function loginHref() {
  const p = location.pathname.split("/").pop() || "index.html";
  return /^[\w-]+\.html$/.test(p) && p !== "login.html" && p !== "signup.html" ? `login.html?next=${p}` : "login.html";
}

let state = cached() || { user: false };
let lastKey = "";

// ---------- 상단바 ----------
function buildHeader() {
  const hd = document.getElementById("site-header");
  if (!hd) return;
  const nav = NAV.map((n) => `<li><a href="${n.href}" class="${n.key === page ? "on" : ""}">${n.label}</a><ul class="sub">${n.sub.map((s) => `<li><a href="${s[1]}">${s[0]}</a></li>`).join("")}</ul></li>`).join("");
  const sheetNav = NAV.map((n) => `<div class="sg"><a class="sl ${n.key === page ? "on" : ""}" href="${n.href}">${n.label}</a><div class="sc">${n.sub.map((s) => `<a href="${s[1]}">${s[0]}</a>`).join("")}</div></div>`).join("");
  hd.innerHTML = `<div class="hd" id="hd">
    <div class="bar">
      <a class="brand" href="index.html" aria-label="대전대흥교회 청소년부 홈"><img src="logo.png" alt="" onerror="this.remove()"><span>${esc(CONTENT.churchName)}</span></a>
      <nav class="menu" aria-label="주 메뉴"><ul>${nav}</ul></nav>
      <div class="tools">
        <div class="auth" id="auth-slot"></div>
        <a class="btn sm dark ext church-link" href="${esc(CONTENT.churchUrl)}" target="_blank" rel="noopener">본교 바로가기 ↗</a>
        <button class="burger" id="burger" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="sheet"><i></i><i></i></button>
      </div>
    </div>
    <div class="sheet" id="sheet" hidden>
      <div class="sheet-in">
        ${sheetNav}
        <div class="sheet-foot" id="sheet-auth"></div>
        <a class="btn block church-link" href="${esc(CONTENT.churchUrl)}" target="_blank" rel="noopener">본교 바로가기 ↗</a>
      </div>
    </div>
  </div>`;

  const hdEl = document.getElementById("hd"), sheet = document.getElementById("sheet"), burger = document.getElementById("burger");
  const toggleSheet = (open) => {
    hdEl.classList.toggle("open", open); sheet.hidden = !open;
    burger.setAttribute("aria-expanded", open); burger.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.classList.toggle("lock", open);
  };
  burger.onclick = () => toggleSheet(sheet.hidden);
  sheet.addEventListener("click", (e) => { if (e.target.closest("a")) toggleSheet(false); });
  addEventListener("resize", () => { if (innerWidth > 900 && !sheet.hidden) toggleSheet(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { toggleSheet(false); document.getElementById("me-menu")?.setAttribute("hidden", ""); } });
  document.addEventListener("click", (e) => {
    const m = document.getElementById("me-menu"), b = document.getElementById("me-btn");
    if (!m) return;
    if (e.target.closest("#me-btn")) { const open = m.hidden; m.hidden = !open; b.setAttribute("aria-expanded", open); }
    else if (!m.hidden && !e.target.closest("#me-menu")) m.hidden = true;
    if (e.target.closest("[data-logout]")) document.dispatchEvent(new CustomEvent("dh:logout"));
  });
  renderAuth();
}

function renderAuth() {
  const slotEl = document.getElementById("auth-slot"), sa = document.getElementById("sheet-auth");
  if (!slotEl) return;
  const key = JSON.stringify(state);
  if (key === lastKey) return;            // 바뀐 게 없으면 다시 그리지 않아요 (깜빡임 방지)
  lastKey = key;
  if (state.user) {
    const role = ROLE_LABEL[state.role] || "일반 회원", staff = state.role === "admin" || state.role === "staff";
    slotEl.innerHTML = `<button class="me-btn" id="me-btn" type="button" aria-haspopup="true" aria-expanded="false"><span class="me-name">${esc(state.nick)}</span><svg width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
      <div class="me-menu" id="me-menu" hidden><span class="role-tag">${role}</span><a href="mypage.html">내 정보</a>${staff ? `<a href="admin.html">관리 페이지</a>` : ""}<button type="button" data-logout>로그아웃</button></div>`;
    sa.innerHTML = `<div class="sheet-me"><b>${esc(state.nick)}님</b><small>${role}</small></div>
      <div class="sheet-links"><a href="mypage.html">내 정보</a>${staff ? `<a href="admin.html">관리 페이지</a>` : ""}<button type="button" data-logout>로그아웃</button></div>`;
  } else {
    slotEl.innerHTML = `<a class="login-link" href="${loginHref()}">로그인</a>`;
    sa.innerHTML = `<a class="btn dark block" href="${loginHref()}">로그인</a>`;
  }
}
export function setAuth(s) { state = s; saveCache(s); renderAuth(); }

// ---------- 하단 ----------
(() => {
  if (document.getElementById("dh-hand")) return;
  const k = document.createElement("link");
  k.id = "dh-hand"; k.rel = "stylesheet";
  k.href = "https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&display=swap";
  document.head.appendChild(k);
})();

export function renderFooter(s) {
  const ft = document.getElementById("site-footer");
  if (!ft) return;
  const link = (n, u) => (safeUrl(u) ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${n} <i>↗</i></a>` : "");
  const tel = s.phone ? `<a href="tel:${esc(String(s.phone).replace(/[^\d+]/g, ""))}">${esc(s.phone)}</a>` : "";
  ft.innerHTML = `<footer class="ft"><div class="wrap">
    <div class="ft-row">
      <strong class="ft-name">${esc(s.churchName)}</strong>
      <nav class="ft-links" aria-label="바로가기">${link("대전대흥교회 본교", s.churchUrl || CONTENT.churchUrl)}${link("유튜브", s.youtube)}${link("인스타그램", s.instagram)}${link("카카오톡", s.kakao)}</nav>
    </div>
    <div class="ft-row ft-sub">
      <span>${esc(s.address || "")}${tel ? " · " + tel : ""}</span>
      <span class="ft-legal"><a href="policy.html#privacy">개인정보처리방침</a><a href="policy.html#terms">이용약관</a><span>© ${new Date().getFullYear()}</span></span>
    </div>
  </div></footer>`;
}

// ---------- 페이지 위 사진 배너 ----------
// 기본: banner-about.jpg / banner-sermon.jpg / banner-notice.jpg / banner-community.jpg 파일을 올리면 자동 적용
// 관리 페이지에서 올린 사진이 있으면 그 사진이 우선이에요.
export function setBanner(src) {
  const h = document.getElementById("page-hero");
  if (!h || !src) return;
  h.style.backgroundImage = `url("${String(src).replace(/"/g, "%22")}")`;
  h.classList.add("has-photo");
}
function initBanner() {
  const h = document.getElementById("page-hero");
  if (!h || !h.dataset.banner) return;
  const f = `banner-${h.dataset.banner}.jpg`, i = new Image();
  i.onload = () => { if (!h.classList.contains("has-photo")) setBanner(f); };
  i.src = f;
}

// ---------- 시작 ----------
(function init() {
  if (!document.querySelector('link[rel~="icon"]')) { const l = document.createElement("link"); l.rel = "icon"; l.href = "logo.png"; document.head.appendChild(l); }
  const skip = document.createElement("a");
  skip.className = "skip"; skip.href = "#main"; skip.textContent = "본문 바로가기";
  document.body.prepend(skip);

  buildHeader();
  renderFooter(CONTENT);
  initBanner();

  const top = document.createElement("button");
  top.className = "totop"; top.type = "button"; top.setAttribute("aria-label", "맨 위로"); top.textContent = "↑";
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  document.body.appendChild(top);
  const onScroll = () => {
    document.getElementById("hd")?.classList.toggle("scrolled", scrollY > 8);
    top.classList.toggle("show", scrollY > 500);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 스크롤 등장 효과
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".rv").forEach((el) => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("rv-pre"); io.observe(el); }
    });
  }

})();
