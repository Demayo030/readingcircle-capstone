import { Alert, Platform } from 'react-native';

/** 아직 연결되지 않은 기능 안내 등 간단한 메시지 */
export function notify(message: string) {
  if (Platform.OS === 'web') {
    window.alert(message);
  } else {
    Alert.alert('', message);
  }
}

/** 확인/취소를 묻는 대화상자. 확인을 누르면 onConfirm */
export function confirmAsk(title: string, message: string, confirmLabel: string, onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: '취소', style: 'cancel' },
    { text: confirmLabel, onPress: onConfirm },
  ]);
}
