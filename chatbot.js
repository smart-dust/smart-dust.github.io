// ============================================================
// 챗봇 답변 파일 — 여기만 고치면 돼요.
// 화면(오른쪽 아래 둥근 버튼과 대화창)은 이미 만들어져 있고,
// 이 파일에 적은 답변대로 대답해요. (AI가 아니라 직접 정한 답변이에요)
//
// ● 가장 쉬운 방법: 아래 answers 에 { keys: [...], reply: "..." } 를 계속 추가하세요.
//     keys  : 질문에 이 낱말이 들어 있으면 반응해요. (여러 개 맞을수록 우선)
//     reply : 대답 (엔터는 \n, 주소(https://...)는 자동으로 링크가 돼요)
//             글자 대신 함수로 쓰면 홈페이지 정보를 쓸 수 있어요 → (c) => c.site.phone
// ● 직접 코드를 짜고 싶다면 아래 respond 의 주석을 풀어서 쓰세요.
// ● 챗봇을 끄려면 enabled 를 false 로 바꾸세요.
// ============================================================
export const enabled = true;
export const botName = "청소년부 도우미";
export const greeting = "안녕하세요! 대전대흥교회 청소년부예요. 궁금한 걸 눌러 보거나 직접 물어보세요.";
export const suggestions = ["예배 시간", "오시는 길", "문의 전화", "처음 가도 되나요?"];
export const fallback = "잘 모르겠어요. 청소년부 문의 전화로 연락해 주세요.";

const firstLine = (t) => String(t || "").split("\n")[0].split("|").map((s) => s.trim());

export const answers = [
  {
    keys: ["예배", "시간", "언제", "몇시"],
    reply: (c) => "예배 시간이에요.\n" + String(c.site.worship || "").split("\n").map((l) => "· " + l.split("|").map((s) => s.trim()).filter(Boolean).join(" / ")).join("\n"),
  },
  {
    keys: ["위치", "오시는", "어디", "주소", "찾아", "지도"],
    reply: (c) => `주소는 ${c.site.address} 이에요.\n자세한 지도는 교회소개 페이지의 '오시는 길'에서 볼 수 있어요.\nhttps://smart-dust.github.io/about.html#location`,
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

// 직접 코드를 짜서 대답하고 싶을 때 (주석을 풀어서 쓰세요).
// 값을 돌려주면 그 대답을 쓰고, 아무것도 돌려주지 않으면 위의 answers 로 넘어가요.
// export async function respond(text, ctx) {
//   if (text.includes("안녕")) return "안녕하세요!";
//   if (text.includes("최근 공지")) {
//     const list = await ctx.getPosts("notice");
//     return list.length ? "최근 공지: " + list[0].title : "아직 공지가 없어요.";
//   }
// }
