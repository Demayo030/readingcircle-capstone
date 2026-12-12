import { avatarSource, DEFAULT_PHOTO } from '@/data/assets';
import { fillImage } from '@/components/Paper';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAuth, type GroupPush } from '@/data/authStore';
import { memberById } from '@/data/seed';
import type { MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { DismissLayer, POPUP } from './Dialog';
import { Icon } from './Icon';
import { choosePhoto } from './pickPhoto';
import { Txt } from './Txt';

/** 알림 설정의 세부 항목 */
export const PUSH_ITEMS: { key: keyof GroupPush; label: string }[] = [
  { key: 'pushChat', label: '채팅 알림' },
  { key: 'pushExchange', label: '교환 완료 알림' },
  // 새 댓글·질문·투표·링크는 한 줄로 묶는다
  { key: 'pushPost', label: '새 게시물 알림' },
  { key: 'pushReply', label: '내 게시물에 달린 답글 알림' },
];

/**
 * 알림 세부 항목을 '서클' · '게시판' 두 묶음으로 보여준다.
 * cards: true면 묶음마다 카드를 따로 (알림 설정), false면 한 카드 안에서 작은 제목으로 나눈다 (그룹별 설정)
 */
export function PushSettings({
  value,
  onChange,
  off,
  cards,
  name = '',
}: {
  value: GroupPush;
  onChange: (patch: Partial<GroupPush>) => void;
  off: boolean;
  cards?: boolean;
  /** 화면 낭독기용 앞말 (서클 이름) */
  name?: string;
}) {
  const textColor = off ? colors.gray : colors.ink;
  const row = (k: keyof GroupPush) => {
    const label = PUSH_ITEMS.find((x) => x.key === k)!.label;
    return (
      <View key={k} style={pushStyles.row}>
        <Txt variant="body" color={textColor} style={{ flex: 1 }}>
          {label}
        </Txt>
        <Toggle label={`${name}${label}`} on={!off && value[k]} disabled={off} onChange={(v) => onChange({ [k]: v })} />
      </View>
    );
  };
  const groups = [
    { title: '서클', body: [row('pushChat'), row('pushExchange')] },
    { title: '게시판', body: [row('pushPost'), row('pushReply')] },
  ];
  return (
    <>
      {groups.map((g) =>
        cards ? (
          <View key={g.title}>
            <Txt variant="caption" color={colors.gray} style={pushStyles.sectionOut}>
              {g.title}
            </Txt>
            <View style={pushStyles.card}>{withLines(g.body)}</View>
          </View>
        ) : (
          <View key={g.title}>
            <View style={pushStyles.line} />
            <Txt variant="caption" color={colors.gray} style={pushStyles.sectionIn}>
              {g.title}
            </Txt>
            {withLines(g.body)}
          </View>
        ),
      )}
    </>
  );
}

function withLines(rows: ReactNode[]) {
  return rows.map((r, i) => (
    <View key={i}>
      {i > 0 && <View style={pushStyles.line} />}
      {r}
    </View>
  ));
}

export const pushStyles = StyleSheet.create({
  card: {
    marginHorizontal: 15,
    paddingHorizontal: 19,
    paddingVertical: 4,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
  },
  row: { height: 50, flexDirection: 'row', alignItems: 'center' },
  line: { height: 1, backgroundColor: colors.grayMid },
  sectionOut: { marginHorizontal: 26, marginTop: 22, marginBottom: 8 },
  sectionIn: { marginTop: 12, marginBottom: 2 },
});

export function Toggle({
  on,
  onChange,
  disabled,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <Pressable
      onPress={() => onChange(!on)}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on, disabled }}
      hitSlop={8}
      style={[styles.track, { backgroundColor: on ? colors.main : colors.grayMid }, disabled && { opacity: 0.5 }]}
    >
      <View style={[styles.knob, on ? { right: 3 } : { left: 3 }]} />
    </Pressable>
  );
}

/**
 * 프로필 바꾸기 팝업 (2:6445): 사진(카메라 아이콘 → 앨범/촬영) + 이름(최대 5자) + 완료.
 * 펜 색은 서클마다 쓰는 값이라 여기서는 바꾸지 않는다 (서클 화면 ⋮ 메뉴).
 */
export function ProfilePopup({ me, onClose }: { me: MemberId; onClose: () => void }) {
  const { profileOf, updateProfile } = useAuth();
  const m = memberById(me);
  const [name, setName] = useState(m.name);
  const [photo, setPhoto] = useState(profileOf(me).photoUri);
  const nameOk = name.trim().length > 0;

  const save = () => {
    if (!nameOk) return;
    updateProfile(me, { name: name.trim(), photoUri: photo });
    onClose();
  };

  return (
    <View style={styles.dim}>
      <DismissLayer onPress={onClose} />
      <View style={styles.card}>
        {/* 오른쪽 위 X로 닫기 (바깥을 눌러도 닫힌다) */}
        <Pressable onPress={onClose} hitSlop={12} style={styles.x} accessibilityRole="button" accessibilityLabel="팝업 닫기">
          <Icon name="close" size={24} color={colors.gray} />
        </Pressable>
        <View style={styles.row}>
          <Pressable
            onPress={() =>
              choosePhoto({
                title: '프로필 사진 등록',
                onPick: setPhoto,
                extra: [{ label: '기본 이미지로 설정', onPress: () => setPhoto(DEFAULT_PHOTO) }],
              })
            }
            accessibilityRole="button"
            accessibilityLabel="프로필 사진 바꾸기"
            style={styles.avatar}
          >
            <Image source={avatarSource(me, photo)} style={fillImage} />
            {/* 서클 표지 설정과 같은 모양: 가운데 반투명 흰 원 + 회색 카메라 */}
            <View style={styles.camOnPhoto}>
              <Icon name="camera" size={20} color={colors.gray} />
            </View>
          </Pressable>
          {/* 입력칸 바로 아래에 글자 수 안내 */}
          <View style={{ flex: 1 }}>
            <View style={styles.inputBox}>
              <TextInput
                value={name}
                onChangeText={(t) => setName(t.slice(0, 5))}
                maxLength={5}
                style={styles.input}
                placeholder="이름"
                placeholderTextColor={colors.gray}
                accessibilityLabel="이름"
                returnKeyType="done"
                onSubmitEditing={save}
              />
              {/* 5자를 다 채우면 글자 수를 남색으로 */}
              <Txt variant="caption" color={name.length >= 5 ? colors.main : colors.gray} style={{ marginLeft: 8 }}>
                {`${name.length}/5`}
              </Txt>
            </View>
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
              이름은 최대 5자까지 쓸 수 있어요.
            </Txt>
          </View>
        </View>
        <View style={styles.footer}>
          <View style={{ flex: 1 }} />
          <Pressable onPress={save} disabled={!nameOk} hitSlop={10} accessibilityRole="button">
            <Txt style={POPUP.button} color={nameOk ? colors.black : colors.grayMid}>
              완료
            </Txt>
          </Pressable>
        </View>
      </View>
    </View>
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
  dim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 500,
    backgroundColor: POPUP.dim,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 398,
    backgroundColor: colors.white2,
    borderRadius: POPUP.radius,
    paddingTop: 46,
    paddingBottom: 8,
    paddingHorizontal: 24,
    ...POPUP.shadow,
  },
  x: { position: 'absolute', top: 16, right: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 22 },
  avatar: { width: 79, height: 79, borderRadius: 40, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  camOnPhoto: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(251,250,250,0.85)',
  },
  inputBox: {
    height: 40,
    backgroundColor: colors.grayLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    width: 0,
    fontFamily: fonts.medium,
    fontSize: 20,
    color: colors.black,
    outlineStyle: 'none',
  } as object,
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingBottom: 14 },
});
