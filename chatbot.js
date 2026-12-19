// ============================================================
// 챗봇 연결 파일
//
// ● 챗봇 서비스에서 받은 코드(<script ...> 안의 내용)를 아래 함수 안에 붙여 넣으세요.
//   이 파일은 모든 페이지에서 자동으로 실행돼요.
// ● 챗봇이 주소만 있는 스크립트라면, 관리 페이지 > 연락·링크 > '챗봇 스크립트 주소'에
//   https:// 주소를 넣어도 돼요. (이 경우 이 파일은 비워 두세요)
//
// ● 챗봇이 홈페이지 정보를 답변에 쓰고 싶다면 아래 값을 쓰면 돼요.
//     site.address, site.phone, site.worship(예배 시간), site.faq(자주 묻는 질문) ...
//     await getPosts("notice")   → 공지 목록
//     await getPosts("event")    → 행사 목록
//     session.user / session.nick → 로그인한 사람 정보
//   (모든 페이지에서 window.DH 로도 쓸 수 있어요)
// ============================================================
export default async function initChatbot({ site, session, getPosts, DH }) {
  // 여기에 챗봇 코드를 붙여 넣으세요.
  // 예)
  // const s = document.createElement("script");
  // s.src = "https://챗봇서비스주소/widget.js";
  // s.async = true;
  // document.body.appendChild(s);
}
