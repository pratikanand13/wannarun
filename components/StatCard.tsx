import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Theme, StatColors, StatColorVariant } from '@/constants/Theme';

interface StatCardProps {
  icon: string;
  value: string | number;
  label: string;
  variant?: StatColorVariant;
  style?: ViewStyle;
}

/**
 * Reusable StatCard Component
 * Displays a stat with icon, value, and label with color variants
 */
export const StatCard: React.FC<StatCardProps> = ({
  icon,
  value,
  label,
  variant = 'default',
  style,
}) => {
  const colors = StatColors[variant];

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
  },
  icon: {
    fontSize: 24,
    marginBottom: Theme.spacing.sm,
  },
  value: {
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.bold,
    marginBottom: 4,
  },
  label: {
    fontSize: Theme.fontSize.xs,
    color: Theme.colors.textSecondary,
    textAlign: 'center',
  },
});
