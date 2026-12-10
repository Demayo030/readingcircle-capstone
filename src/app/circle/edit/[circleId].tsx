import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useScale } from '@/components/Frame';
import { Icon } from '@/components/Icon';
import { Paper, fillImage } from '@/components/Paper';
import { choosePhoto } from '@/components/pickPhoto';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { circleArt } from '@/data/assets';
import { useClub } from '@/data/clubStore';
import { useCircle } from '@/data/store';
import type { CircleArt } from '@/data/types';
import { colors, fonts } from '@/theme/tokens';

/** 서클 이름 / 커버 설정 (관리자). 새서클만들기_정보입력완료(104:10245)와 같은 화면 */
export default function CircleEdit() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const circle = useCircle(circleId);
  const s = useScale();
  const { editCircle } = useClub();
  const [name, setName] = useState(circle?.name ?? '');
  const [cover, setCover] = useState<{ uri?: string; art?: CircleArt }>(() => ({ uri: circle?.coverUri, art: circle?.coverArt }));
  if (!circle) return null;
  const ok = name.trim().length > 0;

  return (
    <Paper>
      <TopBar
        title="서클 이름 / 커버 설정"
        right={
          <Pressable
            onPress={() => {
              if (!ok) return;
              editCircle(circle.id, { name: name.trim(), coverUri: cover.uri, coverArt: cover.art });
              router.back();
            }}
            disabled={!ok}
            hitSlop={10}
            accessibilityRole="button"
          >
            <Txt variant="headerBold" color={ok ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <View style={{ paddingHorizontal: 16, paddingTop: 40 * s }}>
        <Txt style={styles.h1}>서클 정보를 설정해주세요.</Txt>
        <Pressable
          onPress={() =>
            choosePhoto({
              title: '서클 표지 이미지 등록',
              aspect: [316, 451],
              edit: true,
              onPick: (uri) => setCover({ uri }),
              extra: [{ label: '랜덤 이미지 적용', onPress: () => setCover({ art: cover.art === 'cake' ? 'check' : 'cake' }) }],
            })
          }
          style={[styles.cover, { width: 316 * s, height: 451 * s, marginTop: 40 * s }]}
          accessibilityRole="button"
          accessibilityLabel="서클 표지 바꾸기"
        >
          <Image source={circleArt({ coverUri: cover.uri, coverArt: cover.art })} style={fillImage} />
          <View style={styles.camera}>
            <Icon name="camera" size={30} color={colors.gray} />
          </View>
        </Pressable>
        <View>
          <TextInput
            value={name}
            onChangeText={setName}
            maxLength={10}
            style={styles.name}
            accessibilityLabel="서클 이름 (필수)"
          />
          {!name && (
            <Text
              pointerEvents="none"
              style={[
                styles.name,
                { position: 'absolute', left: 0, right: 0, top: 0, fontFamily: fonts.medium, color: colors.gray },
              ]}
            >
              서클 이름을 입력해주세요.<Text style={{ color: colors.required }}> *</Text>
            </Text>
          )}
        </View>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: fonts.bold, fontSize: 24, lineHeight: 36, color: colors.black },
  cover: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#EBEBEB',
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
    backgroundColor: 'rgba(251,250,250,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 30,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.black,
    outlineStyle: 'none',
  } as object,
});
