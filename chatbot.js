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
  const contact = contactText(s);
  switch (key) {
    case "crisis":
      return { text: "이야기해 주셔서 고맙습니다. 혼자 견디지 않으셔도 괜찮아요.\n지금 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n담당 교역자님이나 선생님께도 꼭 이야기해 보세요." + (contact ? "\n" + contact : ""), links: contactLinks(s), chips: HOME };
    case "menu": return { text: "무엇이 궁금하신가요?", chips: CHIPS };
    case "thanks": return { text: "언제든 물어보세요.", chips: CHIPS };
    case "greet": return { text: "안녕하세요. 무엇이 궁금하신가요?", chips: CHIPS };
    case "worship": {
      const w = rows(s.worship)[0] || [];
      return { text: w.length >= 3 ? `${w[0]}는 ${w[1]}, ${w[2]}에서 드려요.` : "예배 시간은 예배 안내에서 확인하실 수 있어요.", links: [["예배 안내", "about.html#worship"]], chips: HOME };
    }
    case "location":
      return { text: s.address || "오시는 길은 교회소개에서 확인하실 수 있어요.", links: [["지도 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""], ["교회소개", "about.html"]].filter(([, u]) => u), chips: HOME };
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return { text: "중·고등학생이라면 누구나 오실 수 있어요." + (n ? "\n" + n : ""), links: [["처음 오셨나요?", "index.html#newcomer"]], chips: HOME };
    }
    case "people": {
      const p = rows(s.staff).map(([a, b]) => `• ${a}: ${b || ""}`).join("\n");
      return { text: p || "섬기는 분들은 교회소개에서 보실 수 있어요.", links: [["교회소개", "about.html"]], chips: HOME };
    }
    case "sermon": return { text: "설교 영상은 여기에서 보실 수 있어요.", links: [["설교 영상", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: HOME };
    case "notice": return { text: "공지와 행사 소식은 여기에서 확인하세요.", links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: HOME };
    case "contact": return { text: contact || "연락처는 아래에서 확인해 주세요.", links: contactLinks(s), chips: HOME };
    case "about": return { text: [s.mission, s.vision].filter(Boolean).join("\n") || "소개는 교회소개에서 보실 수 있어요.", links: [["교회소개", "about.html"]], chips: HOME };
    default: return { text: "정확한 답을 드리기 어려워요. 아래에서 골라 보시거나 문의처로 연락해 주세요." + (contact ? "\n" + contact : ""), links: contactLinks(s), chips: CHIPS };
  }
}

// ---------------- 화면 ----------------
const ICON = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><circle cx="8.5" cy="12" r=".95" fill="currentColor"/><circle cx="12" cy="12" r=".95" fill="currentColor"/><circle cx="15.5" cy="12" r=".95" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>',
};
const CSS = `
.cb-fab{position:fixed;right:15px;bottom:82px;z-index:91;width:58px;height:58px;border-radius:50%;border:0;background:var(--accent,#ff5a1f);color:#fff;display:grid;place-items:center;cursor:pointer;
  box-shadow:0 0 0 4px rgba(255,255,255,.22),0 10px 28px rgba(255,90,31,.38),0 2px 8px rgba(0,0,0,.18);transition:transform .25s ease,box-shadow .25s ease,background .2s}
.cb-fab:hover{transform:translateY(-2px) scale(1.03);background:var(--accent-d,#e04508)}
.cb-fab svg{width:27px;height:27px}
.cb-panel{position:fixed;right:20px;bottom:20px;z-index:100;width:min(372px,calc(100vw - 28px));height:min(590px,calc(100dvh - 40px));display:flex;flex-direction:column;overflow:hidden;
  background:#fff;color:var(--ink,#121212);border:1px solid rgba(18,18,18,.08);border-radius:28px;box-shadow:0 32px 90px rgba(0,0,0,.3),0 4px 16px rgba(0,0,0,.08);
  opacity:0;visibility:hidden;pointer-events:none;transform:translateY(16px) scale(.97);transform-origin:100% 100%;transition:opacity .28s ease,transform .28s ease,visibility .28s}
.cb-panel.open{opacity:1;visibility:visible;pointer-events:auto;transform:none}
.cb-head{display:flex;align-items:center;gap:11px;padding:18px 16px 14px 20px}
.cb-ava{flex:none;width:34px;height:34px;border-radius:50%;background:var(--accent,#ff5a1f);color:#fff;display:grid;place-items:center}
.cb-ava svg{width:18px;height:18px}
.cb-ttl{flex:1;min-width:0;display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;letter-spacing:-.01em}
.cb-ttl::after{content:"";width:7px;height:7px;border-radius:50%;background:#2fbf71}
.cb-x{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:#f4f2ec;color:var(--ink,#121212);cursor:pointer;display:grid;place-items:center;transition:.2s}
.cb-x:hover{background:#e9e6dd}.cb-x svg{width:16px;height:16px}
.cb-body{flex:1;overflow-y:auto;padding:8px 18px 12px;display:flex;flex-direction:column;gap:9px;scrollbar-width:thin;scrollbar-color:#ddd8cb transparent}
.cb-msg{max-width:84%;padding:11px 15px;font-size:14.5px;line-height:1.6;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;animation:cbIn .3s ease both}
.cb-msg.bot{align-self:flex-start;background:#f4f2ec;border-radius:20px 20px 20px 6px}
.cb-msg.me{align-self:flex-end;background:var(--ink,#121212);color:#fff;border-radius:20px 20px 6px 20px}
.cb-typing{display:flex;gap:5px;padding:15px 17px}
.cb-typing i{width:6px;height:6px;border-radius:50%;background:#8a857a;opacity:.4;animation:cbDot 1s infinite ease-in-out}
.cb-typing i:nth-child(2){animation-delay:.15s}.cb-typing i:nth-child(3){animation-delay:.3s}
.cb-links,.cb-chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;animation:cbIn .3s ease both}
.cb-links a{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;color:var(--accent-d,#e04508);background:rgba(255,90,31,.1);text-decoration:none;transition:.2s}
.cb-links a:hover{background:var(--accent,#ff5a1f);color:#fff}
.cb-chip{border:1px solid rgba(18,18,18,.14);background:#fff;border-radius:999px;padding:9px 15px;font:500 13px/1 inherit;color:var(--ink,#121212);cursor:pointer;transition:.2s}
.cb-chip:hover{background:var(--ink,#121212);border-color:var(--ink,#121212);color:#fff}
.cb-form{display:flex;align-items:center;gap:8px;margin:4px 14px 6px;padding:5px 5px 5px 18px;background:#f4f2ec;border-radius:999px;transition:box-shadow .2s}
.cb-form:focus-within{box-shadow:0 0 0 2px rgba(18,18,18,.14)}
.cb-form input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:14.5px;color:var(--ink,#121212);outline:none;padding:8px 0}
.cb-form input::placeholder{color:#8a857a}
.cb-send{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--ink,#121212);color:#fff;cursor:pointer;display:grid;place-items:center;transition:.2s}
.cb-send:hover{background:var(--accent,#ff5a1f)}.cb-send svg{width:18px;height:18px}
.cb-note{font-size:11px;color:#9a958a;text-align:center;padding:2px 14px 13px}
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

  const fab = icon("cb-fab", ICON.chat, "문의 열기"); fab.setAttribute("aria-haspopup", "dialog");
  const panel = el("div", "cb-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "문의");
  const ava = icon("cb-ava", ICON.chat, "", "div"); const ttl = el("div", "cb-ttl", "Daeheung youth");
  const close = icon("cb-x", ICON.x, "닫기");
  const head = el("div", "cb-head"); head.append(ava, ttl, close);
  const body = el("div", "cb-body"); body.setAttribute("aria-live", "polite");
  const form = el("form", "cb-form"); const input = el("input"); input.placeholder = "질문을 입력하세요"; input.maxLength = 100; input.setAttribute("aria-label", "질문 입력");
  const send = icon("cb-send", ICON.send, "보내기"); send.type = "submit"; form.append(input, send);
  panel.append(head, body, form, el("div", "cb-note", "개인정보는 입력하지 마세요"));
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
    }, 500);
  }
  const open = () => { panel.classList.add("open"); fab.style.display = "none"; if (!started) { started = true; say("안녕하세요. 무엇이 궁금하신가요?", "bot"); chips(CHIPS); } setTimeout(() => input.focus(), 120); };
  const shut = () => { panel.classList.remove("open"); fab.style.display = ""; fab.focus(); };
  fab.onclick = open; close.onclick = shut;
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ""; ask(q); } };
}
