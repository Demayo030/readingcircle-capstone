import { router } from 'expo-router';

import { nameIn } from '@/data/clubStore';
import type { Circle } from '@/data/types';
import { LetterPopup } from './ReportView';

/**
 * 서클 초대 팝업: 리포트 도착 팝업과 같은 봉투 팝업 틀 (오른쪽 위 X, 서클 표지가 꽂힌 봉투, 문구, 버튼).
 * 참여하기 → 펜 색 · 도서 고르기 (/join/[circleId])
 */
export function InvitePopup({ circle, onClose }: { circle: Circle; onClose: () => void }) {
  const host = circle.adminId ? nameIn(circle.adminId, circle.id) : '';
  return (
    <LetterPopup
      circle={circle}
      text={`${host}님으로부터 서클 초대장을 받았어요!\n‘${circle.name}' 서클 교환독서를 시작할까요?`}
      button="참여하기"
      zIndex={900}
      onConfirm={() => {
        onClose();
        router.push(`/join/${circle.id}`);
      }}
      onClose={onClose}
    />
  );
}
