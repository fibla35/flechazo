# Flechazo

Puzle de flechas: toca las flechas en el orden correcto para vaciar el tablero y completar murales.
El juego está en `www/index.html` (un solo archivo con todas las imágenes dentro).

- Capacitor 8 · Android 16 (targetSdk 36) · paquete `com.fibla.flechazo`.
- Cada push a `main` compila en GitHub Actions y publica en **Releases**:
  - `Flechazo.apk`: para instalar a mano en el móvil (firmada con la clave de Flechazo, se instala encima de las versiones anteriores).
  - `Flechazo-GooglePlay.aab`: para subir a Google Play (firmado con la clave de subida privada si existe el secreto `FZ_KEY_PASS`; si no, sale `Flechazo-sinfirmar.aab`).
- Icono y pantalla de carga: `assets/` (se generan solos con `@capacitor/assets`).
- Clave de subida de Google Play: `keys/upload.jks.enc` (cifrada). La clave sin cifrar y su contraseña están solo en `Documentos\APPS DEFINITIVAS\Flechazo` del PC de Albert.
- Historial y cómo sacar versiones: `VERSIONES.md`. Política de privacidad: `PRIVACY.md`. Ficha de Google Play: `store/`.

## Fuente editable
`src/` contiene el juego por partes (`index-editable.html`, `core.js`, `game.js`) y las pruebas. Para regenerar `www/index.html`:
```
cd src && python assemble_html.py && cp source/index.html ../www/index.html
node tests/core-test.js && node tests/integration-test.js
```
