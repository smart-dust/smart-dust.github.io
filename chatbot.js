// 대흥 청소년부 안내 챗봇 (규칙 기반 — 서버·API 키 필요 없음)
// 답변은 관리자 모드에서 수정한 사이트 정보를 가져오고, 문장은 여러 표현 중에서 골라 말해요.

// ---- 사이트(layout.js)와 연결하는 부분 ----
// layout.js 가 기본 챗봇 화면을 따로 만들기 때문에, 이 파일의 화면을 쓰도록 기본 화면은 꺼 둬요.
export const enabled = false;
export default async function start() { await initChatbot(); }

const BOT_NAME = "대흥 청소년부";            // 상단에 보이는 이름

// [채우기] 작은예수찬양단 멤버: 나중에 이름만 채우면 챗봇이 알려줘요 (비워 두면 '준비 중'으로 안내)
const PRAISE_TEAM = { 반주: "", 세컨: "", 일렉: "", 드럼: "", 인도: "", 싱어: "" };

const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
const rows = (t) => String(t || "").split("\n").map((l) => l.split("|").map((x) => x.trim()).filter(Boolean)).filter((a) => a.length);

// ---------- 말투: 같은 표현이 연달아 나오지 않게 고르기 ----------
const last = {};
const pick = (k, arr) => { let i = Math.floor(Math.random() * arr.length); if (arr.length > 1 && i === last[k]) i = (i + 1) % arr.length; last[k] = i; return arr[i]; };
const jong = (w) => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c <= 11171 && c % 28 !== 0; };
const eun = (w) => w + (jong(w) ? "은" : "는");
const eul = (w) => w + (jong(w) ? "을" : "를");
const ie = (w) => w + (jong(w) ? "이에요" : "예요");

// ---------- 선택지 ----------
export const CHIPS = ["교회 소개", "예배 안내", "오시는 길", "오늘의 말씀", "찬양 뭐 듣지?", "오늘 뭐 먹지?", "공지·행사", "설교 영상"];
const MORE = "다른 질문";
const GO = "처음으로";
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
  ["흔들림", "믿음의 주요 또 온전하게 하시는 이이신 예수를 바라보자 그는 그 앞에 있는 기쁨을 위하여 십자가를 참으사 부끄러움을 개의치 아니하시고 하나님 보좌 우편에 앉으셨느니라", "히브리서 12:2"],
  ["흔들림", "내 육체와 마음은 쇠약하나 하나님은 내 마음의 반석이시요 영원한 분깃이시라", "시편 73:26"],
  ["흔들림", "내가 믿나이다 나의 믿음 없는 것을 도와 주소서", "마가복음 9:24"],
];
const TAGS = { "요한복음 3:16": "복음 흔들림", "갈라디아서 2:20": "복음 흔들림", "로마서 8:1": "복음 흔들림", "요한복음 14:6": "복음 흔들림", "요한복음 11:25": "복음 흔들림", "로마서 8:38-39": "사랑 흔들림", "히브리서 11:1": "믿음 흔들림", "요한복음 15:5": "믿음 흔들림", "시편 121:1-2": "믿음 흔들림", "이사야 41:10": "위로 흔들림", "마태복음 11:28": "위로 흔들림" };
VERSES.forEach((v) => { if (TAGS[v[2]]) v[0] = TAGS[v[2]]; });
const THEMES = [["흔들림", /흔들|의심|믿음이 ?약|신앙이/], ["복음", /복음|구원|십자가/], ["위로", /힘이 ?필요|힘들|지쳐|지치|위로/], ["감사", /감사|기쁨|기뻐/], ["지혜", /시험|진로|공부|지혜|고민/], ["평안", /불안|걱정|두렵|무서|외로|평안/], ["사랑", /사랑/], ["용기", /용기/], ["믿음", /믿음/], ["청소년", /청소년|젊|십대|10대/]];
const THEME_CHIP = { 위로: "힘이 필요할 때", 감사: "감사할 때", 지혜: "시험·진로", 평안: "마음이 불안할 때", 흔들림: "신앙이 흔들릴 때" };
let lastVerse = -1;
function pickVerse(text, s) {
  const th = (THEMES.find(([, re]) => re.test(text)) || [])[0];
  let pool = VERSES.map((v, i) => [v, i]).filter(([v]) => !th || v[0].split(" ").includes(th));
  if (!th && s.verse && s.verseRef) pool = pool.concat([[["이번 주 말씀", s.verse, s.verseRef], -2]]);   // 관리자가 올린 이번 주 말씀도 후보
  let c = pool[Math.floor(Math.random() * pool.length)];
  if (pool.length > 1 && c[1] === lastVerse) c = pool[(pool.indexOf(c) + 1) % pool.length];
  lastVerse = c[1]; return { v: c[0], th };
}
const verseByRef = (ref) => VERSES.find((v) => v[2] === ref);

// ---------- 찬양 추천 (한국 찬양, 곡 제목만) ----------
const SONGS = {
  "묵상": ["주 안에 있는 나에게", "내 영혼이 은총 입어", "나 같은 죄인 살리신", "내 주를 가까이 하게 함은", "하나님은 너를 지키시는 자", "내 맘의 눈을 여소서", "나의 사랑하는 책"],
  "잔잔한": ["참 아름다워라", "주 예수 넓은 품에", "예수 사랑하심은", "구주를 생각만 해도", "하나님은 너를 지키시는 자"],
  "신나는": ["예수님이 좋은 걸 어떡해", "좋으신 하나님", "축복의 통로", "내 주는 살아 계시고"],
  "감사": ["좋으신 하나님", "참 아름다워라", "주 하나님 지으신 모든 세계", "예수 사랑하심은"],
};
const SONG_CHIP = { 묵상: "묵상 찬양", 잔잔한: "잔잔한 찬양", 신나는: "신나는 찬양", 감사: "감사 찬양" };
const songBag = {}; let songMood = "묵상", lastSong = "";
function pickSongs(text) {
  const mood = /다른 ?(곡|찬양)/.test(text) ? songMood : /묵상/.test(text) ? "묵상" : /잔잔|조용|차분/.test(text) ? "잔잔한" : /신나|빠른|밝은|흥/.test(text) ? "신나는" : /감사/.test(text) ? "감사" : pick("sg", Object.keys(SONGS));
  songMood = mood;
  let bag = songBag[mood];
  if (!bag || !bag.length) { bag = SONGS[mood].slice().sort(() => Math.random() - 0.5); if (bag.length > 1 && bag[bag.length - 1] === lastSong) bag.unshift(bag.pop()); songBag[mood] = bag; }
  lastSong = bag.pop();
  return { mood, song: lastSong };
}

// ---------- 교회 소개 ----------
const CHURCH_BODY = "• 주님이 오시는 날까지 진리와 영으로 예배하며 하나님께 영광을 돌리는 교회\n• 주님의 명령을 따라 인근 지역과 한국, 세계 땅끝까지 복음을 전하는 교회\n• 낮아진 마음으로 지역사회를 돌보고 섬기는 봉사하는 교회\n• 신앙 안에서 신령한 교제를 나누는 사랑이 넘치는 교회\n• 자라나는 미래 세대를 하나님의 말씀으로 양육하여 밝은 미래를 열어가는 교회\n• 하나님의 사랑으로 세상을 감동케 하는 교회";
const CHURCH_HEAD = "대전 대흥교회는 대한예수교장로회(통합) 평양노회 소속으로, 1961년에 창립된 이래 교회의 사명을 감당하기 위해 힘쓰고 있는 건강한 교회입니다.";
const CHURCH_TAIL = "대전 대흥교회에 오시면 사랑이 보입니다.";
const REGION = /(서울|부산|인천|대구|광주|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주|수원|성남|천안|청주|전주|포항|창원|김해|평택|용인|고양|안양|부천|화성|파주|원주|춘천|구미|목포|여수|순천|익산|군산|논산|공주|아산|당진|서산|해외|외국|미국|캐나다)/;
const FAR_TEXT = ["찾아봐 주셔서 고마워요. 저희 교회도 좋지만, 다니기 쉬운 가까운 교회를 찾아보시길 권해드려요.", "마음 써 주셔서 감사해요. 저희 교회도 좋지만, 가까워서 꾸준히 다닐 수 있는 교회를 찾아보시길 권해요.", "관심 가져 주셔서 고마워요. 거리가 멀다면 집 가까이 있는 교회에서 신앙생활을 이어가시길 권해요."];


// ---------- 가벼운 놀이: 퀴즈 · 음식 · 농담 ----------
let quiz = null;
const QUIZ = [
  { q: "다윗이 골리앗을 쓰러뜨릴 때 사용한 것은?", a: "물맷돌", re: /돌/ },
  { q: "예수님이 태어나신 마을은?", a: "베들레헴", re: /베들레[헴햄]/ },
  { q: "하나님이 세상을 창조하는 데 걸린 날은 며칠일까요? (쉬신 날 제외)", a: "6일", re: /(^|\D)6|육|여섯|엿새/ },
  { q: "예수님의 제자는 모두 몇 명일까요?", a: "12명", re: /12|열두|십이/ },
  { q: "요나를 삼킨 것은?", a: "큰 물고기", re: /물고기|고래/ },
  { q: "모세가 이스라엘 백성을 이끌고 건넌 바다는?", a: "홍해", re: /홍해/ },
  { q: "삼손의 힘의 비밀은 어디에 있었을까요?", a: "머리카락", re: /머리/ },
  { q: "예수님이 물을 포도주로 바꾸신 마을은?", a: "가나", re: /가나/ },
  { q: "성경의 첫 번째 책 이름은?", a: "창세기", re: /창세기/ },
  { q: "다니엘이 던져진 곳은?", a: "사자 굴", re: /사자/ },
  { q: "예수님을 세 번 모른다고 한 제자는?", a: "베드로", re: /베드로/ },
];
const FOODS = ["떡볶이", "김치볶음밥", "라면", "돈가스", "치킨", "피자", "햄버거", "삼겹살", "비빔밥", "짜장면", "짬뽕", "김밥", "순대국", "냉면", "칼국수", "제육볶음", "부대찌개", "마라탕", "쌀국수", "초밥", "우동", "만두", "닭갈비", "찜닭", "샌드위치", "파스타", "오므라이스", "불고기", "김치찌개", "된장찌개", "감자탕", "보쌈", "족발", "탕수육", "핫도그", "토스트", "샐러드", "순두부찌개", "회덮밥", "카레", "닭강정", "타코", "곱창", "막국수"];
const JOKES = ["바나나가 웃으면?\n바나나킥!", "오리가 얼면?\n언덕!", "왕이 넘어지면?\n킹콩!", "아몬드가 죽으면?\n다이아몬드!", "세상에서 가장 뜨거운 바다는?\n열 받아!", "세종대왕이 만든 우유는?\n아야어여오요우유!"];
const FUN = () => pick("fun", [[GO], ["오늘 뭐 먹지?", "찬양 뭐 듣지?"], ["가위바위보", "퀴즈"]]);

// ---------- 질문 규칙 (위에서부터 먼저 맞는 것) ----------
const RULES = [
  ["crisis", /죽고|자살|자해|극단|사라지고 ?싶|너무 ?힘들|우울|따돌|왕따|학교 ?폭력|학폭|맞고 ?있|폭행|괴롭/],
  ["pii", /\d{2,3}-?\d{3,4}-?\d{4}|[\w.+-]+@[\w-]+\.[\w.]+/],
  ["rude", /꺼져|꺼지|닥쳐|시끄러|씨발|ㅅㅂ|병신|지랄/],
  ["bye", /잘 ?가|안녕히 ?(계세요|가세요)|바이바이|^바이|\bbye\b|종료|그만 ?할게|나갈게|다음에 ?(봐|봬|뵐)/i],
  ["menu", /다른 ?질문|도움말|처음으로|뒤로|궁금한 ?점 ?고르/],
  ["egg1", /smart ?dust|스마트 ?더스트/i],
  ["egg2", /먼지|성현/],
  ["pastor", /위임|담임|권신재/],
  ["quiz", /퀴즈|수수께끼|문제 ?(내|줘)/],
  ["rps", /가위|바위|묵찌빠|^보[\s.!?~,]*$/],
  ["today", /오늘 ?(무슨|몇)? ?(요일|날짜|며칠)|몇 ?월 ?며칠|지금 ?(몇 ?시|시간)|현재 ?시간/],
  ["team", /작은 ?예수|찬양단|찬양 ?팀|찬양팀|반주|싱어|밴드/],
  ["song", /찬양 ?(추천|곡|노래|뭐)|다른 ?곡|추천 ?찬양|노래 ?(추천|뭐)|뭐 ?듣|찬송|잔잔한 ?찬양|신나는 ?찬양|감사 ?찬양|다른 ?찬양|묵상 ?찬양|묵상(?!.*(말씀|구절))|^찬양/],
  ["food", /뭐 ?먹|뭘 ?먹|먹을 ?거|먹고 ?싶|야식|(점심|저녁|아침|간식) ?(추천|메뉴)|메뉴 ?추천|다른 ?메뉴|배고/],
  ["prep", /복장|옷|준비물|성경책|가져|뭐 ?입|챙/],
  ["pray", /기도(가|는|를)? ?(뭐|어떻게|하는)|기도하는 ?법/],
  ["biblehow", /성경.*(어떻게|읽는|읽을)|성경 ?읽/],
  ["sermon", /설교 ?말씀|말씀 ?영상/],
  ["verse", /말씀|성경 ?(구절|말씀|추천)|구절|bible|힘이 ?필요|감사할 ?때|시험·진로|마음이 ?불안|신앙이 ?흔들|흔들릴/i],
  ["thanks", /고마워|고맙|감사합|감사해요|땡큐|thank/i],
  ["greet", /^(안녕|하이|hi\b|hello|ㅎㅇ|반가)/i],
  ["identity", /너(는|가)? ?(누구|뭐)|넌 ?(누구|뭐)|이름이? ?뭐|챗봇|사람이야|\bai\b|봇이야/i],
  ["godexist", /신(은|이)? ?(있|존재)|하나님(은|이)? ?(있|존재|살아|진짜)|신 ?있어/],
  ["mero", /메롱/],
  ["fool", /바보|바부|멍청|멍충|똥개/],
  ["heung", /^흥[\s.!?~,]*$|^흥칫/],
  ["yar", /^야르/],
  ["joke", /농담|웃긴|개그|유머|드립/],
  ["secret", /비밀 ?(있|뭐|알려|하나)|이스터|숨은|히든/],
  ["playwith", /놀자|같이 ?놀|놀아|심심/],
  ["age", /몇 ?살이|너.*나이|나이가 ?몇/],
  ["marry", /결혼해|사귀자|고백할|너.*(사랑|좋아)|^사랑해[\s.!?~,]*$|^좋아해[\s.!?~,]*$/],
  ["lovelife", /여친|남친|연애|애인|짝사랑|사귀/],
  ["devil", /사탄|악마|귀신|마귀/],
  ["sad", /ㅠㅠ|ㅜㅜ|힝|슬퍼|슬프/],
  ["meh", /별로|재미없|지루|노잼|시시/],
  ["whatsup", /뭐 ?해\??$|뭐하냐|뭐하니/],
  ["call", /^(야|저기|저기요|여보세요)[\s.!?~,]*$/],
  ["wow", /^(헐|대박|와+|우와|ㄷㄷ|오+)[\s.!?~,]*$/],
  ["weather", /날씨/],
  ["cult", /사이비|이단|신천지|통일교/],
  ["recommend", /교회 ?(추천|찾)|추천.*교회|좋은 ?교회|다닐 ?교회|교회.*다니고 ?싶|어느 ?교회/],
  ["faraway", new RegExp(REGION.source + ".*(살|사는|산다|거주|이사|지방|멀)")],
  ["campus", /선교단체|학원복음화|\bCCC\b|\bIVF\b|\bJOY\b|\bJDM\b|대학생 ?선교/i],
  ["agegroup", /초등|유치|영아|유아|대학|청년|20대|30대|성인|어른|직장|기혼|결혼|부부|아저씨|아줌마|(^|\D)\d{1,2} ?(살|세)/],
  ["who", /(누가|누구).*(갈|가도|올|와도|참석|참여|다닐|다녀)|누구나|참여 ?대상|대상이/],
  ["gospel", /하나님|예수|성령|복음|기독교|천국|십자가|구원|부활|삼위일체|성경이? ?(뭐|뭔)|^성경\??$|교회(가|는|란|이란)? ?(뭐|뭔)|교회이?란|믿으면/],
  ["comfort", /힘들|지쳤|지쳐|외로|불안|걱정|무서|두려|스트레스|고민/],
  ["parking", /주차/],
  ["location", /어디|위치|주소|오시는|찾아|지도|가는 ?길|버스|지하철|교통|네비|\b(where|address|location)\b/i],
  ["end", /끝나|몇 ?시까지|언제 ?끝/],
  ["late", /늦|지각/],
  ["worship", /예배|몇 ?시|언제|주일|일요일|시작|시간|what time|\bwhen\b|service time/i],
  ["friend", /친구/],
  ["othercurch", /다른 ?교회.*다니|다니는 ?교회/],
  ["nonbeliever", /안 ?믿|무교|교회 ?안 ?다|비신자|신앙 ?없|믿음이? ?없/],
  ["newcomer", /처음|새신자|등록|참석|참여|중학생|고등학생|학년|가도 ?(돼|되)/],
  ["mood", /분위기|어떤 ?분들|재밌|재미있/],
  ["meal", /점심|밥|식사|간식/],
  ["cost", /회비|비용|참가비|헌금|얼마/],
  ["group", /소그룹|셀|조모임/],
  ["volunteer", /봉사|교사 ?(지원|하고 ?싶|되고)|섬기고 ?싶|동참/],
  ["login", /로그인|회원가입|가입|계정|로그아웃|비밀번호/],
  ["community", /게시판|댓글|커뮤니티|글 ?쓰/],
  ["homepage", /본교|모교|교회 ?홈페이지|교회 ?사이트|교회 ?웹/],
  ["students", /학생 ?임원/],
  ["people", /선생님·임원|임원|섬기|스태프|사역자/],
  ["r_president", /회장/], ["r_secretary", /총무/], ["r_treasurer", /회계/], ["r_director", /부장/],
  ["r_minister", /담당 ?교역자|교역자|전도사/], ["r_teacher", /교사|선생/],
  ["youtube", /유튜브|youtube|채널/i],
  ["sermon", /설교|영상|녹화|다시보기/],
  ["notice", /공지|행사|수련회|일정|소식|주보|캠프/],
  ["school", /시험|(^|[^경])공부|숙제|학원|성적|수행평가|개학|월요일/],
  ["parent", /학부모|부모|엄마|아빠|보호자|아들|딸/],
  ["baptism", /세례|입교|학습/],
  ["contact", /연락|전화|문의|번호|카톡|카카오|이메일|메일|인스타|상담/],
  ["church", /^교회\??$|교회 ?소개|교회에 ?대해|어떤 ?교회|장로교|통합|교단|대흥교회 ?(는|가|이|란)/],
  ["about", /청소년부 ?(소개|가|는|란)|뭐 ?하는|어떤 ?곳|비전|사명|소개/],
  ["site", /이 ?(사이트|홈페이지)|만든 ?사람|누가 ?만들|사용법|어떻게 ?(써|사용)/],
  ["cheer", /화이팅|파이팅|힘내|응원|수고|대단|똑똑|잘하/],
  ["sorry", /미안|죄송/],
  ["yesno", /^(응|네|넵|예|ㅇㅇ|ㅇㅋ|오케이|알겠어요?|알았어요?|아니요?|ㄴㄴ)[\s.!?~,]*$/],
  ["smalltalk", /심심|배고|졸려|ㅋㅋ|ㅎㅎ|사랑해|좋아해|보고싶|게임|아이돌|mbti|급식|숙제|성적|날씨/i],
];


const contactLinks = (s) => [["카카오톡 문의", safeUrl(s.kakao)], ["인스타그램", safeUrl(s.instagram)]].filter(([, u]) => u);
const phoneText = (s) => (s.phone ? `전화 ${s.phone}` : "");
const withPhone = (lead, s) => [lead, phoneText(s)].filter(Boolean).join("\n");
const NAVER = (q) => "https://search.naver.com/search.naver?query=" + encodeURIComponent(q);
const mapLink = (s) => (s.mapQuery ? ["지도 보기", "https://map.naver.com/p/search/" + encodeURIComponent(s.mapQuery)] : null);

// 교사(staff)와 학생 임원(leaders)은 따로 다뤄요
const ST = (s) => rows(s.staff).map((r) => ({ g: "교사", l: /^부장/.test(r[0]) && !/교사/.test(r[0]) ? r[0] + "교사" : r[0], n: r.slice(1).join(" ") }));
const LD = (s) => rows(s.leaders).map((r) => ({ g: "학생", l: r[0], n: r.slice(1).join(" ") }));
function roleLines(s, re) {
  const a = ST(s).filter((x) => re.test(x.l)), b = LD(s).filter((x) => re.test(x.l));
  const both = a.length && b.length;
  const f = (x) => `${(both || x.g === "학생") ? x.g + " " : ""}${x.l}: ${x.n}`;
  return a.concat(b).map(f).join("\n");
}
const lines = (arr) => arr.map((x) => `${x.l}: ${x.n}`).join("\n");

// 초신자 설명
const GOSPEL = {
  성령: [["성령님은 삼위일체 하나님 가운데 한 분이에요. 믿는 사람 안에 계시면서 우리를 돕고 인도해 주세요.", "성령님은 하나님의 영이세요. 믿는 사람과 함께하시며 진리를 깨닫게 하고 힘을 주세요."], null],
  부활: [["부활은 예수님이 십자가에서 돌아가신 뒤 사흘 만에 다시 살아나신 일이에요. 기독교 신앙의 핵심이에요.", "예수님이 죽음을 이기고 다시 살아나신 사건이 부활이에요. 그래서 믿는 사람에게도 영원한 생명의 소망이 있어요."], "요한복음 11:25"],
  삼위일체: [["삼위일체는 하나님이 한 분이시면서 성부, 성자, 성령 세 위격으로 계신다는 믿음이에요.", "하나님은 한 분이신데, 아버지, 아들, 성령님으로 일하신다고 믿는 게 삼위일체예요."], null],
  천국: [["천국은 하나님이 다스리시는 나라예요. 예수님을 믿는 사람은 영원히 하나님과 함께 살게 돼요.", "천국은 하나님과 영원히 함께하는 곳이에요. 예수님을 믿는 사람에게 약속된 소망이에요."], "요한복음 3:16"],
  구원: [["구원은 죄와 죽음에서 건짐받는 거예요. 우리가 노력해서 얻는 게 아니라, 예수님을 믿을 때 선물로 받아요.", "구원은 예수님을 믿음으로 죄를 용서받고 하나님의 자녀가 되는 거예요. 값없이 주시는 선물이에요."], "에베소서 2:8-9"],
  십자가: [["십자가는 예수님이 우리의 죄를 대신해서 돌아가신 자리예요. 하나님의 사랑을 가장 분명하게 보여 줘요.", "예수님은 십자가에서 우리 죄의 값을 대신 치르셨어요. 그래서 십자가는 사랑과 용서의 표시예요."], "로마서 5:8"],
  예수: [["예수님은 하나님의 아들로 이 땅에 오셨어요. 우리의 죄를 대신해 십자가에서 돌아가시고 사흘 만에 다시 살아나셨어요.", "예수님은 하나님이 보내신 구원자예요. 우리를 사랑해서 십자가에서 죽으시고 다시 살아나셨어요.", "예수님은 하나님의 아들이자 우리의 구주세요. 믿는 사람에게 용서와 영생을 주세요."], "요한복음 14:6"],
  하나님: [["하나님은 세상과 우리를 지으시고 사랑하시는 분이에요. 지금도 우리 삶을 돌보세요.", "하나님은 우리를 만드신 창조주이시고, 우리를 먼저 사랑하신 분이에요.", "하나님은 모든 것을 지으시고 다스리시는 분이면서, 우리 한 사람 한 사람을 아버지처럼 돌보세요."], "요한일서 4:7-8"],
  성경: [["성경은 하나님의 말씀을 기록한 책이에요. 하나님이 어떤 분이신지, 우리를 얼마나 사랑하시는지 알려 줘요.", "성경은 하나님이 우리에게 주신 말씀이에요. 읽다 보면 하나님을 알아가게 돼요."], "시편 119:105"],
  교회: [["교회는 건물이라기보다 예수님을 믿는 사람들이 함께 모여 예배하고 서로 돕는 공동체예요.", "교회는 예수님을 믿는 사람들의 모임이에요. 함께 예배하고, 서로 돌보고, 세상을 섬겨요."], null],
  기독교: [["기독교는 예수 그리스도를 구주로 믿는 신앙이에요. 하나님의 사랑과 용서를 믿고 그분을 따라 살아요.", "기독교는 예수님이 우리의 죄를 대신해 돌아가시고 다시 살아나셨다고 믿는 신앙이에요."], "요한복음 3:16"],
  복음: [["복음은 ‘기쁜 소식’이라는 뜻이에요. 예수님이 우리 죄를 대신해 죽으시고 다시 살아나셔서, 믿는 누구나 용서받고 하나님의 자녀가 될 수 있다는 소식이에요.", "복음은 예수님을 통해 누구나 용서받고 하나님과 가까워질 수 있다는 기쁜 소식이에요."], "요한복음 3:16"],
};
const GOSPEL_KEYS = [["성령", /성령/], ["부활", /부활/], ["삼위일체", /삼위일체/], ["천국", /천국/], ["구원", /구원/], ["십자가", /십자가/], ["예수", /예수/], ["하나님", /하나님/], ["성경", /성경/], ["기독교", /기독교/], ["교회", /교회/], ["복음", /복음|믿으면/]];


// 사이트의 '자주 묻는 질문'(faq)에서 비슷한 질문 찾기
function faqAnswer(text, s, min = 3) {
  const toks = String(text).replace(/[?!.,~·]/g, " ").split(/\s+/).filter((w) => w.length >= 2);
  let best = null, score = 0;
  for (const [q, a] of rows(s.faq)) {
    if (!a) continue;
    const sc = toks.filter((w) => q.includes(w)).length * 2 + toks.filter((w) => a.includes(w) && !q.includes(w)).length;
    if (sc > score) { score = sc; best = a; }
  }
  return score >= min ? best : null;
}

export function reply(q, s = {}) {
  const text = String(q || "").trim();
  const hit = RULES.find(([, re]) => re.test(text));
  const key = hit ? hit[0] : "fallback";
  const R = (t, o = {}) => ({ text: t, intent: key, ...o });
  const qz = quiz;                                                  // 퀴즈가 진행 중이면 이번 입력을 답으로 먼저 확인
  if (qz && /정답 ?알려|몰라|포기|모르겠/.test(text)) { quiz = null; return R(`정답은 ${ie(qz.a)}.`, { chips: ["다른 퀴즈", GO] }); }
  if (qz && qz.re.test(text) && key !== "quiz") { quiz = null; return R(pick("qok", ["정답이에요! 대단해요.", "맞았어요! 성경 좀 아시네요.", "딩동댕! 정답이에요."]), { chips: ["다른 퀴즈", "오늘의 말씀"] }); }
  if (qz && key === "fallback") { quiz = null; return R(`아쉬워요! 정답은 ${ie(qz.a)}.`, { chips: ["다른 퀴즈", GO] }); }
  if (key !== "quiz") quiz = null;
  const fun = (t, chips) => R(t, { chips: chips || FUN() });
  const chat = (t) => R(t + "\n" + pick("nudge", NUDGE), { chips: [GO] });       // 일상 대화 뒤에는 8개 카드 대신 가볍게 유도
  const about = ["교회소개", "about.html"];
  const mkVerse = (v) => ({ theme: v[0], text: v[1], ref: v[2] });
  switch (key) {
    case "crisis":
      return R("이야기해 주셔서 고맙습니다. 혼자 견디지 않으셔도 괜찮아요.\n지금 힘들거나 위험하다고 느껴지면 바로 연락해 주세요.\n• 긴급: 112 / 119\n• 청소년전화 1388\n• 자살예방상담전화 109\n담당 교역자님이나 선생님께도 꼭 이야기해 보세요." + (s.phone ? "\n" + phoneText(s) : ""), { links: contactLinks(s), chips: [MORE] });
    case "pii": return R("이름이나 연락처 같은 개인정보는 여기에 입력하지 않으셔도 돼요. 연락이 필요하시면 아래 방법으로 문의해 주세요.\n" + phoneText(s), { links: contactLinks(s), chips: [MORE] });
    case "rude": return R("", { closeNow: true });
    case "bye": return R(pick("bye", ["안녕히 가세요. 언제든 또 오세요.", "다음에 또 만나요. 평안한 하루 보내세요.", "그럼 이만 닫을게요. 좋은 하루 되세요."]), { close: true });
    case "menu": return R(pick("menu", ["무엇이 궁금하신가요?", "어떤 걸 알려드릴까요?", "골라 보세요."]), { chips: CHIPS });
    case "egg1": return R(pick("e1", ["먼지가 모이기 시작해요. 화면을 보세요.", "발견하셨네요. 지금부터 시작합니다.", "좋아요, 먼지 소환합니다."]), { effect: "smartdust", chips: [GO] });
    case "egg2": { const v = verseByRef("요한일서 4:7-8"); return R(pick("e2", ["오, 이걸 찾아내셨네요. 반가워요!", "비밀 문을 열었네요. 어서 와요.", "여기까지 오다니, 눈썰미가 대단해요."]) + "\n\n백성현 (2004.1.20)\n대흥교회 청소년부 교사\n추천하는 성경구절 요일 4:7-8\n\n" + pick("e2h", ["힌트 하나 드릴게요. smartdust 를 입력해 보세요. 신기한 일이 일어나요.", "smartdust 라고 쳐 보세요. 화면이 깜짝 놀랄 거예요."]), { verse: mkVerse(v), chips: [GO] }); }
    case "pastor": return R(pick("pa", ["대흥교회 위임(담임)목사님은 권신재목사님이세요.", "위임(담임)목사님은 권신재목사님이에요.", "권신재목사님이 대흥교회의 위임(담임)목사님이세요."]), { chips: [] });
    case "team": {
      const filled = Object.entries(PRAISE_TEAM).filter(([, v]) => v);
      return R(pick("tm", ["작은예수찬양단은 대흥교회 청소년부의 찬양단이에요. 예배 때 함께 찬양으로 앞장서요.", "작은예수찬양단은 청소년부 예배에서 찬양을 이끄는 팀이에요."]) + "\n" + (filled.length ? filled.map(([k, v]) => `• ${k}: ${v}`).join("\n") : "멤버 소개는 준비 중이에요."), { chips: ["찬양 추천", "예배 안내"] });
    }
    case "song": {
      const { mood, song } = pickSongs(text);
      const others = Object.keys(SONG_CHIP).filter((m) => m !== mood).sort(() => Math.random() - 0.5).slice(0, 2).map((m) => SONG_CHIP[m]);
      return R(pick("so", ["이 곡은 어때요?", "오늘은 이 찬양을 들어 보세요.", "한 곡 골라 봤어요.", "이 찬양을 추천해요."]) + `\n(${mood === "묵상" ? "묵상할 때 듣기 좋은 찬양" : mood + " 분위기"})\n• ${song}`, { chips: ["다른 곡", ...others] });
    }
    case "prep": { const f = faqAnswer(text, s, 2); if (f) return R(f, { chips: [GO] }); } return R(pick("pr", ["준비물이나 복장은 사이트에 따로 안내돼 있지 않아요. 궁금하시면 문의해 주세요.", "특별히 안내된 준비물이나 복장은 없어요. 확인이 필요하시면 문의해 주세요."]), { links: contactLinks(s), chips: ["예배 안내"] });
    case "pray": return R(pick("py", ["기도는 하나님께 마음을 이야기하는 거예요. 어려운 말은 필요 없고, 있는 그대로 말씀드리면 돼요.", "기도는 하나님과 대화하는 거예요. 감사한 일, 힘든 일, 부탁하고 싶은 일 모두 괜찮아요."]), { chips: ["오늘의 말씀", GO] });
    case "biblehow": return R(pick("bh", ["성경이 처음이라면 요한복음부터 천천히 읽어 보세요. 하루에 한 장씩, 마음에 남는 구절을 적어 두면 좋아요.", "처음 읽는다면 요한복음이 좋아요. 한 번에 많이 읽기보다 조금씩, 꾸준히 읽어 보세요."]), { chips: ["오늘의 말씀", "신앙이 흔들릴 때"] });
    case "verse": {
      const { v, th } = pickVerse(text, s);
      const pool = Object.values(THEME_CHIP).filter((c) => c !== THEME_CHIP[th]).sort(() => Math.random() - 0.5).slice(0, 2);
      return R(pick("vl", ["이런 말씀은 어때요?", "오늘은 이 말씀을 나눠 드려요.", "함께 읽어 봐요.", "마음에 남는 구절을 골라 봤어요."]), { verse: mkVerse(v), chips: ["다른 말씀", ...pool] });
    }
    case "thanks": return chat(pick("th", ["언제든 물어보세요.", "도움이 되었다니 다행이에요.", "별말씀을요."]));
    case "greet": return chat(pick("gr", ["안녕하세요.", "반가워요.", "어서 오세요."]));
    case "identity": return chat(pick("id", ["저는 대흥 청소년부의 안내 챗봇이에요. 예배, 오시는 길, 소식 같은 걸 알려드려요.", "사람은 아니고 안내를 돕는 챗봇이에요."]));
    case "cult": return R(pick("cu", ["아니요. 대흥교회는 대한예수교장로회(통합) 평양노회 소속으로, 1961년에 창립된 건강한 교회예요. 이단이나 사이비가 아니에요.", "걱정하지 않으셔도 돼요. 대흥교회는 대한예수교장로회(통합) 평양노회 소속의 건강한 교회예요. 이단이나 사이비와는 관계가 없어요."]) + "\n궁금한 점이 더 있으면 편하게 물어봐 주세요.", { links: [["교회 소개", "about.html"]], chips: ["교회 소개", "예배 안내"] });
    case "recommend": {
      if (REGION.test(text)) return R(pick("fa", FAR_TEXT), { chips: [GO] });
      return R(pick("rc", ["교회를 찾고 계시다면 당연히 대전 대흥교회를 추천해요. 1961년에 창립된 건강한 교회로, 오시면 사랑이 보여요.", "저희 대전 대흥교회를 추천해요. 진리와 영으로 예배하고, 이웃과 다음 세대를 사랑으로 섬기는 교회예요.", "단연 대전 대흥교회예요. 대한예수교장로회(통합) 평양노회 소속이고, 오시면 사랑이 보이는 교회예요."]), { chips: ["교회 소개", "예배 안내", "오시는 길"] });
    }
    case "faraway": return R(pick("fa", FAR_TEXT), { chips: [GO] });
    case "campus": case "agegroup": {
      const campusInfo = "대학생이라면 CCC, JOY, IVF, JDM 같은 캠퍼스 선교단체도 좋아요.\n더 많은 단체는 학원복음화협회 사이트에서 확인해 보세요.";
      const cl = [["학원복음화협회 사이트", "http://www.kcen.or.kr/board/index.php"]];
      if (key === "campus") return R("대학생 선교단체를 찾고 계시군요.\n" + campusInfo, { links: cl, chips: ["교회 소개", "교회 소개"] });
      const n = (text.match(/(\d{1,2}) ?(살|세)/) || [])[1];
      const age = n ? +n : null;
      if (age && age >= 14 && age <= 19) return R(pick("nw", ["반가워요. 중·고등학생이라면 누구나 오실 수 있어요.", "환영해요. 청소년부는 중·고등학생 친구들의 모임이에요."]), { chips: ["예배 안내", "오시는 길"] });
      const infant = (age !== null && age <= 7) || /영아|유치|유아/.test(text);
      const kid = (age !== null && age >= 8 && age <= 13) || /초등/.test(text);
      const marry = /기혼|결혼|부부|아저씨|아줌마|성인|어른/.test(text);
      const lead = "청소년부는 중·고등학생 친구들을 위한 부서예요.\n";
      if (infant) return R(lead + "0~7세라면 본교회 영아유치부를 추천해요.", { chips: ["오시는 길", "예배 안내"] });
      if (kid) return R(lead + "초등학생이라면 본교회 아동부를 추천해요.", { chips: ["오시는 길", "예배 안내"] });
      if (marry) return R(lead + "기혼이시라면 본교회 주일예배에 함께하실 수 있어요.", { chips: ["오시는 길", "예배 안내"] });
      return R(lead + "청년이라면 본교회 청년부를 추천해요.\n" + campusInfo, { links: cl, chips: ["오시는 길", "예배 안내"] });
    }
    case "who": return R(pick("wh", ["중·고등학생이라면 누구나!", "중·고등학생이라면 누구나 올 수 있어요!", "중·고등학생이라면 누구든 환영이에요!"]), { chips: ["교회 소개", "예배 안내"] });
    case "gospel": {
      const k = (GOSPEL_KEYS.find(([, re]) => re.test(text)) || ["복음"])[0];
      const [desc, ref] = GOSPEL[k];
      const v = ref ? verseByRef(ref) : null;
      return R(pick("go" + k, desc), { verse: v ? mkVerse(v) : undefined, chips: ["신앙이 흔들릴 때", "교회 소개"] });
    }
    case "comfort": return R(pick("cf", ["그런 날이 있죠. 말씀 하나 같이 읽어 볼까요?", "마음이 무거운 날이군요. 힘이 될 만한 말씀을 골라 드릴게요.", "그랬군요. 혼자 끙끙 앓지 않아도 돼요."]) + "\n담당 선생님께 이야기하고 싶다면 연락처도 알려드릴 수 있어요.", { chips: ["힘이 필요할 때", "문의하기"] });
    case "location": return R(pick("lo", ["오시는 길은 이래요.", "위치를 알려드릴게요.", "여기로 오시면 돼요.", "주소는 아래와 같아요."]) + "\n" + (s.address || "오시는 길은 교회소개에서 확인하실 수 있어요."), { links: [mapLink(s), about].filter(Boolean), chips: ["주차 안내", "예배 안내"] });
    case "parking": return R(pick("pk", ["본교회 주차장을 이용하실 수 있어요. 제1주차장, 제2주차장이 있어요.", "주차는 본교회 주차장(제1, 제2주차장)을 이용하시면 돼요.", "제1주차장과 제2주차장, 두 곳의 본교회 주차장을 이용하실 수 있어요."]), { links: [mapLink(s)].filter(Boolean), chips: ["오시는 길", "예배 안내"] });
    case "end": { const f = faqAnswer(text, s, 2); if (f) return R(f, { chips: [GO] }); } return R("끝나는 시간은 사이트에 따로 안내돼 있지 않아요. 궁금하시면 문의해 주세요.", { links: contactLinks(s), chips: ["예배 안내"] });
    case "late": return R(pick("lt", ["조금 늦어도 괜찮아요. 올 수 있는 시간에 편하게 오세요.", "늦더라도 마음 편하게 오세요. 기다리고 있을게요."]), { chips: ["예배 안내", "오시는 길"] });
    case "worship": {
      const w = rows(s.worship);
      const pastor = ST(s).find((x) => /교역자|전도사/.test(x.l));
      const nm = pastor ? (/(목사|전도사)$/.test(pastor.n) ? pastor.n + "님" : pastor.n) : "";
      const who = nm ? (nm.endsWith("님") ? nm + "이세요" : ie(nm)) : "";
      const fmt = (r) => r.length >= 3 ? pick("wf", [`${eun(r[0])} ${r[1]}, ${r[2]}에서 드려요.`, `${r[1]}에 ${r[2]}에서 ${eul(r[0])} 드려요.`, `${r[0]} 시간은 ${r[1]}이고, 장소는 ${ie(r[2])}.`]) : r.join(" · ");
      const cr = ST(s).find((x) => /예배 ?문의/.test(x.l)), crn = cr ? (/님$/.test(cr.n) ? cr.n : cr.n + "님") : "";
      const tail = pick("wt", ["대상은 중·고등학생이라면 누구나예요.", "중·고등학생이라면 누구나 함께 예배할 수 있어요.", "중·고등학생이라면 누구든 환영해요."]) + (who ? "\n" + pick("wp", [`담당 교역자는 ${who}.`, `${eun(nm)} 청소년부를 맡아 이끌고 계세요.`]) : crn ? "\n" + pick("wq", [`예배 문의는 ${crn}께 해 주세요.`, `궁금한 점은 ${crn}께 물어보시면 돼요.`]) : "");
      return R(pick("wo", ["예배 안내드릴게요.", "예배는 이렇게 드려요.", "네, 알려드릴게요.", "예배 정보를 정리해 드릴게요."]) + "\n" + (w.length ? w.map(fmt).join("\n") : "예배 시간과 장소는 예배 안내에서 확인하실 수 있어요.") + "\n" + tail, { links: [["예배 안내", "index.html#times"]], chips: ["오시는 길", "교회 소개"] });
    }
    case "friend": return R(pick("fr", ["친구와 함께 오시는 것도 언제나 환영이에요.", "친구 데려오는 거 좋아요. 같이 오세요.", "친구와 같이 오면 더 든든하죠. 환영해요."]) + "\n중·고등학생이라면 누구나 함께 예배할 수 있어요.", { chips: ["예배 안내", "오시는 길"] });
    case "othercurch": return R("다른 교회에 다니고 있다면 그 교회를 먼저 섬기시길 권해요. 방문은 언제든 환영이에요.", { chips: ["예배 안내", "오시는 길"] });
    case "nonbeliever": return R(pick("nb", ["믿음이 아직 없어도 괜찮아요. 궁금한 마음으로 오셔도 충분해요.", "교회가 처음이어도, 아직 믿음이 없어도 환영해요. 편하게 와 보세요."]), { chips: ["교회 소개", "예수님이 누구예요"] });
    case "newcomer": {
      const n = rows(s.newcomer).map(([a, b]) => `• ${a}${b ? " – " + b : ""}`).join("\n");
      return R(pick("nc", ["처음이어도 괜찮아요. 중·고등학생이라면 누구나 오실 수 있어요.", "환영해요. 중·고등학생이라면 누구나 함께할 수 있어요.", "처음 오시는 걸 환영해요. 중·고등학생이라면 누구든 괜찮아요."]) + (n ? "\n" + n : ""), { links: [["처음 오셨나요?", "index.html#steps"]], chips: ["예배 안내", "오시는 길"] });
    }
    case "mood": { const f = faqAnswer(text, s, 2); if (f) return R(f, { chips: [GO] }); } return R("분위기는 직접 오셔서 느껴 보시는 게 가장 좋아요. 처음이어도 편하게 와 보세요.", { chips: ["교회 소개", "예배 안내"] });
    case "meal": { const f = faqAnswer(text, s, 2); if (f) return R(f, { chips: [GO] }); } return R("식사나 간식 안내는 사이트에 따로 없어요. 궁금하시면 문의해 주세요.", { links: contactLinks(s), chips: ["공지·행사"] });
    case "cost": return R(pick("cs", ["예배에 참석하는 데 필요한 비용은 없어요. 하나님께 전심으로 예배하는 마음이면 충분해요.", "예배는 비용 없이 누구나 드릴 수 있어요. 전심으로 하나님께 예배하는 마음이면 충분해요.", "참석에 필요한 비용은 따로 없어요. 하나님을 향한 예배의 마음이면 충분해요."]) + "\n" + pick("cs2", ["행사나 수련회는 참가비가 있을 수 있으니 공지사항에서 확인해 주세요.", "행사와 수련회 참가비는 공지사항에서 확인하실 수 있어요."]), { links: [["공지사항", "notice.html#notice"]], chips: ["공지·행사", "예배 안내"] });
    case "group": {
      const g = rows(s.newcomer).find((r) => /소그룹/.test(r.join(" ")));
      return R(g ? `${g[0]}\n${g[1] || ""}` : "소그룹 안내는 문의해 주시면 자세히 알려드릴게요.", { links: contactLinks(s), chips: ["교회 소개"] });
    }
    case "volunteer": return R("함께 섬기고 싶은 마음이 고마워요. 담당 교역자님께 편하게 연락해 주세요.\n" + phoneText(s), { links: contactLinks(s), chips: [] });
    case "login": return R("로그인 페이지에서 로그인하거나 새로 가입하실 수 있어요. 아래 버튼으로 바로 이동해 보세요.", { links: [["로그인 · 회원가입", "login.html"]], chips: [GO] });
    case "community": return R("소통 게시판에서 글을 보고 댓글도 남길 수 있어요. 글쓰기는 로그인 후에 가능해요.", { links: [["소통 게시판", "community.html"], ["로그인", "login.html"]], chips: [GO] });
    case "homepage": return R(pick("hp", ["대흥교회 홈페이지는 여기에서 보실 수 있어요.", "본교회 홈페이지로 안내해 드릴게요."]), { links: [["대흥교회 홈페이지", safeUrl(s.churchUrl) || "http://www.dhchurch.org/"]], chips: ["교회 소개"] });
    case "students": { const t = lines(LD(s)); return R(t ? "학생 임원\n" + t : "학생 임원은 교회소개에서 보실 수 있어요.", { chips: [] }); }
    case "people": {
      const a = lines(ST(s)), b = lines(LD(s));
      return R([a, b && "학생 임원\n" + b].filter(Boolean).join("\n\n") || "섬기는 분들은 교회소개에서 보실 수 있어요.", { chips: [] });
    }
    case "r_president": case "r_secretary": case "r_treasurer": case "r_director": case "r_minister": case "r_teacher": {
      const re = { r_president: /회장/, r_secretary: /총무/, r_treasurer: /회계/, r_director: /부장/, r_minister: /교역자|전도사/, r_teacher: /교사|부장/ }[key];
      return R(roleLines(s, re) || "소개는 교회소개에서 보실 수 있어요.", { chips: [] });
    }
    case "youtube": return R(pick("yt", ["청소년부 영상은 유튜브에서도 볼 수 있어요.", "유튜브 채널에서 영상을 만나 보세요."]), { links: [["유튜브 채널", safeUrl(s.youtube)], ["설교 영상", "sermon.html"]].filter(([, u]) => u), chips: ["설교 영상"] });
    case "sermon": return R(pick("se", ["설교 영상은 여기에서 보실 수 있어요.", "지난 설교를 다시 보고 싶으시군요.", "설교 영상 모아 둔 곳으로 안내할게요."]), { links: [["설교 영상", "sermon.html"], ["유튜브 채널", safeUrl(s.youtube)]].filter(([, u]) => u), chips: ["오늘의 말씀", "공지·행사"] });
    case "notice": return R(pick("no", ["공지와 행사 소식은 여기에서 확인하세요.", "새 소식은 공지 페이지에 올라와요.", "행사와 수련회 소식은 공지 페이지에서 볼 수 있어요."]), { links: [["공지사항", "notice.html#notice"], ["행사 안내", "notice.html#event"]], chips: ["예배 안내"] });
    case "parent": return R(withPhone(pick("pt", ["학부모님 문의도 환영해요. 아래 연락처로 편하게 물어봐 주세요.", "학부모님도 편하게 문의해 주세요."]), s), { links: contactLinks(s), chips: ["예배 안내", "오시는 길"] });
    case "baptism": return R("세례나 입교에 대한 안내는 담당 교역자님께 문의해 주세요.", { links: contactLinks(s), chips: [] });
    case "contact": return R(withPhone(pick("ct", ["연락처 알려드릴게요.", "편하게 연락 주세요.", "문의는 아래로 해 주세요."]), s), { links: contactLinks(s), chips: ["예배 안내", "오시는 길"] });
    case "about": return R(pick("ab", ["대흥교회 청소년부를 소개할게요.", "청소년부는 이런 곳이에요."]) + "\n" + ([s.mission, s.vision].filter(Boolean).join("\n") || "예배와 소그룹, 다양한 행사로 함께 자라가는 중·고등학생 공동체예요.") + "\n이 사이트에서 예배 안내, 공지, 설교 영상을 볼 수 있어요.", { links: [about], chips: ["교회 소개", "교회 소개"] });
    case "church": return R(pick("ch", ["대흥교회를 소개해 드릴게요.", "대흥교회는 이런 교회예요."]) + "\n" + CHURCH_HEAD + "\n\n" + CHURCH_BODY + "\n\n" + CHURCH_TAIL, { links: [["대흥교회 홈페이지", safeUrl(s.churchUrl) || "http://www.dhchurch.org/"]], chips: ["오시는 길", "예배 안내"] });
    case "site": return R("대흥교회 청소년부를 소개하는 사이트예요. 예배 안내, 공지, 설교 영상, 오시는 길을 볼 수 있어요.", { chips: [GO] });
    case "quiz": { quiz = QUIZ[Math.floor(Math.random() * QUIZ.length)]; return R("퀴즈! " + quiz.q + "\n정답을 입력해 보세요.", { chips: ["정답 알려줘"] }); }
    case "rps": {
      const m = /가위/.test(text) && !/바위/.test(text) ? 0 : /바위/.test(text) && !/가위/.test(text) ? 1 : /^보/.test(text) ? 2 : -1;
      if (m < 0) return R(pick("rp0", ["좋아요! 가위, 바위, 보 중에 하나를 골라 주세요.", "가위바위보 해요! 하나 내 보세요."]), { chips: ["가위", "바위", "보"] });
      const b = Math.floor(Math.random() * 3), nm = ["가위", "바위", "보"], res = (m - b + 3) % 3;
      return R(res === 0 ? `저도 ${nm[b]}! 비겼어요.` : res === 1 ? `저는 ${nm[b]}를 냈어요. 제가 졌네요, 축하해요!` : `저는 ${nm[b]}를 냈어요. 제가 이겼어요!`, { chips: ["가위", "바위", "보"] });
    }
    case "today": {
      const d = new Date(), wd = ["일", "월", "화", "수", "목", "금", "토"][d.getDay()];
      if (/시/.test(text) && !/요일|날짜/.test(text)) return fun(`지금은 ${d.getHours() < 12 ? "오전" : "오후"} ${d.getHours() % 12 || 12}시 ${d.getMinutes()}분이에요.`);
      return fun(`오늘은 ${d.getMonth() + 1}월 ${d.getDate()}일 ${wd}요일이에요.` + (d.getDay() === 0 ? "\n오늘은 주일이에요. 예배드리기 좋은 날이죠." : ""));
    }
    case "food": {
      const h = new Date().getHours(), slot = h >= 5 && h < 10 ? "아침" : h >= 10 && h < 15 ? "점심" : h >= 17 && h < 21 ? "저녁" : h >= 21 || h < 5 ? "야식" : "간식";
      const f = pick("fd", FOODS);
      return R(pick("fl", [`오늘 ${slot}은 ${f} 어때요?`, `${slot} 메뉴 고민이라면 ${eul(f)} 드셔 보세요.`, `${eul(f)} 먹어 보는 건 어때요? ${slot}으로 딱이에요.`, `${slot}으로 ${f}, 이거 괜찮은데요?`]) + (Math.random() < 0.5 ? "\n" + pick("fq", ["든든하게 먹고 힘내요.", "맛있게 드세요.", "먹고 나면 기분이 좋아질 거예요.", "친구랑 같이 먹으면 더 맛있어요."]) : ""), { chips: ["다른 메뉴", "찬양 뭐 듣지?"] });
    }
    case "godexist": { const v = verseByRef("히브리서 11:1"); return R(pick("ge", ["네, 하나님은 살아 계신다고 믿어요. 눈에 보이지는 않지만 세상을 지으시고 우리를 사랑하세요.", "교회는 하나님이 살아 계시다고 믿어요. 보이지 않아도 우리와 함께하시는 분이에요."]), { verse: mkVerse(v), chips: ["신앙이 흔들릴 때"] }); }
    case "mero": return fun(pick("me", ["메롱~ 저도 메롱이에요.", "메롱이라니, 장난꾸러기네요.", "메롱 받았어요. 저는 혀가 없어서 마음으로 메롱할게요."]));
    case "fool": return fun(pick("fo", ["바보라니, 살짝 상처받았어요. 그래도 질문은 언제든 받아 드려요.", "저를 바보라고 부르셨네요. 대신 청소년부 안내는 똑똑하게 해 드릴게요.", "바보 소리 들으니 괜히 더 열심히 하고 싶어지네요."]));
    case "heung": return fun(pick("he", ["흥! 삐졌어요? 풀어 드릴게요.", "흥이라니, 기분이 별로인가요? 말해 주면 들어 드려요.", "흥칫뿡! 저도 따라 해 봤어요."]));
    case "yar": return fun(pick("ya", ["야르~ 저도 장난칠 줄 알아요.", "야르! 힘차게 받아쳤어요.", "야르? 무슨 뜻인지는 모르지만 기분은 좋아 보여요."]));
    case "joke": return R(pick("jk", JOKES), { chips: ["다른 농담", "퀴즈"] });
    case "secret": return fun(pick("sc", ["비밀은 있어요. 힌트는 선생님의 별명이에요.", "숨겨 둔 게 하나 있긴 해요. 선생님 별명을 불러 보세요."]));
    case "playwith": return R(pick("pw", ["좋아요, 뭐 하고 놀까요? 가위바위보나 퀴즈 어때요?", "놀아 드릴게요. 하나 골라 보세요."]), { chips: ["가위바위보", "퀴즈", "오늘 뭐 먹지?"] });
    case "age": return fun(pick("ag", ["저는 나이가 없는 챗봇이에요.", "나이는 비밀이에요. 대신 청소년부 소식은 최신이에요."]));
    case "marry": return fun(pick("ma", ["마음은 고맙지만 저는 챗봇이라 어려워요.", "고백 받았어요. 하지만 저는 안내만 하는 챗봇이에요. 마음만 받을게요."]));
    case "lovelife": return R(pick("lv", ["연애 이야기는 제가 잘 몰라요. 믿을 만한 선생님이나 친구에게 이야기해 보는 걸 추천해요.", "그런 고민이 있군요. 저보다 사람 선생님께 이야기하면 더 좋은 답을 얻을 거예요."]), { chips: ["사랑 말씀", GO] });
    case "devil": return R(pick("dv", ["사탄은 성경에서 하나님을 대적하는 존재로 나와요. 하지만 예수님이 이기셨으니 너무 무서워하지 않아도 돼요.", "성경은 악한 영이 있다고 말하지만, 예수님이 이미 이기셨다고도 말해요."]), { chips: ["신앙이 흔들릴 때", GO] });
    case "sad": return R(pick("sd", ["무슨 일 있어요? 말하고 싶으면 편하게 이야기해 줘요.", "힘든 일이 있었나 봐요. 같이 말씀 하나 읽어 볼까요?"]), { chips: ["힘이 필요할 때", GO] });
    case "meh": return R(pick("mh", ["그래요? 그럼 더 재밌게 해 볼게요. 가위바위보나 퀴즈 어때요?", "재미없었나요? 이건 어때요?"]), { chips: ["가위바위보", "퀴즈", "오늘 뭐 먹지?"] });
    case "whatsup": return fun(pick("wu", ["손님 기다리고 있었어요. 궁금한 거 있어요?", "대화할 사람을 기다리고 있었어요."]));
    case "call": return fun(pick("cl", ["네, 불렀어요?", "네, 여기 있어요."]));
    case "wow": return fun(pick("wo2", ["그쵸? 저도 놀랐어요.", "대박이죠."]));
    case "weather": return fun(pick("wt2", ["날씨는 제가 잘 몰라요. 창밖을 한 번 보세요.", "하늘 상태는 저보다 창문이 더 잘 알아요."]));
    case "school": return R(pick("sh", ["수고 많았어요. 한 번의 시험이 전부는 아니에요.", "공부하느라 애쓰고 있네요. 잠깐 숨 돌려도 괜찮아요.", "학교생활 쉽지 않죠. 그래도 잘하고 있어요."]), { chips: ["시험·진로", "오늘 뭐 먹지?"] });
    case "cheer": return chat(pick("ch2", ["응원 고마워요.", "힘이 나네요.", "고마워요."]));
    case "sorry": return chat(pick("so2", ["괜찮아요.", "전혀 문제없어요."]));
    case "yesno": return chat(pick("yn", ["네, 알겠어요.", "좋아요."]));
    case "smalltalk": return chat(pick("st", ["ㅎㅎ 저는 청소년부 안내만 잘해요.", "그 얘기는 제가 잘 몰라요. 대신 청소년부 소식은 자신 있어요.", "재밌는 이야기네요. 저는 청소년부 안내를 도와드려요."]));
    default: { const f = faqAnswer(text, s); if (f) return R(f, { chips: [GO] }); } return R(pick("fb", ["그 질문은 제가 바로 답하기 어려워요.", "정확한 답을 드리기 어렵네요.", "그건 제가 잘 모르는 내용이에요."]) + "\n비슷한 질문으로 다시 물어봐 주시거나, 아래에서 골라 보세요.", { chips: [GO] });
  }
}

// ================= 화면 =================
const ICON = {
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/><circle cx="8.5" cy="12" r=".95" fill="currentColor"/><circle cx="12" cy="12" r=".95" fill="currentColor"/><circle cx="15.5" cy="12" r=".95" fill="currentColor"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5.5 11.5L12 5l6.5 6.5"/></svg>',
};
const S = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const TILE_ICON = {
  "교회 소개": S('<path d="M12 2.5v4M10 4.5h4"/><path d="M5 21V12l7-5 7 5v9z"/><path d="M10 21v-4.5a2 2 0 0 1 4 0V21"/>'),
  "예배 안내": S('<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  "오시는 길": S('<path d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>'),
  "오늘의 말씀": S('<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>'),
  "찬양 뭐 듣지?": S('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
  "오늘 뭐 먹지?": S('<path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v6a2 2 0 0 1-2 2M6 3v6a2 2 0 0 0 2 2"/><path d="M17 21V3c-2.2 1.2-3 4-3 7v3h3"/>'),
  "공지·행사": S('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>'),
  "설교 영상": S('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.5v5l4.5-2.5z"/>'),
};
const CSS = `
.dhc-fab,.dhc-panel button{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.dhc-fab{position:fixed;right:17px;bottom:82px;z-index:900;width:52px;height:52px;border-radius:50%;border:0;background:var(--accent,#ff5a1f);color:#fff;display:grid;place-items:center;cursor:pointer;
  box-shadow:0 0 0 4px rgba(255,255,255,.22),0 8px 22px rgba(255,90,31,.36),0 2px 6px rgba(0,0,0,.18);transition:transform .34s cubic-bezier(.2,1.3,.4,1),opacity .2s ease,box-shadow .25s ease,background .2s}
.dhc-fab:hover{transform:translateY(-2px) scale(1.03);background:var(--accent-d,#e04508)}
.dhc-fab svg{width:24px;height:24px}
.dhc-panel{--fs:15px;--chip:13px;--chiph:30px;--tile:13px;--tileh:38px;--inp:15px;--ttl:15.5px;
  position:fixed;right:20px;bottom:20px;z-index:1000;width:min(384px,calc(100vw - 28px));height:min(600px,calc(100vh - 40px));height:min(600px,calc(100dvh - 40px));display:flex;flex-direction:column;overflow:hidden;
  background:#fff;color:var(--ink,#121212);border:1px solid rgba(18,18,18,.08);border-radius:26px;box-shadow:0 32px 90px rgba(0,0,0,.3),0 4px 16px rgba(0,0,0,.08);
  opacity:0;visibility:hidden;pointer-events:none;transform:translate3d(0,14px,0) scale(.5);transform-origin:calc(100% - 23px) calc(100% - 88px);will-change:transform,opacity;
  transition:opacity .2s ease-in,transform .26s cubic-bezier(.5,0,.9,.4),visibility 0s linear .26s}
.dhc-panel.open{opacity:1;visibility:visible;pointer-events:auto;transform:none;transition:opacity .26s ease-out,transform .5s cubic-bezier(.2,1.15,.3,1),visibility 0s}
.dhc-head,.dhc-form,.dhc-note{opacity:0;transform:translateY(8px);transition:opacity .2s ease,transform .2s ease}
.dhc-panel.open .dhc-head,.dhc-panel.open .dhc-form,.dhc-panel.open .dhc-note{opacity:1;transform:none;transition:opacity .34s ease .14s,transform .42s cubic-bezier(.2,.9,.3,1) .14s}
.dhc-fab.hide{transform:scale(.4) rotate(70deg);opacity:0;pointer-events:none}
.dhc-head{display:flex;align-items:center;gap:8px;padding:15px 12px 11px 18px}
.dhc-ava{flex:none;width:30px;height:30px;border-radius:50%;background:var(--accent,#ff5a1f);color:#fff;display:grid;place-items:center;margin-right:2px}
.dhc-ava svg{width:16px;height:16px}
.dhc-ttl{flex:1;min-width:0;display:flex;align-items:center;gap:7px;font-size:var(--ttl);font-weight:700;letter-spacing:-.01em}
.dhc-ttl::after{content:"";width:6px;height:6px;border-radius:50%;background:#2fbf71}
.dhc-hb{flex:none;width:30px;height:30px;border-radius:50%;border:0;background:#f4f2ec;color:var(--ink,#121212);cursor:pointer;display:grid;place-items:center;transition:.2s}
.dhc-hb:hover{background:#e9e6dd}.dhc-hb svg{width:15px;height:15px}
.dhc-body{flex:1;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:6px 16px 10px;display:flex;flex-direction:column;gap:8px;scrollbar-width:thin;scrollbar-color:#ddd8cb transparent}
.dhc-msg{max-width:86%;padding:10px 14px;font-size:var(--fs);line-height:1.6;white-space:pre-line;word-break:keep-all;overflow-wrap:anywhere;animation:cbIn .3s ease both}
.dhc-msg.bot{align-self:flex-start;background:#f4f2ec;border-radius:18px 18px 18px 5px}
.dhc-msg.me{align-self:flex-end;background:var(--ink,#121212);color:#fff;border-radius:18px 18px 5px 18px}
.dhc-typing{display:flex;gap:5px;padding:14px 16px}
.dhc-typing i{width:5px;height:5px;border-radius:50%;background:#8a857a;opacity:.4;animation:cbDot 1s infinite ease-in-out}
.dhc-typing i:nth-child(2){animation-delay:.15s}.dhc-typing i:nth-child(3){animation-delay:.3s}
.dhc-verse{align-self:flex-start;width:92%;padding:14px 16px 12px;border-radius:18px;background:linear-gradient(135deg,#fff3ea,#fdf6ec);border:1px solid rgba(255,90,31,.18);animation:cbIn .4s ease both}
.dhc-verse p{font-size:var(--fs);line-height:1.75;font-weight:600;word-break:keep-all;letter-spacing:-.01em}
.dhc-verse small{display:flex;justify-content:space-between;gap:8px;margin-top:9px;font-size:12px;color:var(--accent-d,#e04508);font-weight:700}
.dhc-verse small span{color:#9a958a;font-weight:500}
.dhc-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;margin-top:1px;animation:cbIn .3s ease both}
.dhc-chips button,.dhc-chips a{display:inline-flex;align-items:center;height:var(--chiph);padding:0 12px;border-radius:999px;font-family:inherit;font-weight:500;font-size:var(--chip);line-height:1;text-decoration:none;cursor:pointer;transition:.2s;white-space:nowrap}
.dhc-chips button{border:1px solid rgba(18,18,18,.13);background:#fff;color:var(--ink,#121212)}
.dhc-chips button:hover{background:var(--ink,#121212);border-color:var(--ink,#121212);color:#fff}
.dhc-chips a{border:1px solid transparent;background:rgba(255,90,31,.09);color:var(--accent-d,#e04508);font-weight:600}
.dhc-chips a:hover{background:var(--accent,#ff5a1f);color:#fff}
.dhc-tiles{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:100%;margin-top:1px;animation:cbIn .35s ease both}
.dhc-tile{display:flex;align-items:center;gap:8px;height:var(--tileh);padding:0 10px;background:#fff;border:1px solid rgba(18,18,18,.1);border-radius:12px;font-family:inherit;font-weight:600;font-size:var(--tile);line-height:1;color:var(--ink,#121212);cursor:pointer;text-align:left;transition:.2s}
.dhc-tile i{flex:none;width:24px;height:24px;border-radius:8px;background:rgba(255,90,31,.1);color:var(--accent-d,#e04508);display:grid;place-items:center;transition:.2s}
.dhc-tile i svg{width:14px;height:14px}
.dhc-tile:hover{border-color:var(--ink,#121212);transform:translateY(-1px)}
.dhc-tile:hover i{background:var(--accent,#ff5a1f);color:#fff}
.dhc-form{display:flex;align-items:center;gap:6px;margin:4px 12px 4px;padding:4px 4px 4px 16px;background:#f4f2ec;border-radius:999px;transition:box-shadow .2s}
.dhc-form:focus-within{box-shadow:0 0 0 2px rgba(18,18,18,.14)}
.dhc-form input{flex:1;min-width:0;border:0;background:transparent;font:inherit;font-size:var(--inp);color:var(--ink,#121212);outline:none;padding:8px 0;-webkit-appearance:none;appearance:none;border-radius:0;min-height:0;height:auto;width:auto;margin:0;box-shadow:none;line-height:1.4}
.dhc-form input:focus{box-shadow:none;border:0}
.dhc-form input::placeholder{color:#8a857a}
.dhc-send{flex:none;width:34px;height:34px;border-radius:50%;border:0;background:var(--ink,#121212);color:#fff;cursor:pointer;display:grid;place-items:center;transition:.2s}
.dhc-send:hover{background:var(--accent,#ff5a1f)}.dhc-send svg{width:16px;height:16px}
.dhc-note{font-size:11px;color:#9a958a;text-align:center;padding:1px 14px 11px}
.dhc-fx{position:fixed;top:0;right:0;bottom:0;left:0;z-index:2000;pointer-events:none;opacity:1;transition:opacity 1.2s ease}
.dhc-fx.out{opacity:0}
.dhc-fx-bg{position:absolute;top:0;right:0;bottom:0;left:0;background:rgba(6,4,12,0);transition:background 1.6s ease,backdrop-filter 1.6s ease,-webkit-backdrop-filter 1.6s ease}
.dhc-fx.on .dhc-fx-bg{background:radial-gradient(circle at 50% 46%,rgba(46,20,12,.86),rgba(4,3,10,.96));-webkit-backdrop-filter:blur(9px) brightness(.55) saturate(1.2);backdrop-filter:blur(9px) brightness(.55) saturate(1.2)}
.dhc-fx-rays{position:absolute;left:50%;top:46%;width:170vmax;height:170vmax;margin:-85vmax 0 0 -85vmax;background:repeating-conic-gradient(from 0deg,rgba(255,190,120,.17) 0 3deg,transparent 3deg 12deg);-webkit-mask-image:radial-gradient(circle,#000 0,transparent 52%);mask-image:radial-gradient(circle,#000 0,transparent 52%);opacity:0;transition:opacity 1.8s ease;animation:dhcRays 26s linear infinite}
.dhc-fx.rays .dhc-fx-rays{opacity:1}
.dhc-fx-stage,.dhc-fx-stage canvas{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%}
.dhc-fx-flash{position:absolute;top:0;right:0;bottom:0;left:0;background:radial-gradient(circle at 50% 46%,#fff,rgba(255,170,90,.75) 30%,transparent 70%);opacity:0}
.dhc-fx-flash.go{animation:dhcFlash 1s ease-out}
.dhc-fx-bar{position:absolute;left:0;right:0;height:0;background:#000;transition:height 1.1s cubic-bezier(.2,.8,.2,1)}
.dhc-fx-bar.top{top:0}.dhc-fx-bar.bot{bottom:0}
.dhc-fx.on .dhc-fx-bar{height:9vh}.dhc-fx.end .dhc-fx-bar{height:0}
.dhc-fx-cap{position:absolute;left:0;right:0;bottom:calc(9vh + 22px);text-align:center;color:#fff;font-weight:600;letter-spacing:.14em;font-size:clamp(13px,2vw,20px);opacity:0;text-shadow:0 2px 18px rgba(0,0,0,.8)}
.dhc-fx-cap.show{animation:dhcCap 2.6s ease both}
.dhc-fx-skip{position:absolute;right:16px;top:calc(9vh + 12px);pointer-events:auto;cursor:pointer;border:1px solid rgba(255,255,255,.3);background:rgba(0,0,0,.35);color:#fff;border-radius:999px;padding:7px 13px;font-family:inherit;font-size:12px;font-weight:600;line-height:1;opacity:0;animation:dhcCap 2s ease 1.2s both}
.dhc-fx-big{position:absolute;top:0;right:0;bottom:0;left:0;display:none;place-content:center;text-align:center;color:#fff;font-weight:900;font-size:clamp(40px,11vw,120px)}
@keyframes dhcFlash{0%{opacity:1}100%{opacity:0}}
@keyframes dhcCap{0%{opacity:0;transform:translateY(10px)}18%,78%{opacity:.96;transform:none}100%{opacity:0}}
@keyframes dhcRays{to{transform:rotate(360deg)}}
@keyframes cbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cbDot{0%,80%,100%{transform:translateY(0);opacity:.3}40%{transform:translateY(-4px);opacity:.9}}
body.dhc-open .totop{opacity:0!important;pointer-events:none!important}
@media (max-width:520px){
  .dhc-panel{--fs:14.5px;--chip:12.5px;--chiph:30px;--tile:12.5px;--tileh:36px;--inp:16px;--ttl:15px;
    left:8px;right:8px;bottom:auto;width:auto;border-radius:22px;transform-origin:calc(100% - 35px) calc(100% - 100px);
    top:var(--dhc-top,calc(100vh - 8px - min(80vh,640px)));height:var(--dhc-h,min(80vh,640px))}
  html.dhc-lock,html.dhc-lock body{overflow:hidden}
}
@media (prefers-reduced-motion:reduce){.dhc-head,.dhc-form,.dhc-note{opacity:1;transform:none;transition:none}.dhc-panel,.dhc-fab,.dhc-msg,.dhc-chips,.dhc-tiles,.dhc-verse{transition:none;animation:none}.dhc-typing i{animation:none}.dhc-fx-big{display:grid}.dhc-fx-cap,.dhc-fx-skip{animation:none;opacity:.9}}
`;

// ---------- 이스터에그: smartdust ----------
// 화면이 어두워지며 먼지가 소용돌이로 모여 빛나는 구슬이 되고, 터지면서 'smartdust' 글자가 만들어져요.
// 글자는 마우스(손가락)로 흩뿌릴 수 있고, 긴장이 차오르다가 마지막에 불꽃놀이처럼 터져요. (건너뛰기 버튼 / Esc)
function smartdust() {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const w = document.createElement("div"); w.className = "dhc-fx";
  w.innerHTML = '<div class="dhc-fx-bg"></div><div class="dhc-fx-rays"></div><div class="dhc-fx-stage"><canvas></canvas></div><div class="dhc-fx-flash"></div><div class="dhc-fx-bar top"></div><div class="dhc-fx-bar bot"></div><div class="dhc-fx-big">smartdust</div><div class="dhc-fx-cap"></div><button type="button" class="dhc-fx-skip">건너뛰기</button>';
  document.body.append(w);
  requestAnimationFrame(() => w.classList.add("on"));
  if (calm) { w.querySelector(".dhc-fx-big").style.display = "grid"; setTimeout(() => w.classList.add("out"), 2400); setTimeout(() => w.remove(), 3700); return; }
  const stage = w.querySelector(".dhc-fx-stage"), cv = w.querySelector("canvas"), ctx = cv.getContext("2d"), flash = w.querySelector(".dhc-fx-flash"), cap = w.querySelector(".dhc-fx-cap");
  const dpr = Math.min(2, devicePixelRatio || 1), W = (cv.width = innerWidth * dpr), H = (cv.height = innerHeight * dpr), CX = W / 2, CY = H * 0.46;
  const clamp = (x) => Math.min(1, Math.max(0, x)), ease = (x) => 1 - Math.pow(1 - x, 3);
  const off = document.createElement("canvas"); off.width = W; off.height = H; const o = off.getContext("2d");
  let fs = Math.min(W * 0.22, H * 0.36); const fam = '"Pretendard","Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif';
  o.textAlign = "center"; o.textBaseline = "middle";
  do { o.font = `900 ${fs}px ${fam}`; fs *= 0.94; } while (o.measureText("smartdust").width > W * 0.86);
  o.fillStyle = "#000"; o.fillText("smartdust", CX, CY);
  const img = o.getImageData(0, 0, W, H).data; let step = Math.max(4, Math.round(fs / 34)), T = [];
  for (;;) { T = []; for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (img[(y * W + x) * 4 + 3] > 128) T.push([x, y]); if (T.length <= 2600) break; step++; }
  const TG = 1.6, TF = 2.9, TT = 5.4, TB = 6.5, TEND = 10.6;                 // 모임, 완성, 긴장, 폭발, 끝(초)
  const P = T.map(([tx, ty], i) => ({ tx, ty, i, a0: Math.random() * 6.283, R0: Math.max(W, H) * (0.5 + Math.random() * 0.6), sp: (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random()), r: (1.1 + Math.random() * 1.5) * dpr, hue: (20 + (tx / W) * 330) % 360, dl: (tx / W) * 0.85 + Math.random() * 0.15, x: CX, y: CY, sx: CX, sy: CY, ox: 0, oy: 0 }));
  const F = [], rings = [], PAL = ["#ff5a1f", "#ffd166", "#ffffff", "#ff8fab", "#c7b8ff", "#7ee0b5", "#8ecbff"];
  const mouse = { x: -9999, y: -9999 };
  const mv = (e) => { const p = e.touches ? e.touches[0] : e; mouse.x = p.clientX * dpr; mouse.y = p.clientY * dpr; };
  addEventListener("pointermove", mv); addEventListener("touchmove", mv, { passive: true });
  let alive = true, imploded = false, exploded = false, shake = 0, capAt = 0;
  const setCap = (s) => { cap.textContent = s; cap.classList.remove("show"); void cap.offsetWidth; cap.classList.add("show"); };
  const end = () => { if (!alive) return; alive = false; removeEventListener("pointermove", mv); removeEventListener("touchmove", mv); removeEventListener("keydown", esc); w.classList.add("end", "out"); setTimeout(() => w.remove(), 1300); };
  const esc = (e) => { if (e.key === "Escape") end(); }; addEventListener("keydown", esc);
  w.querySelector(".dhc-fx-skip").onclick = end;
  const kick = (n) => { flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); shake = n; };
  const burst = (x, y, n, sp, hue) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (0.35 + Math.random() * 0.65) * sp * dpr; F.push({ k: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (1.2 + Math.random() * 2.2) * dpr, c: `hsl(${hue + Math.random() * 40} 100% ${60 + Math.random() * 25}%)`, age: 0, life: 1.4 + Math.random() * 1.1, g: 0.05, d: 0.975 }); } };
  const spark = (x, y, r) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = (Math.PI / 4) * i, rr = i % 2 ? r * 0.26 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); };
  const works = [TB + 0.35, TB + 0.8, TB + 1.15, TB + 1.6, TB + 2.05]; let wi = 0;
  const t0 = performance.now(); let last = t0;
  function frame(now) {
    if (!alive) return;
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now; const k = dt * 60;
    ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = `rgba(0,0,0,${t < TB ? 0.34 : 0.17})`; ctx.fillRect(0, 0, W, H);   // 잔상(트레일)
    ctx.globalCompositeOperation = "lighter";
    if (capAt === 0 && t > 0.35) { capAt = 1; setCap("먼지가 모이기 시작한다"); }
    if (capAt === 1 && t > TF + 0.1) { capAt = 2; setCap("작은 먼지도 모이면 별이 된다"); }
    if (capAt === 2 && t > TB + 0.9) { capAt = 3; setCap("찾아줘서 고마워요"); }
    if (t > TF && !w.classList.contains("rays")) w.classList.add("rays");
    if (t < TG) {                                                           // 1막: 소용돌이 + 빛나는 구슬
      const q = clamp(t / TG), rr = (12 + 74 * ease(q)) * dpr * (1 + 0.07 * Math.sin(t * 16));
      const g = ctx.createRadialGradient(CX, CY, 0, CX, CY, rr * 2.6); g.addColorStop(0, "rgba(255,248,225,.95)"); g.addColorStop(0.25, "rgba(255,175,95,.55)"); g.addColorStop(1, "rgba(255,90,31,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, rr * 2.6, 0, 6.283); ctx.fill();
      for (const p of P) { const rad = p.R0 * (1 - ease(q)) + (10 + (p.i % 40)) * dpr * q, ang = p.a0 + p.sp * q * 6; p.x = CX + Math.cos(ang) * rad; p.y = CY + Math.sin(ang) * rad * 0.82; ctx.fillStyle = `hsl(${28 + (p.i % 30)} 100% ${60 + q * 25}%)`; ctx.globalAlpha = 0.25 + q * 0.7; ctx.fillRect(p.x, p.y, p.r * 1.5, p.r * 1.5); }
      ctx.globalAlpha = 1; shake = q > 0.8 ? (q - 0.8) * 30 : 0;
    }
    if (t >= TG && !imploded) { imploded = true; kick(18); rings.push({ r: 0, max: Math.max(W, H) * 0.75, sp: 26 * dpr, a: 1, w: 7 * dpr, c: "255,210,150" }); for (const p of P) { p.sx = p.x; p.sy = p.y; } }   // 구슬이 터지며 글자로
    if (t >= TG && !exploded) {                                             // 2~4막: 글자 완성 · 반짝임 · 긴장
      const sweep = (((t - TF) * 0.55) % 1.5 - 0.25) * W, tens = clamp((t - TT) / (TB - TT));
      for (const p of P) {
        const q = clamp((t - TG - p.dl) / 1.15), e = ease(q); let x = p.sx + (p.tx - p.sx) * e, y = p.sy + (p.ty - p.sy) * e;
        const dx = p.tx - p.sx, dy = p.ty - p.sy, L = Math.hypot(dx, dy) || 1, arc = Math.sin(e * Math.PI) * 120 * dpr * (p.sp > 0 ? 1 : -1);
        x += (-dy / L) * arc; y += (dx / L) * arc;
        if (q >= 1) { x += Math.sin(t * 2 + p.i) * 0.7 * dpr; y += Math.cos(t * 2.3 + p.i) * 0.7 * dpr; }
        const mx = x - mouse.x, my = y - mouse.y, dd = mx * mx + my * my, R = 95 * dpr;
        if (q >= 1 && dd < R * R) { const kk = (1 - Math.sqrt(dd) / R) * 9 * dpr, LL = Math.sqrt(dd) || 1; p.ox += (mx / LL) * kk; p.oy += (my / LL) * kk; }
        p.ox *= 0.9; p.oy *= 0.9;
        if (tens > 0) { x += (Math.random() - 0.5) * tens * 7 * dpr; y += (Math.random() - 0.5) * tens * 7 * dpr; }
        p.x = x + p.ox; p.y = y + p.oy;
        const shine = q >= 1 && Math.abs(p.tx - sweep) < W * 0.05;
        ctx.globalAlpha = Math.min(1, q * 1.6 + 0.15); ctx.fillStyle = shine ? "#fff" : `hsl(${p.hue} 95% ${62 + tens * 26}%)`;
        const s = p.r * (shine ? 2.2 : 1.6) * (1 + tens * 0.5); ctx.fillRect(p.x, p.y, s, s);
      }
      ctx.globalAlpha = 1;
      if (t > TF) { const gl = ctx.createRadialGradient(CX, CY, 0, CX, CY, W * 0.5), pulse = 0.08 + 0.06 * Math.sin(t * (4 + tens * 14)) + tens * 0.12; gl.addColorStop(0, `rgba(255,170,90,${pulse})`); gl.addColorStop(1, "rgba(255,90,31,0)"); ctx.fillStyle = gl; ctx.fillRect(0, 0, W, H); }
      if (mouse.x > 0) { const g2 = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 80 * dpr); g2.addColorStop(0, "rgba(255,220,170,.22)"); g2.addColorStop(1, "rgba(255,160,80,0)"); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(mouse.x, mouse.y, 80 * dpr, 0, 6.283); ctx.fill(); }
      if (t > TT) shake = Math.max(shake, tens * 9);
    }
    if (t >= TB && !exploded) {                                             // 5막: 대폭발
      exploded = true; kick(46);
      for (let i = 0; i < 3; i++) setTimeout(() => rings.push({ r: 0, max: Math.max(W, H) * 0.9, sp: (22 + i * 8) * dpr, a: 1, w: (9 - i * 2) * dpr, c: ["255,230,190", "255,160,90", "190,170,255"][i] }), i * 160);
      for (const p of P) { const a = Math.atan2(p.y - CY, p.x - CX) + (Math.random() - 0.5) * 0.8, v = (5 + Math.random() * 26) * dpr * 0.55; F.push({ k: 2, x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: p.r * 1.7, c: PAL[(Math.random() * PAL.length) | 0], age: 0, life: 1.8 + Math.random() * 1.5, g: 0.05, d: 0.982, star: Math.random() < 0.35 }); }
      for (let i = 0; i < 240; i++) F.push({ k: 3, x: Math.random() * W, y: -Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 3 * dpr, vy: (1.5 + Math.random() * 4) * dpr, w: (4 + Math.random() * 6) * dpr, h: (7 + Math.random() * 9) * dpr, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, c: PAL[(Math.random() * PAL.length) | 0], age: 0, life: 4 + Math.random() * 2 });
      P.length = 0;
    }
    if (exploded && wi < works.length && t >= works[wi]) { wi++; burst(W * (0.15 + Math.random() * 0.7), H * (0.14 + Math.random() * 0.34), 90, 12, Math.random() * 360); kick(10); }   // 불꽃놀이
    for (let i = rings.length - 1; i >= 0; i--) { const rg = rings[i]; rg.r += rg.sp; rg.a = 1 - rg.r / rg.max; if (rg.a <= 0) { rings.splice(i, 1); continue; } ctx.strokeStyle = `rgba(${rg.c},${rg.a * 0.85})`; ctx.lineWidth = rg.w * rg.a + 1; ctx.beginPath(); ctx.arc(CX, CY, rg.r, 0, 6.283); ctx.stroke(); }
    for (let i = F.length - 1; i >= 0; i--) {
      const f = F[i]; f.age += dt; if (f.age > f.life || f.y > H + 40 * dpr) { F.splice(i, 1); continue; }
      const a = 1 - f.age / f.life;
      if (f.k === 2) { f.vx *= Math.pow(f.d, k); f.vy = f.vy * Math.pow(f.d, k) + f.g * dpr * k; f.x += f.vx * k; f.y += f.vy * k; ctx.globalAlpha = a; ctx.fillStyle = f.c; if (f.star) spark(f.x, f.y, f.r * 2); else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); } }
      else { f.vy += 0.02 * dpr * k; f.x += f.vx * k + Math.sin(f.age * 3 + f.rot) * 0.8 * dpr; f.y += f.vy * k; f.rot += f.vr * k; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h * Math.abs(Math.cos(f.rot * 2)) + 1); ctx.restore(); }
    }
    ctx.globalAlpha = 1;
    if (shake > 0.4) { stage.style.transform = `translate(${(Math.random() - 0.5) * shake}px,${(Math.random() - 0.5) * shake}px)`; shake *= Math.pow(0.9, k); } else if (stage.style.transform) stage.style.transform = "";
    if (t < TEND) requestAnimationFrame(frame); else end();
  }
  requestAnimationFrame(frame);
}

export async function initChatbot() {
  if (/(admin|login)\.html$/.test(location.pathname) || document.querySelector(".dhc-fab")) return;
  const getSite = async () => { if (window.DH && window.DH.site) return window.DH.site; const m = await import("./app.js"); return m.getSite(); };
  const st = document.createElement("style"); st.textContent = CSS; document.head.append(st);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const icon = (cls, svg, label, tag = "button") => { const e = el(tag, cls); e.innerHTML = svg; if (tag === "button") e.type = "button"; if (label) e.setAttribute("aria-label", label); return e; };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileQ = matchMedia("(max-width:520px)"), coarse = matchMedia("(pointer: coarse)").matches, vv = window.visualViewport;

  const fab = icon("dhc-fab", ICON.chat, "문의 열기"); fab.setAttribute("aria-haspopup", "dialog");
  const panel = el("div", "dhc-panel"); panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", BOT_NAME);
  const ava = icon("dhc-ava", ICON.chat, "", "div"); const ttl = el("div", "dhc-ttl", BOT_NAME);
  const homeBtn = icon("dhc-hb", ICON.home, "처음으로"); const close = icon("dhc-hb", ICON.x, "닫기");
  const head = el("div", "dhc-head"); head.append(ava, ttl, homeBtn, close);
  const body = el("div", "dhc-body"); body.setAttribute("role", "log"); body.setAttribute("aria-live", "polite");
  const form = el("form", "dhc-form"); const input = el("input"); input.placeholder = "질문을 입력하세요"; input.maxLength = 100;
  input.setAttribute("aria-label", "질문 입력"); input.setAttribute("enterkeyhint", "send"); input.setAttribute("autocomplete", "off"); input.setAttribute("autocapitalize", "off"); input.setAttribute("autocorrect", "off"); input.spellcheck = false;
  const send = icon("dhc-send", ICON.send, "보내기"); send.type = "submit"; form.append(input, send);
  panel.append(head, body, form, el("div", "dhc-note", "개인정보는 입력하지 마세요"));
  document.body.append(fab, panel);

  let site = null, gen = 0, busy = false;                         // gen: 창을 닫거나 처음으로 가면 이전 대화를 끊기 위한 번호
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const wait = (ms) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const clearChips = () => body.querySelectorAll(".dhc-chips,.dhc-tiles").forEach((n) => n.remove());

  // ---- 휴대폰: 키보드가 올라오면 보이는 영역에 맞춰 창 크기·위치를 조절 ----
  function fit() {
    if (!panel.classList.contains("open")) return;
    if (!mobileQ.matches) { panel.style.removeProperty("--dhc-top"); panel.style.removeProperty("--dhc-h"); return; }
    const H = vv ? vv.height : innerHeight, T = vv ? vv.offsetTop : 0;
    const kb = innerHeight - H > 120, h = kb ? H - 16 : Math.min(H - 16, 640);
    panel.style.setProperty("--dhc-h", h + "px"); panel.style.setProperty("--dhc-top", T + H - h - 8 + "px");
    scroll();
  }
  if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
  addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 300));
  input.addEventListener("focus", () => { setTimeout(fit, 120); setTimeout(fit, 450); });   // iOS는 키보드가 천천히 올라와요
  send.addEventListener("pointerdown", (e) => e.preventDefault());                        // 보내기를 눌러도 키보드가 내려가지 않게

  function tiles() {
    const g = el("div", "dhc-tiles");
    CHIPS.forEach((t) => { const b = el("button", "dhc-tile"); b.type = "button"; const i = el("i"); i.innerHTML = TILE_ICON[t] || ""; b.append(i, el("span", "", t)); b.onclick = () => ask(t); g.append(b); });
    body.append(g); scroll();
  }
  // 링크와 질문 버튼을 한 줄에 같은 크기로, 최대 3개만 보여줘요
  function actions(links, list) {
    if (list === CHIPS) return tiles();
    const c = el("div", "dhc-chips");
    (links || []).slice(0, 2).forEach(([n, u]) => { const a = el("a", "", n + " →"); a.href = u; if (/^https?:/i.test(u)) { a.target = "_blank"; a.rel = "noopener"; } c.append(a); });
    let ch = [...new Set(list || [GO])]; const room = Math.max(0, 3 - c.children.length);
    ch.slice(0, room).forEach((t) => { const b = el("button", "", t); b.type = "button"; b.onclick = () => ask(t); c.append(b); });
    if (c.children.length) { body.append(c); scroll(); }
  }
  async function botSay(text, g) {                                 // 글자가 차오르듯 말하기
    const m = el("div", "dhc-msg bot"); body.append(m);
    if (still) { m.textContent = text; scroll(); return; }
    const step = Math.max(1, Math.ceil(text.length / 60));
    for (let i = step; i <= text.length + step - 1; i += step) { if (g !== gen) return; m.textContent = text.slice(0, i); scroll(); await wait(18); }
  }
  async function ask(q) {
    if (busy) return; busy = true; const g = gen;
    clearChips();
    body.append(el("div", "dhc-msg me", q)); scroll();
    const typing = el("div", "dhc-msg bot dhc-typing"); typing.innerHTML = "<i></i><i></i><i></i>"; body.append(typing); scroll();
    try {
      try { site = site || await getSite(); } catch (e) { site = site || (window.DH && window.DH.CONTENT) || {}; }
      let r; try { r = reply(q, site); } catch (e) { console.warn("chatbot", e); r = { text: "잠시 문제가 생겼어요. 다시 한 번 물어봐 주세요.", chips: [GO] }; }
      if (r.closeNow) { shut(); return; }                          // 무례한 말에는 바로 종료
      await wait(380 + Math.random() * 380);
      typing.remove(); if (g !== gen) return;
      if (r.effect === "smartdust") smartdust();
      await botSay(r.text, g); if (g !== gen) return;
      if (r.close) { await wait(900); if (g === gen) shut(); return; }
      if (r.verse) {
        const v = el("div", "dhc-verse"); v.append(el("p", "", r.verse.text));
        const sm = el("small", "", r.verse.ref); sm.append(el("span", "", r.verse.theme === "이번 주 말씀" ? "이번 주 말씀" : "개역개정")); v.append(sm);
        body.append(v); scroll(); await wait(250); if (g !== gen) return;
      }
      actions(r.links, r.chips);
    } finally { if (g === gen) busy = false; }
  }
  async function greet() {                                         // 처음 상태(인사 + 8개 카드)로 시작
    const g = gen; busy = true;
    await botSay(pick("hi", ["안녕하세요. 무엇이 궁금하신가요?", "반가워요. 궁금한 걸 골라 보세요.", "어서 오세요. 무엇을 도와드릴까요?"]), g);
    if (g !== gen) return; tiles(); busy = false;
  }
  const open = () => {
    panel.classList.add("open"); document.body.classList.add("dhc-open"); fab.classList.add("hide");
    if (mobileQ.matches) document.documentElement.classList.add("dhc-lock");
    fit(); const g0 = gen; setTimeout(() => { if (g0 === gen) greet(); }, 220); if (!coarse) setTimeout(() => input.focus(), 360);   // 휴대폰은 키보드가 바로 올라오지 않게
  };
  function shut() {
    gen++; busy = false; panel.classList.remove("open"); document.body.classList.remove("dhc-open"); document.documentElement.classList.remove("dhc-lock");
    quiz = null; fab.classList.remove("hide"); input.blur(); fab.focus({ preventScroll: true });
    setTimeout(() => { if (!panel.classList.contains("open")) { body.replaceChildren(); input.value = ""; } }, 420);       // 닫으면 대화 초기화
  }
  function home() { quiz = null; gen++; busy = false; body.replaceChildren(); input.value = ""; greet(); }                          // 처음으로
  fab.onclick = open; close.onclick = shut; homeBtn.onclick = home;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open") && !document.querySelector(".dhc-fx")) shut(); });
  form.onsubmit = (e) => { e.preventDefault(); const q = input.value.trim(); if (q && !busy) { input.value = ""; ask(q); } };
}
