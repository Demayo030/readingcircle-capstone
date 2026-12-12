import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KeyboardScrollView } from '@/components/KeyboardScrollView';
import { Avatar } from '@/components/AuthParts';
import { PenPalette } from '@/components/ClubParts';
import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { Paper, fillImage } from '@/components/Paper';
import { choosePhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { useClub, type BookPick } from '@/data/clubStore';
import { BookSearch } from '@/components/BookSearch';
import { memberById, members } from '@/data/seed';
import { useMe } from '@/data/store';
import type { CircleArt, MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

type Step = 'members' | 'info' | 'pen' | 'book';
const ORDER: Step[] = ['members', 'info', 'pen', 'book'];
/** 서클 화면의 교환 사이클이 4자리라서 시연에서는 나 + 3명 */
/** 나를 빼고 초대할 수 있는 인원 (서클은 3~6명) */
const MIN_INVITE = 2;
const MAX_INVITE = 5;

/**
 * 새 서클 만들기 (104:9974 → 104:10363)
 * 멤버 초대 → 표지·이름 → 내 펜 색 → 내 책 → 홈 ('새 서클이 생성되었습니다.')
 */
export default function NewCircle() {
  const s = useScale();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const { data: auth } = useAuth();
  const { createCircle } = useClub();
  const [step, setStep] = useState<Step>('members');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<MemberId[]>([]);
  const [cover, setCover] = useState<{ uri?: string; art?: CircleArt } | null>(null);
  const [name, setName] = useState('');
  const [pen, setPen] = useState<string | null>(null); // 처음엔 아무 색도 선택되지 않은 상태
  const [book, setBook] = useState<BookPick | null>(null);

  if (!me) return null;

  // 초대할 수 있는 사람: 나를 뺀 멤버마다 지금 쓰는 계정 (가입해서 이어받은 계정이 있으면 그 아이디)
  const people = members
    .filter((m) => m.id !== me)
    .map((m) => {
      const acc =
        [...auth.accounts].reverse().find((a) => a.memberId === m.id && !a.demo) ??
        auth.accounts.find((a) => a.memberId === m.id);
      return { id: m.id, name: m.name, loginId: acc?.loginId ?? m.id };
    });
  const q = query.trim().toLowerCase();
  // 미리 보여주는 친구 목록 없이, 아이디로 검색한 사람만 보여준다
  // 입력한 글자로 시작하는 아이디를 먼저, 그다음 중간에 들어 있는 아이디 (각각 가나다·abc순)
  const results = q
    ? people
        .filter((p) => p.loginId.toLowerCase().includes(q))
        .sort(
          (a, b) =>
            Number(!a.loginId.toLowerCase().startsWith(q)) - Number(!b.loginId.toLowerCase().startsWith(q)) ||
            a.loginId.localeCompare(b.loginId),
        )
    : [];

  const valid =
    step === 'members'
      ? picked.length >= MIN_INVITE && picked.length <= MAX_INVITE
      : step === 'info'
        ? name.trim().length > 0
        : step === 'pen'
          ? !!pen
          : !!book;
  const idx = ORDER.indexOf(step);
  const back = () => (idx === 0 ? router.back() : setStep(ORDER[idx - 1]));
  const next = () => {
    if (!valid) return;
    if (step !== 'book') {
      setStep(ORDER[idx + 1]);
      return;
    }
    const id = createCircle(me, {
      name,
      coverUri: cover?.uri,
      coverArt: cover?.art,
      // 시계방향 자리: 나 → 초대한 순서
      memberIds: [me, ...picked],
      myColor: pen!,
      myBook: book!,
    });
    // 만든 서클의 홈으로 바로 이동 (뒤로 가면 앱 홈)
    router.dismissAll();
    router.replace({ pathname: '/home', params: { created: id } });
    router.push({ pathname: '/circle/[circleId]', params: { circleId: id, created: '1' } });
  };

  const toggle = (id: MemberId) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= MAX_INVITE ? cur : [...cur, id]));

  const right = (
    <Pressable onPress={next} disabled={!valid} hitSlop={10} accessibilityRole="button">
      <Txt variant="headerBold" color={valid ? colors.black : colors.gray}>
        {step === 'book' ? '완료' : '다음'}
      </Txt>
    </Pressable>
  );

  return (
    <Paper>
      <TopBar title={step === 'book' ? '도서 추가하기' : '새 서클 만들기'} onBack={back} right={right} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <KeyboardScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 40 * s, paddingBottom: insets.bottom + 40 }}
          keyboardShouldPersistTaps="handled"
        >
          {step === 'members' && (
            <>
              <Txt style={styles.h1}>
                서클 멤버를 초대해주세요.
                <Txt style={styles.h1Sub}>{' (나 포함 3~6명)'}</Txt>
              </Txt>
              <SearchBox value={query} onChange={setQuery} placeholder="아이디를 입력해주세요." />
              {picked.length > 0 && (
                <View style={styles.pickedRow}>
                  {picked.map((id) => (
                    <Pressable
                      key={id}
                      onPress={() => toggle(id)}
                      style={styles.picked}
                      accessibilityRole="button"
                      accessibilityLabel={`${memberById(id).name} 초대 취소`}
                    >
                      <View>
                        <Avatar id={id} size={56} ring={false} />
                        <View style={styles.x}>
                          <Icon name="close" size={14} color={colors.black} />
                        </View>
                      </View>
                      <Txt variant="small" color={colors.ink}>
                        {memberById(id).name}
                      </Txt>
                    </Pressable>
                  ))}
                  <Txt variant="small" color={colors.gray} style={styles.count}>{`${picked.length}/${MAX_INVITE}`}</Txt>
                </View>
              )}
              <View style={{ marginTop: 10 }}>
                {results.map((p) => {
                  const on = picked.includes(p.id);
                  return (
                    <Pressable
                      key={p.id}
                      onPress={() => toggle(p.id)}
                      style={styles.person}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: on }}
                      accessibilityLabel={`${p.name} ${p.loginId}`}
                    >
                      <Avatar id={p.id} size={56} ring={false} />
                      <View style={{ flex: 1, gap: 3 }}>
                        <Txt variant="body" color={colors.black}>
                          {p.name}
                        </Txt>
                        <Txt variant="small" color={colors.gray}>
                          {p.loginId}
                        </Txt>
                      </View>
                      <Radio on={on} />
                    </Pressable>
                  );
                })}
                {/* 검색어가 있는데 못 찾았을 때만 안내 */}
                {!!q && results.length === 0 && (
                  <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
                    {`‘${query.trim()}’ 아이디를 찾지 못했어요.`}
                  </Txt>
                )}
              </View>
              <Txt variant="caption" color={colors.gray} style={{ marginTop: 18 }}>
                {
                  '나를 포함해 3명부터 6명까지 서클을 만들 수 있어요. 인원에 맞춰 서클 화면의 도서 배치가 삼각형·다이아몬드·오각형·육각형으로 바뀌어요.'
                }
              </Txt>
            </>
          )}

          {step === 'info' && (
            <>
              <Txt style={styles.h1}>서클 정보를 설정해주세요.</Txt>
              <Pressable
                onPress={() =>
                  choosePhoto({
                    title: '서클 표지 이미지 등록',
                    aspect: [316, 451],
                    edit: true,
                    onPick: (uri) => setCover({ uri }),
                    extra: [
                      { label: '랜덤 이미지 적용', onPress: () => setCover({ art: Math.random() < 0.5 ? 'check' : 'cake' }) },
                    ],
                    onDelete: cover ? () => setCover(null) : undefined,
                  })
                }
                style={[styles.cover, { width: 316 * s, height: 451 * s, marginTop: 58 * s }]}
                accessibilityRole="button"
                accessibilityLabel="서클 표지 설정"
              >
                {cover ? <Image source={circleArt({ coverUri: cover.uri, coverArt: cover.art })} style={fillImage} /> : null}
                <View style={[styles.camera, cover && { backgroundColor: 'rgba(251,250,250,0.6)' }]}>
                  <Icon name="camera" size={30} color={colors.gray} />
                </View>
                {!cover && (
                  <Txt variant="caption" color={colors.gray} style={{ textAlign: 'center', marginTop: 10, lineHeight: 17 }}>
                    <Txt variant="captionBold" color={colors.gray}>
                      서클 표지
                    </Txt>
                    {'를 설정하려면 터치하세요.\n(미설정시 임의 표지로 설정됩니다.)'}
                  </Txt>
                )}
              </Pressable>
              <View>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  maxLength={10}
                  style={[styles.name, name ? { fontFamily: fonts.bold, color: colors.black } : null]}
                  accessibilityLabel="서클 이름 (필수)"
                />
                {/* 필수 입력: 안내 문구 끝에 빨간 * */}
                {!name && (
                  <Text pointerEvents="none" style={[styles.name, { position: 'absolute', left: 0, right: 0, top: 0 }]}>
                    서클 이름을 입력해주세요.<Text style={{ color: colors.required }}> *</Text>
                  </Text>
                )}
              </View>
            </>
          )}

          {step === 'pen' && (
            <>
              <Txt
                style={[styles.h1, { lineHeight: 34 }]}
              >{`‘${name.trim()}' 교환독서를 진행하며\n사용할 나만의 대표 색상을 선택해주세요.`}</Txt>
              <View style={{ marginTop: 26 * s }}>
                <PenPalette value={pen} onChange={setPen} s={s} />
              </View>
              <Txt variant="caption" color={colors.gray} style={{ marginTop: 12 }}>
                펜 색은 이 서클 안에서만 쓰여요. 나중에 서클 화면 ⋮ 메뉴에서 바꿀 수 있어요.
              </Txt>
            </>
          )}

          {step === 'book' && (
            <>
              <Txt style={styles.h1}>도서를 추가해주세요.</Txt>
              <BookSearch value={book} onChange={setBook} />
            </>
          )}
        </KeyboardScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <Icon name="search" size={20} color={colors.gray} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.gray}
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.searchInput}
        accessibilityLabel={placeholder}
      />
    </View>
  );
}

function Radio({ on }: { on: boolean }) {
  return (
    <View style={[styles.radio, on && { backgroundColor: colors.main, borderColor: colors.main }]}>
      {on && <Icon name="check" size={16} color={colors.white2} />}
    </View>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.black },
  h1Sub: { fontFamily: fonts.medium, fontSize: 24, lineHeight: 36, color: colors.black },
  search: {
    marginTop: 22,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.grayLight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.black, outlineStyle: 'none' } as object,
  pickedRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 26,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayMid,
  },
  picked: { alignItems: 'center', gap: 6 },
  x: {
    position: 'absolute',
    right: -4,
    top: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  count: { marginLeft: 'auto' },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.grayMid,
  },
  radio: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: {
    alignSelf: 'center',
    backgroundColor: '#EBEBEB',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 4, height: 4 },
    elevation: 4,
  },
  camera: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 36,
    textAlign: 'center',
    fontFamily: fonts.medium,
    fontSize: 24,
    color: colors.gray,
    outlineStyle: 'none',
  } as object,
  bookCover: { width: 44, height: 64 },
});
