import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { Theme } from '@/constants/Theme';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  disabled?: boolean;
  activeOpacity?: number;
}

/**
 * Reusable Button Component
 * Provides consistent styling for primary, secondary, and destructive actions
 */
export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  style,
  textStyle,
  disabled = false,
  activeOpacity = 0.8,
}) => {
  const buttonStyles = [styles.button];
  const textStyles = [styles.text];

  switch (variant) {
    case 'primary':
      buttonStyles.push(styles.primaryButton);
      textStyles.push(styles.primaryText);
      break;
    case 'secondary':
      buttonStyles.push(styles.secondaryButton);
      textStyles.push(styles.secondaryText);
      break;
    case 'destructive':
      buttonStyles.push(styles.destructiveButton);
      textStyles.push(styles.destructiveText);
      break;
  }

  if (disabled) {
    buttonStyles.push(styles.disabled);
  }

  return (
    <TouchableOpacity
      style={[...buttonStyles, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={activeOpacity}
    >
      <Text style={[...textStyles, textStyle]}>{title}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: Theme.spacing.lg,
    borderRadius: Theme.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.semibold,
  },
  
  // Primary variant (green)
  primaryButton: {
    backgroundColor: Theme.colors.primary,
  },
  primaryText: {
    color: '#000000',
  },
  
  // Secondary variant (purple)
  secondaryButton: {
    backgroundColor: Theme.colors.purple,
  },
  secondaryText: {
    color: Theme.colors.textPrimary,
  },
  
  // Destructive variant (red)
  destructiveButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 59, 48, 0.3)',
  },
  destructiveText: {
    color: Theme.colors.danger,
    fontWeight: Theme.fontWeight.medium,
  },
  
  disabled: {
    opacity: 0.5,
  },
});
