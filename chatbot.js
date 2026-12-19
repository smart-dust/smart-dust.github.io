// 대흥 청소년부 안내 챗봇 (규칙 기반 — 서버·API 키 필요 없음)
// 답변은 관리자 모드에서 수정한 사이트 정보를 가져오고, 문장은 여러 표현 중에서 골라 말해요.

const BOT_NAME = "대흥 청소년부";           // 상단에 보이는 이름 (여기만 바꾸면 돼요)
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
const rows = (t) => String(t || "").split("\n").map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((a) => a.length);

// ---------- 말투: 같은 표현이 연달아 나오지 않게 고르기 ----------
const last = {};
const pick = (k, arr) => { let i = Math.floor(Math.random() * arr.length); if (arr.length > 1 && i === last[k]) i = (i + 1) % arr.length; last[k] = i; return arr[i]; };

// ---------- 처음 선택지 ----------
export const CHIPS = ["예배 시간", "오시는 길", "처음 왔어요", "선생님·임원", "설교 영상", "공지·행사", "오늘의 말씀", "문의하기"];
const MORE = "다른 질문 보기";

// ---------- 말씀 (쉬운 말로 옮긴 문장 + 출처) ----------
const VERSES = [
  ["위로", "나에게 힘을 주시는 분 안에서, 나는 무엇이든 할 수 있어요.", "빌립보서 4:13"],
  ["위로", "두려워하지 마. 내가 너와 함께 있고, 너를 붙들어 줄게.", "이사야 41:10"],
  ["위로", "지치고 짐이 무거운 사람은 다 내게 오렴. 내가 쉬게 해 줄게.", "마태복음 11:28"],
  ["위로", "하나님은 우리의 피난처이고 힘이시며, 어려울 때 늘 곁에서 도우세요.", "시편 46:1"],
  ["위로", "주님은 마음이 상한 사람들과 가까이 계세요.", "시편 34:18"],
  ["용기", "강하고 담대해. 네가 어디로 가든 하나님이 함께하셔.", "여호수아 1:9"],
  ["용기", "젊다는 이유로 무시당하지 마. 말과 행동, 사랑과 믿음으로 본이 되어 줘.", "디모데전서 4:12"],
  ["감사", "항상 기뻐하고, 쉬지 말고 기도하고, 모든 일에 감사하세요.", "데살로니가전서 5:16-18"],
  ["감사", "오늘은 주님이 만드신 날이에요. 우리 함께 기뻐하고 즐거워해요.", "시편 118:24"],
  ["지혜", "마음을 다해 주님을 믿고, 네 생각에만 기대지 마. 그분이 네 길을 곧게 하실 거야.", "잠언 3:5-6"],
  ["지혜", "네가 하는 일을 주님께 맡겨. 그러면 계획이 이루어질 거야.", "잠언 16:3"],
  ["지혜", "지혜가 부족하면 하나님께 구하세요. 아낌없이 주세요.", "야고보서 1:5"],
  ["지혜", "무슨 일을 하든 사람에게 하듯이 말고, 주님께 하듯 마음을 다해서 하세요.", "골로새서 3:23"],
  ["지혜", "하나님이 세우신 계획은 너에게 평안과 소망의 미래를 주려는 거야.", "예레미야 29:11"],
  ["평안", "아무것도 염려하지 말고, 감사함으로 구하세요. 그러면 하나님의 평강이 마음을 지켜 주세요.", "빌립보서 4:6-7"],
  ["평안", "너희 걱정을 다 주님께 맡겨. 그분이 너희를 돌보세요.", "베드로전서 5:7"],
  ["평안", "내가 주는 평안은 세상이 주는 것과 달라. 마음에 근심하거나 두려워하지 마.", "요한복음 14:27"],
  ["사랑", "우리가 사랑할 수 있는 건, 하나님이 먼저 우리를 사랑해 주셨기 때문이에요.", "요한일서 4:19"],
  ["사랑", "그 무엇도 우리를 하나님의 사랑에서 떼어 놓을 수 없어요.", "로마서 8:38-39"],
  ["청소년", "주님의 말씀은 내 발걸음을 비추는 등불이고, 내 길을 밝히는 빛이에요.", "시편 119:105"],
  ["청소년", "너희의 빛이 사람들 앞에서 환하게 비치게 해 주렴.", "마태복음 5:16"],
  ["청소년", "젊은 날, 너를 지으신 분을 기억해.", "전도서 12:1"],
];
const THEMES = [["위로", /힘이 ?필요|힘들|지쳐|지치|위로/], ["감사", /감사|기쁨|기뻐/], ["지혜", /시험|진로|공부|지혜|고민/], ["평안", /불안|걱정|두렵|무서|외로|평안/], ["사랑", /사랑/], ["용기", /용기/], ["청소년", /청소년|젊|십대|10대/]];
let lastVerse = -1;
function pickVerse(text, s) {
  const th = (THEMES.find(([, re]) => re.test(text)) || [])[0];
  let pool = VERSES.map((v, i) => [v, i]).filter(([v]) => !th || v[0] === th);
  const mine = s.verse && s.verseRef && !th ? [[["이번 주 말씀", s.verse, s.verseRef], -2]] : [];   // 관리자가 올린 이번 주 말씀도 후보에 포함
  pool = pool.concat(mine);
  let c = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && c[1] === lastVerse) c = pool[(pool.indexOf(c) + 1) % pool.length];
  lastVerse = c[1]; return c[0];
}

// ---------- 질문 규칙 (위에서부터 먼저 맞는 것) ----------
const RULES = [
  ["crisis", /죽고|자살|자해|극단|사라지고 ?싶|너무 ?힘들|우울|따돌|왕따|학교 ?폭력|학폭|맞았|괴롭/],
  ["menu", /다른 ?질문|메뉴|도움말|처음으로|뒤로/],
  ["prep", /복장|옷|준비물|성경책|가져|뭐 ?입|챙/],
  ["verse", /말씀|성경|구절|bible|힘이 ?필요|감사할 ?때|시험·진로|마음이 ?불안/i],
  ["thanks", /고마워|고맙|감사합|감사해요|땡큐/],
  ["greet", /^(안녕|하이|hi\b|hello|ㅎㅇ|반가)/i],
  ["identity", /너(는|가)? ?(누구|뭐)|이름이? ?뭐|챗봇|사람이야|\bai\b|봇이야/i],
  ["comfort", /힘들|지쳤|지쳐|외로|불안|걱정|무서|두려|스트레스|고민/],
  ["location", /어디|위치|주소|오시는|찾아|지도|가는 ?길|버스|지하철|교통|네비/],
  ["parking", /주차/],
  ["worship", /예배|몇 ?시|언제|주일|일요일|시작|끝나|시간/],
  ["friend", /친구/],
  ["newcomer", /처음|새신자|등록|참석|참여|누구나|대상|중학생|고등학생|학년|가도 ?(돼|되)|교회 ?안 ?다|안 ?믿|비신자|무교/],
  ["cost", /회비|비용|참가비|헌금|얼마/],
  ["group", /소그룹|모임|셀|조모임/],
  ["leaders", /학생 ?임원|회장|부회장|총무|회계/],
  ["people", /임원|선생|교사|목사|전도사|담당|교역자|부장|섬기/],
  ["sermon", /설교|영상|유튜브|녹화|다시보기/],
  ["notice", /공지|행사|수련회|일정|소식|주보|캠프/],
  ["parent", /학부모|부모|엄마|아빠|보호자|아들|딸/],
  ["contact", /연락|전화|문의|번호|카톡|카카오|이메일|메일|인스타|상담/],
  ["about", /소개|비전|사명|어떤 ?곳|뭐 ?하는|청소년부 ?(가|는|란)/],
  ["smalltalk", /심심|배고|졸려|ㅋㅋ|ㅎㅎ|사랑해|좋아해|보고싶/],
];

const contactLinks = (s) => [["카카오톡 문의", safeUrl(s.kakao)], ["인스타그램", safeUrl(s.instagram)]].filter(([, u]) => u);
const contactText = (s) => [s.phone && `전화 ${s.phone}`, s.email && `이메일 ${s.email}`].filter(Boolean).join("\n");
const ask = (s, lead) => { const c = contactText(s); return (lead ? lead + "\n" : "") + (c || "연락처는 아래에서 확인해 주세요."); };

export function reply(q, s = {}) {
  const text = String(q || "").trim();
  const hit = RULES.find(([, re]) => re.test(text));
  const key = hit ? hit[0] : "fallback";
  const contact = contactText(s);
  const R = (t, o = {}) => ({ text: t, ...o });
  switch (key) {
    case "crisis":
      return R("이야기해 주셔서 고맙습니다. 혼자 견디지 않으셔도 괜찮아요.\n지금 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n담당 교역자님이나 선생님께도 꼭 이야기해 보세요." + (contact ? "\n" + contact : ""), { links: contactLinks(s), chips: [MORE] });
    case "menu": return R(pick("menu", ["무엇이 궁금하신가요?", "어떤 걸 알려드릴까요?", "골라 보세요."]), { chips: CHIPS });
    case "thanks": return R(pick("thanks", ["언제든 물어보세요.", "도움이 되었다니 다행이에요.", "또 궁금한 게 있으면 말씀해 주세요."]), { chips: CHIPS });
    case "greet": return R(pick("greet", ["안녕하세요. 무엇이 궁금하신가요?", "반가워요. 편하게 물어봐 주세요.", "어서 오세요. 무엇을 도와드릴까요?"]), { chips: CHIPS });
    case "identity": return R(pick("id", ["저는 대흥 청소년부의 안내 챗봇이에요. 예배, 오시는 길, 소식 같은 걸 알려드려요.", "사람은 아니고 안내를 돕는 챗봇이에요. 궁금한 걸 물어봐 주세요."]), { chips: CHIPS });
    case "smalltalk": return R(pick("st", ["ㅎㅎ 저는 청소년부 안내만 잘해요. 예배나 모임이 궁금하면 물어봐 주세요.", "그 얘기는 제가 잘 몰라요. 대신 청소년부 소식은 자신 있어요."]), { chips: CHIPS });
    case "comfort": return R(pick("cf", ["그런 날이 있죠. 말씀 하나 같이 읽어 볼까요?", "마음이 무거운 날이군요. 힘이 될 만한 말씀을 골라 드릴게요.", "그랬군요. 혼자 끙끙 앓지 않아도 돼요."]) + "\n담당 선생님께 이야기하고 싶다면 연락처도 알려드릴 수 있어요.", { chips: ["힘이 필요할 때", "문의하기", MORE] });
    case "verse": {
      const v = pickVerse(text, s);
      return R(pick("vl", ["이런 말씀은 어때요?", "오늘은 이 말씀을 나눠 드려요.", "함께 읽어 봐요.", "마음에 남는 구절을 골라 봤어요."]), { verse: { theme: v[0], text: v[1], ref: v[2] }, chips: ["다른 말씀", "힘이 필요할 때", "감사할 때", "시험·진로", "마음이 불안할 때", MORE] });
    }
    case "location": return R(pick("lo", ["오시는 길은 이래요.", "위치를 알려드릴게요.", "여기로 오시면 돼요."]) + "\n" + (s.address || "오시는 길은 교회소개에서 확인하실 수 있어요."), { links: [["지도 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""], ["교회소개", "about.html"]].filter(([, u]) => u), chips: ["예배 시간", "처음 왔어요", MORE] });
    case "parking": return R("주차 안내는 사이트에 따로 없어요. 문의처로 물어보시면 정확히 알려드릴 거예요.\n" + (s.address || ""), { links: contactLinks(s), chips: ["오시는 길", "문의하기", MORE] });
    case "worship": {
      const w = rows(s.worship);
      const body = w.length ? w.map((r) => r.length >= 3 ? `${r[0]}는 ${r[1]}, ${r[2]}에서 드려요.` : r.join(" · ")).join("\n") : "예배 시간은 예배 안내에서 확인하실 수 있어요.";
      return R(pick("wo", ["예배 안내드릴게요.", "예배 시간은 이래요.", "네, 알려드릴게요."]) + "\n" + body, { links: [["예배 안내", "about.html#worship"]], chips: ["오시는 길", "처음 왔어요", MORE] });
    }
    case "friend": return R(pick("fr", ["친구와 함께 오시는 것도 언제나 환영이에요.", "친구 데려오는 거 좋아요. 같이 오세요."]) + "\n중·고등학생이라면 누구나 함께 예배할 수 있어요.", { chips: ["예배 시간", "오시는 길", MORE] });
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return R(pick("nc", ["처음이어도 괜찮아요. 중·고등학생이라면 누구나 오실 수 있어요.", "환영해요. 중·고등학생이라면 누구나 함께할 수 있어요."]) + (n ? "\n" + n : ""), { links: [["처음 오셨나요?", "index.html#newcomer"]], chips: ["예배 시간", "오시는 길", "소그룹이 뭐예요", MORE] });
    }
    case "prep": return R("준비물이나 복장은 사이트에 따로 안내돼 있지 않아요. 편하게 오셔도 되는지 확인하고 싶으시면 문의해 주세요.\n" + (contact || ""), { links: contactLinks(s), chips: ["예배 시간", "문의하기", MORE] });
    case "cost": return R("예배 참석에 필요한 비용 안내는 사이트에 없어요. 행사나 수련회 참가비는 공지사항에서 확인하시거나 문의해 주세요.", { links: [["공지사항", "notice.html#notice"], ...contactLinks(s)], chips: ["공지·행사", "문의하기", MORE] });
    case "group": {
      const g = rows(s.newcomer).find((r) => /소그룹/.test(r.join(" ")));
      return R(g ? `${g[0]}\n${g[1] || ""}` : "소그룹 안내는 문의해 주시면 자세히 알려드릴게요.", { links: contactLinks(s), chips: ["처음 왔어요", "문의하기", MORE] });
    }
    case "leaders": {
      const p = rows(s.leaders).map(([a, b]) => `• ${a}: ${b || ""}`).join("\n");
      return R(p ? "학생 임원이에요.\n" + p : "학생 임원은 교회소개에서 보실 수 있어요.", { links: [["교회소개", "about.html"]], chips: ["선생님·임원", MORE] });
    }
    case "people": {
      const p = rows(s.staff).map(([a, b]) => `• ${a}: ${b || ""}`).join("\n");
      return R(p || "섬기는 분들은 교회소개에서 보실 수 있어요.", { links: [["교회소개", "about.html"]], chips: ["문의하기", MORE] });
    }
    case "sermon": return R(pick("se", ["설교 영상은 여기에서 보실 수 있어요.", "지난 설교를 다시 보고 싶으시군요."]), { links: [["설교 영상", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: ["오늘의 말씀", "공지·행사", MORE] });
    case "notice": return R(pick("no", ["공지와 행사 소식은 여기에서 확인하세요.", "새 소식은 공지 페이지에 올라와요."]), { links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: ["예배 시간", "문의하기", MORE] });
    case "parent": return R("학부모님 문의도 환영해요. 아래 연락처로 편하게 물어봐 주세요.\n" + (contact || ""), { links: contactLinks(s), chips: ["예배 시간", "오시는 길", MORE] });
    case "contact": return R(ask(s, pick("ct", ["연락처 알려드릴게요.", "편하게 연락 주세요."])), { links: contactLinks(s), chips: ["예배 시간", "오시는 길", MORE] });
    case "about": return R([s.mission, s.vision].filter(Boolean).join("\n") || "소개는 교회소개에서 보실 수 있어요.", { links: [["교회소개", "about.html"]], chips: ["처음 왔어요", "선생님·임원", MORE] });
    default: return R(pick("fb", ["정확한 답을 드리기 어려워요. 아래에서 골라 보시거나 문의처로 연락해 주세요.", "그 질문은 제가 바로 답하기 어려워요. 대신 이런 건 알려드릴 수 있어요."]) + (contact ? "\n" + contact : ""), { links: contactLinks(s), chips: CHIPS });
  }
}

// ================= 화면 =================
const ICON = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><circle cx="8.5" cy="12" r=".95" fill="currentColor"/><circle cx="12" cy="12" r=".95" fill="currentColor"/><circle cx="15.5" cy="12" r=".95" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>',
};
const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TILE_ICON = {
  "예배 시간": S('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  "오시는 길": S('<path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  "처음 왔어요": S('<circle cx="12" cy="12" r="9"/><path d="M8.5 14a4 4 0 0 0 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>'),
  "선생님·임원": S('<circle cx="9" cy="8" r="3.2"/><path d="M3 20v-1a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v1"/><path d="M16 5.2a3 3 0 0 1 0 5.6M21 20v-1a5 5 0 0 0-3.5-4.7"/>'),
  "설교 영상": S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.5v5l4.5-2.5z"/>'),
  "공지·행사": S('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  "오늘의 말씀": S('<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
  "문의하기": S('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/>'),
};
const CSS = `
.cb-fab{position:fixed;right:15px;bottom:82px;z-index:91;width:58px;height:58px;border-radius:50%;border:0;background:var(--accent,#ff5a1f);color:#fff;display:grid;place-items:center;cursor:pointer;
  box-shadow:0 0 0 4px rgba(255,255,255,.22),0 10px 28px rgba(255,90,31,.38),0 2px 8px rgba(0,0,0,.18);transition:transform .25s ease,box-shadow .25s ease,background .2s}
.cb-fab:hover{transform:translateY(-2px) scale(1.03);background:var(--accent-d,#e04508)}
.cb-fab svg{width:27px;height:27px}
.cb-panel{position:fixed;right:20px;bottom:20px;z-index:100;width:min(372px,calc(100vw - 28px));height:min(600px,calc(100dvh - 40px));display:flex;flex-direction:column;overflow:hidden;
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
.cb-verse{align-self:flex-start;width:92%;padding:16px 18px 14px;border-radius:20px;background:linear-gradient(135deg,#fff3ea,#fdf6ec);border:1px solid rgba(255,90,31,.18);animation:cbIn .4s ease both}
.cb-verse p{font-size:15px;line-height:1.7;font-weight:600;word-break:keep-all;letter-spacing:-.01em}
.cb-verse small{display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:12px;color:var(--accent-d,#e04508);font-weight:700}
.cb-verse small span{color:#9a958a;font-weight:500}
.cb-links,.cb-chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;animation:cbIn .3s ease both}
.cb-links a{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;color:var(--accent-d,#e04508);background:rgba(255,90,31,.1);text-decoration:none;transition:.2s}
.cb-links a:hover{background:var(--accent,#ff5a1f);color:#fff}
.cb-chip{border:1px solid rgba(18,18,18,.14);background:#fff;border-radius:999px;padding:9px 15px;font:500 13px/1 inherit;color:var(--ink,#121212);cursor:pointer;transition:.2s}
.cb-chip:hover{background:var(--ink,#121212);border-color:var(--ink,#121212);color:#fff}
.cb-tiles{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%;margin-top:2px;animation:cbIn .35s ease both}
.cb-tile{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#fff;border:1px solid rgba(18,18,18,.1);border-radius:16px;font:600 13.5px/1.25 inherit;color:var(--ink,#121212);cursor:pointer;text-align:left;transition:.2s}
.cb-tile i{flex:none;width:30px;height:30px;border-radius:10px;background:rgba(255,90,31,.1);color:var(--accent-d,#e04508);display:grid;place-items:center;transition:.2s}
.cb-tile i svg{width:16px;height:16px}
.cb-tile:hover{border-color:var(--ink,#121212);transform:translateY(-1px);box-shadow:0 8px 18px rgba(0,0,0,.08)}
.cb-tile:hover i{background:var(--accent,#ff5a1f);color:#fff}
.cb-form{display:flex;align-items:center;gap:8px;margin:4px 14px 6px;padding:5px 5px 5px 18px;background:#f4f2ec;border-radius:999px;transition:box-shadow .2s}
.cb-form:focus-within{box-shadow:0 0 0 2px rgba(18,18,18,.14)}
.cb-form input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:14.5px;color:var(--ink,#121212);outline:none;padding:8px 0}
.cb-form input::placeholder{color:#8a857a}
.cb-send{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--ink,#121212);color:#fff;cursor:pointer;display:grid;place-items:center;transition:.2s}
.cb-send:hover{background:var(--accent,#ff5a1f)}.cb-send svg{width:18px;height:18px}
.cb-note{font-size:11px;color:#9a958a;text-align:center;padding:2px 14px 13px}
@keyframes cbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cbDot{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:.9}}
body.cb-open .totop{opacity:0!important;pointer-events:none!important}
@media (max-width:520px){.cb-panel{right:10px;left:10px;bottom:10px;width:auto;height:min(80dvh,640px)}}
@media (prefers-reduced-motion:reduce){.cb-panel,.cb-fab,.cb-msg,.cb-links,.cb-chips,.cb-tiles,.cb-verse{transition:none;animation:none}.cb-typing i{animation:none}}
`;

export async function initChatbot() {
  if (/(admin|login)\.html$/.test(location.pathname) || document.querySelector(".cb-fab")) return;
  const { getSite } = await import("./app.js");
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const icon = (cls, svg, label, tag = "button") => { const e = el(tag, cls); e.innerHTML = svg; if (tag === "button") e.type = "button"; if (label) e.setAttribute("aria-label", label); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const fab = icon("cb-fab", ICON.chat, "문의 열기"); fab.setAttribute("aria-haspopup", "dialog");
  const panel = el("div", "cb-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", BOT_NAME);
  const ava = icon("cb-ava", ICON.chat, "", "div"); const ttl = el("div", "cb-ttl", BOT_NAME);
  const close = icon("cb-x", ICON.x, "닫기");
  const head = el("div", "cb-head"); head.append(ava, ttl, close);
  const body = el("div", "cb-body");
  const form = el("form", "cb-form"); const input = el("input"); input.placeholder = "질문을 입력하세요"; input.maxLength = 100; input.setAttribute("aria-label", "질문 입력");
  const send = icon("cb-send", ICON.send, "보내기"); send.type = "submit"; form.append(input, send);
  panel.append(head, body, form, el("div", "cb-note", "개인정보는 입력하지 마세요"));
  document.body.append(fab, panel);

  let site = null, gen = 0, busy = false;                       // gen: 창을 닫고 다시 열면 이전 대화를 끊기 위한 번호
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const clearChips = () => body.querySelectorAll(".cb-chips,.cb-tiles").forEach((n) => n.remove());

  function tiles() {
    const g = el("div", "cb-tiles");
    CHIPS.forEach((t) => { const b = el("button", "cb-tile"); b.type = "button"; const i = el("i"); i.innerHTML = TILE_ICON[t] || ""; b.append(i, el("span", "", t)); b.onclick = () => ask(t); g.append(b); });
    body.append(g); scroll();
  }
  function chips(list) {
    if (list === CHIPS) return tiles();
    const c = el("div", "cb-chips");
    list.forEach((t) => { const b = el("button", "cb-chip", t); b.type = "button"; b.onclick = () => ask(t); c.append(b); });
    body.append(c); scroll();
  }
  async function botSay(text, g) {                                // 글자가 차오르듯 말하기
    const m = el("div", "cb-msg bot"); body.append(m);
    if (still) { m.textContent = text; scroll(); return; }
    const step = Math.max(1, Math.ceil(text.length / 60));
    for (let i = step; i <= text.length + step - 1; i += step) { if (g !== gen) return; m.textContent = text.slice(0, i); scroll(); await wait(18); }
  }
  async function ask(q) {
    if (busy) return; busy = true; const g = gen;
    clearChips();
    body.append(el("div", "cb-msg me", q)); scroll();
    const typing = el("div", "cb-msg bot cb-typing"); typing.innerHTML = "<i></i><i></i><i></i>"; body.append(typing); scroll();
    try {
      site = site || await getSite();
      const r = reply(q, site);
      await wait(380 + Math.random() * 380);
      typing.remove(); if (g !== gen) return;
      await botSay(r.text, g); if (g !== gen) return;
      if (r.verse) {
        const v = el("div", "cb-verse"); v.append(el("p", "", r.verse.text));
        const sm = el("small", "", r.verse.ref); sm.append(el("span", "", r.verse.theme === "이번 주 말씀" ? "이번 주 말씀" : "쉬운 말로 옮김")); v.append(sm);
        body.append(v); scroll(); await wait(250); if (g !== gen) return;
      }
      if (r.links && r.links.length) { const l = el("div", "cb-links"); r.links.forEach(([n, u]) => { const a = el("a", "", n + " →"); a.href = u; if (/^https?:/i.test(u)) { a.target = "_blank"; a.rel = "noopener"; } l.append(a); }); body.append(l); }
      chips(r.chips || CHIPS);
    } finally { if (g === gen) busy = false; }
  }
  async function greet() {                                        // 열 때마다 처음 상태로 시작
    const g = gen; busy = true;
    await botSay(pick("hi", ["안녕하세요. 무엇이 궁금하신가요?", "반가워요. 궁금한 걸 골라 보세요.", "어서 오세요. 무엇을 도와드릴까요?"]), g);
    if (g !== gen) return; tiles(); busy = false;
  }
  const open = () => { panel.classList.add("open"); document.body.classList.add("cb-open"); fab.style.display = "none"; greet(); setTimeout(() => input.focus(), 120); };
  const shut = () => { gen++; busy = false; panel.classList.remove("open"); document.body.classList.remove("cb-open"); fab.style.display = ""; fab.focus(); setTimeout(() => { if (!panel.classList.contains("open")) { body.replaceChildren(); input.value = ""; } }, 300); };  // 닫으면 대화 초기화
  fab.onclick = open; close.onclick = shut;
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q && !busy) { input.value = ""; ask(q); } };
}
