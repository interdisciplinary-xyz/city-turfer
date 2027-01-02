import { FONT_SIZE, FONT_WEIGHT } from '@cityturfer/brand';
import { router, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { crashReporting } from '@/composition-root';
import { ACCENT, DARK, DISPLAY_CASE, DISPLAY_TRACKING, FONT_FAMILY } from '@/constants/colors';
import { useCardSweep } from '@/contexts/share-photo/ui/use-card-sweep';
import { I18nProvider, useLanguageSetting, useT } from '@/i18n';
import { AppProvider, useApp } from '@/ui-kit/app-context';
import { usePalette } from '@/ui-kit/theme';
import { ToastProvider } from '@/ui-kit/toast-provider';

function Gate() {
  const { auth } = useApp();
  const [language] = useLanguageSetting();
  const t = useT('nav');
  const share = useT('share');
  const goals = useT('goals');
  const common = useT('common');
  const back = common('back');
  const close = common('close');
  const p = usePalette();
  // The saved language is read alongside the session, so the first screen never flashes in the wrong one.
  if (auth.status === 'loading' || !language.ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: DARK.bg }}>
        <ActivityIndicator color={ACCENT} />
      </View>
    );
  }
  const signedIn = auth.status === 'signed-in';
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: p.card },
        // Back button in the text colour: the glow accent fails contrast on the light header (3.3:1).
        headerTintColor: p.text,
        // Own Text: headerTitleStyle is merged over the platform's bold weight, and a brand font plus a
        // fontWeight falls back to the system font on Android.
        headerTitle: ({ children }) => (
          <Text
            accessibilityRole='header'
            numberOfLines={1}
            style={{
              color: p.text,
              fontFamily: FONT_FAMILY.display,
              fontSize: 22,
              lineHeight: 26,
              textTransform: DISPLAY_CASE,
              letterSpacing: DISPLAY_TRACKING,
            }}
          >
            {children}
          </Text>
        ),
        contentStyle: { backgroundColor: p.bg },
      }}
    >
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name='sign-in' />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name='(tabs)' />
        <Stack.Screen
          name='activity/[id]'
          options={{ headerShown: true, title: t('screens.activity'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='history'
          options={{ headerShown: true, title: t('screens.history'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='profile'
          options={{ headerShown: true, title: t('screens.profile'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='achievements'
          options={{ headerShown: true, title: t('screens.achievements'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='account'
          options={{ headerShown: true, title: t('screens.account'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='account-name'
          options={{ headerShown: true, title: t('screens.accountName'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='account-email'
          options={{ headerShown: true, title: t('screens.accountEmail'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='account-password'
          options={{ headerShown: true, title: t('screens.accountPassword'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='link-backup'
          options={{ headerShown: true, title: t('screens.linkBackup'), headerBackTitle: back }}
        />
        <Stack.Screen name='info' options={{ headerShown: true, title: t('screens.info'), headerBackTitle: back }} />
        <Stack.Screen name='city' options={{ headerShown: true, title: t('screens.city'), headerBackTitle: back }} />
        <Stack.Screen
          name='plan-route'
          options={{ headerShown: true, title: t('screens.planRoute'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='districts'
          options={{
            presentation: 'modal',
            headerShown: true,
            title: t('screens.districts'),
            // Close is the one way out (and Android's back button): no back arrow next to it.
            headerBackVisible: false,
            headerRight: () => (
              <Pressable testID='districts-close' onPress={() => router.back()} accessibilityRole='button' hitSlop={12}>
                <Text style={{ color: p.text, fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.bold }}>{close}</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name='goal-history'
          options={{ headerShown: true, title: t('screens.goalHistory'), headerBackTitle: back }}
        />
        <Stack.Screen
          name='goal'
          options={{
            presentation: 'modal',
            headerShown: true,
            title: t('screens.goal'),
            headerBackVisible: false,
            headerRight: () => (
              <Pressable testID='goal-close' onPress={() => router.back()} accessibilityRole='button' hitSlop={12}>
                <Text style={{ color: p.text, fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.bold }}>{close}</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name='goal-freezes'
          options={{
            presentation: 'modal',
            headerShown: true,
            title: goals('freeze.title'),
            headerBackVisible: false,
            headerRight: () => (
              <Pressable
                testID='goal-freezes-close'
                onPress={() => router.back()}
                accessibilityRole='button'
                hitSlop={12}
              >
                <Text style={{ color: p.text, fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.bold }}>{close}</Text>
              </Pressable>
            ),
          }}
        />
        <Stack.Screen
          name='share-photo/[id]'
          options={{
            presentation: 'fullScreenModal',
            headerShown: true,
            title: share('screen.title'),
            headerBackVisible: false,
            headerRight: () => (
              <Pressable
                testID='share-photo-close'
                onPress={() => router.back()}
                accessibilityRole='button'
                hitSlop={12}
              >
                <Text style={{ color: p.text, fontSize: FONT_SIZE.body, fontWeight: FONT_WEIGHT.bold }}>{close}</Text>
              </Pressable>
            ),
          }}
        />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  // Android share cards older than an hour go at launch and on each return to the app.
  useCardSweep();
  // Crash reporting by the Turfer's setting, from the first screen on (sign-in included), not only
  // once a container opens. The background task is defined by now (index.ts imports it first).
  useEffect(() => {
    void crashReporting.ensureStarted();
  }, []);
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ToastProvider reporter={crashReporting.reporter}>
          <AppProvider>
            <StatusBar style='auto' />
            <Gate />
          </AppProvider>
        </ToastProvider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
