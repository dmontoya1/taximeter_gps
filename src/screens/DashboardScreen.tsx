import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  Play,
  Pause,
  Square,
  Settings,
  Navigation,
} from 'lucide-react-native';
import { useTaximeterStore } from '../store/taximeterStore';
import { useTripTracker } from '../hooks/useTripTracker';
import { calculateTripCost } from '../utils/costCalculator';
import { StatCard } from '../components/StatCard';
import { colors, spacing, typography } from '../styles/theme';

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return [h, m, s]
    .map((n) => n.toString().padStart(2, '0'))
    .join(':');
}

export function DashboardScreen() {
  const navigation = useNavigation();
  const { rates, trip, startTrip, pauseTrip, resumeTrip, finishTrip, resetTrip } =
    useTaximeterStore();
  const { error, requestPermission } = useTripTracker();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Actualizar cronómetro y costo cada segundo cuando el viaje está activo
  useEffect(() => {
    if (trip.status === 'idle') {
      setElapsedSeconds(0);
      return;
    }

    const interval = setInterval(() => {
      if (!trip.startTime) return;

      let elapsed: number;
      if (trip.status === 'running') {
        elapsed =
          (Date.now() - trip.startTime) / 1000 - trip.totalPausedDuration;
      } else if (trip.status === 'paused' && trip.pausedTime) {
        // Tiempo transcurrido = momento del pause - inicio - pausas previas
        elapsed =
          (trip.pausedTime - trip.startTime) / 1000 - trip.totalPausedDuration;
      } else {
        return;
      }

      setElapsedSeconds(Math.max(0, elapsed));
    }, 1000);

    return () => clearInterval(interval);
  }, [trip.status, trip.startTime, trip.pausedTime, trip.totalPausedDuration]);

  const elapsedMinutes = elapsedSeconds / 60;
  const cost = calculateTripCost(trip.distanceKm, elapsedMinutes, rates);

  const handleStart = async () => {
    const hasPermission = await requestPermission();
    if (hasPermission) {
      startTrip();
    }
  };

  const handlePause = () => {
    pauseTrip();
  };

  const handleResume = () => {
    resumeTrip();
  };

  const handleFinish = () => {
    Alert.alert(
      'Terminar Viaje',
      `¿Deseas finalizar el viaje?\n\nCosto final: ${rates.currencySymbol}${cost.toFixed(2)}`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Terminar',
          onPress: () => {
            finishTrip();
            resetTrip();
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.appTitle}>OpenTaximeter</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings' as never)}
          style={styles.settingsButton}
        >
          <Settings size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={requestPermission} style={styles.retryButton}>
            <Text style={styles.retryText}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.statsGrid}>
        <StatCard
          label="Tiempo"
          value={formatTime(elapsedSeconds)}
          highlight={trip.status !== 'idle'}
        />
        <StatCard
          label="Distancia"
          value={trip.distanceKm.toFixed(2)}
          unit="km"
        />
        <StatCard
          label="Velocidad"
          value={trip.currentSpeedKmh.toFixed(1)}
          unit="km/h"
        />
      </View>

      <View style={styles.costSection}>
        <Text style={styles.costLabel}>COSTO ACTUAL</Text>
        <Text style={styles.costValue}>
          {rates.currencySymbol}
          {cost.toFixed(2)}
        </Text>
        <View style={styles.costGlow} />
      </View>

      <View style={styles.controls}>
        {trip.status === 'idle' && (
          <TouchableOpacity
            style={[styles.controlButton, styles.startButton]}
            onPress={handleStart}
          >
            <Play size={32} color={colors.background} fill={colors.background} />
            <Text style={styles.controlButtonText}>Iniciar Viaje</Text>
          </TouchableOpacity>
        )}

        {trip.status === 'running' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.pauseButton]}
              onPress={handlePause}
            >
              <Pause size={28} color={colors.background} />
              <Text style={styles.controlButtonText}>Pausar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.controlButton, styles.finishButton]}
              onPress={handleFinish}
            >
              <Square size={24} color={colors.background} />
              <Text style={styles.controlButtonText}>Terminar</Text>
            </TouchableOpacity>
          </>
        )}

        {trip.status === 'paused' && (
          <>
            <TouchableOpacity
              style={[styles.controlButton, styles.startButton]}
              onPress={handleResume}
            >
              <Play
                size={32}
                color={colors.background}
                fill={colors.background}
              />
              <Text style={styles.controlButtonText}>Reanudar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.controlButton, styles.finishButton]}
              onPress={handleFinish}
            >
              <Square size={24} color={colors.background} />
              <Text style={styles.controlButtonText}>Terminar</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {(trip.status === 'running' || trip.status === 'paused') && (
        <View style={styles.trackingIndicator}>
          <Navigation size={16} color={colors.success} />
          <Text style={styles.trackingText}>
            {trip.status === 'running' ? 'Rastreando...' : 'Pausado'}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  appTitle: {
    ...typography.title,
    color: colors.primary,
    letterSpacing: 2,
  },
  settingsButton: {
    padding: spacing.sm,
  },
  errorBanner: {
    backgroundColor: colors.error + '30',
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorText: {
    color: colors.text,
    flex: 1,
  },
  retryButton: {
    backgroundColor: colors.error,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
  retryText: {
    color: colors.text,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  costSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
    position: 'relative',
  },
  costLabel: {
    ...typography.caption,
    color: colors.textMuted,
    letterSpacing: 3,
    marginBottom: spacing.sm,
  },
  costValue: {
    fontSize: 48,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 2,
  },
  costGlow: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 200,
    height: 60,
    marginLeft: -100,
    marginTop: -30,
    backgroundColor: colors.primary,
    opacity: 0.1,
    borderRadius: 100,
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
  },
  controlButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: 12,
    gap: spacing.sm,
    minWidth: 160,
  },
  startButton: {
    backgroundColor: colors.success,
  },
  pauseButton: {
    backgroundColor: colors.warning,
  },
  finishButton: {
    backgroundColor: colors.error,
  },
  controlButtonText: {
    ...typography.subtitle,
    color: colors.background,
  },
  trackingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  trackingText: {
    color: colors.textMuted,
    fontSize: 14,
  },
});
