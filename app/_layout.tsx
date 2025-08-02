import { Colors } from '@/constants/Colors';
import { CurrentRiderProvider } from '@/context/CurrentRiderProvider';
import { ThemeProvider, useTheme } from '@/context/ThemeProvider';
import { getMessaging, onMessage, setBackgroundMessageHandler } from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import { router, Stack } from 'expo-router';
import { ReactElement, useEffect, useRef } from 'react';
import { BackHandler, PermissionsAndroid, Platform, StatusBar, ToastAndroid, View } from 'react-native';
import 'react-native-reanimated';

export default function RootLayout(): ReactElement {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: false,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });

  Notifications.setNotificationChannelAsync('default', {
    name: 'Default Channel',
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: '#FF231F7C',
    sound: 'notification.mp3'
  });
  return (
    <ThemeProvider>
      <CurrentRiderProvider>
        <MainScreen />
      </CurrentRiderProvider>
    </ThemeProvider>
  );
}

function MainScreen() {
  const { theme } = useTheme()
  const lastBackPressed = useRef<number | null>(null);
  const messaging = getMessaging()

  async function requestUserPermission() {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }

  const onMessageReceived = async(message: any) => {
    await Notifications.dismissAllNotificationsAsync();
    
    // Second, call scheduleNotificationAsync()
    await Notifications.scheduleNotificationAsync({
      content: {
        title: message.notification.title,
        body: message.notification.body,
        data: {},
        sound: 'notification.mp3'
      },
      trigger: null,
    });
  }

  useEffect(()=> {
    requestUserPermission()

    if (Platform.OS === "android") {

      const onBackPress = () => {
        // Check if there is a previous page in the navigation stack
        if (router.canGoBack && router.canGoBack()) {
          // Let the router handle the back action
          return false; // allow default back behavior
        }

        const now = Date.now();
        if (lastBackPressed.current && now - lastBackPressed.current < 2000) {
          // Exit the app
          BackHandler.exitApp();
          return true;
        } else {
          lastBackPressed.current = now;
          ToastAndroid.show("Press back again to exit", ToastAndroid.SHORT);
          return true; // prevent default behavior
        }
      };

      const handler = BackHandler.addEventListener("hardwareBackPress", onBackPress);

      return () => {
        handler.remove();
      };
    }
  }, [])

  onMessage(messaging, onMessageReceived);
  setBackgroundMessageHandler(messaging, async (message: object) => {
    return Promise.resolve();
  })

  return (
    <>
      <View style={{ height: StatusBar.currentHeight, backgroundColor: Colors[theme].primary }} />
      <StatusBar barStyle={theme === "dark" ? "dark-content" : "light-content"} translucent={true} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" options={{ animation: "none" }} />
        {/*<Stack.Screen name="(tabs)" options={{ headerShown: false }} /> */}
        <Stack.Screen name="auth" options={{ animation: "none" }} />
        <Stack.Screen name="account" />
        <Stack.Screen name="editProfile" />
        <Stack.Screen name="helpSupport" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}
