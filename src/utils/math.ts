/**
 * Radio de la Tierra en kilómetros (valor estándar)
 */
const EARTH_RADIUS_KM = 6371;

/**
 * Convierte grados a radianes
 */
function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

/**
 * Calcula la distancia entre dos puntos en la superficie terrestre
 * usando la fórmula de Haversine.
 *
 * @param lat1 - Latitud del primer punto (grados)
 * @param lng1 - Longitud del primer punto (grados)
 * @param lat2 - Latitud del segundo punto (grados)
 * @param lng2 - Longitud del segundo punto (grados)
 * @returns Distancia en kilómetros
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Umbral mínimo de movimiento (en metros) para considerar un desplazamiento válido.
 * Evita que el ruido/jitter del GPS infle la distancia cuando el vehículo está detenido.
 */
export const MIN_MOVEMENT_THRESHOLD_M = 8;

/**
 * Convierte metros a kilómetros
 */
export function metersToKm(meters: number): number {
  return meters / 1000;
}
