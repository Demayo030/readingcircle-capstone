import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DialogHost } from '@/components/Dialog';
import { PhotoEditorHost } from '@/components/PhotoEditor';
import { ToastHost } from '@/components/Toast';
import { ExchangeWatcher } from '@/components/ExchangeWatcher';
import { AppFrame } from '@/components/Frame';
import { AuthProvider, useAuth } from '@/data/authStore';
import { ChatProvider, useChat } from '@/data/chatStore';
import { ClubProvider, useClub } from '@/data/clubStore';
import { ReportProvider } from '@/data/reportStore';
import { StoreProvider, useStore } from '@/data/store';
import { colors, fonts } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    [fonts.light]: require('../../assets/fonts/KoPubWorldDotum-Light.otf'),
    [fonts.medium]: require('../../assets/fonts/KoPubWorldDotum-Medium.otf'),
    [fonts.bold]: require('../../assets/fonts/KoPubWorldDotum-Bold.otf'),
    [fonts.logo]: require('../../assets/fonts/Chonburi-Regular.ttf'),
  });

  if (!loaded && !error) return null;

  return (
    <SafeAreaProvider>
      <StoreProvider>
        <ClubProvider>
          <ReportProvider>
            <AuthProvider>
              <ChatProvider>
                <AppFrame>
                  <StatusBar style="dark" />
                  <Gate />
                  <ExchangeWatcher />
                  <DialogHost />
                  <PhotoEditorHost />
                  <ToastHost />
                </AppFrame>
              </ChatProvider>
            </AuthProvider>
          </ReportProvider>
        </ClubProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Gate() {
  const { ready: storeReady } = useStore();
  const { ready: authReady } = useAuth();
  const { ready: chatReady } = useChat();
  const { ready: clubReady } = useClub();
  const ready = storeReady && authReady && chatReady && clubReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);
  if (!ready) return null;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.paper },
        animation: 'slide_from_right',
      }}
    />
  );
}
