import { create } from 'zustand';

/**
 * Configuración de tarifas del taxímetro
 */
export interface TaximeterRates {
  basePrice: number;
  pricePerKm: number;
  pricePerMinute: number;
  currencySymbol: string;
}

/**
 * Estado del viaje
 */
export type TripStatus = 'idle' | 'running' | 'paused';

export interface TripState {
  status: TripStatus;
  startTime: number | null;
  pausedTime: number;
  totalPausedDuration: number;
  distanceKm: number;
  lastPosition: { lat: number; lng: number } | null;
  currentSpeedKmh: number;
}

interface TaximeterStore {
  // Tarifas
  rates: TaximeterRates;
  setRates: (rates: Partial<TaximeterRates>) => void;
  saveRates: (rates: Partial<TaximeterRates>) => void;

  // Estado del viaje
  trip: TripState;
  setTripStatus: (status: TripStatus) => void;
  setTripDistance: (distanceKm: number) => void;
  setLastPosition: (position: { lat: number; lng: number } | null) => void;
  setCurrentSpeed: (speedKmh: number) => void;
  addDistance: (deltaKm: number) => void;
  setPausedTime: (time: number) => void;
  addPausedDuration: (duration: number) => void;
  resetTrip: () => void;
  startTrip: () => void;
  pauseTrip: () => void;
  resumeTrip: () => void;
  finishTrip: () => void;
}

const DEFAULT_RATES: TaximeterRates = {
  basePrice: 5.0,
  pricePerKm: 2.5,
  pricePerMinute: 0.5,
  currencySymbol: '$',
};

const INITIAL_TRIP: TripState = {
  status: 'idle',
  startTime: null,
  pausedTime: 0,
  totalPausedDuration: 0,
  distanceKm: 0,
  lastPosition: null,
  currentSpeedKmh: 0,
};

export const useTaximeterStore = create<TaximeterStore>((set) => ({
  rates: DEFAULT_RATES,
  trip: INITIAL_TRIP,

  setRates: (rates) =>
    set((state) => ({
      rates: { ...state.rates, ...rates },
    })),

  saveRates: (rates) =>
    set((state) => ({
      rates: { ...state.rates, ...rates },
    })),

  setTripStatus: (status) =>
    set((state) => ({
      trip: { ...state.trip, status },
    })),

  setTripDistance: (distanceKm) =>
    set((state) => ({
      trip: { ...state.trip, distanceKm },
    })),

  setLastPosition: (position) =>
    set((state) => ({
      trip: { ...state.trip, lastPosition: position },
    })),

  setCurrentSpeed: (speedKmh: number) =>
    set((state) => ({
      trip: { ...state.trip, currentSpeedKmh: speedKmh },
    })),

  addDistance: (deltaKm) =>
    set((state) => ({
      trip: {
        ...state.trip,
        distanceKm: state.trip.distanceKm + deltaKm,
      },
    })),

  setPausedTime: (pausedTime) =>
    set((state) => ({
      trip: { ...state.trip, pausedTime },
    })),

  addPausedDuration: (duration) =>
    set((state) => ({
      trip: {
        ...state.trip,
        totalPausedDuration: state.trip.totalPausedDuration + duration,
      },
    })),

  resetTrip: () =>
    set({
      trip: INITIAL_TRIP,
    }),

  startTrip: () =>
    set((state) => ({
      trip: {
        ...INITIAL_TRIP,
        status: 'running',
        startTime: Date.now(),
      },
    })),

  pauseTrip: () =>
    set((state) => ({
      trip: {
        ...state.trip,
        status: 'paused',
        pausedTime: Date.now(),
        currentSpeedKmh: 0,
      },
    })),

  resumeTrip: () =>
    set((state) => {
      if (state.trip.status !== 'paused' || !state.trip.pausedTime) return state;
      const pauseDuration = (Date.now() - state.trip.pausedTime) / 1000;
      return {
        trip: {
          ...state.trip,
          status: 'running',
          pausedTime: 0,
          totalPausedDuration: state.trip.totalPausedDuration + pauseDuration,
        },
      };
    }),

  finishTrip: () =>
    set((state) => ({
      trip: {
        ...state.trip,
        status: 'idle',
        startTime: null,
      },
    })),
}));
