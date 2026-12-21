// ============================================================
// 챗봇 — 이 파일 하나가 챗봇의 전부예요. (화면·디자인·답변 모두)
// 다른 파일은 건드리지 않아도 돼요. 고치고 이 파일만 올리면 바로 바뀝니다.
// AI가 아니라 아래에 직접 적은 답변대로만 대답해요.
//
//  ① 말투·문구   → botName / greeting / suggestions / fallback / placeholder
//  ② 답변 내용   → answers  { keys: ["낱말", ...], reply: "대답" }
//  ③ 디자인      → theme (색·위치·크기·모서리)
//  ④ 직접 코드   → 맨 아래 respond (필요할 때만)
//  ⑤ 끄기        → enabled = false
// ============================================================

export const enabled = true;

// ---------- ① 말투·문구 ----------
export const botName = "청소년부 도우미";
export const greeting = "안녕하세요! 대전대흥교회 청소년부예요 🙂\n궁금한 걸 눌러 보거나 직접 물어보세요.";
export const suggestions = ["예배 시간", "오시는 길", "문의 전화", "처음 가도 되나요?"];
export const fallback = "음, 그건 잘 모르겠어요. 청소년부 문의 전화로 연락해 주세요!";
export const placeholder = "궁금한 것을 적어 주세요";
export const sendLabel = "보내기";

// ---------- ③ 디자인 ----------
export const theme = {
  main: "#ff5a1f",        // 둥근 버튼·내가 보낸 말풍선 포인트 색
  mainText: "#ffffff",    // 그 위의 글자색
  head: "#14171f",        // 대화창 맨 위 띠 색
  headText: "#ffffff",
  bg: "#fbfaf7",          // 대화창 바탕
  bubble: "#ffffff",      // 챗봇 말풍선 색
  bubbleText: "#14171f",
  me: "#14171f",          // 내 말풍선 색
  meText: "#ffffff",
  radius: 22,             // 대화창 모서리 둥글기(px)
  side: "right",          // 버튼 위치: "right"(오른쪽) 또는 "left"(왼쪽)
  gap: 20,                // 화면 가장자리에서 떨어진 거리(px)
  fab: 56,                // 둥근 버튼 크기(px)
  width: 360,             // 대화창 너비(px, PC)
  height: 520,            // 대화창 높이(px, PC)
  icon: "chat",           // 버튼 모양: "chat"(말풍선) 또는 글자/이모지 (예: "💬", "?")
};

// ---------- ② 답변 내용 ----------
//  keys  : 질문에 이 낱말이 들어 있으면 반응해요 (여러 개 맞을수록 우선)
//  reply : 대답. 엔터는 \n, 주소(https://...)는 자동으로 링크가 돼요.
//          (c) => ... 처럼 함수로 쓰면 홈페이지 정보를 쓸 수 있어요 → c.site.phone, c.site.address ...
export const answers = [
  {
    keys: ["예배", "시간", "언제", "몇시"],
    reply: (c) => "예배 시간이에요.\n" + String(c.site.worship || "").split("\n").map((l) => "· " + l.split("|").map((s) => s.trim()).filter(Boolean).join(" / ")).join("\n"),
  },
  {
    keys: ["위치", "오시는", "어디", "주소", "찾아", "지도"],
    reply: (c) => `주소는 ${c.site.address} 이에요.\n지도는 여기서 볼 수 있어요.\nhttps://smart-dust.github.io/about.html#location`,
  },
  {
    keys: ["전화", "문의", "연락", "번호"],
    reply: (c) => `청소년부 예배 문의: 장세아 ${c.site.phone}`,
  },
  {
    keys: ["처음", "새친구", "괜찮", "준비"],
    reply: "처음이어도 괜찮아요! 중·고등학생이라면 누구나 함께 예배할 수 있어요. 일요일에 편하게 오세요. 교사와 친구들이 반갑게 맞이해 드려요.",
  },
  {
    keys: ["담임", "목사", "교역자"],
    reply: "담임목사님은 권신재 목사님이세요.",
  },
  {
    keys: ["회원가입", "가입", "로그인"],
    reply: "상단의 '로그인'을 누르면 로그인 화면에서 회원가입도 할 수 있어요.",
  },
  {
    keys: ["공지", "행사", "수련회"],
    reply: "공지와 행사는 공지사항 페이지에서 볼 수 있어요.\nhttps://smart-dust.github.io/notice.html",
  },
];

// ---------- ④ 직접 코드로 대답하고 싶을 때 (주석을 풀어서 쓰세요) ----------
// 값을 돌려주면 그 대답을 쓰고, 아무것도 돌려주지 않으면 위의 answers 로 넘어가요.
// export async function respond(text, ctx) {
//   if (text.includes("안녕")) return "안녕하세요!";
//   if (text.includes("최근 공지")) {
//     const list = await ctx.getPosts("notice");
//     return list.length ? "최근 공지: " + list[0].title : "아직 공지가 없어요.";
//   }
// }

// ============================================================
// 여기 아래는 챗봇을 화면에 그리는 부분이에요. 건드리지 않아도 됩니다.
// ============================================================
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const linkify = (t) => esc(t).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, "<br>");

function injectStyle(T) {
  const L = T.side === "left" ? "left" : "right";
  const css = `
.dhcb{position:fixed;${L}:${T.gap}px;bottom:calc(${T.gap}px + env(safe-area-inset-bottom));z-index:200;font-family:inherit}
.dhcb *{box-sizing:border-box}
.dhcb-fab{width:${T.fab}px;height:${T.fab}px;border-radius:50%;border:0;background:${T.main};color:${T.mainText};display:grid;place-items:center;cursor:pointer;font-size:${Math.round(T.fab * 0.42)}px;box-shadow:0 8px 24px rgba(0,0,0,.25);transition:transform .12s,filter .15s}
.dhcb-fab:hover{filter:brightness(.94)}
.dhcb-fab:active{transform:scale(.95)}
.dhcb.open .dhcb-fab{display:none}
.dhcb-panel{position:absolute;${L}:0;bottom:0;width:min(${T.width}px,calc(100vw - 32px));height:min(${T.height}px,calc(100svh - 110px));background:${T.bg};border-radius:${T.radius}px;box-shadow:0 20px 60px rgba(0,0,0,.25);display:flex;flex-direction:column;overflow:hidden;animation:dhcbin .18s ease}
.dhcb-panel[hidden]{display:none}
@keyframes dhcbin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}
.dhcb-head{background:${T.head};color:${T.headText};padding:15px 16px 15px 18px;display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:15px}
.dhcb-x{background:none;border:0;color:inherit;font-size:26px;line-height:1;cursor:pointer;width:36px;height:36px;border-radius:50%;transition:background .15s,transform .1s}
.dhcb-x:hover{background:rgba(255,255,255,.16)}
.dhcb-x:active{transform:scale(.94)}
.dhcb-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.dhcb-m{max-width:85%;padding:10px 14px;border-radius:18px;font-size:15px;line-height:1.55;word-break:break-word}
.dhcb-m.bot{background:${T.bubble};color:${T.bubbleText};align-self:flex-start;border-bottom-left-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.dhcb-m.me{background:${T.me};color:${T.meText};align-self:flex-end;border-bottom-right-radius:6px}
.dhcb-m a{color:${T.main};font-weight:600}
.dhcb-m.me a{color:inherit}
.dhcb-chips{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px 0}
.dhcb-chips button{background:#fff;color:#14171f;border:1px solid rgba(0,0,0,.14);border-radius:999px;padding:6px 14px;font:inherit;font-size:13px;font-weight:600;cursor:pointer;transition:transform .1s,border-color .15s}
.dhcb-chips button:hover{border-color:${T.main}}
.dhcb-chips button:active{transform:scale(.96)}
.dhcb-form{display:flex;gap:8px;padding:12px}
.dhcb-form input{flex:1;min-width:0;min-height:44px;border:1.5px solid rgba(0,0,0,.14);border-radius:999px;padding:0 16px;font:inherit;font-size:16px;background:#fff;color:#14171f}
.dhcb-form input:focus{outline:0;border-color:${T.main}}
.dhcb-form button{flex:none;border:0;background:${T.main};color:${T.mainText};border-radius:999px;padding:0 18px;font:inherit;font-weight:700;cursor:pointer;min-height:44px;transition:transform .1s,filter .15s}
.dhcb-form button:hover{filter:brightness(.94)}
.dhcb-form button:active{transform:scale(.96)}
@media (max-width:560px){
 .dhcb{${L}:14px;bottom:calc(14px + env(safe-area-inset-bottom))}
 .dhcb-panel{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));width:auto;height:min(560px,calc(100svh - 90px))}
}
@media (prefers-reduced-motion:reduce){.dhcb-panel{animation:none}}
/* 맨 위로 버튼이 챗봇 버튼과 겹치지 않게 */
.totop{bottom:calc(${T.gap + T.fab + 16}px + env(safe-area-inset-bottom)) !important}
`;
  const st = document.createElement("style");
  st.id = "dhcb-style"; st.textContent = css;
  document.head.appendChild(st);
}

const ICON = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/></svg>';

export default function start(base) {
  if (enabled === false || document.getElementById("dhcb-style")) return;
  const T = { ...theme };
  injectStyle(T);
  const root = document.createElement("div");
  root.className = "dhcb";
  root.innerHTML = `<button class="dhcb-fab" type="button" aria-label="${esc(botName)} 열기" aria-expanded="false">${T.icon === "chat" ? ICON : esc(T.icon)}</button>
    <section class="dhcb-panel" role="dialog" aria-label="${esc(botName)}" hidden>
      <div class="dhcb-head"><span>${esc(botName)}</span><button type="button" class="dhcb-x" aria-label="닫기">×</button></div>
      <div class="dhcb-log" aria-live="polite"></div>
      <div class="dhcb-chips"></div>
      <form class="dhcb-form"><input type="text" maxlength="200" placeholder="${esc(placeholder)}" aria-label="질문 입력" autocomplete="off"><button type="submit">${esc(sendLabel)}</button></form>
    </section>`;
  document.body.appendChild(root);
  const $ = (s) => root.querySelector(s);
  const fab = $(".dhcb-fab"), panel = $(".dhcb-panel"), log = $(".dhcb-log"), chips = $(".dhcb-chips"), form = $("form"), input = $("input");
  const add = (who, text) => { const d = document.createElement("div"); d.className = "dhcb-m " + who; d.innerHTML = linkify(text); log.appendChild(d); log.scrollTop = log.scrollHeight; };
  const ctx = () => ({ site: (window.DH && window.DH.site) || base.site || base.CONTENT, CONTENT: base.CONTENT, getPosts: window.DH && window.DH.getPosts, DH: window.DH });

  const match = (q) => {
    const t = q.replace(/\s+/g, "").toLowerCase();
    let best = null, score = 0;
    for (const a of answers) {
      const n = (a.keys || []).filter((k) => t.includes(String(k).replace(/\s+/g, "").toLowerCase())).length;
      if (n > score) { score = n; best = a; }
    }
    return best ? (typeof best.reply === "function" ? best.reply(ctx()) : best.reply) : null;
  };
  async function ask(q) {
    add("me", q);
    let out;
    try {
      if (typeof customRespond === "function") out = await customRespond(q, ctx());
      if (out == null || out === "") out = match(q);
    } catch (e) { console.warn(e); }
    if (out == null || out === "") out = fallback;
    (Array.isArray(out) ? out : [out]).forEach((t) => add("bot", String(t)));
  }
  suggestions.forEach((s) => { const b = document.createElement("button"); b.type = "button"; b.textContent = s; b.onclick = () => ask(s); chips.appendChild(b); });
  let greeted = false;
  const toggle = (open) => {
    panel.hidden = !open; fab.setAttribute("aria-expanded", open); root.classList.toggle("open", open);
    if (open) { if (!greeted) { greeted = true; add("bot", greeting); } setTimeout(() => input.focus(), 50); }
  };
  fab.onclick = () => toggle(panel.hidden);
  $(".dhcb-x").onclick = () => toggle(false);
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ""; ask(q); };
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !panel.hidden) toggle(false); });
}

// respond 를 위에서 주석 풀어 쓰면 아래가 자동으로 연결돼요.
let customRespond = null;
try { customRespond = typeof respond === "function" ? respond : null; } catch (e) { customRespond = null; }
