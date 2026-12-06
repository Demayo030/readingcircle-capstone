/**
 * 리포트 작성(베스트리더)에서 '게시물 보러가기'로 게시물 화면에 갔다가
 * 오른쪽 위 체크를 눌러 고른 게시물을 리포트 화면으로 넘겨주는 작은 통로.
 */
let pending: string | null = null;

export function setPendingPick(postId: string) {
  pending = postId;
}

/** 한 번 읽으면 비운다 */
export function takePendingPick(): string | null {
  const v = pending;
  pending = null;
  return v;
}
