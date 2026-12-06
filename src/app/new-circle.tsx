import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/AuthParts';
import { PenPalette } from '@/components/ClubParts';
import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { choosePhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt, coverImages } from '@/data/assets';
import { useAuth } from '@/data/authStore';
import { BOOK_CATALOG, useClub } from '@/data/clubStore';
import { memberById, members } from '@/data/seed';
import { useMe } from '@/data/store';
import type { CircleArt, CoverKey, MemberId } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

type Step = 'members' | 'info' | 'pen' | 'book';
const ORDER: Step[] = ['members', 'info', 'pen', 'book'];
/** 서클 화면의 교환 사이클이 4자리라서 시연에서는 나 + 3명 */
const NEED = 3;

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
  const [pen, setPen] = useState<string | null>(me ? memberById(me).color : null);
  const [bookQuery, setBookQuery] = useState('');
  const [book, setBook] = useState<CoverKey | null>(null);

  if (!me) return null;

  // 초대할 수 있는 사람: 나를 뺀 멤버마다 지금 쓰는 계정 (가입해서 이어받은 계정이 있으면 그 아이디)
  const people = members
    .filter((m) => m.id !== me)
    .map((m) => {
      const acc = [...auth.accounts].reverse().find((a) => a.memberId === m.id && !a.demo) ?? auth.accounts.find((a) => a.memberId === m.id);
      return { id: m.id, name: m.name, loginId: acc?.loginId ?? m.id };
    });
  const q = query.trim().toLowerCase();
  const results = q ? people.filter((p) => p.loginId.toLowerCase().includes(q) || p.name.includes(query.trim())) : people;
  const books = BOOK_CATALOG.filter((b) => !bookQuery.trim() || b.title.includes(bookQuery.trim()) || b.author.includes(bookQuery.trim()));

  const valid = step === 'members' ? picked.length === NEED : step === 'info' ? name.trim().length > 0 : step === 'pen' ? !!pen : !!book;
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
    router.dismissAll();
    router.replace({ pathname: '/home', params: { created: id } });
  };

  const toggle = (id: MemberId) =>
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= NEED ? cur : [...cur, id]));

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
        <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 40 * s, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
          {step === 'members' && (
            <>
              <Txt style={styles.h1}>
                서클 멤버를 초대해주세요.
                <Txt style={styles.h1Sub}>{` (나 포함 ${NEED + 1}명)`}</Txt>
              </Txt>
              <SearchBox value={query} onChange={setQuery} placeholder="아이디를 입력해주세요." />
              {picked.length > 0 && (
                <View style={styles.pickedRow}>
                  {picked.map((id) => (
                    <Pressable key={id} onPress={() => toggle(id)} style={styles.picked} accessibilityRole="button" accessibilityLabel={`${memberById(id).name} 초대 취소`}>
                      <View>
                        <Avatar id={id} size={70} ring={false} />
                        <View style={styles.x}>
                          <Icon name="close" size={14} color={colors.black} />
                        </View>
                      </View>
                      <Txt variant="small" color={colors.ink}>
                        {memberById(id).name}
                      </Txt>
                    </Pressable>
                  ))}
                  <Txt variant="small" color={colors.gray} style={styles.count}>{`${picked.length}/${NEED}`}</Txt>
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
                {results.length === 0 && (
                  <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
                    해당 아이디의 사용자가 없어요.
                  </Txt>
                )}
              </View>
              <Txt variant="caption" color={colors.gray} style={{ marginTop: 18 }}>
                {`시연 버전은 서클 화면의 교환 사이클에 맞춰 나를 포함해 ${NEED + 1}명으로 만들어요.`}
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
                    onPick: (uri) => setCover({ uri }),
                    extra: [{ label: '랜덤 이미지 적용', onPress: () => setCover({ art: Math.random() < 0.5 ? 'check' : 'cake' }) }],
                    onDelete: cover ? () => setCover(null) : undefined,
                  })
                }
                style={[styles.cover, { width: 316 * s, height: 451 * s, marginTop: 58 * s }]}
                accessibilityRole="button"
                accessibilityLabel="서클 표지 설정"
              >
                {cover ? <Image source={circleArt({ coverUri: cover.uri, coverArt: cover.art })} style={StyleSheet.absoluteFill} /> : null}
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
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="서클 이름을 입력해주세요."
                placeholderTextColor={colors.gray}
                maxLength={12}
                style={[styles.name, name ? { fontFamily: fonts.bold, color: colors.black } : null]}
                accessibilityLabel="서클 이름"
              />
            </>
          )}

          {step === 'pen' && (
            <>
              <Txt style={[styles.h1, { lineHeight: 34 }]}>{`‘${name.trim()}' 교환독서를 진행하며\n사용할 나만의 대표 색상을 선택해주세요.`}</Txt>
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
              <SearchBox value={bookQuery} onChange={setBookQuery} placeholder="책 제목이나 지은이를 입력해주세요." />
              <View style={{ marginTop: 10 }}>
                {books.map((b) => {
                  const on = book === b.cover;
                  return (
                    <Pressable
                      key={b.cover}
                      onPress={() => setBook(b.cover)}
                      style={styles.person}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      accessibilityLabel={`${b.title} ${b.author}`}
                    >
                      <Image source={coverImages[b.cover]} style={styles.bookCover} />
                      <View style={{ flex: 1, gap: 3 }}>
                        <Txt variant="bodyBold" color={colors.black}>
                          {b.title}
                        </Txt>
                        <Txt variant="small" color={colors.gray}>
                          {b.author}
                        </Txt>
                        <Txt variant="caption" color={colors.gray}>
                          {b.year}
                        </Txt>
                      </View>
                      <Radio on={on} />
                    </Pressable>
                  );
                })}
                {books.length === 0 && (
                  <Txt variant="body" color={colors.gray} style={{ textAlign: 'center', marginTop: 30 }}>
                    검색 결과가 없어요.
                  </Txt>
                )}
              </View>
              <Txt variant="caption" color={colors.gray} style={{ marginTop: 18 }}>
                내가 1차에 읽을 책이에요. 서버가 없는 시연 버전이라 앱에 표지가 있는 책만 검색돼요.
              </Txt>
            </>
          )}
        </ScrollView>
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
  h1: { fontFamily: fonts.bold, fontSize: 24, color: colors.black },
  h1Sub: { fontFamily: fonts.medium, fontSize: 24, color: colors.black },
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
  searchInput: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink, outlineStyle: 'none' } as object,
  pickedRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 18, marginTop: 26, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: colors.grayMid },
  picked: { alignItems: 'center', gap: 6 },
  x: {
    position: 'absolute',
    right: -4,
    top: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
  count: { marginLeft: 'auto' },
  person: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.grayMid },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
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
  camera: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.white2, alignItems: 'center', justifyContent: 'center' },
  name: { marginTop: 36, textAlign: 'center', fontFamily: fonts.medium, fontSize: 24, color: colors.gray, outlineStyle: 'none' } as object,
  bookCover: { width: 44, height: 64 },
});
