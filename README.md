# 🌎 Country Explorer

Buscador de países hecho con **HTML, CSS y JavaScript puro** para el taller **Debug Squad: DOM, código asíncrono y Fetch API** (UMB). Escribe un país y la app te muestra su bandera, capital, población, área, moneda, idiomas, densidad y un dato curioso.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Fetch API](https://img.shields.io/badge/Fetch%20API-async%2Fawait-1f7a4c?style=flat)

**[▶ Probar la app en vivo](https://juan113-web.github.io/country-explorer/)**

![Captura en escritorio](docs/escritorio.png)

## Funciones

- 🔎 **Búsqueda con autocompletado** (`<datalist>`) que ignora tildes y mayúsculas: "japon" encuentra Japón.
- ✅ **Validación en tiempo real:** pide al menos 3 letras mientras escribes.
- 🗂️ **Grilla de 40 países** filtrable por región (América, Europa, Asia, África y Oceanía).
- 🕘 **Búsquedas recientes** guardadas en `localStorage`.
- 🌙 **Modo oscuro** que recuerda tu preferencia.
- 📱 **Diseño responsivo** para celular, tableta y computador.
- ⚠️ **Manejo de errores:** mensajes claros si un país no existe o si los datos no cargan.

| Modo oscuro | Celular |
|---|---|
| ![Modo oscuro](docs/modo-oscuro.png) | <img src="docs/movil.png" alt="Versión móvil" width="260"> |

## Conceptos del taller

| Concepto | Dónde está en `js/app.js` |
|---|---|
| **Fetch API + async/await** | `cargarPaises()` pide `data/paises.json` y espera la respuesta |
| **Revisar `res.ok`** | `fetch` no falla con un 404, así que se lanza el error a mano |
| **try / catch** | `iniciar()` atrapa cualquier fallo y muestra un mensaje |
| **Manipulación del DOM** | `crear()`, `mostrarPais()` y `pintarGrilla()` crean los elementos con `textContent` |
| **Eventos** | `input` (validación), `submit` (buscar), `click` (filtros, países y modo oscuro) |

> **¿Por qué un JSON propio?** La API pública REST Countries ahora pide una llave, y una llave no debe quedar escrita en un repositorio público. Por eso los datos están en `data/paises.json` y se piden con `fetch` igual que si vinieran de una API. Las banderas vienen de [flagcdn.com](https://flagcdn.com).

## Cómo correrlo

Como usa `fetch` para leer el JSON, ábrelo con un servidor local:

- En VS Code: clic derecho en `index.html` → **Open with Live Server**.
- O en la terminal: `python -m http.server` y entra a `http://localhost:8000`.

## Estructura

```
├── index.html
├── favicon.svg
├── css/styles.css     → estilos, variables y modo oscuro
├── js/app.js          → lógica: fetch, búsqueda, filtros y recientes
├── data/paises.json   → 40 países con sus datos
└── docs/              → capturas para este README
```

---

Hecho por **Juan Sebastián Gutiérrez Mayorga** · [Portafolio](https://juan113-web.github.io)
