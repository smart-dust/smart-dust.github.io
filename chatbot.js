// 청소년부 안내 도우미 (규칙 기반 FAQ 챗봇 — 서버·API 키 필요 없음)
// 답변 내용은 관리자 모드에서 수정한 사이트 정보(예배, 주소, 연락처 등)를 그대로 가져옵니다.

const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
const rows = (t) => String(t || "").split("\n").map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((a) => a.length);

export const CHIPS = ["예배 시간", "오시는 길", "처음 왔어요", "선생님·임원", "설교 영상", "공지·행사", "문의하기"];
const HOME = ["다른 질문 보기"];

const RULES = [
  ["menu", /다른 ?질문|메뉴|도움말|처음으로/],
  ["crisis", /죽고|자살|자해|극단|사라지고 ?싶|너무 ?힘들|우울|따돌|왕따|학교 ?폭력|학폭|맞았|괴롭/],
  ["thanks", /고마|감사|땡큐/],
  ["greet", /^(안녕|하이|hi|hello|ㅎㅇ)/i],
  ["location", /어디|위치|주소|오시는|찾아|지도|가는 ?길|주차|버스|지하철/],
  ["worship", /예배|시간|몇 ?시|언제|주일|일요일/],
  ["newcomer", /처음|새신자|등록|참석|참여|누구나|대상|중학생|고등학생|가도 ?(돼|되)/],
  ["people", /임원|회장|선생|교사|목사|전도사|담당|교역자|부장/],
  ["sermon", /설교|영상|유튜브|말씀/],
  ["notice", /공지|행사|수련회|일정|소식|주보/],
  ["contact", /연락|전화|문의|번호|카톡|카카오|이메일|메일|인스타/],
  ["about", /소개|비전|사명|어떤 ?곳|청소년부 ?(가|는|란)/],
];

const contactLinks = (s) => [["카카오톡 문의", safeUrl(s.kakao)], ["인스타그램", safeUrl(s.instagram)]].filter(([, u]) => u);
const contactText = (s) => [s.phone && `전화 ${s.phone}`, s.email && `이메일 ${s.email}`].filter(Boolean).join("\n");

export function reply(q, s = {}) {
  const text = String(q || "").trim();
  const hit = RULES.find(([, re]) => re.test(text));
  const key = hit ? hit[0] : "fallback";
  switch (key) {
    case "crisis":
      return { text: "이야기해 주셔서 고맙습니다. 혼자 견디지 않으셔도 괜찮아요.\n지금 많이 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n담당 교역자님이나 선생님께도 꼭 이야기해 보세요.\n" + contactText(s), links: contactLinks(s), chips: HOME };
    case "menu": return { text: "무엇이 궁금하신가요?", chips: CHIPS };
    case "thanks": return { text: "도움이 되었다니 기쁩니다. 궁금한 점이 있으시면 언제든 물어봐 주세요.", chips: CHIPS };
    case "greet": return { text: "안녕하세요. 대전대흥교회 청소년부 상담봇입니다. 아래에서 선택하시거나 직접 질문해 주세요.", chips: CHIPS };
    case "worship": {
      const w = rows(s.worship)[0] || [];
      return { text: w.length >= 3 ? `${w[0]}는 ${w[1]}, ${w[2]}에서 드립니다.\n처음이시라도 편하게 오세요.` : "예배 시간은 예배 안내 페이지에서 확인할 수 있어요.", links: [["예배 안내 보기", "about.html#worship"]], chips: HOME };
    }
    case "location":
      return { text: `${s.address || "오시는 길은 교회소개 페이지에서 확인할 수 있어요."}\n주차나 대중교통이 궁금하시면 문의처로 편하게 물어봐 주세요.`, links: [["지도로 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""], ["교회소개", "about.html"]].filter(([, u]) => u), chips: HOME };
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return { text: "중·고등학생이라면 누구나 환영합니다. 처음 오시면 이렇게 도와드려요.\n" + (n || "") , links: [["처음 오셨나요?", "index.html#newcomer"]], chips: HOME };
    }
    case "people": {
      const p = rows(s.staff).map(([a, b]) => `• ${a}: ${b || ""}`).join("\n");
      return { text: (p ? "섬기는 분들을 소개합니다.\n" + p : "섬기는 분들은 교회소개 페이지에서 보실 수 있어요."), links: [["교회소개", "about.html"]], chips: HOME };
    }
    case "sermon": return { text: "설교 영상은 설교 페이지에서 보실 수 있어요.", links: [["설교 영상 보기", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: HOME };
    case "notice": return { text: "공지사항, 행사 안내, 주보는 공지 페이지에서 확인하실 수 있어요.", links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: HOME };
    case "contact": return { text: "편하게 연락 주세요.\n" + (contactText(s) || "연락처는 아래 링크에서 확인해 주세요."), links: contactLinks(s), chips: HOME };
    case "about": return { text: [s.mission, s.vision].filter(Boolean).join("\n") || "청소년부 소개는 교회소개 페이지에 있어요.", links: [["교회소개", "about.html"]], chips: HOME };
    default: return { text: "죄송해요, 그 질문은 제가 정확히 알지 못해요. 아래 항목을 선택하시거나 문의처로 연락해 주세요.\n" + contactText(s), links: contactLinks(s), chips: CHIPS };
  }
}

// ---------------- 화면 ----------------
const ICON = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.6a.5.5 0 0 1-.8-.4V16h-.5A2.5 2.5 0 0 1 4 13.5z"/><path d="M8.5 9.5h7M8.5 12.5h4"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};
const CSS = `
.cb-fab{position:fixed;right:16px;bottom:82px;z-index:91;width:56px;height:56px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:var(--ink,#121212);color:#fff;display:grid;place-items:center;cursor:pointer;
  box-shadow:0 12px 32px rgba(18,18,18,.28),0 2px 6px rgba(18,18,18,.16);transition:transform .25s ease,box-shadow .25s ease}
.cb-fab:hover{transform:translateY(-2px);box-shadow:0 16px 38px rgba(18,18,18,.34),0 2px 8px rgba(18,18,18,.18)}
.cb-fab svg{width:24px;height:24px}
.cb-fab::after{content:"";position:absolute;top:12px;right:12px;width:9px;height:9px;border-radius:50%;background:var(--accent,#ff5a1f);border:2px solid var(--ink,#121212)}
.cb-panel{position:fixed;right:20px;bottom:20px;z-index:100;width:min(380px,calc(100vw - 28px));height:min(600px,calc(100dvh - 40px));display:flex;flex-direction:column;overflow:hidden;
  background:var(--bg,#f6f4ee);border:1px solid var(--line,#d9d5c9);border-radius:24px;box-shadow:0 30px 80px rgba(18,18,18,.28),0 4px 14px rgba(18,18,18,.1);
  opacity:0;visibility:hidden;pointer-events:none;transform:translateY(14px) scale(.98);transform-origin:100% 100%;transition:opacity .28s ease,transform .28s ease,visibility .28s}
.cb-panel.open{opacity:1;visibility:visible;pointer-events:auto;transform:none}
.cb-head{display:flex;align-items:center;gap:12px;padding:18px 18px 16px 20px;background:var(--ink,#121212);color:#fff}
.cb-ava{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.28);display:grid;place-items:center}
.cb-ava svg{width:19px;height:19px}
.cb-ttl{flex:1;min-width:0}.cb-ttl strong{display:block;font-size:15px;font-weight:700;letter-spacing:.01em}
.cb-ttl small{display:flex;align-items:center;gap:6px;font-size:12px;opacity:.62;margin-top:1px}
.cb-ttl small::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent,#ff5a1f)}
.cb-x{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:transparent;color:#fff;cursor:pointer;display:grid;place-items:center;opacity:.75;transition:.2s}
.cb-x:hover{opacity:1;background:rgba(255,255,255,.12)}.cb-x svg{width:18px;height:18px}
.cb-body{flex:1;overflow-y:auto;padding:20px 18px 12px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:var(--line,#d9d5c9) transparent}
.cb-msg{max-width:86%;padding:12px 16px;font-size:14.5px;line-height:1.65;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;animation:cbIn .3s ease both}
.cb-msg.bot{align-self:flex-start;background:#fff;color:var(--ink,#121212);border:1px solid var(--line,#d9d5c9);border-radius:18px 18px 18px 4px}
.cb-msg.me{align-self:flex-end;background:var(--ink,#121212);color:#fff;border-radius:18px 18px 4px 18px}
.cb-typing{display:flex;gap:5px;padding:15px 18px}
.cb-typing i{width:6px;height:6px;border-radius:50%;background:var(--mute,#6f6b62);opacity:.35;animation:cbDot 1s infinite ease-in-out}
.cb-typing i:nth-child(2){animation-delay:.15s}.cb-typing i:nth-child(3){animation-delay:.3s}
.cb-links,.cb-chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;animation:cbIn .3s ease both}
.cb-links a{display:inline-flex;align-items:center;border:1px solid var(--ink,#121212);border-radius:999px;padding:8px 15px;font-size:13px;font-weight:600;color:var(--ink,#121212);text-decoration:none;transition:.2s}
.cb-links a:hover{background:var(--ink,#121212);color:#fff}
.cb-chip{border:1px solid var(--line,#d9d5c9);background:#fff;border-radius:999px;padding:9px 15px;font:500 13px/1 inherit;color:var(--ink,#121212);cursor:pointer;transition:.2s}
.cb-chip:hover{background:var(--ink,#121212);border-color:var(--ink,#121212);color:#fff}
.cb-form{display:flex;gap:8px;padding:12px 14px 6px;border-top:1px solid var(--line,#d9d5c9);background:var(--bg,#f6f4ee)}
.cb-form input{flex:1;min-width:0;border:1px solid var(--line,#d9d5c9);border-radius:999px;padding:12px 18px;font:inherit;font-size:14.5px;background:#fff;color:var(--ink,#121212);outline:none;transition:border-color .2s}
.cb-form input:focus{border-color:var(--ink,#121212)}
.cb-send{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:var(--ink,#121212);color:#fff;cursor:pointer;display:grid;place-items:center;transition:.2s}
.cb-send:hover{background:var(--accent,#ff5a1f)}.cb-send svg{width:19px;height:19px}
.cb-note{font-size:11px;color:var(--mute,#6f6b62);text-align:center;padding:4px 14px 12px;letter-spacing:.01em}
@keyframes cbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cbDot{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:.9}}
@media (max-width:520px){.cb-panel{right:10px;left:10px;bottom:10px;width:auto;height:min(80dvh,640px)}}
@media (prefers-reduced-motion:reduce){.cb-panel,.cb-fab,.cb-msg,.cb-links,.cb-chips{transition:none;animation:none}.cb-typing i{animation:none}}
`;

export async function initChatbot() {
  if (/(admin|login)\.html$/.test(location.pathname) || document.querySelector(".cb-fab")) return;
  const { getSite } = await import("./app.js");
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const icon = (cls, svg, label, tag = "button") => { const e = el(tag, cls); e.innerHTML = svg; if (tag === "button") e.type = "button"; if (label) e.setAttribute("aria-label", label); return e; };

  const fab = icon("cb-fab", ICON.chat, "상담봇 열기"); fab.setAttribute("aria-haspopup", "dialog");
  const panel = el("div", "cb-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "청소년부 상담봇");
  const ava = icon("cb-ava", ICON.chat, "", "div"); const ttl = el("div", "cb-ttl"); ttl.append(el("strong", "", "청소년부 상담봇"), el("small", "", "대전대흥교회 청소년부"));
  const close = icon("cb-x", ICON.x, "닫기");
  const head = el("div", "cb-head"); head.append(ava, ttl, close);
  const body = el("div", "cb-body"); body.setAttribute("aria-live", "polite");
  const form = el("form", "cb-form"); const input = el("input"); input.placeholder = "궁금한 점을 입력해 주세요"; input.maxLength = 100; input.setAttribute("aria-label", "질문 입력");
  const send = icon("cb-send", ICON.send, "보내기"); send.type = "submit"; form.append(input, send);
  panel.append(head, body, form, el("div", "cb-note", "이름·연락처 같은 개인정보는 입력하지 말아 주세요."));
  document.body.append(fab, panel);

  let site = null, started = false;
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const say = (text, who) => { body.append(el("div", "cb-msg " + who, text)); scroll(); };
  const chips = (list) => { const c = el("div", "cb-chips"); list.forEach((t) => { const b = el("button", "cb-chip", t); b.type = "button"; b.onclick = () => ask(t); c.append(b); }); body.append(c); scroll(); };
  async function ask(q) {
    body.querySelectorAll(".cb-chips").forEach((n) => n.remove());
    say(q, "me");
    const typing = el("div", "cb-msg bot cb-typing"); typing.innerHTML = "<i></i><i></i><i></i>"; body.append(typing); scroll();
    site = site || await getSite();
    const r = reply(q, site);
    setTimeout(() => {
      typing.remove(); say(r.text, "bot");
      if (r.links && r.links.length) { const l = el("div", "cb-links"); r.links.forEach(([n, u]) => { const a = el("a", "", n + " →"); a.href = u; if (/^https?:/i.test(u)) { a.target = "_blank"; a.rel = "noopener"; } l.append(a); }); body.append(l); }
      chips(r.chips || CHIPS);
    }, 650);
  }
  const open = () => { panel.classList.add("open"); fab.style.display = "none"; if (!started) { started = true; say("안녕하세요. 대전대흥교회 청소년부 상담봇입니다.\n궁금한 점을 선택하시거나 직접 물어봐 주세요.", "bot"); chips(CHIPS); } setTimeout(() => input.focus(), 120); };
  const shut = () => { panel.classList.remove("open"); fab.style.display = ""; fab.focus(); };
  fab.onclick = open; close.onclick = shut;
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ""; ask(q); } };
}
