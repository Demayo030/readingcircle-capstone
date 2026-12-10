import { images } from '@/data/assets';
import { fillImage } from '@/components/Paper';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAuth, type GroupPush } from '@/data/authStore';
import { memberById } from '@/data/seed';
import type { MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';
import { CloseRow, DismissLayer, POPUP } from './Dialog';
import { Icon } from './Icon';
import { choosePhoto } from './pickPhoto';
import { Txt } from './Txt';

/** 알림 설정의 세부 항목 */
export const PUSH_ITEMS: { key: keyof GroupPush; label: string }[] = [
  { key: 'pushChat', label: '채팅 알림' },
  { key: 'pushExchange', label: '교환 완료 알림' },
  { key: 'pushComment', label: '댓글' },
  { key: 'pushQuestion', label: '질문' },
  { key: 'pushVote', label: '투표' },
  { key: 'pushLink', label: '링크' },
  { key: 'pushReply', label: '내 댓글에 달린 답글 알림' },
];

/** 새 게시물 알림의 종류 (칩으로 고른다) */
const POST_KEYS = ['pushComment', 'pushQuestion', 'pushVote', 'pushLink'] as const;
const label = (k: keyof GroupPush) => PUSH_ITEMS.find((x) => x.key === k)!.label;

/**
 * 알림 받을 항목: '서클' · '게시판' 묶음. 줄마다 아이콘 + 이름 + 한 줄 설명 + 토글.
 * 새 게시물은 토글 아래 칩(댓글·질문·투표·링크)으로 받을 종류를 고른다.
 * cards: true면 묶음마다 카드를 따로 (알림 설정), false면 한 카드 안에서 작은 제목으로 나눈다 (서클별 설정)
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
  const postOn = POST_KEYS.filter((k) => value[k]).length;
  const item = (
    icon: 'chat-outline' | 'calendar' | 'chat' | 'reply-arrow',
    title: string,
    desc: string,
    on: boolean,
    set: (v: boolean) => void,
    extra?: ReactNode,
  ) => (
    <View key={title} style={pushStyles.item}>
      <View style={pushStyles.itemRow}>
        <View style={pushStyles.iconBox}>
          <Icon name={icon} size={20} color={off ? colors.grayMid : colors.main} strokeWidth={1.9} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="body" color={off ? colors.gray : colors.black}>
            {title}
          </Txt>
          <Txt variant="caption" color={colors.gray} style={{ marginTop: 1 }}>
            {desc}
          </Txt>
        </View>
        <Toggle label={`${name}${title} 알림`} on={!off && on} disabled={off} onChange={set} />
      </View>
      {extra}
    </View>
  );
  const chips = (
    <View style={pushStyles.chips}>
      {POST_KEYS.map((k) => {
        const on = !off && value[k];
        return (
          <Pressable
            key={k}
            onPress={() => onChange({ [k]: !value[k] })}
            disabled={off}
            style={[pushStyles.chip, on && pushStyles.chipOn]}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on, disabled: off }}
            accessibilityLabel={`${name}새 ${label(k)} 알림`}
          >
            {on && <Icon name="check" size={13} color={colors.white2} strokeWidth={2.4} />}
            <Txt variant="small" color={on ? colors.white2 : colors.gray}>
              {label(k)}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
  const groups = [
    {
      title: '서클',
      body: [
        item('chat-outline', '채팅', '서클 채팅방에 새 메시지가 오면', value.pushChat, (v) => onChange({ pushChat: v })),
        item('calendar', '교환 완료', '책 교환이 끝나 다음 차례가 시작되면', value.pushExchange, (v) =>
          onChange({ pushExchange: v }),
        ),
      ],
    },
    {
      title: '게시판',
      body: [
        item(
          'chat',
          '새 게시물',
          '아래에서 고른 종류의 글이 올라오면',
          postOn > 0,
          (v) => onChange(Object.fromEntries(POST_KEYS.map((k) => [k, v])) as Partial<GroupPush>),
          chips,
        ),
        item('reply-arrow', '내 글에 달린 답글', '내가 쓴 글에 답글이 달리면', value.pushReply, (v) =>
          onChange({ pushReply: v }),
        ),
      ],
    },
  ];
  return (
    <>
      {groups.map((g) =>
        cards ? (
          <View key={g.title}>
            <Txt variant="captionBold" color={colors.gray} style={pushStyles.sectionOut}>
              {g.title}
            </Txt>
            <View style={pushStyles.card}>{withLines(g.body)}</View>
          </View>
        ) : (
          <View key={g.title}>
            <View style={pushStyles.line} />
            <Txt variant="captionBold" color={colors.gray} style={pushStyles.sectionIn}>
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
      {i > 0 && <View style={[pushStyles.line, { marginLeft: 46 }]} />}
      {r}
    </View>
  ));
}

export const pushStyles = StyleSheet.create({
  card: {
    marginHorizontal: 15,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  item: { paddingVertical: 13 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: colors.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, marginLeft: 46 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.grayMid,
    backgroundColor: colors.white2,
  },
  chipOn: { backgroundColor: colors.main, borderColor: colors.main },
  line: { height: 1, backgroundColor: colors.grayLight },
  sectionOut: { marginHorizontal: 26, marginTop: 24, marginBottom: 8 },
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
        <View style={styles.row}>
          <Pressable
            onPress={() =>
              choosePhoto({
                title: '프로필 사진 등록',
                onPick: setPhoto,
                extra: [{ label: '기본 이미지로 설정', onPress: () => setPhoto(undefined) }],
              })
            }
            accessibilityRole="button"
            accessibilityLabel="프로필 사진 바꾸기"
            style={[styles.avatar, { backgroundColor: m.color }]}
          >
            <Image source={photo ? { uri: photo } : images.defaultAvatar} style={fillImage} />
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
              <Txt variant="caption" color={name.length >= 5 ? colors.main : colors.gray}>
                {`${name.length}/5`}
              </Txt>
            </View>
            <Txt variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
              이름은 최대 5자까지 쓸 수 있어요.
            </Txt>
          </View>
        </View>
        {/* 닫기(왼쪽) · 완료(오른쪽)를 한 줄에 */}
        <View style={styles.footer}>
          <View style={{ flex: 1 }}>
            <CloseRow onPress={onClose} />
          </View>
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
    flex: 1,
    height: 40,
    backgroundColor: colors.grayLight,
    borderBottomWidth: 1,
    borderBottomColor: colors.black,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 20, color: colors.black, outlineStyle: 'none' } as object,
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 18 },
});
