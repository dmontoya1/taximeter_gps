import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Settings, Save } from 'lucide-react-native';
import { useTaximeterStore } from '../store/taximeterStore';
import { colors, spacing, typography } from '../styles/theme';

export function SettingsScreen() {
  const navigation = useNavigation();
  const { rates, saveRates } = useTaximeterStore();

  const [basePrice, setBasePrice] = useState(rates.basePrice.toString());
  const [pricePerKm, setPricePerKm] = useState(rates.pricePerKm.toString());
  const [pricePerMin, setPricePerMin] = useState(rates.pricePerMinute.toString());
  const [currency, setCurrency] = useState(rates.currencySymbol);

  useEffect(() => {
    setBasePrice(rates.basePrice.toString());
    setPricePerKm(rates.pricePerKm.toString());
    setPricePerMin(rates.pricePerMinute.toString());
    setCurrency(rates.currencySymbol);
  }, [rates]);

  const handleSave = () => {
    const base = parseFloat(basePrice);
    const km = parseFloat(pricePerKm);
    const min = parseFloat(pricePerMin);

    if (isNaN(base) || base < 0) {
      Alert.alert('Error', 'El precio base debe ser un número válido.');
      return;
    }
    if (isNaN(km) || km < 0) {
      Alert.alert('Error', 'El precio por kilómetro debe ser un número válido.');
      return;
    }
    if (isNaN(min) || min < 0) {
      Alert.alert('Error', 'El precio por minuto debe ser un número válido.');
      return;
    }
    if (!currency.trim()) {
      Alert.alert('Error', 'Ingresa un símbolo de moneda (ej: $, €).');
      return;
    }

    saveRates({
      basePrice: base,
      pricePerKm: km,
      pricePerMinute: min,
      currencySymbol: currency.trim(),
    });
    Alert.alert('Listo', 'Configuración guardada correctamente.');
    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Settings size={28} color={colors.primary} />
          <Text style={styles.title}>Configuración</Text>
          <Text style={styles.subtitle}>Define las tarifas de tu taxímetro</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.inputLabel}>Precio Base (Banderazo)</Text>
          <TextInput
            style={styles.input}
            value={basePrice}
            onChangeText={setBasePrice}
            placeholder="5.00"
            placeholderTextColor={colors.textDim}
            keyboardType="decimal-pad"
          />

          <Text style={styles.inputLabel}>Precio por Kilómetro</Text>
          <TextInput
            style={styles.input}
            value={pricePerKm}
            onChangeText={setPricePerKm}
            placeholder="2.50"
            placeholderTextColor={colors.textDim}
            keyboardType="decimal-pad"
          />

          <Text style={styles.inputLabel}>Precio por Minuto</Text>
          <TextInput
            style={styles.input}
            value={pricePerMin}
            onChangeText={setPricePerMin}
            placeholder="0.50"
            placeholderTextColor={colors.textDim}
            keyboardType="decimal-pad"
          />

          <Text style={styles.inputLabel}>Símbolo de Moneda</Text>
          <TextInput
            style={styles.input}
            value={currency}
            onChangeText={setCurrency}
            placeholder="$"
            placeholderTextColor={colors.textDim}
            maxLength={3}
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Save size={22} color={colors.background} />
          <Text style={styles.saveButtonText}>Guardar Configuración</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  title: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.sm,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  form: {
    marginBottom: spacing.xl,
  },
  inputLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.xs,
    marginTop: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  input: {
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    fontSize: 18,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.lg,
    borderRadius: 12,
    gap: spacing.sm,
  },
  saveButtonText: {
    ...typography.subtitle,
    color: colors.background,
  },
});
