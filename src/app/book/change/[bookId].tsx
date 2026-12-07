import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView } from 'react-native';

import { BookSearch } from '@/components/BookSearch';
import { notify } from '@/components/notify';
import { Paper } from '@/components/Paper';
import { TopBar } from '@/components/TopBar';
import { Txt } from '@/components/Txt';
import { type BookPick, useClub } from '@/data/clubStore';
import { bookById, books, circleOfBook } from '@/data/seed';
import { colors } from '@/theme/tokens';

/** 도서 변경하기: 1차 교환 전까지 내가 고른 책을 바꿀 수 있다 (도서별 게시판 ≡ 메뉴) */
export default function ChangeBook() {
  const { bookId } = useLocalSearchParams<{ bookId: string }>();
  const book = bookById(bookId);
  const circle = circleOfBook(bookId);
  const { changeBook } = useClub();
  const [pick, setPick] = useState<BookPick | null>(null);
  if (!book || !circle) return null;

  const done = () => {
    if (!pick) return;
    changeBook(book.id, pick);
    notify(`‘${pick.title}’(으)로 바꿨어요.`);
    if (router.canGoBack()) router.back();
    else router.replace(`/circle/${circle.id}`);
  };

  return (
    <Paper>
      <TopBar
        title="도서 변경하기"
        right={
          <Pressable onPress={done} disabled={!pick} hitSlop={10} accessibilityRole="button">
            <Txt variant="headerBold" color={pick ? colors.black : colors.gray}>
              완료
            </Txt>
          </Pressable>
        }
      />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        <Txt variant="title" color={colors.black}>
          바꿀 도서를 골라주세요.
        </Txt>
        <Txt variant="small" color={colors.gray} style={{ marginTop: 6, marginBottom: 18 }}>
          {`지금 도서: ${book.title} · ${book.author}\n1차 교환 전까지만 바꿀 수 있어요.`}
        </Txt>
        <BookSearch value={pick} onChange={setPick} exclude={books.filter((b) => circle.bookIds.includes(b.id))} />
      </ScrollView>
    </Paper>
  );
}
