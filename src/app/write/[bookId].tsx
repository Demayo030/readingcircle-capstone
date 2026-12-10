import * as ImagePicker from 'expo-image-picker';

import { KeyboardScrollView } from '@/components/KeyboardScrollView';
import { editPhoto } from '@/components/PhotoEditor';
import { showToast } from '@/components/Toast';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  type TextInputProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookPage } from '@/components/BookPage';
import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { CloseRow, DialogBackdrop, DialogCard, DialogItem } from '@/components/Dialog';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { PostPhoto } from '@/components/PostParts';
import { EMOTIONS, FaceSticker } from '@/components/Sticker';
import { TopBar, TopBarAction } from '@/components/TopBar';
import { Txt, TxtInput } from '@/components/Txt';
import { imageSource } from '@/data/assets';
import { linkLabel, normalizeUrl } from '@/data/links';
import { penOfBook } from '@/data/clubStore';
import { bookById } from '@/data/seed';
import { useMe, useStore } from '@/data/store';
import type { Emotion, ImageRef, PostType, StickerPlacement } from '@/data/types';
import { colors, fonts, radius } from '@/theme/tokens';

/** 게시물 제목 최대 글자 수 */
const TITLE_MAX = 20;

type Step = 'form' | 'emotion' | 'options' | 'place';

const noOutline = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null;

const HEADINGS: Record<PostType, string> = { comment: '댓글 작성', question: '질문 작성', vote: '투표 작성', link: '링크 작성' };

/**
 * 댓글 작성
 * - 댓글: 작성 → 감정 선택 → 배치 (1:4420→1:4504→1:6408)
 * - 질문: 작성 → 배치 (1:5325→1:5237→1:6275)
 * - 투표: 작성 → 항목 → 배치 (1:5047→1:4744→1:6005)
 * - 링크: 작성(링크 입력, 이미지는 선택) → 배치 (1:7006→1:5145→1:6140)
 */
export default function WriteScreen() {
  const params = useLocalSearchParams<{ bookId: string; type?: string; page?: string }>();
  const type: PostType = (['comment', 'question', 'vote', 'link'] as const).find((t) => t === params.type) ?? 'comment';
  const book = bookById(params.bookId);
  const me = useMe();
  const { data, addPost } = useStore();
  const s = useScale();
  const insets = useSafeAreaInsets();

  const [step, setStep] = useState<Step>('form');
  const [page, setPage] = useState(params.page ?? '');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<ImageRef | undefined>();
  const [commentImage, setCommentImage] = useState<ImageRef | undefined>();
  /** 이미지 등록 팝업을 어느 이미지(본문/댓글)에 쓰는지. null이면 닫힘 */
  const [sheetFor, setSheetFor] = useState<'body' | 'comment' | null>(null);
  const [emotion, setEmotion] = useState<Emotion | null>(null);
  const [options, setOptions] = useState(['', '']);
  const [linkUrl, setLinkUrl] = useState('');
  const [bodyHeight, setBodyHeight] = useState(160);
  const [bodyFocused, setBodyFocused] = useState(false);
  const formScroll = useRef<ScrollViewInstance>(null);
  // 기본은 수평(0°). 배치 화면에서 꼭짓점을 돌려 각도를 바꾼다.
  const [placement, setPlacement] = useState<StickerPlacement>({ x: 0.5, y: 0.5, rotate: 0 });
  const [area, setArea] = useState({ w: 0, h: 0 });

  const pageNo = Number(page);
  // 책의 총 쪽수는 모르므로 1쪽 이상이면 받는다
  const pageValid = Number.isInteger(pageNo) && pageNo >= 1 && pageNo <= 9999;
  // 책 속 문장 사진은 모든 게시물(댓글·질문·투표·링크)에 필수
  const imageRequired = true;
  const normalizedLink = type === 'link' ? normalizeUrl(linkUrl) : null;
  const formValid =
    pageValid &&
    title.trim().length > 0 &&
    body.trim().length > 0 &&
    (!imageRequired || !!image) &&
    (type !== 'link' || !!normalizedLink);
  const optionsValid = options.filter((o) => o.trim()).length >= 2;

  const pagePosts = useMemo(
    () => data.posts.filter((p) => p.bookId === book?.id && p.page === pageNo),
    [data.posts, book?.id, pageNo],
  );

  if (!book || !me) {
    return (
      <Paper>
        <TopBar />
        <Txt style={{ padding: 16 }}>작성할 수 없어요.</Txt>
      </Paper>
    );
  }

  const heading = HEADINGS[type];
  /** 작성 → (감정/항목) → 배치. 질문·링크는 바로 배치 */
  const middleStep: Step | null = type === 'comment' ? 'emotion' : type === 'vote' ? 'options' : null;
  const myColor = penOfBook(me, book.id);

  /** 사진 고르기. source가 camera면 바로 촬영 */
  const pick = async (source: 'library' | 'camera'): Promise<ImageRef | undefined> => {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      // 앱 기본 편집 대신 우리 편집기(자르기·회전·그리기)를 쓴다
      allowsEditing: false,
      quality: 0.6,
      base64: Platform.OS === 'web',
    };
    if (source === 'camera' && Platform.OS !== 'web') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        notify('카메라 권한이 필요해요. 설정에서 허용해주세요.');
        return undefined;
      }
    }
    const res =
      source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (res.canceled || !res.assets[0]) return undefined;
    const a = res.assets[0];
    const raw = Platform.OS === 'web' && a.base64 ? `data:${a.mimeType ?? 'image/jpeg'};base64,${a.base64}` : a.uri;
    const edited = await editPhoto(raw);
    return edited ? { kind: 'uri', uri: edited } : undefined;
  };

  // 본문 이미지(책 속 문장, 필수)와 댓글 이미지(선택) 모두 같은 '이미지 등록' 팝업 → 앨범 / 촬영
  const pickFromSheet = async (source: 'library' | 'camera') => {
    const target = sheetFor;
    setSheetFor(null);
    const ref = await pick(source);
    if (!ref) return;
    if (target === 'body') setImage(ref);
    else if (target === 'comment') setCommentImage(ref);
  };

  const goNext = () => {
    if (step === 'form') {
      if (!pageValid) {
        notify('페이지 번호를 1 이상의 숫자로 입력해주세요.');
        return;
      }
      if (type === 'link' && !normalizedLink) {
        notify('링크 주소를 확인해주세요. (예: https://youtu.be/...)');
        return;
      }
      setStep(middleStep ?? 'place');
    } else if (step === 'emotion' || step === 'options') {
      setStep('place');
    } else {
      addPost({
        bookId: book.id,
        page: pageNo,
        type,
        title: title.trim(),
        body: body.trim(),
        image,
        commentImage,
        link: type === 'link' && normalizedLink ? { url: normalizedLink, title: linkLabel(normalizedLink) } : undefined,
        emotion: type === 'comment' ? (emotion ?? 'fun') : undefined,
        options:
          type === 'vote'
            ? options
                .map((o) => o.trim())
                .filter(Boolean)
                .map((label, i) => ({ id: `o${i + 1}`, label, voterIds: [] }))
            : undefined,
        sticker: placement,
      });
      router.back();
      showToast('댓글 작성이 완료되었습니다.');
    }
  };

  const goBack = () => {
    if (step === 'place') setStep(middleStep ?? 'form');
    else if (step === 'emotion' || step === 'options') setStep('form');
    else router.back();
  };

  const nextEnabled =
    step === 'form' ? formValid : step === 'emotion' ? emotion !== null : step === 'options' ? optionsValid : true;

  // ── 3단계: 스티커 배치 ──
  if (step === 'place') {
    return (
      <View style={styles.placeScreen}>
        <TopBar
          tone="dark"
          title={heading}
          onBack={goBack}
          right={<TopBarAction label="완료" color={colors.white2} onPress={goNext} />}
        />
        <Txt variant="small" color={colors.white2} style={styles.placeHint}>
          원하는 위치에 댓글을 배치해주세요.{'\n'}꼭짓점을 잡고 돌리면 각도를 바꿀 수 있어요.
        </Txt>
        <View
          style={[styles.placeArea, { marginBottom: insets.bottom + 40 }]}
          onLayout={(e: LayoutChangeEvent) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        >
          {area.w > 0 && (
            <BookPage
              book={book}
              page={pageNo}
              posts={pagePosts}
              width={area.w - 31 * s}
              height={area.h}
              scale={s}
              dimmed
              draft={{
                type,
                emotion: emotion ?? undefined,
                authorId: me,
                color: myColor,
                placement,
                onMove: setPlacement,
              }}
            />
          )}
        </View>
      </View>
    );
  }

  return (
    <Paper>
      <TopBar title={heading} onBack={goBack} right={<TopBarAction label="다음" enabled={nextEnabled} onPress={goNext} />} />

      {step === 'form' && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <KeyboardScrollView
            ref={formScroll}
            contentContainerStyle={styles.form}
            keyboardShouldPersistTaps="handled"
            // 본문을 쓰는 중에 글이 길어지면 위 항목(페이지·제목·사진)이 자연스럽게 위로 밀려 올라가도록 끝으로 스크롤
            onContentSizeChange={() => {
              if (bodyFocused) formScroll.current?.scrollToEnd({ animated: true });
            }}
          >
            <View style={styles.pageRow}>
              {page !== '' && (
                <Txt variant="body" style={styles.pagePrefix}>
                  P.
                </Txt>
              )}
              <Field
                value={page}
                onChangeText={(t) => setPage(t.replace(/[^0-9]/g, ''))}
                placeholder="페이지 번호를 입력하세요."
                keyboardType="number-pad"
                style={styles.pageInput}
                required={page === ''}
              />
            </View>
            <View style={styles.hr} />
            {/* 제목은 최대 20자: 게시물 화면에서 두 줄 안에 여유 있게 들어가는 길이 */}
            <View style={styles.titleLine}>
              <View style={{ flex: 1 }}>
                <Field
                  value={title}
                  onChangeText={(t) => setTitle(t.slice(0, TITLE_MAX))}
                  maxLength={TITLE_MAX}
                  placeholder="제목을 입력하세요."
                  style={styles.titleInput}
                  required={title === ''}
                />
              </View>
              <Txt variant="caption" color={title.length >= TITLE_MAX ? colors.main : colors.gray}>
                {`${title.length}/${TITLE_MAX}`}
              </Txt>
            </View>

            {image ? (
              <View style={{ marginTop: 18 }}>
                {/* 올린(자른) 사진 비율 그대로, 잘리지 않게 */}
                <PostPhoto source={imageSource(image)} height={image.kind === 'asset' ? 104 : 200} />
                <Pressable
                  onPress={() => setImage(undefined)}
                  style={styles.removeImage}
                  hitSlop={8}
                  accessibilityLabel="사진 빼기"
                >
                  <Icon name="close" size={14} color="#000" />
                </Pressable>
              </View>
            ) : (
              <>
                <Pressable
                  onPress={() => setSheetFor('body')}
                  style={styles.upload}
                  accessibilityRole="button"
                  accessibilityLabel="책 속 문장 사진 올리기"
                >
                  <View style={styles.uploadPlus}>
                    <Icon name="plus" size={20} color="#000" strokeWidth={1.6} />
                  </View>
                  <Txt style={styles.uploadText} color={colors.gray}>
                    {'책 속 문장이나 멤버들의 댓글을\n업로드해주세요.'}
                    {imageRequired && (
                      <Txt style={styles.uploadText} color={colors.required}>
                        {' *'}
                      </Txt>
                    )}
                  </Txt>
                </Pressable>
              </>
            )}

            {type === 'link' && (
              <View style={styles.linkField}>
                <Icon name="attachment" size={22} color={colors.gray} />
                <View style={{ flex: 1 }}>
                  <Field
                    value={linkUrl}
                    onChangeText={setLinkUrl}
                    placeholder="링크를 입력해주세요."
                    keyboardType="url"
                    autoCapitalize="none"
                    autoCorrect={false}
                    style={styles.linkInput}
                    required={linkUrl === ''}
                    numberOfLines={1}
                  />
                </View>
              </View>
            )}
            {type === 'link' && linkUrl !== '' && !normalizedLink && (
              <Txt variant="caption" color="#E0393E" style={{ marginTop: 6 }}>
                올바른 링크 주소가 아니에요.
              </Txt>
            )}

            <Field
              value={body}
              onChangeText={setBody}
              placeholder="멤버들과 이야기를 나눠보세요."
              multiline
              scrollEnabled={false}
              onFocus={() => setBodyFocused(true)}
              onBlur={() => setBodyFocused(false)}
              onContentSizeChange={(e) => {
                // 글 높이만큼 늘린다. 같은 값이면 다시 그리지 않아 무한 갱신을 막는다
                const next = Math.max(160, Math.ceil(e.nativeEvent.contentSize.height));
                setBodyHeight((h) => (Math.abs(h - next) < 2 ? h : next));
              }}
              style={[styles.bodyInput, { height: bodyHeight }]}
              required={body === ''}
            />
          </KeyboardScrollView>
          {commentImage && (
            <View style={styles.thumbRow}>
              <View style={{ alignSelf: 'flex-start' }}>
                <Image source={imageSource(commentImage)} style={styles.thumb} />
                <Pressable
                  onPress={() => setCommentImage(undefined)}
                  style={styles.thumbRemove}
                  hitSlop={8}
                  accessibilityLabel="댓글 이미지 빼기"
                >
                  <Icon name="close" size={12} color="#000" />
                </Pressable>
              </View>
            </View>
          )}
          <View style={[styles.toolbar, { paddingBottom: 10 + insets.bottom }]}>
            <Pressable onPress={() => setSheetFor('comment')} hitSlop={8} accessibilityLabel="댓글 이미지 첨부(선택)">
              <Icon name="image" size={28} color={colors.ink} />
            </Pressable>
            <Pressable
              onPress={() => notify('동영상 첨부는 다음 단계에서 지원돼요.')}
              hitSlop={8}
              accessibilityLabel="동영상 첨부"
            >
              <Icon name="video" size={28} color={colors.ink} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}

      {step === 'form' && sheetFor && (
        <DialogBackdrop onDismiss={() => setSheetFor(null)} label="이미지 등록 닫기">
          <DialogCard title="이미지 등록">
            <DialogItem label="앨범에서 사진 선택" onPress={() => pickFromSheet('library')} />
            <DialogItem label="사진 촬영" onPress={() => pickFromSheet('camera')} />
            <CloseRow onPress={() => setSheetFor(null)} />
          </DialogCard>
        </DialogBackdrop>
      )}

      {step === 'emotion' && (
        <View style={styles.emotionWrap}>
          <Txt variant="headerBold" style={styles.emotionTitle}>
            {'해당 댓글을 작성하면서\n느낀 감정을 선택해주세요.'}
          </Txt>
          <View style={styles.emotionRow}>
            {EMOTIONS.map((e) => {
              const active = emotion === e.key;
              const faded = emotion !== null && !active;
              return (
                <Pressable
                  key={e.key}
                  onPress={() => setEmotion(e.key)}
                  style={[styles.emotionItem, faded && { opacity: 0.35 }]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={e.label}
                >
                  <View style={{ transform: [{ scale: active ? 1.12 : 1 }] }}>
                    <FaceSticker color={myColor} emotion={e.key} size={60 * Math.min(s, 1)} />
                  </View>
                  <Txt style={styles.emotionLabel}>{e.label}</Txt>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      {step === 'options' && (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <KeyboardScrollView contentContainerStyle={styles.optionsWrap} keyboardShouldPersistTaps="handled">
            <View style={styles.optionsCard}>
              {options.map((o, i) => (
                <View key={i} style={styles.optionRow}>
                  <TxtInput
                    value={o}
                    onChangeText={(t) => setOptions((prev) => prev.map((p, j) => (j === i ? t : p)))}
                    placeholder={`항목 ${i + 1}`}
                    placeholderTextColor={colors.gray}
                    style={[styles.optionInput, noOutline]}
                  />
                  {options.length > 2 && (
                    <Pressable
                      onPress={() => setOptions((prev) => prev.filter((_, j) => j !== i))}
                      hitSlop={8}
                      style={styles.optionRemove}
                      accessibilityLabel={`항목 ${i + 1} 삭제`}
                    >
                      <Icon name="close" size={16} color={colors.gray} />
                    </Pressable>
                  )}
                </View>
              ))}
              <Pressable
                onPress={() =>
                  options.length < 6 ? setOptions((p) => [...p, '']) : notify('항목은 최대 6개까지 만들 수 있어요.')
                }
                style={styles.addOption}
                accessibilityRole="button"
              >
                <Txt variant="bodyBold" color={colors.white2}>
                  항목 추가하기
                </Txt>
              </Pressable>
            </View>
          </KeyboardScrollView>
        </KeyboardAvoidingView>
      )}
    </Paper>
  );
}

/**
 * 필수 입력칸: 비어 있을 때 placeholder 뒤에 빨간 *.
 * 아직 안 쓴 칸은 회색, 지금 쓰고 있는 칸(포커스)과 다 쓴 칸은 검정.
 */
function Field({ required, style, onFocus, onBlur, ...props }: TextInputProps & { required?: boolean }) {
  const [focused, setFocused] = useState(false);
  const flat = StyleSheet.flatten(style);
  return (
    <View style={styles.fieldWrap}>
      <TxtInput
        {...props}
        placeholder=""
        style={[style, noOutline]}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
      />
      {props.value === '' && (
        <View style={styles.placeholder} pointerEvents="none">
          <Txt style={[{ ...flat, height: undefined }, styles.placeholderText, { color: focused ? colors.black : colors.gray }]}>
            {props.placeholder}
            {required && <Txt style={[{ ...flat, height: undefined }, { color: colors.required }]}>{' *'}</Txt>}
          </Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  form: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
  fieldWrap: { position: 'relative' },
  placeholder: { position: 'absolute', left: 0, right: 0, top: 0 },
  placeholderText: { borderWidth: 0 },
  pageRow: { flexDirection: 'row', alignItems: 'center' },
  // 'P.'와 페이지 숫자를 같은 글자 크기로
  pagePrefix: { marginRight: 4, fontFamily: fonts.medium, fontSize: 14, color: '#000' },
  pageInput: { fontFamily: fonts.medium, fontSize: 14, color: '#000', paddingVertical: 8, minWidth: 260 },
  hr: { height: 0.8, backgroundColor: colors.grayMid, marginTop: 8, marginBottom: 22 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleInput: { fontFamily: fonts.bold, fontSize: 18, color: '#000', paddingVertical: 6 },
  upload: {
    marginTop: 18,
    height: 142,
    borderRadius: radius.photo,
    backgroundColor: '#EAEAEA',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadPlus: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadText: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  preview: { width: '100%', borderRadius: radius.photo },
  removeImage: {
    position: 'absolute',
    top: -9,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.grayMid,
  },
  linkField: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#EAEAEA',
    borderRadius: radius.photo,
    paddingHorizontal: 16,
    minHeight: 52,
  },
  linkInput: { fontFamily: fonts.medium, fontSize: 14, color: '#000', paddingVertical: 14, minWidth: 220 },
  bodyInput: {
    marginTop: 22,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 24,
    color: '#000',
    minHeight: 160,
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  thumbRow: { paddingHorizontal: 16, paddingBottom: 12, paddingTop: 8 },
  thumb: { width: 96, height: 96, borderRadius: 8, backgroundColor: colors.grayLight },
  thumbRemove: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 0.5,
    borderColor: colors.grayMid,
  },
  toolbar: {
    flexDirection: 'row',
    gap: 22,
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: colors.white2,
    borderTopWidth: 0.5,
    borderTopColor: colors.grayMid,
  },
  emotionWrap: { flex: 1, justifyContent: 'center', paddingBottom: 120, paddingHorizontal: 16 },
  emotionTitle: { textAlign: 'center', lineHeight: 30 },
  emotionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 40, paddingHorizontal: 12 },
  emotionItem: { alignItems: 'center', gap: 8 },
  emotionLabel: { fontFamily: fonts.medium, fontSize: 12, color: '#000' },
  optionsWrap: { padding: 16, paddingTop: 30 },
  optionsCard: {
    borderRadius: radius.card,
    borderWidth: 0.5,
    borderColor: 'rgba(63,58,51,0.12)',
    padding: 20,
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  optionRow: { justifyContent: 'center' },
  optionInput: {
    height: 51,
    borderRadius: radius.option,
    backgroundColor: colors.grayLight,
    paddingHorizontal: 15,
    paddingRight: 40,
    fontFamily: fonts.medium,
    fontSize: 14,
    color: '#000',
  },
  optionRemove: { position: 'absolute', right: 14 },
  addOption: {
    height: 51,
    borderRadius: radius.option,
    backgroundColor: colors.main,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeScreen: { flex: 1, backgroundColor: '#000' },
  placeHint: { paddingHorizontal: 16, marginTop: 14, marginBottom: 20 },
  placeArea: { flex: 1, paddingLeft: 16 },
});
