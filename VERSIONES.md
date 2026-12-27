# Flechazo — Historial de versiones

## Cómo funcionan los números
- **versionName** (lo que ve el jugador, p. ej. 2.0.0): se cambia a mano en `package.json` → `"version"`.
  - Arreglo pequeño: 2.0.0 → 2.0.1 · Novedades: 2.0.0 → 2.1.0 · Cambio grande: 3.0.0
- **versionCode** (Google Play exige que siempre suba): se calcula solo en cada build (minutos desde el 1/1/2026). No hay que tocarlo nunca.
- **Clave de subida a Google Play**: siempre la misma (`flechazo-upload.jks`, alias `upload`). Si se pierde, hay que pedir a Google un cambio de clave de subida.

## Para sacar una actualización
1. Cambiar el juego y subir `version` en `package.json`.
2. Apuntar aquí qué cambia (sirve para el texto de «Novedades» de Google Play).
3. Push a `main` → en **Releases** salen la APK y el AAB.
4. Subir el AAB en Play Console → Prueba cerrada (o Producción) → Crear versión.

## Versiones
| Versión | Fecha | Novedades |
| --- | --- | --- |
| 2.0.0 (beta) | 27 dic 2026 | Primera versión para la prueba cerrada de Google Play. Niveles 1, 2, 3 y 15 diseñados a mano; mecánicas presentadas antes (bombas nivel 8 … cuenta atrás nivel 160); primer mural en 8 niveles; objetivos extra con medallas; aspectos de colores; deshacer la jugada completa; la partida se guarda al salir; retos diarios anteriores del mes; contrarreloj desde el nivel 16. Dificultad Difícil por defecto. Brillo de salida redondo, la burbuja del tutorial no tapa el tablero y los avisos salen abajo. Android 16 (targetSdk 36). |
| 1.2 | 13 nov 2026 | Ahorro de batería. |
| 1.1 | 12 nov 2026 | Cuatro dificultades. |
| 1.0 | 12 nov 2026 | Primera APK. |
