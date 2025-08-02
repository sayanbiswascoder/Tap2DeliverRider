import CustomText from '@/components/CustomText';
import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeProvider';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { getMessaging, onMessage } from '@react-native-firebase/messaging';
import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';
import { Tabs, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';

export default function TabLayout() {
  const { theme } = useTheme();
  const messaging = getMessaging()
  const router = useRouter();
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [currentTab, setCurrentTab] = useState('index');

  useEffect(() => {
    const unsubscribe = onMessage(messaging, async (message) => {
      if (currentTab !== 'index') {
        setHasNewMessage(true);
      }
    });

    return () => unsubscribe();
  }, [currentTab, messaging]);

  const handleTabPress = (tabName: string) => {
    setCurrentTab(tabName);
    router.push(tabName as any);
    if (tabName === '/') {
      setHasNewMessage(false);
    }
  };

  const CustomTabBarButton = (props: BottomTabBarButtonProps) => {
    return (
      <PlatformPressable
        {...props}
        onPressIn={(ev) => {
          if (Platform.OS === 'ios') {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          props.onPressIn?.(ev);
        }}
        onPress={() => {
          const route = props.href || '/(tabs)';
          handleTabPress(route);
        }}
      />
    );
  };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[theme].primary,
        headerShown: false,
        tabBarShowLabel: false,
        tabBarButton: (props) => <CustomTabBarButton {...props} />,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
          },
          default: {
            backgroundColor: Colors[theme].background,
            borderWidth: 0,
          },
        }),
        tabBarIconStyle: {
          width: '100%',
        }
      }}>
       
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Ionicons 
                size={28} 
                name={focused ? "home" : "home-outline"} 
                color={color} 
              />
              <CustomText style={{ color: color, fontWeight: focused ? "bold" : 'normal', fontSize: 24 }}>Home</CustomText>
              {hasNewMessage && !focused &&(
                <View style={{
                  position: 'absolute',
                  top: -2,
                  left: 24,
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: Colors[theme].primary,
                }} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Orders',
          tabBarIcon: ({ color, focused }) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <FontAwesome
                size={focused ? 32 : 28} 
                name={ focused ? "user" : "user-o" } 
                color={color}
              />
              <CustomText style={{ color: color, fontWeight: focused ? "bold" : 'normal', fontSize: 24 }}>Orders</CustomText>
            </View>
          ),
        }}
      />
    </Tabs>
  );
}
