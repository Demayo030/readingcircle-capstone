import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

/** 사진 고르기 (갤러리연동 104:9861 → 기기 갤러리/웹 파일 선택) */
export async function pickProfilePhoto(): Promise<string | undefined> {
  if (Platform.OS !== 'web') {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return undefined;
  }
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.4,
    // 웹에서는 data URI로 받아 기기 저장소(localStorage)에 그대로 남긴다
    base64: Platform.OS === 'web',
  });
  if (res.canceled || !res.assets[0]) return undefined;
  const a = res.assets[0];
  return Platform.OS === 'web' && a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
}
