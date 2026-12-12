import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { dateStr, useClub } from '@/data/clubStore';
import { useMe } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

/** 공지 작성/수정하기 (2:7215). 공지는 서클당 하나라서 있으면 수정 */
export default function NoticeEdit() {
  const { circleId } = useLocalSearchParams<{ circleId: string }>();
  const me = useMe();
  const { notices, setNotice } = useClub();
  const cur = notices[circleId];
  const [title, setTitle] = useState(cur?.title ?? '');
  const [body, setBody] = useState(cur?.body ?? '');
  const ok = title.trim().length > 0 && body.trim().length > 0;

  const save = () => {
    if (!ok || !me) return;
    setNotice(circleId, { title: title.trim(), body: body.trim(), updatedAt: dateStr(new Date()), authorId: me });
    router.back();
  };

  return (
    <Paper>
      <TopBar
        title={cur ? '공지 수정' : '공지 작성'}
        right={
          <Pressable onPress={save} disabled={!ok} hitSlop={10} accessibilityRole="button">
            <Txt variant="headerBold" color={ok ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <View style={{ padding: 16, paddingTop: 28 }}>
        <View style={styles.titleRow}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="공지 제목을 입력해주세요"
            placeholderTextColor={colors.gray}
            maxLength={30}
            style={styles.title}
            accessibilityLabel="공지 제목"
          />
          {!title && <Txt style={styles.star}>*</Txt>}
          <Icon name="edit" size={16} color={colors.gray} />
        </View>
        {/* 제목도 고칠 수 있다는 걸 알리도록: 밑줄 + 연필, 그리고 안내 (입력한 글자는 검정) */}
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 6 }}>
          제목을 눌러 바꿀 수 있어요.
        </Txt>
        <View style={styles.box}>
          <TextInput
            value={body}
            onChangeText={setBody}
            placeholder="공지 내용을 작성해주세요"
            placeholderTextColor={colors.gray}
            multiline
            textAlignVertical="top"
            style={styles.body}
            accessibilityLabel="공지 내용"
          />
        </View>
        <Txt variant="caption" color={colors.gray} style={{ marginTop: 10 }}>
          공지는 서클에 하나만 두고, 이후에는 수정해서 써요.
        </Txt>
      </View>
    </Paper>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: colors.gray },
  title: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 20,
    color: colors.black,
    paddingVertical: 6,
    outlineStyle: 'none',
  } as object,
  star: { position: 'absolute', left: 222, fontFamily: fonts.medium, fontSize: 20, color: colors.required },
  box: {
    marginTop: 16,
    height: 221,
    borderRadius: 9,
    backgroundColor: colors.white2,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    elevation: 3,
    paddingHorizontal: 15,
    paddingTop: 13,
  },
  body: { flex: 1, fontFamily: fonts.medium, fontSize: 16, lineHeight: 24, color: colors.black, outlineStyle: 'none' } as object,
});
