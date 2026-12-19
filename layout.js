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
export function renderFooter(s) {
  const ft = document.getElementById("site-footer");
  if (!ft) return;
  const link = (n, u) => (safeUrl(u) ? `<a href="${esc(safeUrl(u))}" target="_blank" rel="noopener">${n} <i>↗</i></a>` : "");
  ft.innerHTML = `<footer class="ft"><div class="wrap">
    <div class="ft-grid">
      <div class="ft-brand"><strong>${esc(s.churchName)}</strong><p>${esc(s.address)}</p><p>${s.phone ? `<a href="tel:${esc(String(s.phone).replace(/[^\d+]/g, ""))}">${esc(s.phone)}</a>` : ""}${s.email ? ` · ${esc(s.email)}` : ""}</p></div>
      <div class="ft-col"><h4>바로가기</h4>${link("대전대흥교회 본교", s.churchUrl || CONTENT.churchUrl)}${link("유튜브", s.youtube)}${link("인스타그램", s.instagram)}${link("카카오톡", s.kakao)}</div>
      <div class="ft-col"><h4>이용 안내</h4><a href="policy.html#privacy">개인정보처리방침</a><a href="policy.html#terms">이용약관</a><a href="login.html">로그인</a></div>
    </div>
    <div class="ft-small"><span>© ${new Date().getFullYear()} ${esc(s.churchName)}. All rights reserved.</span></div>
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

// ---------- 챗봇 ----------
// 화면(둥근 버튼·대화창)은 여기서 만들어 두었어요. 답변 내용은 chatbot.js 에서 직접 쓰면 돼요.
const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>");
function buildChat(mod) {
  const name = mod.botName || "청소년부 도우미";
  const root = document.createElement("div");
  root.className = "cb";
  root.innerHTML = `<button class="cb-fab" type="button" aria-label="${esc(name)} 열기" aria-expanded="false"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/></svg></button>
    <section class="cb-panel" role="dialog" aria-label="${esc(name)}" hidden>
      <header><b>${esc(name)}</b><button type="button" class="cb-x" aria-label="닫기">×</button></header>
      <div class="cb-log" aria-live="polite"></div>
      <div class="cb-chips"></div>
      <form class="cb-form"><input type="text" maxlength="200" placeholder="궁금한 것을 적어 주세요" aria-label="질문 입력" autocomplete="off"><button type="submit">보내기</button></form>
    </section>`;
  document.body.appendChild(root);
  const fab = root.querySelector(".cb-fab"), panel = root.querySelector(".cb-panel"), log = root.querySelector(".cb-log"), chips = root.querySelector(".cb-chips"), form = root.querySelector("form"), input = form.querySelector("input");
  const add = (who, text) => { const d = document.createElement("div"); d.className = "cb-m " + who; d.innerHTML = linkify(text); log.appendChild(d); log.scrollTop = log.scrollHeight; return d; };
  const site = () => (window.DH && window.DH.site) || CONTENT;
  const ctx = () => ({ site: site(), CONTENT, getPosts: window.DH && window.DH.getPosts, DH: window.DH });
  // 기본 답변 찾기: chatbot.js 의 answers = [{ keys: ["예배","시간"], reply: "..." }]
  const match = (q) => {
    const t = q.replace(/\s+/g, "").toLowerCase();
    let best = null, score = 0;
    for (const a of mod.answers || []) {
      const n = (a.keys || []).filter((k) => t.includes(String(k).replace(/\s+/g, "").toLowerCase())).length;
      if (n > score) { score = n; best = a; }
    }
    return best ? (typeof best.reply === "function" ? best.reply(ctx()) : best.reply) : null;
  };
  async function ask(q) {
    add("me", q);
    let out;
    try {
      if (typeof mod.respond === "function") out = await mod.respond(q, ctx());
      if (out == null || out === "") out = match(q);
    } catch (e) { console.warn(e); }
    if (out == null || out === "") out = mod.fallback || "잘 모르겠어요. 아래 문의처로 연락해 주세요.";
    (Array.isArray(out) ? out : [out]).forEach((t) => add("bot", String(t)));
  }
  (mod.suggestions || []).forEach((s) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = s;
    b.onclick = () => ask(s); chips.appendChild(b);
  });
  let greeted = false;
  const toggle = (open) => {
    panel.hidden = !open; fab.setAttribute("aria-expanded", open); root.classList.toggle("open", open);
    if (open) { if (!greeted) { greeted = true; add("bot", mod.greeting || "안녕하세요! 무엇이 궁금하세요?"); } setTimeout(() => input.focus(), 50); }
  };
  fab.onclick = () => toggle(panel.hidden);
  root.querySelector(".cb-x").onclick = () => toggle(false);
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ""; ask(q); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
}

async function initChatbot() {
  // (선택) chatbot.html : 외부 챗봇 서비스의 <script> 코드를 그대로 붙여 넣는 파일
  try {
    const r = await fetch("chatbot.html", { cache: "no-cache" });
    if (r.ok) {
      const html = (await r.text()).replace(/<!--[\s\S]*?-->/g, "").trim();
      if (html && !/<!doctype|<html/i.test(html)) {
        const box = document.createElement("div"); box.id = "chatbot-root";
        box.appendChild(document.createRange().createContextualFragment(html));
        document.body.appendChild(box);
      }
    }
  } catch (e) {}
  try {
    const mod = await import("./chatbot.js");
    if (mod.enabled !== false) buildChat(mod);
    if (typeof mod.default === "function") await mod.default({ CONTENT, get DH() { return window.DH; } });
  } catch (e) { console.warn("chatbot.js", e); }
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

  initChatbot();
})();
