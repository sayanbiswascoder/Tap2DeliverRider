import { Colors } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeProvider';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import CustomText from './CustomText';


interface HeaderProps {
  title: string;
}

const Header = ({ title }: HeaderProps) => {
  const { theme } = useTheme();
  return (
    <View style={[styles.header, {backgroundColor: Colors[theme].background}]}>
        <TouchableOpacity onPress={()=> router.back()}>
            <FontAwesome5 name='arrow-left' size={24} color={Colors[theme].text} />
        </TouchableOpacity>
      <CustomText style={[styles.headerText, {color: Colors[theme].text}]}>{title}</CustomText>
    </View>
  )
}

export default Header

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent:'flex-start',
        alignItems: 'center',
        height: 60,
        padding: 10,
        gap: 16,
        elevation: 5,

    },
    headerText: {
        fontSize: 24,
        fontWeight: 'bold'
    }
})
