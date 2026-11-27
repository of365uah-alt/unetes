Actúa como un desarrollador Full-Stack y diseñador UI/UX experto. Necesito que crees un portal web estático pero dinámicamente actualizable para organizar y redirigir a mis apuntes y páginas de estudio del Grado en Ingeniería Informática de la Universidad de Alcalá (UAH).

### 1. Arquitectura de Carpetas y Rutas
El sistema debe basarse en una estructura de directorios jerárquica exacta dentro de la raíz del proyecto:
`/Curso/Asignatura/Examen/`

- **Nivel 1 (Curso):** Carpetas como `1_Primero`, `2_Segundo`, `3_Tercero`, `4_Cuarto` (el prefijo numérico ayuda a ordenar, pero en la web debe mostrarse limpio, ej. "1º Curso").
- **Nivel 2 (Asignatura):** Subcarpetas dentro de cada curso con el nombre de la asignatura (ej. `Estructura_de_Datos`, `Redes_de_Computadores`, `Bases_de_Datos`).
- **Nivel 3 (Examen / Tema):** Dentro de cada asignatura puede haber:
  - Un archivo `.html` suelto (ej. `Parcial_1_Algebra_Relacional.html`).
  - Una carpeta propia que contenga su `index.html` junto con sus propios CSS/JS/imágenes (ej. `Laboratorio_Wireshark/index.html`).

### 2. Automatización en Python (`actualizar_apuntes.py`)
Crea un script en Python estándar (sin dependencias externas pesadas, usando `os`, `pathlib`, `json`, `re`) que se ejecute desde la raíz del proyecto:
1. Debe usar `os.path.abspath(__file__)` para detectar su propia ruta y evitar errores de directorio de trabajo al ejecutarse desde cualquier terminal.
2. Debe escanear recursivamente los 3 niveles (`Curso` -> `Asignatura` -> `Examen`).
3. Si encuentra un `.html` suelto en el nivel 3, debe registrar su ruta relativa. Si encuentra una subcarpeta en el nivel 3 que contenga un `index.html`, debe registrar la ruta hacia esa carpeta/`index.html`.
4. Debe ignorar archivos ocultos, carpetas de sistema y el propio `index.html` principal.
5. Debe formatear los nombres de carpetas/archivos automáticamente para la interfaz (reemplazando guiones bajos `_` por espacios y limpiando prefijos de ordenación como `1_`).
6. **Salida:** El script debe generar un archivo `datos_apuntes.json` (o inyectar directamente el objeto JSON dentro de un bloque `<script>` en el `index.html` principal para evitar problemas de CORS si lo abro en local sin servidor HTTP). **Haz que inyecte el JSON directamente en el `index.html` entre dos etiquetas comentario delimitadoras** (ej. `// INICIO_DATOS` y `// FIN_DATOS`), de modo que funcione tanto abierto en local (`file://`) como servido en Apache/Nginx.

### 3. Diseño Visual e Interfaz (`index.html`, `style.css`, `app.js`)
El objetivo principal de esta página es ser un **hub visual, rápido y atractivo centrado en redirigir** a los apuntes:
- **Estética:** Diseño moderno, limpio y tecnológico (inspirado en dashboards académicos / documentación técnica), con soporte para **Modo Claro y Modo Oscuro** (con toggle persistente en `localStorage`, iniciando en modo claro por defecto).
- **Cabecera:** Título "Apuntes Ingeniería Informática — UAH", subtítulo discreto y una **barra de búsqueda en tiempo real** que filtre instantáneamente asignaturas y exámenes por nombre.
- **Navegación por Cursos:** Pestañas (Tabs) superiores para cambiar fácilmente entre `Todos`, `1º Curso`, `2º Curso`, `3º Curso` y `4º Curso`, mostrando un contador de cuántas asignaturas/apuntes hay en cada uno.
- **Tarjetas de Asignaturas (Grid):**
  - Cada asignatura se mostrará como una tarjeta (card) con bordes suaves, sombra sutil, una etiqueta indicando el curso al que pertenece y un icono o acento de color generado de forma consistente según el nombre de la asignatura.
  - Dentro de cada tarjeta de asignatura se listarán los enlaces directos a sus exámenes/temas como botones o filas clicables con efecto hover, indicando visualmente si es una guía interactiva o un tema.
- **Experiencia de Usuario:**
  - Al hacer clic en un examen, redirige directamente a la página correspondiente (con opción o icono discreto para abrir en pestaña nueva).
  - Totalmente responsive (adaptable a móvil, tablet y escritorio).
  - Estado vacío amigable si una carpeta aún no tiene exámenes añadidos.

### 4. Entregables
Genera el código completo y funcional de:
1. `index.html` (con los marcadores para el script de Python y datos de ejemplo precargados para que se vea nada más abrirlo).
2. `style.css` (con variables CSS para temas claro/oscuro y diseño Grid/Flexbox).
3. `app.js` (para el renderizado dinámico del JSON, filtrado por curso y búsqueda instantánea).
4. `actualizar_apuntes.py` (completamente comentado y listo para ejecutar).
5. Breves instrucciones de cómo añadir un nuevo tema y ejecutar el script.