import { Alert, Platform } from 'react-native';

/** 아직 연결되지 않은 기능 안내 등 간단한 메시지 */
export function notify(message: string) {
  if (Platform.OS === 'web') {
    window.alert(message);
  } else {
    Alert.alert('', message);
  }
}
