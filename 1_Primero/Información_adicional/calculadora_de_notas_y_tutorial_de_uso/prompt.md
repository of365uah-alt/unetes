# Meta-Prompt: Generador de Manual Técnico Interactivo de Estudio desde `material/`

Copia o entrega este archivo como instrucción principal a un agente de código dentro de la carpeta raíz del proyecto (donde exista una subcarpeta `material/` con los PDFs de la asignatura).

---

## 1. Rol, Objetivo y Entrada

Eres un ingeniero de software frontend y docente especialista en la asignatura correspondiente. Tu objetivo es **crear desde cero una aplicación web estática de estudio ("Manual Técnico de Referencia y Práctica")** basada íntegramente en los documentos PDF ubicados en el directorio `material/`.

El resultado debe replicar fielmente la estética editorial sobria (tipo documento PDF técnico), la arquitectura sin dependencias, la navegabilidad por índice lateral, la riqueza didáctica y las herramientas interactivas de práctica y autoevaluación.

---

## 2. Fase Obligatoria de Lectura y Análisis de `material/`

Antes de escribir código HTML/CSS/JS, realiza obligatoriamente estos pasos:

1. **Inventario de fuentes**: Lista todos los archivos dentro de `material/` (PDFs de teoría, diapositivas, boletines de ejercicios, prácticas, guías docentes, exámenes resueltos, etc.).
2. **Extracción completa de contenido**:
   - Extrae el texto íntegro de **todos** los PDFs página por página / diapositiva por diapositiva (por ejemplo usando Python con `pymupdf`/`fitz`, `pdfplumber`, `pypdf` o `pdftotext` si están disponibles).
   - Si algún PDF contiene esquemas, diagramas, tablas complejas o fórmulas en imagen que no queden claras en texto plano, inspecciona esas páginas visualmente o renderízalas para no perder ningún detalle.
3. **Mapa curricular de la asignatura**:
   - Identifica el **nombre completo de la asignatura**, siglas/código, universidad o centro (si consta en los PDFs) y la lista exacta de **Unidades / Temas** (`U1`, `U2`, ... `Un`).
   - Identifica la **notación oficial, convenios, símbolos, fórmulas o reglas del profesorado** (todo aquello en lo que el profesor insiste o que tiene criterio estricto de corrección en examen).
   - Recopila todos los **ejercicios/problemas de clase** que aparezcan en los PDFs, anotando su referencia exacta (`archivo.pdf · Diap./Pág. X`).
   - Detecta el **perfil práctico de la asignatura** para adaptar las visualizaciones, el catálogo de patrones/problemas y las herramientas interactivas (por ejemplo: diagramas E-R/UML, autómatas/grafos, circuitos, arquitectura de computadores, código/SQL/algoritmos, formulaciones matemáticas/físicas, líneas temporales, mapas conceptuales, etc.).

### Regla de fidelidad y rigor
- **Cero inventos en la teoría y ejercicios de clase**: Toda definición, regla, fórmula, notación, ejemplo y ejercicio de clase debe ser 100 % fiel a los PDFs de `material/`. Cita siempre la fuente exacta (`NombreArchivo.pdf · Diap. X–Y` o `Pág. X`).
- **Trampas de examen y notas**: Destaca explícitamente los errores típicos, matices de notación y casos límite que aparecen en los apuntes o se deducen de sus reglas.

---

## 3. Arquitectura Técnica Obligatoria (Sin dependencias y compatible con `file://`)

La web debe funcionar **abriendo `index.html` directamente con doble clic (`file://`)** y también en cualquier servidor HTTP estático, sin necesidad de instalar nada ni usar internet.

### Restricciones técnicas estrictas
- **Stack**: HTML5 + CSS3 + Vanilla JavaScript (ES5/ES6 estándar compatible con cualquier navegador moderno).
- **Prohibido**:
  - Frameworks o librerías externas (ni React, Vue, Tailwind, Bootstrap, jQuery, Mermaid CDN, MathJax/KaTeX CDN, Highlight.js CDN, etc.).
  - ES Modules (`import` / `export` con `type="module"`), ya que fallan por CORS bajo `file://`.
  - `fetch()` a archivos `.json` locales, ya que también falla bajo `file://`.
- **Patrón de módulos**:
  - Todos los archivos JS usan IIFE `(function (global) { 'use strict'; var STUDY = (global.STUDY = global.STUDY || {}); ... })(window);` (puedes nombrar el namespace con las siglas de la asignatura, ej. `global.BBDD`, `global.SO`, `global.ALG`, etc.).
  - Se cargan en orden en `index.html` mediante `<script defer src="...">`.

### Estructura de archivos del proyecto
Genera esta estructura limpia en la raíz del proyecto (junto a `material/`):

```text
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── diagram-renderer.js          # Motor SVG propio adaptado a los diagramas/esquemas de la asignatura
│   ├── data-teoria.js               # Unidades U1–Un completas con bloques estructurados y metadatos de fuente
│   ├── data-ejercicios.js           # Todos los ejercicios/problemas de los PDFs de clase resueltos al detalle
│   ├── data-catalogo.js             # Catálogo práctico por categorías (ej. código/fórmulas/patrones/consultas)
│   ├── data-ejercicios-practica.js  # 8–10 ejercicios adicionales inéditos estilo examen (solución oculta)
│   ├── data-test.js                 # Banco de 45–60 preguntas tipo test con unidad, ref exacta y explicación
│   └── app.js                       # Controlador: TOC lateral, routing, buscador Ctrl+K, visor SVG, quiz, tema
└── material/                        # (No modificar: carpeta de entrada con los PDFs)
```

---

## 4. Diseño Editorial y Experiencia de Usuario (UX / UI)

Replica el estilo **"Manual Técnico de Referencia y Práctica estilo documento PDF"**:

### Layout principal
1. **Sidebar fijo izquierdo (`276px`)**:
   - **Cabecera (`.sidebar-header`)**: Siglas/código de la asignatura + subtítulo (`Manual de referencia y práctica`). En móvil (`<= 980px`), botón de cierre `×` y drawer deslizable con overlay oscuro.
   - **Índice jerárquico tipo PDF (`.toc-nav`)**:
     - Agrupado en dos bloques con etiquetas en mayúsculas (`.toc-group-label`) separados por `<hr class="toc-divider">`:
       - **`Documento de referencia`**: Vista 0 (Referencia/Notación), Vista 1 (Teoría por unidades), Vista 2 (Ejercicios de clase), Vista 3 (Catálogo técnico / Patrones / Problemas tipo).
       - **`Práctica`**: Vista 4 (Ejercicios adicionales inéditos), Vista 5 (Test teórico interactivo).
     - Las vistas con secciones internas despliegan sub-enlaces (`.toc-sublist`) **únicamente cuando esa vista está activa**, permitiendo saltar suavemente (`scrollIntoView`) a cada unidad, ejercicio o bloque mediante anclas (`scroll-margin-top: 64px`).
   - **Footer (`.sidebar-footer`)**: Botón de cambio **Modo oscuro / Modo claro** persistido en `localStorage`.

2. **Topbar sticky minimalista (`.topbar`)**:
   - Izquierda: botón hamburguesa móvil `≡` + breadcrumb dinámico con el título de la sección actual.
   - Derecha: **Buscador global instantáneo (`#global-search`)** con atajo `Ctrl+K` / `Cmd+K` (y cierre con `Esc`) que indexa todos los bloques de teoría, ejercicios de clase, ejercicios adicionales y entradas del catálogo práctico, navegando directamente a la vista y ancla del resultado elegido.

3. **Área de lectura (`.content-container`, `max-width: 1380px`)**:
   - **Paleta clara por defecto** (`#ffffff` fondo, `#f7f8fa` sidebar, `#f8fafc` superficie alternativa, `#111827` texto, `#1e3a5f` acento azul marino editorial, `#e2e6ec` bordes finos) y **modo oscuro** (`#0e1116`, `#13171f`, `#161b22`, `#6ea8fe` acento) vía `html[data-theme="dark"]`.
   - **Tipografía**: `system-ui` para lectura cómoda, `ui-monospace` para código/esquemas, `"Cambria Math", "STIX Two Math", Georgia, serif` para expresiones matemáticas o formales.
   - **Componentes editoriales**:
     - `.doc-header`: Título H1, subtítulo descriptivo y opcionalmente botón de acción global a la derecha.
     - `.chapter-block`: Cada unidad o bloque temático con `.chapter-title` y `.chapter-meta` (fuente PDF + resumen).
     - `.section-card`: Tarjetas blancas con borde fino para cada subapartado teórico.
     - `.callout` y variantes `.callout-warn` (ámbar), `.callout-danger` (rojo, errores de examen), `.callout-ok` (verde, resultados/reglas clave).
     - `.table-wrap` + `.data-table`: Tablas comparativas responsivas.
     - `.grid-2` y `.grid-3`: Rejillas responsivas que colapsan a 1 columna en móvil.
     - **Impresión / Exportar a PDF (`@media print`)**: Oculta sidebar, topbar, barras de filtros, toolbars de diagramas y botones para imprimir apuntes limpios.

---

## 5. Especificación Detallada de las 6 Vistas

Adapta los títulos exactos a la asignatura, manteniendo estas **6 vistas funcionales**:

### Vista 0: Notación Oficial / Hoja de Referencia (`#view-notacion` o `#view-referencia`)
- **Propósito**: Ser la "chuleta maestra" de convenciones y reglas de la asignatura extraída de `material/`.
- **Contenido**:
  1. Un gran **esquema visual SVG interactivo a ancho completo** (en `.diagram-frame`) que resuma la notación, simbología, arquitectura, mapa de fórmulas o reglas gráficas oficiales de la asignatura.
  2. Tarjeta izquierda (`.section-card`): **Reglas de oro / Procedimiento estándar / Pasos de resolución o traducción** numerados (`<ol>`).
  3. Tarjeta derecha (`.section-card`): **Errores frecuentes a evitar**, presentados en 3–4 `.callout` (`.callout-danger`, `.callout-warn`, `.callout`) con casos concretos de la asignatura.

### Vista 1: Teoría Completa en Flujo Continuo (`#view-teoria`)
- **Propósito**: Manual completo de todas las unidades (`U1` a `Un`) en una única vista continua navegable desde el índice lateral.
- **Contenido por unidad**:
  - Cabecera `.chapter-title` (`1.1 Unidad 1 — <Título>`) y `.chapter-meta` (`Fuente: <PDF y diapositivas> · <Resumen>`).
  - Bloques `.section-card` bien estructurados con:
    - Definiciones clave en negrita, listas claras, tablas comparativas (`.data-table`), ejemplos concretos sacados de las diapositivas y callouts de advertencia.
    - Fórmulas matemáticas formateadas limpiamente con HTML (`<sub>`, `<sup>`, fracciones/operadores Unicode, clases `.ar-box` o bloques matemáticos serif) y código con resaltado léxico propio si aplica.
  - **Herramienta / Calculadora interactiva embebida en teoría**: Si alguna unidad contiene un procedimiento mecánico o algoritmo (ej. cierres de atributos, conversión de bases, tablas de verdad, planificación de procesos, cálculo de subredes, análisis de complejidad, resolución de sistemas/ecuaciones, cálculo de probabilidades, etc.), incluye dentro de esa unidad una caja `.df-calc-box` con inputs, al menos un preset de ejemplo sacado de clase y cálculo paso a paso en vivo.

### Vista 2: Ejercicios de Clase Resueltos (`#view-ejercicios`)
- **Propósito**: Recoger **todos** los ejercicios/problemas resueltos o propuestos en los PDFs de teoría/boletines de `material/` en flujo continuo con la solución siempre visible para estudiar.
- **Estructura de cada `.exercise-article`**:
  - Cabecera `.exercise-head`: número (`2.1`, `2.2`...), título, fuente exacta (`PDF · Diap./Pág.`) + nivel (`Básico`, `Intermedio`, `Avanzado`) y etiquetas `.tag` con los conceptos clave trabajados.
  - `.exercise-enunciado`: Enunciado completo y literal (`white-space: pre-wrap`).
  - Rejilla `.grid-2`:
    - Callout neutro: **`Decisiones de diseño` / `Planteamiento paso a paso`** (lista de puntos explicando el porqué de cada decisión).
    - Callout `.callout-danger`: **`Posibles errores de examen`** (trampas habituales relacionadas con ese enunciado).
  - Desarrollo de la solución:
    - Si la asignatura usa diagramas/esquemas/gráficas: renderizar los **diagramas SVG interactivos** en `.diagram-frame` a ancho completo + su formalización textual/matemática debajo.
    - Si la asignatura es de cálculos/código/demostraciones: bloques estructurados paso a paso, tablas de trazas, fórmulas intermedias y resultado final destacado.

### Vista 3: Catálogo Técnico / Problemas Tipo por Categorías (`#view-catalogo` o adaptado al dominio)
- **Propósito**: Practicar y consultar de forma rápida las piezas técnicas recurrentes de la asignatura.
- **Cómo adaptarlo según la asignatura**:
  - **Si la asignatura tiene doble representación o código** (ej. Álgebra Relacional ↔ SQL, Pseudocódigo ↔ C/Python/Java, Enunciado ↔ Ensamblador, Expresión lógica ↔ Circuito/Puertas, Modelo matemático ↔ Implementación): cada tarjeta `.query-card` muestra las dos columnas comparativas (`.query-solution` con `grid-template-columns: repeat(2, minmax(0, 1fr))`), incluyendo un bloque inicial con el **Contexto / Esquema / Enunciado base de referencia** común.
  - **Si la asignatura es puramente teórico-práctica o numérica sin código**: cada tarjeta `.query-card` muestra a la izquierda el **Planteamiento / Fórmula / Modelo** y a la derecha el **Desarrollo y Resultado / Interpretación** (o una vista estructurada equivalente).
- **Interactividad obligatoria en esta vista**:
  - **Filtros por categoría** (pills dinámicos `Todas`, más las categorías reales de la asignatura).
  - **Botón global `"Ocultar soluciones (practicar)"` / `"Mostrar todas las soluciones"`**, que al activarse oculta las soluciones y las notas de examen de todas las tarjetas y añade en cada tarjeta un botón individual **`"Mostrar solución"` / `"Ocultar solución"`**.
  - Cada tarjeta puede incluir un `.callout-warn` de **`Nota:`** explicando matices o trampas típicas.
  - Si hay bloques de código (SQL, C, Python, Java, Bash, ensamblador, etc.), implementar un **resaltador léxico propio en Vanilla JS** (keywords, funciones, strings, números, comentarios) usando placeholders seguros tras `escHtml()` para no romper HTML.

### Vista 4: Ejercicios Adicionales de Práctica (`#view-practica`)
- **Propósito**: Ofrecer **8 a 10 supuestos inéditos** (creados desde cero con el nivel, estilo y reglas exactas de `material/`, cubriendo progresivamente todas las unidades y combinaciones difíciles de examen) para que el estudiante intente resolverlos antes de ver la respuesta.
- **Interactividad**:
  - Soluciones **ocultas por defecto** (`hidden` en `.solution-panel`), renderizadas bajo demanda (*lazy*) al pulsar el botón **`"Mostrar solución"`** de cada ejercicio.
  - Botón global en `.doc-header`: **`"Mostrar todas las soluciones"` / `"Ocultar todas las soluciones"`**.
  - Cada solución desplegada usa **exactamente el mismo componente enriquecido** que Vista 2 (`Decisiones / Planteamiento`, `Posibles errores de examen`, diagramas SVG interactivos si aplican y solución completa).

### Vista 5: Test Teórico Interactivo (`#view-test`)
- **Propósito**: Banco amplio de autoevaluación (entre **45 y 60 preguntas** tipo test de 4 opciones, repartidas proporcionalmente por todas las unidades `U1..Un`, fieles a las diapositivas/PDFs).
- **Datos de cada pregunta**:
  - `id`, `unidad` (`'U1'`, `'U2'`...), `ref` (ej. `'S01 Diap. 8'` o `'Tema2.pdf Pág. 14'`), `pregunta`, `opciones` (4 textos), `correcta` (índice `0..3`), `explicacion` (explicación clara basada en el material).
- **Funcionalidades obligatorias**:
  1. **Pantalla de configuración**:
     - Selector de Unidad (`Todas (N)` o cada unidad individual con su conteo).
     - Selector de número de preguntas (`10`, `20`, `Todas las del bloque`).
     - Si el usuario ya completó un intento con fallos, mostrar un banner `.callout-warn` con el conteo y el botón **`"Repetir falladas"`**.
  2. **Ejecución del test**:
     - Barajado aleatorio **Fisher-Yates** tanto del orden de las preguntas como del orden de las 4 opciones dentro de cada pregunta.
     - Barra de progreso superior (`.progress-bar-wrap`).
     - Al hacer clic en una opción: se bloquean las opciones, se marca verde (`.correct`) la correcta y rojo (`.wrong`) si se falló, y aparece inmediatamente un `.callout` con **`Correcto` / `Incorrecto`** + la `explicacion`.
     - Botones `Cancelar`, `Anterior`, `Siguiente` / `Finalizar`.
  3. **Pantalla de resultados**:
     - Nota calculada sobre 10 (`X.X / 10`) y aciertos (`H de T`).
     - Botones **`"Nueva prueba"`** y **`"Repetir N falladas"`** (si hubo fallos).
     - Lista completa de revisión con todas las preguntas respondidas, qué eligió el usuario, cuál era la correcta (si falló) y la explicación.

---

## 6. Motor de Diagramas / Gráficos SVG y Visor Interactivo

Si la asignatura incluye diagramas, esquemas, arquitecturas, gráficas, árboles, circuitos, flujos o tablas visuales:

1. **Renderizador SVG propio (`js/diagram-renderer.js`)**:
   - Genera cadenas `<svg viewBox="...">` limpias a partir de especificaciones declarativas JSON en los archivos `data-*.js` (no incrustes SVGs gigantes escritos a mano sin helper si son repetitivos; construye funciones `render...Diagram(spec)` reutilizables).
   - **Cálculo automático de `viewBox` (bounding box)**: Registra las coordenadas extremas de todos los nodos, textos, etiquetas y enlaces (`trackBox`) y añade padding generoso (`~30px`) para garantizar que **ningún texto o figura quede jamás cortado** en los bordes.
   - Usa fondos blancos (`#ffffff`) dentro del canvas SVG para máxima legibilidad tanto en modo claro como en modo oscuro (como un diagrama impreso sobre papel).
   - Cuida que los textos no se solapen con líneas (usa rectángulos de fondo semitransparentes `rgba(255,255,255,0.92)` bajo etiquetas de enlaces cuando crucen trazos) y calcula puntos de intersección exactos con los bordes de las formas (rectángulos, elipses, rombos, círculos).

2. **Visor unificado (`.diagram-frame`) y Modal Pantalla Completa (`#diagram-modal`)**:
   - Cada diagrama se envuelve con `buildDiagramFrameHTML(title, svgString)`:
     - Toolbar superior con título a la izquierda y controles a la derecha: `Ajustar`, `−`, indicador (`Ajuste` o `%`), `+`, `Pantalla completa`, `Descargar SVG`.
   - **Modo por defecto (`fit-mode`)**: `svg { width: 100%; height: auto; max-height: 76vh; }` — todo el diagrama cabe en pantalla a ancho completo **sin barras de scroll**.
   - **Modo zoom manual (`zoom-mode`)**: Al pulsar `+` o `−`, escala el ancho respecto al `viewBox`, activa scroll y permite **arrastrar con el ratón (pan)** (`mousedown`/`mousemove`/`mouseup`).
   - **Pantalla completa**: Abre `#diagram-modal` (`96vw × 92vh`) con sus propios controles de zoom (`Ajustar`, `−`, `+`), `Descargar SVG` y cierre por botón `×`, clic fuera o tecla `Esc`.
   - **Descarga SVG**: Genera un `Blob` `image/svg+xml;charset=utf-8` y lo descarga con nombre saneado.

*(Si la asignatura no fuera visual/diagramática, mantén igualmente el visor SVG para la Hoja de Referencia de Vista 0 y para mapas conceptuales o gráficas de apoyo en las unidades y ejercicios donde aporten claridad).*

---

## 7. Proceso de Construcción y Verificación Obligatoria

Ejecuta el trabajo en este orden y verifica cada punto antes de dar la tarea por terminada:

1. **Extraer y estudiar `material/`** al completo (sin resumir a ciegas ni omitir diapositivas/ejercicios).
2. **Diseñar el esquema de datos** en los archivos `js/data-*.js` adaptando categorías, unidades, notación y motor SVG a la asignatura.
3. **Implementar HTML, CSS y JS** respetando todas las clases, accesibilidad básica (`aria-label`, `role="dialog"`, `hidden`), responsive (`<= 980px`) y `@media print`.
4. **Verificación técnica**:
   - Comprobar sintaxis de todos los `.js` (ej. `node --check js/*.js`).
   - Verificar que no existen referencias rotas entre IDs del TOC, vistas, anclas y buscador.
   - Si es posible abrir la app en un navegador o headless browser (por ejemplo Playwright/Chrome si está disponible), comprobar que:
     - Carga sin errores de consola (incluyendo compatibilidad `file://`).
     - Todas las vistas (`notacion`, `teoria`, `ejercicios`, `catalogo`, `practica`, `test`) renderizan correctamente.
     - Los SVGs tienen `viewBox` válido sin elementos recortados ni solapamientos ilegibles.
     - El buscador `Ctrl+K`, cambio de tema claro/oscuro, filtros, ocultar/mostrar soluciones, calculadora interactiva y ciclo completo del test funcionan sin fallos.
5. **Resumen final**: Al entregar al usuario, indica qué archivos de `material/` se procesaron, qué unidades/secciones se generaron, qué herramientas interactivas específicas se incluyeron para su asignatura y cómo abrir `index.html`.
