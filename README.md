# OpenTaximeter

Aplicación móvil que calcula el costo de un viaje en tiempo real usando GPS, similar a un taxímetro.

## Stack Tecnológico

- **React Native** con Expo SDK 54
- **TypeScript**
- **Zustand** para estado global
- **expo-location** para GPS
- **React Navigation** para navegación
- **Lucide React Native** para iconos
- **StyleSheet** (diseño oscuro estilo Cyberpunk)

## Estructura del Proyecto

```
src/
├── components/     # Componentes reutilizables (StatCard, etc.)
├── hooks/          # useTripTracker - rastreo GPS con filtro Haversine
├── screens/        # Dashboard, Settings
├── store/          # Zustand store (tarifas + estado del viaje)
├── styles/         # Tema y colores
└── utils/          # Haversine, calculadora de costo
```

## Cómo Ejecutar

```bash
npm start
# Luego presiona 'i' para iOS o 'a' para Android
```

Para dispositivos físicos, usa **Expo Go** y escanea el código QR. El GPS funciona mejor en dispositivo real.

## Generar APK (probar en calle sin internet)

**Expo Go** necesita conexión al ordenador o internet (tunnel), por eso **no sirve** para probar en la calle sin red. Para eso necesitas un **APK instalable** que funcione 100% offline:

1. Instala EAS CLI y crea cuenta Expo (gratis):
   ```bash
   npm install -g eas-cli
   eas login
   ```

2. Genera el APK:
   ```bash
   eas build -p android --profile preview
   ```

3. Espera ~10–15 min. Al terminar, EAS te dará un enlace para descargar el `.apk`. Transfiérelo al móvil (correo, Drive, USB) e instálalo.

4. La app funciona **offline** y usa solo el GPS del dispositivo para medir distancia.

## Características

- **Configuración de tarifas**: Precio base, por km, por minuto, símbolo de moneda
- **Dashboard en tiempo real**: Cronómetro, distancia, velocidad, costo actual
- **Filtro de ruido GPS**: Solo suma distancia si el movimiento > 8 metros (Haversine)
- **Estados del viaje**: Iniciar, Pausar, Reanudar, Terminar

## Integrar NativeWind (opcional)

Si prefieres TailwindCSS en lugar de StyleSheet:

1. Instalar:
   ```bash
   npx expo install nativewind tailwindcss@^3.4.17 react-native-reanimated
   npm install --save-dev tailwindcss@^3.4.17
   ```

2. Crear `tailwind.config.js`:
   ```js
   module.exports = {
     content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
     presets: [require("nativewind/preset")],
   };
   ```

3. Crear `global.css` con `@tailwind base; @tailwind components; @tailwind utilities;`

4. En `babel.config.js`: agregar `"nativewind/babel"` a plugins

5. Crear `metro.config.js` envolviendo la config de Expo con `withNativeWind`

6. Reemplazar las clases de StyleSheet por `className="bg-zinc-900 text-cyan-400"` etc.

## Permisos

La app solicita permisos de ubicación al iniciar un viaje. En iOS/Android estos se configuran en `app.json`.
