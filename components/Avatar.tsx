import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Theme } from '@/constants/Theme';

interface AvatarProps {
  variant: 'runner' | 'user';
  size?: number;
  style?: ViewStyle;
}

/**
 * Unified Avatar Component
 * Consolidates RunnerAvatar and UserAvatar implementations
 */
export const Avatar: React.FC<AvatarProps> = ({ variant, size = 80, style }) => {
  const containerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: variant === 'user' ? size / 2 : size,
  };

  if (variant === 'runner') {
    return (
      <View style={[styles.runnerContainer, containerStyle, style]}>
        <Text style={[styles.runnerEmoji, { fontSize: size * 0.5 }]}>🏃</Text>
      </View>
    );
  }

  // User variant
  return (
    <View style={[styles.userContainer, containerStyle, style]}>
      <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
        <Path
          d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
          fill="rgba(255,255,255,0.5)"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  runnerContainer: {
    backgroundColor: Theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...Theme.shadows.primary,
  },
  runnerEmoji: {
    fontSize: 40,
  },
  userContainer: {
    backgroundColor: 'rgba(173, 255, 47, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
