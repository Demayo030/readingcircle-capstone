import { showDialog } from './Dialog';

/** 간단한 안내. 첫 줄은 제목, 나머지는 설명으로 공통 팝업(이미지 등록 팝업 모양)에 띄운다 */
export function notify(message: string) {
  const [first, ...rest] = message.split('\n');
  const title = rest.length ? first : '안내';
  const body = rest.length ? rest.join('\n') : first;
  showDialog({ title, message: body, actions: [{ label: '확인', tone: 'primary' }] });
}

/** 확인/취소를 묻는 공통 팝업. 확인을 누르면 onConfirm */
export function confirmAsk(
  title: string,
  message: string,
  confirmLabel: string,
  onConfirm: () => void,
  tone: 'primary' | 'danger' = 'primary',
) {
  showDialog({
    title,
    message,
    actions: [
      { label: confirmLabel, onPress: onConfirm, tone },
      { label: '취소', tone: 'cancel' },
    ],
  });
}
