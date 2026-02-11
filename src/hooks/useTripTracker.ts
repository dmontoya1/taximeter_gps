import { useEffect, useRef, useCallback, useState } from 'react';
import * as Location from 'expo-location';
import { useTaximeterStore } from '../store/taximeterStore';
import {
  haversineDistance,
  MIN_MOVEMENT_THRESHOLD_M,
  metersToKm,
} from '../utils/math';

export interface UseTripTrackerResult {
  error: string | null;
  isTracking: boolean;
  requestPermission: () => Promise<boolean>;
}

/**
 * Hook que rastrea la posición GPS durante el viaje.
 * - Usa watchPositionAsync con alta precisión
 * - Filtra el ruido del GPS: solo suma distancia si el movimiento > 8 metros
 * - Actualiza el store de Zustand con la distancia acumulada
 */
export function useTripTracker(): UseTripTrackerResult {
  const {
    trip,
    addDistance,
    setLastPosition,
    setCurrentSpeed,
    setTripStatus,
  } = useTaximeterStore();

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Se requieren permisos de ubicación para rastrear el viaje.');
        return false;
      }
      setError(null);
      return true;
    } catch (err) {
      setError('Error al solicitar permisos de ubicación.');
      return false;
    }
  }, []);

  useEffect(() => {
    if (trip.status !== 'running') {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
      return;
    }

    let mounted = true;

    const startWatching = async () => {
      const hasPermission = await requestPermission();
      if (!hasPermission || !mounted) return;

      try {
        subscriptionRef.current = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 1000,
            distanceInterval: 1,
          },
          (location) => {
            const { latitude, longitude, speed } = location.coords;
            const { lastPosition } = useTaximeterStore.getState().trip;

            // Velocidad: expo-location devuelve m/s, convertimos a km/h
            const speedKmh = speed != null && speed >= 0 ? speed * 3.6 : 0;
            setCurrentSpeed(speedKmh);

            if (lastPosition) {
              const distanceM =
                haversineDistance(
                  lastPosition.lat,
                  lastPosition.lng,
                  latitude,
                  longitude
                ) * 1000;

              if (distanceM >= MIN_MOVEMENT_THRESHOLD_M) {
                const deltaKm = metersToKm(distanceM);
                addDistance(deltaKm);
              }
            }

            setLastPosition({ lat: latitude, lng: longitude });
          }
        );
      } catch (err) {
        if (mounted) {
          setError('Error al iniciar el rastreo GPS.');
          setTripStatus('idle');
        }
      }
    };

    startWatching();

    return () => {
      mounted = false;
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, [
    trip.status,
    requestPermission,
    addDistance,
    setLastPosition,
    setCurrentSpeed,
    setTripStatus,
  ]);

  return {
    error,
    isTracking: trip.status === 'running',
    requestPermission,
  };
}
