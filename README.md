# FrMúsculos

Aplicación de entrenamiento y alimentación, en español y sin conexión. Una figura 3D hace cada ejercicio y pinta los músculos que trabaja.

- **Hoy**: plan semanal según objetivo, nivel, días y equipo, con la próxima sesión lista.
- **Entrenar**: creador por lugar, tipo, zona, duración, dificultad y descanso; biblioteca de 87 ejercicios con músculos, pasos, errores, respiración y consejo; rutinas propias.
- **Sesión guiada**: demostración 3D, series, descansos, cargas sugeridas y voz.
- **Comida**: calorías y macros, menú diario con recetas, dieta vegetariana o vegana, exclusiones, agua y lista de compras.
- **Desafíos** y logros.
- **Perfil**: calendario, racha, récords, peso, resumen semanal y mapa de recuperación muscular.

Los datos se guardan solo en el dispositivo; se pueden exportar e importar desde Ajustes.

## Estructura

| Carpeta | Contenido |
|---|---|
| `www/` | La aplicación (JavaScript sin compilación) |
| `android/` | Envoltorio Android; copia `www/` dentro del APK |
| `tools/` | Generación del modelo 3D y de las miniaturas, y páginas de prueba |

## Usar y compilar

```sh
python3 -m http.server -d www 8000          # http://localhost:8000
cd android && ./gradlew assembleRelease     # app/build/outputs/apk/release/
```

`android/app/firma.jks` es una clave de firma pública, para que las versiones nuevas se instalen sobre las anteriores. No la uses para Google Play: crea una clave privada. Antes de cada versión sube `versionCode` en `android/app/build.gradle`.

## Aviso

Las calorías, cargas y rutinas son estimaciones generales para adultos sanos. No sustituyen a un profesional de la salud.

## Créditos

Figura 3D derivada de [MakeHuman](http://www.makehumancommunity.org/) (CC0). [three.js](https://threejs.org/) (MIT). Iconos de [Lucide](https://lucide.dev/) (ISC). Tipografía [Barlow](https://github.com/jpt/barlow) (OFL).
