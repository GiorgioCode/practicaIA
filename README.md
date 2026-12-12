# Memotest · Gabinete de recuerdos

Juego de memoria con estética de imprenta antigua, desarrollado con Vite, HTML, CSS y JavaScript sin frameworks. Incluye 12 dibujos SVG originales, 24 cartas, modo individual y para dos jugadores, puntajes y cinco minutos de cuenta regresiva desde la primera carta.

## Desarrollo

Requiere Node 22.12.0 o superior. Con nvm: `nvm use`.

```sh
npm install
npm run dev
```

## Compilación y despliegue

```sh
npm run build
npm run preview
```

Importá este directorio como proyecto en Vercel. `vercel.json` configura Vite, la instalación con `npm ci` y la salida `dist`.

## Reglas

Levantá dos cartas. Si coinciden, desaparecen y sumás un punto. En modo de dos jugadores, acertar conserva el turno; fallar lo cambia. Gana quien consigue más pares, con empate si los puntajes coinciden. La partida termina cuando se encuentran todos los pares o pasan cinco minutos. Cambiar de modo o seleccionar «Nueva partida» reinicia el tablero y el reloj.

El tablero adapta sus dimensiones al espacio disponible sin scroll de página. Las cartas admiten teclado y las actualizaciones se anuncian a lectores de pantalla. Los dibujos se incluyen en el proyecto; las tipografías de Google Fonts tienen alternativas locales.
