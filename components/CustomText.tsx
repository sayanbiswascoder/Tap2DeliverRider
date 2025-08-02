import React from 'react';
import { StyleProp, StyleSheet, Text, TextStyle } from 'react-native';

// Helper function to normalize style prop (handles single style object or array of styles)
const getStyleValue = (style: StyleProp<TextStyle>, key: keyof TextStyle) => {
  if (!style) return undefined;
  if (Array.isArray(style)) {
    const flattened = StyleSheet.flatten(style);
    return (flattened as TextStyle)[key];
  }
  return (style as TextStyle)[key];
};

export default function CustomText({ style, ...props }: Text['props']) {
  // Extract fontWeight and fontStyle from the style prop
  const fontWeight = getStyleValue(style, 'fontWeight');
  const fontStyle = getStyleValue(style, 'fontStyle');

  // Map fontWeight and fontStyle to the correct fontFamily
  let fontFamily = 'Lexend-Regular'; // Default
  if (fontWeight === 'bold' && fontStyle === 'italic') {
    fontFamily = 'Lexend-BoldItalic';
  } else if (fontWeight === 'bold') {
    fontFamily = 'Lexend-Bold';
  } else if (fontStyle === 'italic') {
    fontFamily = 'Lexend-Italic';
  }

  // Merge the fontFamily with the provided style, ensuring fontWeight/fontStyle don't override
  const mergedStyle = StyleSheet.flatten([
    { fontFamily },
    style,
    // Explicitly unset fontWeight/fontStyle to avoid conflicts (React Native may try to apply them to the fontFamily)
    fontWeight ? { fontWeight: undefined } : {},
    fontStyle ? { fontStyle: undefined } : {},
  ]);

  return <Text {...props} style={mergedStyle} />;
}