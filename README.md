# FrMúsculos

Aplicación de entrenamiento y alimentación, en español y sin conexión. Una figura 3D hace cada ejercicio y pinta los músculos que trabaja. Hay dos temas: hombre con azul y mujer con rosa.

- **Avisos**: eliges los días de entrenamiento y, si quieres, una franja horaria; la app avisa al empezar y se calla si ya entrenaste.
- **Hoy**: plan semanal según objetivo, nivel, días y equipo, con la próxima sesión lista.
- **Entrenar**: creador por lugar, tipo, zona, duración, dificultad y descanso; 58 elementos de equipamiento con imagen; biblioteca de 210 ejercicios con músculos, pasos, errores, respiración y consejo; rutinas propias.
- **Programas y herramientas**: 16 programas de varios días, superseries, calculadora de discos, calentamiento y repetición máxima, temporizador de intervalos.
- **Equipo de casa**: kits, inventario con cantidad, peso, estado y lugar, y qué conviene sumar según el objetivo.
- **Música**: seis pistas originales sin conexión ni publicidad (`tools/musica/componer.py`) y las canciones del teléfono.
- **Progreso**: récords, medidas corporales con gráficos y fotos que se guardan solo en el dispositivo.
- **Sesión guiada**: demostración 3D, series, descansos, cargas sugeridas y voz.
- **Comida**: calorías y macros, menú diario con recetas, dieta vegetariana o vegana, exclusiones habituales o escritas por ti, agua y lista de compras.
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

Cada push a `main` compila, firma y publica un release con `FrMusculo<versión>.apk` (`.github/workflows/release.yml`). La versión sube sola. Secrets necesarios en *Settings > Secrets and variables > Actions*:

| Secret | Contenido |
|---|---|
| `KEYSTORE_BASE64` | Almacén de claves en base64 (`base64 -w0 firma.jks`) |
| `KEYSTORE_PASSWORD` | Contraseña del almacén |
| `KEY_ALIAS` | Alias de la clave (opcional: se usa la primera) |
| `KEY_PASSWORD` | Contraseña de la clave (opcional si es la misma) |

## Aviso

Las calorías, cargas y rutinas son estimaciones generales para adultos sanos. No sustituyen a un profesional de la salud.

## Créditos

Figura 3D derivada de [MakeHuman](http://www.makehumancommunity.org/) (CC0). [three.js](https://threejs.org/) (MIT). Iconos de [Lucide](https://lucide.dev/) (ISC). Tipografía [Barlow](https://github.com/jpt/barlow) (OFL).
