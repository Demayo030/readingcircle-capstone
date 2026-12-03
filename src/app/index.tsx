import { Redirect } from 'expo-router';

import { useMe } from '@/data/store';

export default function Index() {
  const me = useMe();
  return <Redirect href={me ? '/home' : '/login'} />;
}
