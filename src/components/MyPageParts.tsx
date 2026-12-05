import { useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAuth } from '@/data/authStore';
import { circles, memberById } from '@/data/seed';
import type { MemberId } from '@/data/types';
import { colors, fonts, penColors } from '@/theme/tokens';
import { Icon } from './Icon';
import { pickProfilePhoto } from './pickPhoto';
import { Txt } from './Txt';

/** 알림 설정(2:6414)의 토글: 55×27, 꺼짐 회색 / 켜짐 연두 */
export function Toggle({ on, onChange, disabled, label }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean; label: string }) {
  return (
    <Pressable
      onPress={() => onChange(!on)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on, disabled }}
      hitSlop={8}
      style={[styles.track, { backgroundColor: on ? '#78E67C' : colors.grayAvatar }, disabled && { opacity: 0.5 }]}
    >
      <View style={[styles.knob, on ? { right: 3 } : { left: 3 }]} />
    </Pressable>
  );
}

/** 펜 색 후보: 기본 4색 + 추가 4색 */
export const PEN_PALETTE = [...Object.values(penColors), '#6E4E9A', '#2C7A86', '#A9821F', '#C2577F'];

/** 같은 서클의 다른 멤버가 쓰는 색 */
export function takenColors(me: MemberId) {
  const ids = new Set<MemberId>();
  for (const c of circles) if (c.memberIds.includes(me)) c.memberIds.forEach((id) => id !== me && ids.add(id));
  return new Set([...ids].map((id) => memberById(id).color.toUpperCase()));
}

/**
 * 프로필 바꾸기 팝업 (2:6445): 사진(카메라 아이콘) + 이름(최대 10자) + 완료.
 * Figma 팝업에 펜 색 고르기 줄을 더했다.
 */
export function ProfilePopup({ me, visible, onClose }: { me: MemberId; visible: boolean; onClose: () => void }) {
  const { profileOf, updateProfile } = useAuth();
  const m = memberById(me);
  const [name, setName] = useState(m.name);
  const [photo, setPhoto] = useState(profileOf(me).photoUri);
  const [color, setColor] = useState(m.color);
  const taken = takenColors(me);
  const nameOk = name.trim().length > 0;

  const save = () => {
    if (!nameOk) return;
    updateProfile(me, { name: name.trim(), photoUri: photo, color });
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.dim}>
        <View style={styles.card}>
          <Pressable onPress={onClose} style={styles.x} hitSlop={12} accessibilityRole="button" accessibilityLabel="닫기">
            <Icon name="close" size={22} color={colors.black} />
          </Pressable>
          <View style={styles.row}>
            <Pressable
              onPress={async () => {
                const uri = await pickProfilePhoto();
                if (uri) setPhoto(uri);
              }}
              accessibilityRole="button"
              accessibilityLabel="프로필 사진 바꾸기"
              style={[styles.avatar, { backgroundColor: color }]}
            >
              {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} /> : null}
              <View style={photo ? styles.camOnPhoto : undefined}>
                <Icon name="image" size={28} color={colors.white} strokeWidth={2} />
              </View>
            </Pressable>
            <View style={styles.inputBox}>
              <TextInput
                value={name}
                onChangeText={(t) => setName(t.slice(0, 10))}
                maxLength={10}
                style={styles.input}
                placeholder="이름"
                placeholderTextColor={colors.gray}
                accessibilityLabel="이름"
                returnKeyType="done"
                onSubmitEditing={save}
              />
              <Txt variant="caption" color={colors.gray}>
                {`${name.length}/10`}
              </Txt>
            </View>
          </View>
          {photo ? (
            <Pressable onPress={() => setPhoto(undefined)} hitSlop={6} style={{ marginLeft: 28, marginTop: 6 }}>
              <Txt variant="caption" color={colors.gray}>
                사진 지우기
              </Txt>
            </Pressable>
          ) : null}

          <Txt variant="smallBold" color={colors.ink} style={{ marginTop: 18, marginLeft: 28 }}>
            펜 색
          </Txt>
          <View style={styles.swatches}>
            {PEN_PALETTE.map((c) => {
              const isTaken = taken.has(c.toUpperCase());
              const on = c.toUpperCase() === color.toUpperCase();
              return (
                <Pressable
                  key={c}
                  disabled={isTaken}
                  onPress={() => setColor(c)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: on, disabled: isTaken }}
                  accessibilityLabel={isTaken ? `${c} 다른 멤버가 사용 중` : c}
                  style={[styles.swatch, { backgroundColor: c, opacity: isTaken ? 0.35 : 1 }, on && { borderColor: colors.ink }]}
                >
                  {on && <Icon name="check" size={16} color={colors.white} />}
                  {isTaken && <View style={styles.slash} />}
                </Pressable>
              );
            })}
          </View>
          <Txt variant="caption" color={colors.gray} style={{ marginLeft: 28, marginTop: 6 }}>
            흐린 색은 같은 서클 멤버가 쓰고 있어요.
          </Txt>

          <Pressable onPress={save} disabled={!nameOk} style={styles.done} hitSlop={10} accessibilityRole="button">
            <Txt variant="body" color={nameOk ? colors.black : colors.grayMid}>
              완료
            </Txt>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  track: { width: 55, height: 27, borderRadius: 14, justifyContent: 'center' },
  knob: {
    position: 'absolute',
    width: 21,
    height: 21,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  dim: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.53)', justifyContent: 'center', paddingHorizontal: 16 },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 398,
    backgroundColor: colors.white2,
    borderRadius: 10,
    paddingTop: 46,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.33,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 0 },
    elevation: 10,
  },
  x: { position: 'absolute', top: 16, right: 20 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 28, gap: 22 },
  avatar: { width: 79, height: 79, borderRadius: 40, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  camOnPhoto: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 20, padding: 4 },
  inputBox: {
    flex: 1,
    height: 40,
    backgroundColor: colors.grayLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 20, color: colors.ink, outlineStyle: 'none' } as object,
  swatches: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 28, marginTop: 10 },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slash: { position: 'absolute', width: 2, height: 34, backgroundColor: colors.white2, transform: [{ rotate: '45deg' }] },
  done: { alignSelf: 'flex-end', marginRight: 22, marginTop: 14 },
});
