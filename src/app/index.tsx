import { Redirect } from 'expo-router';

/**
 * 배포 링크로 처음 들어오면 항상 로그인 화면부터 보여준다
 * (이전에 로그인한 기록이 있어도 바로 홈으로 넘기지 않는다).
 */
export default function Index() {
  return <Redirect href="/login" />;
}
