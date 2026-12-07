import { router } from 'expo-router';
import { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FieldHint, PrimaryButton, UnderlineInput } from '@/components/AuthParts';
import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { images } from '@/data/assets';
import { Paper, fillImage } from '@/components/Paper';
import { choosePhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { useAuth } from '@/data/authStore';
import { colors } from '@/theme/tokens';

const ID_RULE = /^[a-z0-9_]{4,12}$/;

/**
 * 신규사용자_회원가입 (104:9828).
 * Figma에 화면이 비어 있어 로그인 화면의 밑줄 입력칸·남색 버튼으로 구성했다.
 */
export default function Signup() {
  const s = useScale();
  const insets = useSafeAreaInsets();
  const { isLoginIdTaken, signUp, draft } = useAuth();
  const [photo, setPhoto] = useState(draft?.photoUri);
  const [name, setName] = useState(draft?.name ?? '');
  const [id, setId] = useState(draft?.loginId ?? '');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const nameOk = name.trim().length >= 1 && name.trim().length <= 10;
  const idFormat = ID_RULE.test(id.trim());
  const idTaken = idFormat && isLoginIdTaken(id);
  const idOk = idFormat && !idTaken;
  const pwOk = pw.length >= 4;
  const pw2Ok = pwOk && pw === pw2;
  const allOk = nameOk && idOk && pwOk && pw2Ok;

  const touch = (k: string) => setTouched((t) => ({ ...t, [k]: true }));

  const next = () => {
    setTouched({ name: true, id: true, pw: true, pw2: true });
    if (!allOk) return;
    signUp({ loginId: id.trim(), password: pw, name: name.trim(), photoUri: photo });
    router.dismissAll();
    router.replace('/home');
  };

  return (
    <Paper>
      <TopBar title="회원가입" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 28 * s, paddingBottom: insets.bottom + 24, flexGrow: 1 }}
        >
          <Pressable
            onPress={() =>
              choosePhoto({
                title: '프로필 사진 등록',
                onPick: setPhoto,
                extra: [{ label: '기본 이미지로 설정', onPress: () => setPhoto(undefined) }],
              })
            }
            style={styles.photoWrap}
            accessibilityRole="button"
            accessibilityLabel="프로필 사진 고르기"
          >
            <View style={[styles.photo, { width: 96 * s, height: 96 * s, borderRadius: 48 * s }]}>
              <Image source={photo ? { uri: photo } : images.defaultAvatar} style={fillImage} />
            </View>
            <View style={styles.camera}>
              <Icon name="image" size={18} color={colors.ink} strokeWidth={2} />
            </View>
          </Pressable>
          <Txt variant="small" color={colors.gray} style={{ textAlign: 'center', marginTop: 8 }}>
            프로필 사진 (선택)
          </Txt>

          <View style={{ marginTop: 28 * s, gap: 18 * s }}>
            <View>
              <UnderlineInput
                s={s}
                value={name}
                onChangeText={setName}
                onBlur={() => touch('name')}
                placeholder="이름을 입력해주세요."
                maxLength={10}
                error={touched.name && !nameOk}
                accessibilityLabel="이름"
              />
              <FieldHint
                text={touched.name && !nameOk ? '이름은 1~10자로 입력해주세요.' : '서클 멤버에게 보이는 이름이에요.'}
                tone={touched.name && !nameOk ? 'error' : 'gray'}
              />
            </View>
            <View>
              <UnderlineInput
                s={s}
                value={id}
                onChangeText={(t) => setId(t.toLowerCase())}
                onBlur={() => touch('id')}
                placeholder="아이디를 입력해주세요."
                maxLength={12}
                error={touched.id && !idOk}
                accessibilityLabel="아이디"
              />
              <FieldHint
                text={
                  idTaken
                    ? '이미 사용 중인 아이디예요.'
                    : touched.id && !idFormat
                      ? '영문 소문자·숫자·_ 4~12자로 입력해주세요.'
                      : idOk
                        ? '사용할 수 있는 아이디예요.'
                        : '영문 소문자·숫자·_ 4~12자'
                }
                tone={idTaken || (touched.id && !idFormat) ? 'error' : idOk ? 'ok' : 'gray'}
              />
            </View>
            <View>
              <UnderlineInput
                s={s}
                value={pw}
                onChangeText={setPw}
                onBlur={() => touch('pw')}
                placeholder="비밀번호를 입력해주세요."
                secureTextEntry
                error={touched.pw && !pwOk}
                accessibilityLabel="비밀번호"
              />
              <FieldHint
                text={touched.pw && !pwOk ? '4자 이상 입력해주세요.' : '4자 이상'}
                tone={touched.pw && !pwOk ? 'error' : 'gray'}
              />
            </View>
            <View>
              <UnderlineInput
                s={s}
                value={pw2}
                onChangeText={setPw2}
                onBlur={() => touch('pw2')}
                placeholder="비밀번호를 한 번 더 입력해주세요."
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={next}
                error={(touched.pw2 || pw2.length >= pw.length) && pw2.length > 0 && !pw2Ok}
                accessibilityLabel="비밀번호 확인"
              />
              <FieldHint
                text={pw2.length > 0 ? (pw2Ok ? '비밀번호가 일치해요.' : '비밀번호가 서로 달라요.') : undefined}
                tone={pw2Ok ? 'ok' : 'error'}
              />
            </View>
          </View>

          <View style={{ flex: 1, minHeight: 32 }} />
          <PrimaryButton label="가입하기" onPress={next} disabled={!allOk} s={s} />
          <Txt variant="caption" color={colors.gray} style={{ textAlign: 'center', marginTop: 12 }}>
            서버 없이 이 기기에만 저장되는 시연용 계정이에요.
          </Txt>
        </ScrollView>
      </KeyboardAvoidingView>
    </Paper>
  );
}

const styles = StyleSheet.create({
  photoWrap: { alignSelf: 'center' },
  photo: { backgroundColor: colors.grayAvatar, overflow: 'hidden' },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 0 },
    elevation: 2,
  },
});
