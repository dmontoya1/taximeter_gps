import type { TaximeterRates } from '../store/taximeterStore';

/**
 * Calcula el costo del viaje basándose en las tarifas configuradas.
 *
 * Fórmula: Costo = Base + (Km * Precio_Km) + (Minutos * Precio_Min)
 *
 * @param distanceKm - Distancia recorrida en kilómetros
 * @param elapsedMinutes - Tiempo transcurrido en minutos (excluyendo pausas)
 * @param rates - Tarifas configuradas
 * @returns Costo total del viaje
 */
export function calculateTripCost(
  distanceKm: number,
  elapsedMinutes: number,
  rates: TaximeterRates
): number {
  const { basePrice, pricePerKm, pricePerMinute } = rates;
  return basePrice + distanceKm * pricePerKm + elapsedMinutes * pricePerMinute;
}
