/* eslint-disable react-hooks/exhaustive-deps */
import { Colors } from '@/constants/Colors';
import { useCurrentRider } from '@/context/CurrentRiderProvider';
import { useTheme } from '@/context/ThemeProvider';
import * as Font from 'expo-font';
import { router, SplashScreen } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Animated, Image, View } from 'react-native';

SplashScreen.hideAsync()

const Splash = () => {
    const { theme } = useTheme();
    const { rider } = useCurrentRider();
    const [fontsLoaded, setFontsLoaded] = useState(false);
    const imageWidth = new Animated.Value(188);

    const loadFonts = async () => {
      await Font.loadAsync({
        'Lexend-Regular': require('../assets/fonts/Lexend-Regular.ttf'),
        'Lexend-Bold': require('../assets/fonts/Lexend-Bold.ttf'),
        'Lexend-Italic': require('../assets/fonts/Lexend-Thin.ttf'),
      });
      setFontsLoaded(true);
    };

    useEffect(() => {
      loadFonts();
      // Animate the width with timing
      Animated.timing(imageWidth, {
        toValue: 350,
        duration: 1000,
        useNativeDriver: false,
        delay: 100
      }).start(({ finished }) => {
        if (finished && fontsLoaded) {
          if (rider) {
            router.replace("/(tabs)");
          } else {
            router.replace("/auth");
          }
        }
      });
    }, [fontsLoaded, rider]);

    return (
      <View style={{ height: "100%", width: "100%", justifyContent: "center", alignItems: 'center', backgroundColor: Colors[theme].primary }}>
        <Animated.View 
          style={{ 
            height: 200, 
            width: imageWidth, 
            alignItems: 'flex-end', 
            overflow: 'hidden',
          }}
        >
          <Image
            style={{ position: "absolute", alignSelf: "flex-start" }}
            source={require("../assets/images/logofull.png")}
            width={350}
            height={170}
          />
        </Animated.View>
      </View>
    );
}

export default Splash;
