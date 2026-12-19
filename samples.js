// ============================================================
// 예시 글 — 아직 올라온 글이 없을 때만 '예시' 표시와 함께 보여요.
// 진짜 글을 올리면 그 종류의 예시는 자동으로 사라져요.
// 예시를 아예 끄고 싶으면 아래 true 를 false 로 바꾸세요.
// ============================================================
export const SHOW_SAMPLES = true;

function ts(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return { seconds: Math.floor(d.getTime() / 1000) };
}
function ymd(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function samplePosts() {
  return {
    notice: [
      { id: "sample-n1", sample: true, type: "notice", pinned: true, title: "대전대흥교회 청소년부 홈페이지가 열렸어요", content: "예배 안내와 공지, 설교 영상, 사진을 이곳에서 확인할 수 있어요.\n회원가입 후에는 게시판에 글과 댓글을 남길 수 있어요.", createdAt: ts(-1) },
      { id: "sample-n2", sample: true, type: "notice", title: "이번 주 예배 안내", content: "주일 예배는 오전 11시, 금요 모임은 저녁 7시 30분에 시작해요.", createdAt: ts(-3) }
    ],
    event: [
      { id: "sample-e1", sample: true, type: "event", title: "청소년부 연말 감사 예배", content: "한 해를 돌아보며 함께 감사하는 시간이에요.\n(예시 내용입니다)", eventDate: ymd(9), createdAt: ts(-2) },
      { id: "sample-e2", sample: true, type: "event", title: "겨울 수련회", content: "자세한 일정과 신청 방법은 곧 안내해요.\n(예시 내용입니다)", eventDate: ymd(34), createdAt: ts(-4) }
    ],
    sermon: [
      { id: "sample-s1", sample: true, type: "sermon", title: "예시 영상 · 말씀 영상이 이렇게 보여요", url: "https://youtu.be/nD5G_htVfOY", content: "관리 페이지에서 설교 영상을 올리면 이 예시는 사라지고 올린 영상이 나와요.", createdAt: ts(-2) }
    ],
    bulletin: [],
    lesson: []
  };
}
