// 대흥 청소년부 안내 챗봇 (규칙 기반 — 서버·API 키 필요 없음)
// 답변은 관리자 모드에서 수정한 사이트 정보를 가져오고, 문장은 여러 표현 중에서 골라 말해요.

const BOT_NAME = "대흥 청소년부";            // 상단에 보이는 이름

// [채우기] 작은예수찬양단 멤버: 나중에 여기에 이름만 채우면 챗봇이 알려줘요 (비워 두면 '준비 중'으로 안내)
const PRAISE_TEAM = { 반주: "", 세컨: "", 일렉: "", 드럼: "", 인도: "", 싱어: "" };

const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
const rows = (t) => String(t || "").split("\n").map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((a) => a.length);

// ---------- 같은 표현이 연달아 나오지 않게 고르기 ----------
const last = {};
const pick = (k, arr) => { let i = Math.floor(Math.random() * arr.length); if (arr.length > 1 && i === last[k]) i = (i + 1) % arr.length; last[k] = i; return arr[i]; };

// ---------- 선택지 ----------
export const CHIPS = ["예배 시간", "오시는 길", "처음 왔어요", "선생님·임원", "설교 영상", "공지·행사", "오늘의 말씀", "문의하기"];
const MORE = "다른 질문 보기";
const GO = "궁금한 점 고르기";
const NUDGE = ["더 궁금한 게 있으신가요?", "그 밖에 궁금한 게 있으신가요?", "도움이 필요한 게 또 있을까요?"];

// ---------- 말씀 (개역개정) ----------
const VERSES = [
  ["복음", "하나님이 세상을 이처럼 사랑하사 독생자를 주셨으니 이는 그를 믿는 자마다 멸망하지 않고 영생을 얻게 하려 하심이라", "요한복음 3:16"],
  ["복음", "우리가 아직 죄인 되었을 때에 그리스도께서 우리를 위하여 죽으심으로 하나님께서 우리에 대한 자기의 사랑을 확증하셨느니라", "로마서 5:8"],
  ["복음", "내가 그리스도와 함께 십자가에 못 박혔나니 그런즉 이제는 내가 사는 것이 아니요 오직 내 안에 그리스도께서 사시는 것이라 이제 내가 육체 가운데 사는 것은 나를 사랑하사 나를 위하여 자기 몸을 버리신 하나님의 아들을 믿는 믿음 안에서 사는 것이라", "갈라디아서 2:20"],
  ["복음", "모든 사람이 죄를 범하였으매 하나님의 영광에 이르지 못하더니", "로마서 3:23"],
  ["복음", "죄의 삯은 사망이요 하나님의 은사는 그리스도 예수 우리 주 안에 있는 영생이니라", "로마서 6:23"],
  ["복음", "네 입으로 예수를 주로 시인하며 또 하나님이 그를 죽은 자 가운데서 살리신 것을 네 마음에 믿으면 구원을 얻으리니", "로마서 10:9"],
  ["복음", "너희는 그 은혜에 의하여 믿음으로 말미암아 구원을 받았으니 이것이 너희에게서 난 것이 아니요 하나님의 선물이라 행위에서 난 것이 아니니 이는 누구든지 자랑하지 못하게 함이라", "에베소서 2:8-9"],
  ["복음", "예수께서 이르시되 내가 곧 길이요 진리요 생명이니 나로 말미암지 않고서는 아버지께로 올 자가 없느니라", "요한복음 14:6"],
  ["복음", "영접하는 자 곧 그 이름을 믿는 자들에게는 하나님의 자녀가 되는 권세를 주셨으니", "요한복음 1:12"],
  ["복음", "그런즉 누구든지 그리스도 안에 있으면 새로운 피조물이라 이전 것은 지나갔으니 보라 새것이 되었도다", "고린도후서 5:17"],
  ["복음", "내가 복음을 부끄러워하지 아니하노니 이 복음은 모든 믿는 자에게 구원을 주시는 하나님의 능력이 됨이라", "로마서 1:16"],
  ["복음", "예수께서 이르시되 나는 부활이요 생명이니 나를 믿는 자는 죽어도 살겠고", "요한복음 11:25"],
  ["복음", "그러므로 이제 그리스도 예수 안에 있는 자에게는 결코 정죄함이 없나니", "로마서 8:1"],
  ["위로", "두려워하지 말라 내가 너와 함께 함이라 놀라지 말라 나는 네 하나님이 됨이라 내가 너를 굳세게 하리라 참으로 너를 도와 주리라 참으로 나의 의로운 오른손으로 너를 붙들리라", "이사야 41:10"],
  ["위로", "수고하고 무거운 짐 진 자들아 다 내게로 오라 내가 너희를 쉬게 하리라", "마태복음 11:28"],
  ["위로", "하나님은 우리의 피난처시요 힘이시니 환난 중에 만날 큰 도움이시라", "시편 46:1"],
  ["위로", "여호와는 마음이 상한 자를 가까이 하시고 충심으로 통회하는 자를 구원하시는도다", "시편 34:18"],
  ["위로", "오직 여호와를 앙망하는 자는 새 힘을 얻으리니 독수리가 날개 치며 올라감 같을 것이요 달음박질하여도 곤비하지 아니하겠고 걸어가도 피곤하지 아니하리로다", "이사야 40:31"],
  ["위로", "여호와는 나의 목자시니 내가 부족함이 없으리로다", "시편 23:1"],
  ["위로", "내게 능력 주시는 자 안에서 내가 모든 것을 할 수 있느니라", "빌립보서 4:13"],
  ["용기", "내가 네게 명령한 것이 아니냐 강하고 담대하라 두려워하지 말며 놀라지 말라 네가 어디로 가든지 네 하나님 여호와가 너와 함께 하느니라 하시니라", "여호수아 1:9"],
  ["용기", "너희는 강하고 담대하라 두려워하지 말라 그들 때문에 놀라지 말라 네 하나님 여호와 그가 너와 함께 가시며 너를 떠나지 아니하시며 버리지 아니하시리라", "신명기 31:6"],
  ["용기", "여호와는 나의 빛이요 나의 구원이시니 내가 누구를 두려워하리요 여호와는 내 생명의 능력이시니 내가 누구를 무서워하리요", "시편 27:1"],
  ["감사", "항상 기뻐하라 쉬지 말고 기도하라 범사에 감사하라 이것이 그리스도 예수 안에서 너희를 향하신 하나님의 뜻이니라", "데살로니가전서 5:16-18"],
  ["감사", "이날은 여호와께서 정하신 것이라 우리가 이 날에 즐거워하고 기뻐하리로다", "시편 118:24"],
  ["감사", "주 안에서 항상 기뻐하라 내가 다시 말하노니 기뻐하라", "빌립보서 4:4"],
  ["감사", "여호와께 감사하라 그는 선하시며 그의 인자하심이 영원함이로다", "시편 136:1"],
  ["지혜", "너는 마음을 다하여 여호와를 신뢰하고 네 명철을 의지하지 말라 너는 범사에 그를 인정하라 그리하면 네 길을 지도하시리라", "잠언 3:5-6"],
  ["지혜", "너의 행사를 여호와께 맡기라 그리하면 네가 경영하는 것이 이루어지리라", "잠언 16:3"],
  ["지혜", "너희 중에 누구든지 지혜가 부족하거든 모든 사람에게 후히 주시고 꾸짖지 아니하시는 하나님께 구하라 그리하면 주시리라", "야고보서 1:5"],
  ["지혜", "무슨 일을 하든지 마음을 다하여 주께 하듯 하고 사람에게 하듯 하지 말라", "골로새서 3:23"],
  ["지혜", "여호와의 말씀이니라 너희를 향한 나의 생각을 내가 아나니 평안이요 재앙이 아니니라 너희에게 미래와 희망을 주는 것이니라", "예레미야 29:11"],
  ["지혜", "여호와를 경외하는 것이 지식의 근본이거늘 미련한 자는 지혜와 훈계를 멸시하느니라", "잠언 1:7"],
  ["지혜", "구하라 그리하면 너희에게 주실 것이요 찾으라 그리하면 찾아낼 것이요 문을 두드리라 그리하면 너희에게 열릴 것이니", "마태복음 7:7"],
  ["지혜", "그런즉 너희는 먼저 그의 나라와 그의 의를 구하라 그리하면 이 모든 것을 너희에게 더하시리라", "마태복음 6:33"],
  ["지혜", "너희는 이 세대를 본받지 말고 오직 마음을 새롭게 함으로 변화를 받아 하나님의 선하시고 기뻐하시고 온전하신 뜻이 무엇인지 분별하도록 하라", "로마서 12:2"],
  ["평안", "아무 것도 염려하지 말고 다만 모든 일에 기도와 간구로 너희 구할 것을 감사함으로 하나님께 아뢰라 그리하면 모든 지각에 뛰어난 하나님의 평강이 그리스도 예수 안에서 너희 마음과 생각을 지키시리라", "빌립보서 4:6-7"],
  ["평안", "너희 염려를 다 주께 맡기라 이는 그가 너희를 돌보심이라", "베드로전서 5:7"],
  ["평안", "평안을 너희에게 끼치노니 곧 나의 평안을 너희에게 주노라 내가 너희에게 주는 것은 세상이 주는 것과 같지 아니하니라 너희는 마음에 근심하지도 말고 두려워하지도 말라", "요한복음 14:27"],
  ["평안", "우리가 알거니와 하나님을 사랑하는 자 곧 그의 뜻대로 부르심을 입은 자들에게는 모든 것이 합력하여 선을 이루느니라", "로마서 8:28"],
  ["사랑", "우리가 사랑함은 그가 먼저 우리를 사랑하셨음이라", "요한일서 4:19"],
  ["사랑", "내가 확신하노니 사망이나 생명이나 천사들이나 권세자들이나 현재 일이나 장래 일이나 능력이나 높음이나 깊음이나 다른 어떤 피조물이라도 우리를 우리 주 그리스도 예수 안에 있는 하나님의 사랑에서 끊을 수 없으리라", "로마서 8:38-39"],
  ["사랑", "새 계명을 너희에게 주노니 서로 사랑하라 내가 너희를 사랑한 것 같이 너희도 서로 사랑하라", "요한복음 13:34"],
  ["사랑", "사랑은 오래 참고 사랑은 온유하며 시기하지 아니하며 사랑은 자랑하지 아니하며 교만하지 아니하며", "고린도전서 13:4"],
  ["사랑", "사랑하는 자들아 우리가 서로 사랑하자 사랑은 하나님께 속한 것이니 사랑하는 자마다 하나님으로부터 나서 하나님을 알고 사랑하지 아니하는 자는 하나님을 알지 못하나니 이는 하나님은 사랑이심이라", "요한일서 4:7-8"],
  ["청소년", "주의 말씀은 내 발에 등이요 내 길에 빛이니이다", "시편 119:105"],
  ["청소년", "이같이 너희 빛이 사람 앞에 비치게 하여 그들로 너희 착한 행실을 보고 하늘에 계신 너희 아버지께 영광을 돌리게 하라", "마태복음 5:16"],
  ["청소년", "너는 청년의 때에 너의 창조주를 기억하라", "전도서 12:1"],
  ["청소년", "청년이 무엇으로 그의 행실을 깨끗하게 하리이까 주의 말씀만 지킬 따름이니이다", "시편 119:9"],
  ["믿음", "믿음은 바라는 것들의 실상이요 보이지 않는 것들의 증거니", "히브리서 11:1"],
  ["믿음", "나는 포도나무요 너희는 가지니 그가 내 안에, 내가 그 안에 거하면 사람이 열매를 많이 맺나니 나를 떠나서는 너희가 아무것도 할 수 없음이라", "요한복음 15:5"],
  ["믿음", "내가 산을 향하여 눈을 들리라 나의 도움이 어디서 올꼬 나의 도움이 천지를 지으신 여호와에게서로다", "시편 121:1-2"],
  ["믿음", "또 여호와를 기뻐하라 그가 네 마음의 소원을 네게 이루어 주시리로다", "시편 37:4"],
];
const THEMES = [["복음", /복음|구원|십자가/], ["위로", /힘이 ?필요|힘들|지쳐|지치|위로/], ["감사", /감사|기쁨|기뻐/], ["지혜", /시험|진로|공부|지혜|고민/], ["평안", /불안|걱정|두렵|무서|외로|평안/], ["사랑", /사랑/], ["용기", /용기/], ["믿음", /믿음/], ["청소년", /청소년|젊|십대|10대/]];
let lastVerse = -1;
function pickVerse(text, s) {
  const th = (THEMES.find(([, re]) => re.test(text)) || [])[0];
  let pool = VERSES.map((v, i) => [v, i]).filter(([v]) => !th || v[0] === th);
  if (!th && s.verse && s.verseRef) pool = pool.concat([[["이번 주 말씀", s.verse, s.verseRef], -2]]);   // 관리자가 올린 이번 주 말씀도 후보
  let c = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && c[1] === lastVerse) c = pool[(pool.indexOf(c) + 1) % pool.length];
  lastVerse = c[1]; return c[0];
}
const verseByRef = (ref) => VERSES.find((v) => v[2] === ref);

// ---------- 찬양 추천 (곡 제목만) ----------
const SONGS = {
  "잔잔한": ["내 영혼이 은총 입어", "Oceans (Where Feet May Fail)", "Good Good Father", "10,000 Reasons", "나 같은 죄인 살리신"],
  "신나는": ["Way Maker", "What a Beautiful Name", "Graves Into Gardens", "Build My Life", "좋으신 하나님"],
  "감사": ["Gratitude", "Goodness of God", "10,000 Reasons", "좋으신 하나님", "예수 사랑하심은"],
};
function pickSongs(text) {
  const k = /잔잔|조용|차분/.test(text) ? "잔잔한" : /신나|빠른|밝은|흥/.test(text) ? "신나는" : /감사/.test(text) ? "감사" : pick("sg", Object.keys(SONGS));
  const a = SONGS[k].slice().sort(() => Math.random() - .5).slice(0, 4);
  return { mood: k, list: a };
}

// ---------- 질문 규칙 (위에서부터 먼저 맞는 것) ----------
const RULES = [
  ["crisis", /죽고|자살|자해|극단|사라지고 ?싶|너무 ?힘들|우울|따돌|왕따|학교 ?폭력|학폭|맞았|괴롭/],
  ["rude", /꺼져|꺼지|닥쳐|시끄러|씨발|ㅅㅂ|병신|지랄/],
  ["bye", /잘 ?가|안녕히 ?(계세요|가세요)|바이바이|^바이|\bbye\b|종료|그만 ?할게|나갈게|다음에 ?(봐|봬|뵐)/i],
  ["menu", /다른 ?질문|메뉴|도움말|처음으로|뒤로|궁금한 ?점 ?고르/],
  ["egg1", /smart ?dust|스마트 ?더스트/i],
  ["egg2", /먼지|성현/],
  ["pastor", /위임|담임|권신재/],
  ["team", /작은 ?예수|찬양단|찬양 ?팀|찬양팀|반주|싱어|밴드/],
  ["song", /찬양 ?(추천|곡|노래)|추천 ?찬양|노래 ?추천|찬송|잔잔한 ?찬양|신나는 ?찬양|감사 ?찬양|다른 ?찬양|^찬양/],
  ["prep", /복장|옷|준비물|성경책|가져|뭐 ?입|챙/],
  ["pray", /기도(가|는|를)? ?(뭐|어떻게|하는)|기도하는 ?법/],
  ["biblehow", /성경.*(어떻게|읽는|읽을)|성경 ?읽/],
  ["verse", /말씀|성경|구절|bible|힘이 ?필요|감사할 ?때|시험·진로|마음이 ?불안/i],
  ["thanks", /고마워|고맙|감사합|감사해요|땡큐/],
  ["greet", /^(안녕|하이|hi\b|hello|ㅎㅇ|반가)/i],
  ["identity", /너(는|가)? ?(누구|뭐)|이름이? ?뭐|챗봇|사람이야|\bai\b|봇이야/i],
  ["cult", /사이비|이단|신천지|통일교/],
  ["faraway", /(서울|부산|인천|대구|광주|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|수원|성남|천안|청주|전주|포항|창원|김해|평택|용인|고양|안양|부천|화성|파주|원주|춘천|구미|목포|여수|순천|익산|군산|논산|공주|아산|당진|서산|해외|외국|미국|캐나다).*(살|사는|산다|거주|이사|지방|멀)/],
  ["agegroup", /초등|유치|영아|유아|대학|청년|20대|30대|성인|어른|직장|기혼|결혼|부부|아저씨|아줌마|(^|\D)\d{1,2} ?(살|세)/],
  ["who", /(누가|누구).*(갈|가도|올|와도|참석|참여|다닐|다녀)|누구나|참여 ?대상|대상이/],
  ["gospel", /복음|예수님?(이|은|가)? ?(누구|뭐|뭔)|하나님(이|은|가)? ?(누구|뭐|뭔)|교회(가|는|란)? ?(뭐|뭔)|믿으면|천국|십자가|기독교|구원/],
  ["comfort", /힘들|지쳤|지쳐|외로|불안|걱정|무서|두려|스트레스|고민/],
  ["parking", /주차/],
  ["location", /어디|위치|주소|오시는|찾아|지도|가는 ?길|버스|지하철|교통|네비/],
  ["worship", /예배|몇 ?시|언제|주일|일요일|시작|끝나|시간/],
  ["friend", /친구/],
  ["newcomer", /처음|새신자|등록|참석|참여|중학생|고등학생|학년|가도 ?(돼|되)|교회 ?안 ?다|안 ?믿|비신자|무교/],
  ["meal", /점심|밥|식사|간식/],
  ["cost", /회비|비용|참가비|헌금|얼마/],
  ["group", /소그룹|셀|조모임/],
  ["login", /로그인|회원가입|가입|계정|로그아웃|비밀번호/],
  ["homepage", /본교|모교|교회 ?홈페이지|교회 ?사이트|교회 ?웹/],
  ["people", /선생님·임원|임원|섬기|스태프|사역자/],
  ["r_president", /회장/],
  ["r_secretary", /총무/],
  ["r_treasurer", /회계/],
  ["r_director", /부장/],
  ["r_minister", /담당 ?교역자|교역자|전도사/], ["r_teacher", /교사|선생/],
  ["youtube", /유튜브|youtube|채널/i],
  ["sermon", /설교|영상|녹화|다시보기/],
  ["notice", /공지|행사|수련회|일정|소식|주보|캠프/],
  ["parent", /학부모|부모|엄마|아빠|보호자|아들|딸/],
  ["baptism", /세례|입교|학습/],
  ["contact", /연락|전화|문의|번호|카톡|카카오|이메일|메일|인스타|상담/],
  ["church", /교회 ?소개|교회에 ?대해|어떤 ?교회|장로교|통합|교단|대흥교회 ?(는|가|이|란)/],
  ["about", /청소년부 ?(소개|가|는|란)|뭐 ?하는|어떤 ?곳|비전|사명|소개/],
  ["site", /이 ?(사이트|홈페이지)|만든 ?사람|누가 ?만들/],
  ["cheer", /화이팅|파이팅|힘내|응원|수고/],
  ["smalltalk", /심심|배고|졸려|ㅋㅋ|ㅎㅎ|사랑해|좋아해|보고싶/],
];

const contactLinks = (s) => [["카카오톡 문의", safeUrl(s.kakao)], ["인스타그램", safeUrl(s.instagram)]].filter(([, u]) => u);
const phoneText = (s) => (s.phone ? `전화 ${s.phone}` : "");
const withPhone = (lead, s) => [lead, phoneText(s)].filter(Boolean).join("\n");
const rolePeople = (s, re) => rows(s.staff).concat(rows(s.leaders)).filter((r) => re.test(r[0])).map((r) => r.slice(1).join(" ")).filter(Boolean);
const roleText = (s, re, desc, empty) => { const n = rolePeople(s, re); return n.length ? `${n.join(", ")}\n${desc}` : empty; };

export function reply(q, s = {}) {
  const text = String(q || "").trim();
  const hit = RULES.find(([, re]) => re.test(text));
  const key = hit ? hit[0] : "fallback";
  const R = (t, o = {}) => ({ text: t, ...o });
  const chat = (t) => R(t + "\n" + pick("nudge", NUDGE), { chips: [GO] });       // 일상 대화 뒤에는 8개 카드 대신 가볍게 유도
  const about = ["교회소개", "about.html"];
  switch (key) {
    case "crisis":
      return R("이야기해 주셔서 고맙습니다. 혼자 견디지 않으셔도 괜찮아요.\n지금 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n담당 교역자님이나 선생님께도 꼭 이야기해 보세요." + (s.phone ? "\n" + phoneText(s) : ""), { links: contactLinks(s), chips: [MORE] });
    case "rude": return R("", { closeNow: true });
    case "bye": return R(pick("bye", ["안녕히 가세요. 언제든 또 오세요.", "다음에 또 만나요. 평안한 하루 보내세요.", "그럼 이만 닫을게요. 좋은 하루 되세요."]), { close: true });
    case "menu": return R(pick("menu", ["무엇이 궁금하신가요?", "어떤 걸 알려드릴까요?", "골라 보세요."]), { chips: CHIPS });
    case "egg1": return R(pick("e1", ["먼지가 퍼지기 시작해요. 화면을 보세요.", "발견하셨네요. 지금부터 시작합니다."]), { effect: "smartdust", chips: [GO] });
    case "egg2": { const v = verseByRef("요한일서 4:7-8"); return R("반가워, 이걸 찾아봤다고?\n\n백성현 (2004.1.20)\n대흥교회 청소년부 교사.\n추천하는 성경구절 요일 4:7-8\n\nsmartdust 를 입력하면 신기한 일이 일어나요.", { verse: { theme: v[0], text: v[1], ref: v[2] }, chips: [GO] }); }
    case "pastor": return R(pick("pa", ["대흥교회 위임(담임)목사님은 권신재목사님이세요.", "위임(담임)목사님은 권신재목사님이에요."]), { links: [about], chips: ["선생님·임원", MORE] });
    case "team": {
      const filled = Object.entries(PRAISE_TEAM).filter(([, v]) => v);
      return R("작은예수찬양단은 대흥교회 청소년부의 찬양단이에요. 예배 때 함께 찬양으로 앞장서요.\n" + (filled.length ? filled.map(([k, v]) => `• ${k}: ${v}`).join("\n") : "멤버 소개는 준비 중이에요."), { chips: ["찬양 추천", "예배 시간", MORE] });
    }
    case "song": {
      const { mood, list } = pickSongs(text);
      return R(pick("so", ["이런 찬양은 어때요?", "함께 들어 보면 좋을 찬양을 골라 봤어요.", "오늘은 이 곡들을 추천해요."]) + `\n(${mood} 분위기)\n` + list.map((t) => `• ${t}`).join("\n"), { chips: ["다른 찬양", "잔잔한 찬양", "신나는 찬양", "감사 찬양", MORE] });
    }
    case "prep": return R("준비물이나 복장은 사이트에 따로 안내돼 있지 않아요. 부담 없이 오셔도 되는지 궁금하시면 문의해 주세요.", { links: contactLinks(s), chips: ["예배 시간", "문의하기", MORE] });
    case "verse": {
      const v = pickVerse(text, s);
      return R(pick("vl", ["이런 말씀은 어때요?", "오늘은 이 말씀을 나눠 드려요.", "함께 읽어 봐요.", "마음에 남는 구절을 골라 봤어요."]), { verse: { theme: v[0], text: v[1], ref: v[2] }, chips: ["다른 말씀", "복음 말씀", "힘이 필요할 때", "감사할 때", "시험·진로", "마음이 불안할 때", MORE] });
    }
    case "thanks": return chat(pick("th", ["언제든 물어보세요.", "도움이 되었다니 다행이에요.", "별말씀을요."]));
    case "greet": return chat(pick("gr", ["안녕하세요.", "반가워요.", "어서 오세요."]));
    case "identity": return chat(pick("id", ["저는 대흥 청소년부의 안내 챗봇이에요. 예배, 오시는 길, 소식 같은 걸 알려드려요.", "사람은 아니고 안내를 돕는 챗봇이에요."]));
    case "cult": return R("아니요. 대흥교회는 대한예수교장로회(통합)에 소속된 건강한 교회예요. 이단이나 사이비가 아니고, 하나님나라의 확장과 이웃사랑을 실천하는 대전 소재의 교회예요.\n궁금한 점이 더 있으면 편하게 물어봐 주세요.", { links: [about], chips: ["처음 왔어요", "예배 시간", MORE] });
    case "faraway": return R("찾아봐 주셔서 고마워요. 저희 교회도 좋지만, 다니기 쉬운 가까운 교회를 찾아보시길 권해드려요. 오래 꾸준히 신앙생활을 이어가는 데는 가까운 거리가 큰 힘이 돼요.", { chips: [GO] });
    case "agegroup": {
      const n = (text.match(/(\d{1,2}) ?(살|세)/) || [])[1];
      const age = n ? +n : null;
      if (age && age >= 14 && age <= 19) return R(pick("nw", ["반가워요. 중·고등학생이라면 누구나 오실 수 있어요.", "환영해요. 청소년부는 중·고등학생 친구들의 모임이에요."]), { chips: ["예배 시간", "오시는 길", MORE] });
      const infant = (age !== null && age <= 7) || /영아|유치|유아/.test(text);
      const kid = (age !== null && age >= 8 && age <= 13) || /초등/.test(text);
      const marry = /기혼|결혼|부부|아저씨|아줌마|성인|어른/.test(text);
      const t = infant ? "0~7세라면 본교회 영아유치부를 추천해요."
        : kid ? "초등학생이라면 본교회 아동부를 추천해요."
        : marry ? "기혼이시라면 본교회 주일예배에 함께하실 수 있어요."
        : "청년이라면 본교회 청년부를 추천해요. 대학생이라면 CCC, JOY, IVF, JDM 같은 대학생선교단체도 좋아요. 학원복음화협회 사이트를 참고해 보세요.";
      return R("청소년부는 중·고등학생 친구들을 위한 부서예요.\n" + t, { links: [about], chips: ["오시는 길", "예배 시간", MORE] });
    }
    case "who": return R(pick("wh", ["중·고등학생이라면 누구나!", "중·고등학생이라면 누구나 올 수 있어요!"]), { chips: ["처음 왔어요", "예배 시간", MORE] });
    case "gospel": {
      const d = /예수/.test(text) ? "예수님은 하나님의 아들로 이 땅에 오셔서, 우리의 죄를 대신해 십자가에서 돌아가시고 사흘 만에 다시 살아나신 분이에요."
        : /하나님/.test(text) ? "하나님은 세상과 우리를 지으시고 사랑하시는 분이에요. 지금도 우리 삶을 돌보세요."
        : /교회/.test(text) ? "교회는 건물이라기보다 예수님을 믿는 사람들이 함께 모여 예배하고 서로 돕는 공동체예요."
        : "복음은 ‘기쁜 소식’이라는 뜻이에요. 죄 때문에 하나님과 멀어진 우리를 위해 예수님이 대신 죽으시고 다시 살아나셔서, 믿는 누구나 용서받고 하나님의 자녀가 될 수 있다는 소식이에요.";
      const v = verseByRef("요한복음 3:16");
      return R(d, { verse: { theme: v[0], text: v[1], ref: v[2] }, chips: ["복음 말씀", "처음 왔어요", MORE] });
    }
    case "comfort": return R(pick("cf", ["그런 날이 있죠. 말씀 하나 같이 읽어 볼까요?", "마음이 무거운 날이군요. 힘이 될 만한 말씀을 골라 드릴게요.", "그랬군요. 혼자 끙끙 앓지 않아도 돼요."]) + "\n담당 선생님께 이야기하고 싶다면 연락처도 알려드릴 수 있어요.", { chips: ["힘이 필요할 때", "문의하기", MORE] });
    case "location": return R(pick("lo", ["오시는 길은 이래요.", "위치를 알려드릴게요.", "여기로 오시면 돼요."]) + "\n" + (s.address || "오시는 길은 교회소개에서 확인하실 수 있어요."), { links: [["지도 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""], about].filter(([, u]) => u), chips: ["주차 안내", "예배 시간", MORE] });
    case "parking": return R("본교회 주차장을 이용하실 수 있어요. 제1주차장, 제2주차장이 있어요.\n" + (s.address || ""), { links: [["지도 보기", s.mapQuery ? "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery) : ""]].filter(([, u]) => u), chips: ["오시는 길", "예배 시간", MORE] });
    case "worship": {
      const w = rows(s.worship);
      const body = w.length ? w.map((r) => (r.length >= 3 ? `${r[0]}는 ${r[1]}, ${r[2]}에서 드려요.` : r.join(" · "))).join("\n") : "예배 시간은 예배 안내에서 확인하실 수 있어요.";
      return R(pick("wo", ["예배 안내드릴게요.", "예배 시간은 이래요.", "네, 알려드릴게요."]) + "\n" + body, { links: [["예배 안내", "about.html#worship"]], chips: ["오시는 길", "처음 왔어요", MORE] });
    }
    case "friend": return R(pick("fr", ["친구와 함께 오시는 것도 언제나 환영이에요.", "친구 데려오는 거 좋아요. 같이 오세요."]) + "\n중·고등학생이라면 누구나 함께 예배할 수 있어요.", { chips: ["예배 시간", "오시는 길", MORE] });
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return R(pick("nc", ["처음이어도 괜찮아요. 중·고등학생이라면 누구나 오실 수 있어요.", "환영해요. 중·고등학생이라면 누구나 함께할 수 있어요."]) + (n ? "\n" + n : ""), { links: [["처음 오셨나요?", "index.html#newcomer"]], chips: ["예배 시간", "오시는 길", "소그룹 안내", MORE] });
    }
    case "meal": return R("식사나 간식 안내는 사이트에 따로 없어요. 궁금하시면 문의해 주세요.", { links: contactLinks(s), chips: ["문의하기", MORE] });
    case "cost": return R("예배에 참석하는 데 필요한 비용은 없어요. 하나님께 전심으로 예배하는 마음이면 충분해요.\n행사나 수련회는 참가비가 있을 수 있으니 공지사항에서 확인해 주세요.", { links: [["공지사항", "notice.html#notice"]], chips: ["공지·행사", "예배 시간", MORE] });
    case "group": {
      const g = rows(s.newcomer).find((r) => /소그룹/.test(r.join(" ")));
      return R(g ? `${g[0]}\n${g[1] || ""}` : "소그룹 안내는 문의해 주시면 자세히 알려드릴게요.", { links: contactLinks(s), chips: ["처음 왔어요", "문의하기", MORE] });
    }
    case "login": return R("로그인 페이지에서 로그인하거나 새로 가입하실 수 있어요. 아래 버튼으로 바로 이동해 보세요.", { links: [["로그인 · 회원가입", "login.html"]], chips: [GO] });
    case "homepage": return R("대흥교회 홈페이지는 여기에서 보실 수 있어요.", { links: [["대흥교회 홈페이지", safeUrl(s.churchUrl) || "http://www.dhchurch.org/"]], chips: [GO] });
    case "r_president": return R("회장\n" + roleText(s, /회장/, "학생 임원의 대표로 친구들과 함께 모임을 이끌어요.", "학생 임원 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "r_secretary": return R("총무\n" + roleText(s, /총무/, "보통 모임의 소식과 연락, 출석 같은 일을 챙겨요.", "학생 임원 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "r_treasurer": return R("회계\n" + roleText(s, /회계/, "보통 모임의 회비와 재정을 맡아요.", "학생 임원 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "r_director": return R("부장\n" + roleText(s, /부장/, "교사들과 함께 청소년부 운영을 책임지는 분이에요.", "부장님 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "r_minister": return R("담당 교역자\n" + roleText(s, /교역자|전도사/, "청소년부를 맡아 말씀으로 이끌고 돌보는 목회자예요.", "담당 교역자 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "r_teacher": return R("교사\n" + roleText(s, /교사/, "학생들 곁에서 함께 예배하고 소그룹으로 돌봐 주는 선생님이에요.", "교사 소개는 교회소개에서 보실 수 있어요."), { links: [about], chips: ["선생님·임원", MORE] });
    case "people": {
      const sec = (title, re, desc) => { const n = rolePeople(s, re); return n.length ? `• ${title}: ${n.join(", ")}\n   ${desc}` : ""; };
      const t = [
        sec("담당 교역자", /교역자|전도사/, "말씀으로 이끌고 돌보는 목회자"),
        sec("부장", /부장/, "교사들과 부서 운영을 책임지는 분"),
        sec("교사", /교사/, "학생들 곁에서 함께하는 선생님"),
        sec("회장", /회장/, "학생 임원의 대표"),
        sec("총무", /총무/, "모임 소식과 연락을 챙김"),
        sec("회계", /회계/, "모임 재정을 맡음"),
      ].filter(Boolean).join("\n");
      return R(t || "섬기는 분들은 교회소개에서 보실 수 있어요.", { links: [about], chips: ["담당 교역자", "교사", "학생 임원", MORE] });
    }
    case "youtube": return R("청소년부 영상은 유튜브에서도 볼 수 있어요.", { links: [["유튜브 채널", safeUrl(s.youtube)], ["설교 영상", "sermon.html"]].filter(([, u]) => u), chips: ["설교 영상", MORE] });
    case "sermon": return R(pick("se", ["설교 영상은 여기에서 보실 수 있어요.", "지난 설교를 다시 보고 싶으시군요."]), { links: [["설교 영상", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: ["오늘의 말씀", "공지·행사", MORE] });
    case "notice": return R(pick("no", ["공지와 행사 소식은 여기에서 확인하세요.", "새 소식은 공지 페이지에 올라와요."]), { links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: ["예배 시간", "문의하기", MORE] });
    case "parent": return R(withPhone("학부모님 문의도 환영해요. 아래 연락처로 편하게 물어봐 주세요.", s), { links: contactLinks(s), chips: ["예배 시간", "오시는 길", MORE] });
    case "pray": return R("기도는 하나님께 마음을 이야기하는 거예요. 어려운 말은 필요 없고, 있는 그대로 말씀드리면 돼요. 감사한 일, 힘든 일, 부탁하고 싶은 일 모두 괜찮아요.", { chips: ["오늘의 말씀", GO] });
    case "biblehow": return R("성경이 처음이라면 요한복음부터 천천히 읽어 보세요. 하루에 한 장씩, 읽다가 마음에 남는 구절을 적어 두면 좋아요.", { chips: ["복음 말씀", "오늘의 말씀", MORE] });
    case "baptism": return R("세례나 입교에 대한 안내는 담당 교역자님께 문의해 주세요.", { links: contactLinks(s), chips: ["담당 교역자", "문의하기", MORE] });
    case "contact": return R(withPhone(pick("ct", ["연락처 알려드릴게요.", "편하게 연락 주세요."]), s), { links: contactLinks(s), chips: ["예배 시간", "오시는 길", MORE] });
    case "about": return R(pick("ab", ["대흥교회 청소년부를 소개할게요.", "청소년부는 이런 곳이에요."]) + "\n" + ([s.mission, s.vision].filter(Boolean).join("\n") || "예배와 소그룹, 다양한 행사로 함께 자라가는 중·고등학생 공동체예요.") + "\n이 사이트에서 예배 안내, 공지, 설교 영상을 볼 수 있어요.", { links: [about], chips: ["처음 왔어요", "선생님·임원", MORE] });
    case "church": return R("대흥교회는 대한예수교장로회(통합)에 소속된 건강한 교회예요. 하나님나라의 확장과 이웃사랑을 실천하는 대전 소재의 교회예요.\n위임목사는 권신재목사님이세요.\n주소: 대전광역시 중구 충무로 11번길 46", { links: [about, ["대흥교회 홈페이지", safeUrl(s.churchUrl) || "http://www.dhchurch.org/"]], chips: ["오시는 길", "예배 시간", MORE] });
    case "site": return R("대흥교회 청소년부를 소개하는 사이트예요. 예배 안내, 공지, 설교 영상, 오시는 길을 볼 수 있어요.", { chips: [GO] });
    case "cheer": return chat(pick("ch", ["응원 고마워요.", "힘이 나네요.", "고마워요."]));
    case "smalltalk": return chat(pick("st", ["ㅎㅎ 저는 청소년부 안내만 잘해요.", "그 얘기는 제가 잘 몰라요. 대신 청소년부 소식은 자신 있어요."]));
    default: return R(pick("fb", ["그 질문은 제가 바로 답하기 어려워요.", "정확한 답을 드리기 어렵네요.", "그건 제가 잘 모르는 내용이에요."]) + "\n비슷한 질문으로 다시 물어봐 주시거나, 아래에서 골라 보세요.", { chips: [GO, "문의하기"] });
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
.cb-verse p{font-size:15px;line-height:1.75;font-weight:600;word-break:keep-all;letter-spacing:-.01em}
.cb-verse small{display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:12px;color:var(--accent-d,#e04508);font-weight:700}
.cb-verse small span{color:#9a958a;font-weight:500}
.cb-links,.cb-chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;animation:cbIn .3s ease both}
.cb-links a{display:inline-flex;align-items:center;gap:4px;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:700;color:var(--accent-d,#e04508);background:rgba(255,90,31,.1);text-decoration:none;transition:.2s}
.cb-links a:hover{background:var(--accent,#ff5a1f);color:#fff}
.cb-chip{border:1px solid rgba(18,18,18,.14);background:#fff;border-radius:999px;padding:8px 14px;font:500 13px/1 inherit;color:var(--ink,#121212);cursor:pointer;transition:.2s}
.cb-chip:hover{background:var(--ink,#121212);border-color:var(--ink,#121212);color:#fff}
.cb-tiles{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;margin-top:2px;animation:cbIn .35s ease both}
.cb-tile{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#fff;border:1px solid rgba(18,18,18,.1);border-radius:13px;font:600 12.5px/1.2 inherit;color:var(--ink,#121212);cursor:pointer;text-align:left;transition:.2s}
.cb-tile i{flex:none;width:24px;height:24px;border-radius:8px;background:rgba(255,90,31,.1);color:var(--accent-d,#e04508);display:grid;place-items:center;transition:.2s}
.cb-tile i svg{width:14px;height:14px}
.cb-tile:hover{border-color:var(--ink,#121212);transform:translateY(-1px);box-shadow:0 6px 14px rgba(0,0,0,.08)}
.cb-tile:hover i{background:var(--accent,#ff5a1f);color:#fff}
.cb-form{display:flex;align-items:center;gap:8px;margin:4px 14px 6px;padding:5px 5px 5px 18px;background:#f4f2ec;border-radius:999px;transition:box-shadow .2s}
.cb-form:focus-within{box-shadow:0 0 0 2px rgba(18,18,18,.14)}
.cb-form input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:14.5px;color:var(--ink,#121212);outline:none;padding:8px 0}
.cb-form input::placeholder{color:#8a857a}
.cb-send{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--ink,#121212);color:#fff;cursor:pointer;display:grid;place-items:center;transition:.2s}
.cb-send:hover{background:var(--accent,#ff5a1f)}.cb-send svg{width:18px;height:18px}
.cb-note{font-size:11px;color:#9a958a;text-align:center;padding:2px 14px 13px}
.cb-fx{position:fixed;inset:0;z-index:200;pointer-events:none;transition:opacity .8s}
.cb-fx.out{opacity:0}
.cb-fx canvas{position:absolute;inset:0;width:100%;height:100%}
.cb-fx-flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.95),rgba(255,140,60,.55) 35%,transparent 70%);opacity:0;animation:cbFlash 1.2s ease-out}
.cb-ring{position:absolute;left:50%;top:50%;width:20px;height:20px;border:3px solid #ff5a1f;border-radius:50%;transform:translate(-50%,-50%) scale(0);animation:cbRing 1.5s ease-out forwards}
.cb-ring:nth-of-type(2){border-color:#ffd166;animation-delay:.25s}.cb-ring:nth-of-type(3){border-color:#c7b8ff;animation-delay:.5s}
.cb-fx-title{position:absolute;inset:0;display:grid;place-content:center;text-align:center;color:#fff;animation:cbTitle 5.4s ease both}
.cb-fx-title span{font-size:clamp(44px,12vw,150px);font-weight:900;letter-spacing:-.02em;background:linear-gradient(90deg,#ff5a1f,#ffd166,#ff8fab,#c7b8ff,#ff5a1f);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:cbHue 2s linear infinite;filter:drop-shadow(0 6px 30px rgba(255,90,31,.55))}
.cb-fx-title small{font-size:clamp(13px,2.4vw,24px);letter-spacing:.5em;margin-top:6px;text-shadow:0 2px 14px rgba(0,0,0,.55)}
@keyframes cbFlash{0%{opacity:1}100%{opacity:0}}
@keyframes cbRing{to{transform:translate(-50%,-50%) scale(90);opacity:0}}
@keyframes cbTitle{0%{opacity:0;transform:scale(.4) rotate(-4deg)}10%{opacity:1;transform:scale(1.12)}18%{transform:scale(1)}85%{opacity:1}100%{opacity:0;transform:scale(1.15)}}
@keyframes cbHue{to{background-position:300% 0}}
@keyframes cbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cbDot{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:.9}}
body.cb-open .totop{opacity:0!important;pointer-events:none!important}
@media (max-width:520px){.cb-panel{right:10px;left:10px;bottom:10px;width:auto;height:min(80dvh,640px)}}
@media (prefers-reduced-motion:reduce){.cb-panel,.cb-fab,.cb-msg,.cb-links,.cb-chips,.cb-tiles,.cb-verse{transition:none;animation:none}.cb-typing i{animation:none}.cb-ring,.cb-fx-flash{display:none}}
`;

// ---------- 이스터에그: smartdust (사이트 전체 효과) ----------
function smartdust() {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const w = document.createElement("div"); w.className = "cb-fx";
  w.innerHTML = '<canvas></canvas><div class="cb-fx-flash"></div><i class="cb-ring"></i><i class="cb-ring"></i><i class="cb-ring"></i><div class="cb-fx-title"><span>smartdust</span><small>DAEHEUNG YOUTH</small></div>';
  document.body.append(w);
  const cv = w.querySelector("canvas"), ctx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  const W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr);
  const cols = ["#ff5a1f", "#ffd166", "#ffffff", "#ffb38a", "#b6c9a4", "#c7b8ff", "#ff8fab"];
  const P = [];
  const spark = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i, rr = i % 2 ? r * 0.28 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  if (!calm) for (let i = 0; i < 340; i++) { const a = Math.random() * 6.283, v = (4 + Math.random() * 15) * dpr; P.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (1.5 + Math.random() * 4) * dpr, c: cols[i % cols.length], life: 150 + Math.random() * 130, t: 0, star: Math.random() < 0.3, g: 0.12 * dpr }); }
  const rain = (n) => { for (let i = 0; i < n; i++) P.push({ x: Math.random() * W, y: -20 * dpr, vx: (Math.random() - 0.5) * 2 * dpr, vy: (1 + Math.random() * 3) * dpr, r: (1 + Math.random() * 3) * dpr, c: cols[(Math.random() * cols.length) | 0], life: 220 + Math.random() * 120, t: 0, star: Math.random() < 0.4, g: 0.01 * dpr }); };
  let f = 0;
  (function tick() {
    f++; ctx.clearRect(0, 0, W, H);
    if (!calm && f % 3 === 0 && f < 220) rain(7);
    for (const p of P) { p.t++; p.vx *= 0.985; p.vy = p.vy * 0.985 + p.g; p.x += p.vx; p.y += p.vy; ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; if (p.star) spark(p.x, p.y, p.r * 2.2); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill(); } }
    ctx.globalAlpha = 1;
    if (f < 400) requestAnimationFrame(tick);
  })();
  setTimeout(() => w.classList.add("out"), 5400);
  setTimeout(() => w.remove(), 6400);
}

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

  let site = null, gen = 0, busy = false;                         // gen: 창을 닫고 다시 열면 이전 대화를 끊기 위한 번호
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
  async function botSay(text, g) {                                 // 글자가 차오르듯 말하기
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
      if (r.closeNow) { shut(); return; }                          // 무례한 말에는 바로 종료
      await wait(380 + Math.random() * 380);
      typing.remove(); if (g !== gen) return;
      if (r.effect === "smartdust") smartdust();
      await botSay(r.text, g); if (g !== gen) return;
      if (r.close) { await wait(900); if (g === gen) shut(); return; }
      if (r.verse) {
        const v = el("div", "cb-verse"); v.append(el("p", "", r.verse.text));
        const sm = el("small", "", r.verse.ref); sm.append(el("span", "", r.verse.theme === "이번 주 말씀" ? "이번 주 말씀" : "개역개정")); v.append(sm);
        body.append(v); scroll(); await wait(250); if (g !== gen) return;
      }
      if (r.links && r.links.length) { const l = el("div", "cb-links"); r.links.forEach(([n, u]) => { const a = el("a", "", n + " →"); a.href = u; if (/^https?:/i.test(u)) { a.target = "_blank"; a.rel = "noopener"; } l.append(a); }); body.append(l); }
      chips(r.chips || [GO]);
    } finally { if (g === gen) busy = false; }
  }
  async function greet() {                                         // 열 때마다 처음 상태로 시작
    const g = gen; busy = true;
    await botSay(pick("hi", ["안녕하세요. 무엇이 궁금하신가요?", "반가워요. 궁금한 걸 골라 보세요.", "어서 오세요. 무엇을 도와드릴까요?"]), g);
    if (g !== gen) return; tiles(); busy = false;
  }
  const open = () => { panel.classList.add("open"); document.body.classList.add("cb-open"); fab.style.display = "none"; greet(); setTimeout(() => input.focus(), 120); };
  function shut() { gen++; busy = false; panel.classList.remove("open"); document.body.classList.remove("cb-open"); fab.style.display = ""; fab.focus(); setTimeout(() => { if (!panel.classList.contains("open")) { body.replaceChildren(); input.value = ""; } }, 300); }  // 닫으면 대화 초기화
  fab.onclick = open; close.onclick = shut;
  panel.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q && !busy) { input.value = ""; ask(q); } };
}
