import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

import { showDialog, type DialogAction } from './Dialog';
import { editPhoto } from './PhotoEditor';
import { notify } from './notify';

/**
 * 사진 한 장 고르기 (앨범 또는 카메라).
 * 웹에서는 data URI로 받아 기기 저장소(localStorage)에 그대로 남긴다.
 */
export async function pickPhoto(
  source: 'library' | 'camera',
  aspect: [number, number] = [1, 1],
  /** 고른 뒤 사진 편집기(자르기·회전·그리기)를 연다 */
  edit = false,
): Promise<string | undefined> {
  if (Platform.OS !== 'web') {
    const perm =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      notify(
        source === 'camera'
          ? '카메라 권한이 필요해요. 설정에서 허용해주세요.'
          : '사진 접근 권한이 필요해요. 설정에서 허용해주세요.',
      );
      return undefined;
    }
  }
  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: !edit && Platform.OS !== 'web',
    aspect,
    quality: 0.4,
    base64: Platform.OS === 'web',
  };
  const res =
    source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  if (res.canceled || !res.assets[0]) return undefined;
  const a = res.assets[0];
  const uri = Platform.OS === 'web' && a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
  return edit ? editPhoto(uri) : uri;
}

/**
 * 공통 '이미지 등록' 팝업: 앨범에서 사진 선택 / 사진 촬영 (+ 추가 항목, 삭제)
 * Figma 새서클만들기_이미지선택메뉴(104:10337)와 같은 모양.
 */
export function choosePhoto({
  title,
  onPick,
  onDelete,
  extra = [],
  aspect,
  edit = false,
}: {
  title: string;
  onPick: (uri: string) => void;
  onDelete?: () => void;
  extra?: DialogAction[];
  aspect?: [number, number];
  /** 고른 뒤 사진 편집기를 열지 (서클 표지 등) */
  edit?: boolean;
}) {
  const pick = (source: 'library' | 'camera') => async () => {
    const uri = await pickPhoto(source, aspect, edit);
    if (uri) onPick(uri);
  };
  showDialog({
    title,
    actions: [
      { label: '앨범에서 사진 선택', onPress: pick('library') },
      { label: '사진 촬영', onPress: pick('camera') },
      ...extra,
      ...(onDelete ? [{ label: '삭제', onPress: onDelete, tone: 'danger' as const }] : []),
    ],
  });
}
