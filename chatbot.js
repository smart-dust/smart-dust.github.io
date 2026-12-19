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
      return { text: "말해줘서 고마워요. 혼자 견디지 않아도 돼요.\n지금 많이 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n그리고 담당 교역자님이나 선생님께도 꼭 이야기해 보세요.\n" + contactText(s), links: contactLinks(s), chips: HOME };
    case "menu": return { text: "무엇이 궁금하세요?", chips: CHIPS };
    case "thanks": return { text: "도움이 됐다니 기뻐요! 또 궁금한 게 있으면 물어보세요 🙂", chips: CHIPS };
    case "greet": return { text: "안녕하세요! 대전대흥교회 청소년부 안내 도우미예요. 궁금한 걸 눌러보거나 직접 물어보세요.", chips: CHIPS };
    case "worship": {
      const w = rows(s.worship)[0] || [];
      return { text: w.length >= 3 ? `${w[0]}는 ${w[1]}, ${w[2]}에서 드려요.\n처음이어도 편하게 오세요!` : "예배 시간은 예배 안내 페이지에서 확인할 수 있어요.", links: [["예배 안내 보기", "about.html#worship"]], chips: HOME };
    }
    case "location":
      return { text: `${s.address || "오시는 길은 교회소개 페이지에서 확인할 수 있어요."}\n주차나 대중교통이 궁금하면 문의처로 편하게 물어봐 주세요.`, links: [["지도로 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""], ["교회소개", "about.html"]].filter(([, u]) => u), chips: HOME };
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return { text: "중·고등학생이라면 누구나 환영해요! 처음 오면 이렇게 도와드려요.\n" + (n || "") , links: [["처음 오셨나요?", "index.html#newcomer"]], chips: HOME };
    }
    case "people": {
      const p = rows(s.staff).map(([a, b]) => `• ${a}: ${b || ""}`).join("\n");
      return { text: (p ? "섬기는 분들이에요.\n" + p : "섬기는 분들은 교회소개 페이지에서 볼 수 있어요."), links: [["교회소개", "about.html"]], chips: HOME };
    }
    case "sermon": return { text: "설교 영상은 설교 페이지에서 볼 수 있어요.", links: [["설교 영상 보기", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: HOME };
    case "notice": return { text: "공지사항, 행사 안내, 주보는 공지 페이지에 올라와요.", links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: HOME };
    case "contact": return { text: "편하게 연락 주세요.\n" + (contactText(s) || "연락처는 아래 링크에서 확인해 주세요."), links: contactLinks(s), chips: HOME };
    case "about": return { text: [s.mission, s.vision].filter(Boolean).join("\n") || "청소년부 소개는 교회소개 페이지에 있어요.", links: [["교회소개", "about.html"]], chips: HOME };
    default: return { text: "음, 그건 제가 잘 몰라요 😅 아래 질문을 눌러 보거나 문의처로 물어봐 주세요.\n" + contactText(s), links: contactLinks(s), chips: CHIPS };
  }
}

// ---------------- 화면 ----------------
const CSS = `
.cb-fab{position:fixed;right:max(18px,env(safe-area-inset-right));bottom:max(18px,env(safe-area-inset-bottom));z-index:60;border:0;cursor:pointer;
  background:var(--ink,#121212);color:#fff;border-radius:999px;padding:14px 20px;font:700 15px/1 inherit;box-shadow:0 8px 24px rgba(0,0,0,.22);display:flex;gap:8px;align-items:center}
.cb-fab:hover{background:var(--accent,#ff5a1f)}
.cb-panel{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:61;width:min(380px,calc(100vw - 28px));height:min(580px,calc(100dvh - 28px));
  background:var(--bg,#f6f4ee);border:1px solid var(--line,#d9d5c9);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.25);display:none;flex-direction:column;overflow:hidden}
.cb-panel.open{display:flex}
.cb-head{background:var(--ink,#121212);color:#fff;padding:16px 18px;display:flex;justify-content:space-between;align-items:center}
.cb-head strong{font-size:16px}.cb-head small{display:block;opacity:.7;font-size:12px;font-weight:400}
.cb-x{background:none;border:0;color:#fff;font-size:22px;cursor:pointer;line-height:1}
.cb-body{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.cb-msg{max-width:86%;padding:10px 14px;border-radius:16px;font-size:15px;line-height:1.55;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere}
.cb-msg.bot{background:#fff;border:1px solid var(--line,#d9d5c9);border-bottom-left-radius:4px;align-self:flex-start}
.cb-msg.me{background:var(--accent,#ff5a1f);color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.cb-links,.cb-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start}
.cb-links a{font-size:13px;font-weight:700;color:var(--accent-d,#e04508);text-decoration:underline}
.cb-chip{border:1px solid var(--ink,#121212);background:transparent;border-radius:999px;padding:7px 13px;font:600 13px/1 inherit;cursor:pointer;color:var(--ink,#121212)}
.cb-chip:hover{background:var(--ink,#121212);color:#fff}
.cb-form{display:flex;gap:8px;padding:10px 12px 4px;border-top:1px solid var(--line,#d9d5c9)}
.cb-form input{flex:1;border:1px solid var(--line,#d9d5c9);border-radius:999px;padding:11px 15px;font:inherit;font-size:15px;background:#fff;min-width:0}
.cb-form button{border:0;border-radius:999px;background:var(--ink,#121212);color:#fff;padding:0 18px;font:700 14px/1 inherit;cursor:pointer}
.cb-note{font-size:11px;color:var(--mute,#6f6b62);text-align:center;padding:2px 12px 10px}
`;

export async function initChatbot() {
  if (/(admin|login)\.html$/.test(location.pathname) || document.querySelector(".cb-fab")) return;
  const { getSite } = await import("./app.js");
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  const fab = el("button", "cb-fab", "💬 궁금한 게 있나요?"); fab.type = "button"; fab.setAttribute("aria-haspopup", "dialog");
  const panel = el("div", "cb-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "청소년부 안내 도우미");
  const head = el("div", "cb-head"); const title = el("div"); title.append(el("strong", "", "청소년부 안내 도우미"), el("small", "", "대전대흥교회 청소년부"));
  const close = el("button", "cb-x", "×"); close.type = "button"; close.setAttribute("aria-label", "닫기"); head.append(title, close);
  const body = el("div", "cb-body"); body.setAttribute("aria-live", "polite");
  const form = el("form", "cb-form"); const input = el("input"); input.placeholder = "궁금한 걸 입력해 보세요"; input.maxLength = 100; input.setAttribute("aria-label", "질문 입력");
  const send = el("button", "", "보내기"); send.type = "submit"; form.append(input, send);
  panel.append(head, body, form, el("div", "cb-note", "이름·연락처 같은 개인정보는 입력하지 마세요."));
  document.body.append(fab, panel);

  let site = null, started = false;
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const say = (text, who) => { const m = el("div", "cb-msg " + who, text); body.append(m); scroll(); };
  const chips = (list) => { const c = el("div", "cb-chips"); list.forEach((t) => { const b = el("button", "cb-chip", t); b.type = "button"; b.onclick = () => ask(t); c.append(b); }); body.append(c); scroll(); };
  async function ask(q) {
    body.querySelectorAll(".cb-chips").forEach((n) => n.remove());
    say(q, "me");
    site = site || await getSite();
    const r = reply(q, site);
    setTimeout(() => {
      say(r.text, "bot");
      if (r.links && r.links.length) { const l = el("div", "cb-links"); r.links.forEach(([n, u]) => { const a = el("a", "", n + " →"); a.href = u; if (/^https?:/i.test(u)) { a.target = "_blank"; a.rel = "noopener"; } l.append(a); }); body.append(l); }
      chips(r.chips || CHIPS);
    }, 350);
  }
  const open = () => { panel.classList.add("open"); fab.style.display = "none"; if (!started) { started = true; say("안녕하세요! 대전대흥교회 청소년부 안내 도우미예요 🙂\n궁금한 걸 눌러 보거나 직접 물어보세요.", "bot"); chips(CHIPS); } input.focus(); };
  const shut = () => { panel.classList.remove("open"); fab.style.display = ""; fab.focus(); };
  fab.onclick = open; close.onclick = shut;
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ""; ask(q); } };
}
