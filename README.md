# Apuntes Ingeniería Informática — UAH

Portal web estático y dinámicamente actualizable para organizar y abrir rápidamente tus apuntes, exámenes y guías interactivas del Grado en Ingeniería Informática de la Universidad de Alcalá (UAH).

Funciona tanto abriendo `index.html` directamente en local (`file://`) como servido en Apache, Nginx o GitHub Pages.

## Estructura de carpetas

Crea tus apuntes desde la raíz del proyecto respetando los 3 niveles:

```text
/
├── index.html
├── style.css
├── app.js
├── actualizar_apuntes.py
├── 1_Primero/
│   └── Fundamentos_de_Programacion/
│       ├── Tema_1_Punteros.html                 -> Tema / Apunte suelto
│       └── Simulador_Recursividad/
│           ├── index.html                       -> Guía interactiva (con sus CSS/JS/img)
│           └── app.js
├── 2_Segundo/
│   ├── Estructura_de_Datos/
│   │   └── Parcial_1_Arboles.html
│   └── Redes_de_Computadores/
│       └── Laboratorio_Wireshark/
│           └── index.html
├── 3_Tercero/
│   └── Bases_de_Datos/
│       └── Parcial_1_Algebra_Relacional.html
└── 4_Cuarto/
    └── Seguridad_Informatica/                   -> Carpeta vacía (muestra estado vacío amigable)
```

### Reglas de nombres
- **Nivel 1 (Curso):** Usa prefijos numéricos como `1_Primero`, `2_Segundo`, `3_Tercero`, `4_Cuarto`. En la web se muestran limpios (`1º Curso`, `2º Curso`, etc.).
- **Nivel 2 (Asignatura):** Los guiones bajos `_` se convierten automáticamente en espacios (ej. `Redes_de_Computadores` → `Redes de Computadores`). Puedes usar prefijo numérico opcional (`1_Calculo`).
- **Nivel 3 (Examen / Tema):**
  - Un archivo `.html` suelto aparece marcado como **Tema / Apunte**.
  - Una carpeta que contenga su propio `index.html` aparece marcada como **Guía interactiva**.

## Cómo añadir un nuevo tema y actualizar el portal

1. **Añade tu contenido** dentro de `/Curso/Asignatura/`:
   - Copia un archivo `.html` (ej. `2_Segundo/Estructura_de_Datos/Parcial_2_Grafos.html`), o
   - Crea una carpeta con su `index.html` y recursos (ej. `2_Segundo/Redes_de_Computadores/Laboratorio_Wireshark/index.html`).
2. **Ejecuta el script de actualización** desde cualquier terminal:

```bash
python actualizar_apuntes.py
```

*(En Windows, si usas Python 3 instalado directamente o el lanzador, también puedes ejecutar `py actualizar_apuntes.py` o la ruta a tu `python.exe`.)*

Si además quieres exportar una copia independiente en `datos_apuntes.json`:

```bash
python actualizar_apuntes.py --json
```

3. **Abre o recarga `index.html`** en tu navegador. Los datos se inyectan directamente entre `// INICIO_DATOS` y `// FIN_DATOS` dentro de `index.html`, sin necesidad de servidor HTTP ni problemas de CORS.

## Doomschooling (Reels de estudio)

En la carpeta `doomschooling/` tienes la aplicación estática (solo lectura) de vídeos verticales tipo Reels (`.mp4` de ~1 minuto), accesible desde el banner fijo superior del `index.html` principal.

- **Cómo añadir nuevos vídeos:**
  1. Coloca tus archivos `.mp4` verticales dentro de `doomschooling/videos/<Asignatura>/` (puedes crear nuevas carpetas para añadir asignaturas).
  2. Ejecuta `python3 actualizar_apuntes.py`. Esto actualiza automáticamente tanto el portal principal como `doomschooling/videos.json` y `doomschooling/index.html`.
