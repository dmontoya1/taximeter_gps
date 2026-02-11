import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { colors, spacing } from '../styles/theme';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  highlight?: boolean;
  style?: ViewStyle;
}

export function StatCard({
  label,
  value,
  unit = '',
  highlight = false,
  style,
}: StatCardProps) {
  return (
    <View style={[styles.card, highlight && styles.cardHighlight, style]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, highlight && styles.valueHighlight]}>
        {value}
        {unit && <Text style={styles.unit}> {unit}</Text>}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 120,
    alignItems: 'center',
  },
  cardHighlight: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceLight,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  value: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  valueHighlight: {
    color: colors.primary,
    fontSize: 32,
  },
  unit: {
    color: colors.textMuted,
    fontSize: 16,
    fontWeight: '500',
  },
});
