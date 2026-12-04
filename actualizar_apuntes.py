#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
actualizar_apuntes.py
---------------------
Escanea la estructura jerárquica de apuntes:
    /Curso/Asignatura/Examen/

E inyecta automáticamente el catálogo resultante en `index.html` entre las
etiquetas delimitadoras `// INICIO_DATOS` y `// FIN_DATOS`.

Uso:
    python actualizar_apuntes.py
    python actualizar_apuntes.py --json   (opcional: exporta también datos_apuntes.json)
"""

import argparse
from datetime import datetime
import json
import os
from pathlib import Path
import re
import sys

# Marcadores dentro de index.html donde se inyectará el objeto JS/JSON
MARCADOR_INICIO = "// INICIO_DATOS"
MARCADOR_FIN = "// FIN_DATOS"

# Marcadores dentro de doomschooling/index.html para el catálogo de vídeos
MARCADOR_VIDEOS_INICIO = "// INICIO_DATOS_VIDEOS"
MARCADOR_VIDEOS_FIN = "// FIN_DATOS_VIDEOS"
EXTENSIONES_VIDEO = {".mp4", ".m4v", ".webm", ".mov"}

# Carpetas que deben ignorarse en cualquier nivel por ser de sistema o herramientas
CARPETAS_SISTEMA = {
    "__pycache__",
    "node_modules",
    "venv",
    "env",
    "dist",
    "build",
    "System Volume Information",
    "$RECYCLE.BIN",
}

# Carpetas en la raíz del proyecto que no representan cursos académicos
CARPETAS_RAIZ_IGNORADAS = CARPETAS_SISTEMA | {
    "assets",
    "static",
    "css",
    "js",
    "img",
    "images",
    "fonts",
    "scratch",
    "doomschooling",
}

# Nombres típicos tras el prefijo numérico de curso que se normalizan a "Nº Curso"
NOMBRES_ORDINALES_CURSO = {
    "primero",
    "segundo",
    "tercero",
    "cuarto",
    "quinto",
    "sexto",
    "primer curso",
    "segundo curso",
    "tercer curso",
    "cuarto curso",
    "curso",
}

# Extensiones HTML admitidas para archivos sueltos en el nivel 3
EXTENSIONES_HTML = {".html", ".htm"}


def es_oculto_o_sistema(nombre: str, ignorar_extra: set[str] | None = None) -> bool:
    """Devuelve True si el archivo o carpeta es oculto o pertenece a sistema."""
    if nombre.startswith(".") or nombre.startswith("$"):
        return True
    if nombre in CARPETAS_SISTEMA:
        return True
    if ignorar_extra and nombre in ignorar_extra:
        return True
    return False


def extraer_prefijo_orden(nombre: str) -> tuple[int, str]:
    """
    Extrae un prefijo numérico inicial de ordenación (ej. '1_Primero' -> (1, 'Primero')).
    Si no existe prefijo numérico, devuelve (999999, nombre).
    """
    coincidencia = re.match(r"^(\d+)[_-]+(.+)$", nombre)
    if coincidencia:
        return int(coincidencia.group(1)), coincidencia.group(2)
    return 999999, nombre


def clave_orden_natural(texto: str) -> list[tuple[int, int | str]]:
    """Genera una clave para ordenación natural (ej. Tema 2 antes que Tema 10)."""
    partes = re.split(r"(\d+)", texto.casefold())
    clave: list[tuple[int, int | str]] = []
    for parte in partes:
        if not parte:
            continue
        if parte.isdigit():
            clave.append((0, int(parte)))
        else:
            clave.append((1, parte))
    return clave


def formatear_nombre(nombre_crudo: str, quitar_extension: bool = False) -> str:
    """
    Limpia un nombre de carpeta o archivo para mostrarlo en la interfaz:
    - Opcionalmente elimina la extensión (.html / .htm).
    - Elimina prefijos numéricos de ordenación iniciales (ej. '01_', '1-').
    - Reemplaza guiones bajos '_' por espacios y normaliza espacios múltiples.
    """
    texto = nombre_crudo
    if quitar_extension:
        texto = Path(texto).stem

    _, sin_prefijo = extraer_prefijo_orden(texto)
    limpio = sin_prefijo.replace("_", " ")
    limpio = re.sub(r"\s+", " ", limpio).strip()
    return limpio or texto


def formatear_nombre_curso(nombre_carpeta: str) -> tuple[int, str]:
    """
    Formatea una carpeta de nivel 1 (Curso).
    Ejemplos:
        '1_Primero'   -> (1, '1º Curso')
        '2_Segundo'   -> (2, '2º Curso')
        '5_Optativas' -> (5, 'Optativas')
        'Otros'       -> (999999, 'Otros')
    """
    orden, resto = extraer_prefijo_orden(nombre_carpeta)
    resto_limpio = re.sub(r"\s+", " ", resto.replace("_", " ")).strip()

    if orden != 999999:
        if resto_limpio.casefold() in NOMBRES_ORDINALES_CURSO:
            return orden, f"{orden}º Curso"
        return orden, resto_limpio or f"{orden}º Curso"

    if re.fullmatch(r"\d+", nombre_carpeta):
        numero = int(nombre_carpeta)
        return numero, f"{numero}º Curso"

    return orden, resto_limpio or nombre_carpeta


def listar_subdirectorios(ruta: Path, ignorar_extra: set[str] | None = None) -> list[Path]:
    """Devuelve las subcarpetas válidas (no ocultas ni de sistema) dentro de `ruta`."""
    try:
        entradas = list(ruta.iterdir())
    except OSError:
        return []

    return [
        entrada
        for entrada in entradas
        if entrada.is_dir() and not es_oculto_o_sistema(entrada.name, ignorar_extra)
    ]


def escanear_examenes(ruta_asignatura: Path, raiz: Path) -> list[dict]:
    """
    Escanea el nivel 3 (Examen / Tema) dentro de una carpeta de asignatura:
    - Archivos `.html` / `.htm` sueltos -> tipo 'archivo' (Tema / Apunte)
    - Subcarpetas que contengan `index.html` -> tipo 'carpeta' (Guía interactiva)
    """
    examenes: list[dict] = []

    try:
        entradas = list(ruta_asignatura.iterdir())
    except OSError:
        return examenes

    for entrada in entradas:
        if es_oculto_o_sistema(entrada.name):
            continue

        # Caso A: Archivo HTML suelto en nivel 3
        if entrada.is_file():
            # Ignorar el index.html principal o archivos que no sean HTML
            if entrada.name.casefold() == "index.html":
                continue
            if entrada.suffix.casefold() not in EXTENSIONES_HTML:
                continue

            orden, _ = extraer_prefijo_orden(entrada.stem)
            nombre_limpio = formatear_nombre(entrada.name, quitar_extension=True)
            ruta_relativa = entrada.relative_to(raiz).as_posix()

            examenes.append(
                {
                    "_orden": orden,
                    "nombre": nombre_limpio,
                    "ruta": ruta_relativa,
                    "tipo": "archivo",
                    "etiqueta": "Tema / Apunte",
                }
            )

        # Caso B: Subcarpeta propia con su index.html (guía interactiva / laboratorio)
        elif entrada.is_dir():
            archivo_index = entrada / "index.html"
            if not archivo_index.is_file():
                # Buscar también coincidencia sin importar mayúsculas (ej. Index.html)
                candidatos = [
                    f
                    for f in entrada.iterdir()
                    if f.is_file() and f.name.casefold() == "index.html"
                ]
                if not candidatos:
                    continue
                archivo_index = candidatos[0]

            orden, _ = extraer_prefijo_orden(entrada.name)
            nombre_limpio = formatear_nombre(entrada.name, quitar_extension=False)
            ruta_relativa = archivo_index.relative_to(raiz).as_posix()

            examenes.append(
                {
                    "_orden": orden,
                    "nombre": nombre_limpio,
                    "ruta": ruta_relativa,
                    "tipo": "carpeta",
                    "etiqueta": "Guía interactiva",
                }
            )

    # Ordenar primero por prefijo numérico (si existe) y después de forma natural
    examenes.sort(
        key=lambda item: (item["_orden"], clave_orden_natural(item["nombre"]))
    )

    # Eliminar clave auxiliar interna antes de serializar
    for item in examenes:
        item.pop("_orden", None)

    return examenes


def escanear_estructura(raiz: Path) -> dict:
    """
    Recorre los 3 niveles (/Curso/Asignatura/Examen/) desde `raiz`
    y devuelve la estructura de datos lista para serializar en JSON.
    """
    cursos: list[dict] = []

    carpetas_curso = listar_subdirectorios(raiz, ignorar_extra=CARPETAS_RAIZ_IGNORADAS)

    for carpeta_curso in carpetas_curso:
        orden_curso, nombre_curso = formatear_nombre_curso(carpeta_curso.name)
        asignaturas: list[dict] = []

        carpetas_asignatura = listar_subdirectorios(carpeta_curso)
        for carpeta_asig in carpetas_asignatura:
            orden_asig, _ = extraer_prefijo_orden(carpeta_asig.name)
            nombre_asig = formatear_nombre(carpeta_asig.name)
            examenes = escanear_examenes(carpeta_asig, raiz)

            asignaturas.append(
                {
                    "_orden": orden_asig,
                    "id": carpeta_asig.relative_to(raiz).as_posix(),
                    "nombre": nombre_asig,
                    "carpeta": carpeta_asig.name,
                    "cursoId": carpeta_curso.name,
                    "cursoNombre": nombre_curso,
                    "examenes": examenes,
                }
            )

        asignaturas.sort(
            key=lambda item: (item["_orden"], clave_orden_natural(item["nombre"]))
        )
        for item in asignaturas:
            item.pop("_orden", None)

        cursos.append(
            {
                "id": carpeta_curso.name,
                "orden": orden_curso,
                "nombre": nombre_curso,
                "carpeta": carpeta_curso.name,
                "asignaturas": asignaturas,
            }
        )

    cursos.sort(key=lambda c: (c["orden"], clave_orden_natural(c["nombre"])))

    return {
        "generado": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "cursos": cursos,
    }


def escanear_doomschooling(raiz_doomschooling: Path) -> dict:
    """
    Escanea la carpeta de vídeos de Doomschooling:
        doomschooling/videos/<Asignatura>/*.mp4

    Devuelve un catálogo con las asignaturas detectadas y la lista completa de vídeos.
    """
    ruta_videos = raiz_doomschooling / "videos"
    asignaturas: list[dict] = []
    videos: list[dict] = []

    if ruta_videos.is_dir():
        carpetas_asignatura = listar_subdirectorios(ruta_videos)
        for carpeta_asig in carpetas_asignatura:
            orden_asig, _ = extraer_prefijo_orden(carpeta_asig.name)
            nombre_asig = formatear_nombre(carpeta_asig.name)
            videos_asig: list[dict] = []

            try:
                entradas = list(carpeta_asig.iterdir())
            except OSError:
                entradas = []

            for entrada in entradas:
                if not entrada.is_file() or es_oculto_o_sistema(entrada.name):
                    continue
                if entrada.suffix.casefold() not in EXTENSIONES_VIDEO:
                    continue

                orden_vid, _ = extraer_prefijo_orden(entrada.stem)
                titulo = formatear_nombre(entrada.name, quitar_extension=True)
                ruta_rel = entrada.relative_to(raiz_doomschooling).as_posix()
                try:
                    stat = entrada.stat()
                    tamano = stat.st_size
                    modificado = datetime.fromtimestamp(stat.st_mtime).strftime(
                        "%Y-%m-%dT%H:%M:%S"
                    )
                except OSError:
                    tamano = 0
                    modificado = ""

                videos_asig.append(
                    {
                        "_orden": orden_vid,
                        "id": f"{carpeta_asig.name}/{entrada.name}",
                        "titulo": titulo,
                        "archivo": entrada.name,
                        "asignaturaId": carpeta_asig.name,
                        "asignaturaNombre": nombre_asig,
                        "ruta": ruta_rel,
                        "tamanoBytes": tamano,
                        "modificado": modificado,
                    }
                )

            videos_asig.sort(
                key=lambda item: (item["_orden"], clave_orden_natural(item["titulo"]))
            )
            for item in videos_asig:
                item.pop("_orden", None)

            asignaturas.append(
                {
                    "_orden": orden_asig,
                    "id": carpeta_asig.name,
                    "nombre": nombre_asig,
                    "carpeta": carpeta_asig.name,
                    "totalVideos": len(videos_asig),
                }
            )
            videos.extend(videos_asig)

    asignaturas.sort(
        key=lambda item: (item["_orden"], clave_orden_natural(item["nombre"]))
    )
    for item in asignaturas:
        item.pop("_orden", None)

    return {
        "generado": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "asignaturas": asignaturas,
        "videos": videos,
    }


def inyectar_datos_en_html(
    ruta_index: Path,
    datos: dict,
    marcador_inicio: str = MARCADOR_INICIO,
    marcador_fin: str = MARCADOR_FIN,
    variable_global: str = "window.DATOS_APUNTES",
) -> None:
    """
    Lee un HTML y sustituye el contenido entre `marcador_inicio` y
    `marcador_fin` con la asignación `<variable_global> = <json>;`.
    """
    if not ruta_index.is_file():
        raise FileNotFoundError(
            f"No se encontró el archivo principal en: {ruta_index}"
        )

    contenido = ruta_index.read_text(encoding="utf-8")

    pos_inicio = contenido.find(marcador_inicio)
    pos_fin = contenido.find(marcador_fin)

    if pos_inicio == -1 or pos_fin == -1 or pos_fin <= pos_inicio:
        raise ValueError(
            f"No se encontraron los marcadores '{marcador_inicio}' y "
            f"'{marcador_fin}' válidos dentro de {ruta_index.name}."
        )

    # Determinar indentación de la línea que contiene marcador_inicio
    inicio_linea = contenido.rfind("\n", 0, pos_inicio)
    indentacion = ""
    if inicio_linea != -1:
        prefijo_linea = contenido[inicio_linea + 1 : pos_inicio]
        if prefijo_linea.isspace():
            indentacion = prefijo_linea

    json_formateado = json.dumps(datos, ensure_ascii=False, indent=2)
    # Evitar que una secuencia '</script>' literal rompa el bloque <script>
    json_seguro = json_formateado.replace("</", "<\\/")
    json_indentado = "\n".join(
        f"{indentacion}{linea}" if i > 0 else linea
        for i, linea in enumerate(json_seguro.splitlines())
    )

    bloque_nuevo = (
        f"{marcador_inicio}\n"
        f"{indentacion}{variable_global} = {json_indentado};\n"
        f"{indentacion}"
    )

    contenido_actualizado = (
        contenido[:pos_inicio] + bloque_nuevo + contenido[pos_fin:]
    )
    ruta_index.write_text(contenido_actualizado, encoding="utf-8")


def main() -> int:
    """Punto de entrada principal del script."""
    parser = argparse.ArgumentParser(
        description="Escanea /Curso/Asignatura/Examen/ y actualiza index.html."
    )
    parser.add_argument(
        "--json",
        action="store_true",
        help="Exporta además una copia en datos_apuntes.json en la raíz.",
    )
    args = parser.parse_args()

    # Detectar la raíz del proyecto usando la ruta absoluta del propio script
    ruta_script = os.path.abspath(__file__)
    raiz_proyecto = Path(os.path.dirname(ruta_script))
    ruta_index = raiz_proyecto / "index.html"

    datos = escanear_estructura(raiz_proyecto)

    try:
        inyectar_datos_en_html(ruta_index, datos)
    except (FileNotFoundError, ValueError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    if args.json:
        ruta_json = raiz_proyecto / "datos_apuntes.json"
        ruta_json.write_text(
            json.dumps(datos, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        print(f"Exportado JSON adicional en: {ruta_json.name}")

    # Actualizar también Doomschooling si existe la carpeta
    raiz_doomschooling = raiz_proyecto / "doomschooling"
    datos_videos = None
    if raiz_doomschooling.is_dir():
        datos_videos = escanear_doomschooling(raiz_doomschooling)
        ruta_videos_json = raiz_doomschooling / "videos.json"
        ruta_videos_json.write_text(
            json.dumps(datos_videos, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
        ruta_index_doom = raiz_doomschooling / "index.html"
        if ruta_index_doom.is_file():
            try:
                inyectar_datos_en_html(
                    ruta_index_doom,
                    datos_videos,
                    marcador_inicio=MARCADOR_VIDEOS_INICIO,
                    marcador_fin=MARCADOR_VIDEOS_FIN,
                    variable_global="window.DATOS_DOOMSCHOOLING",
                )
            except ValueError as exc:
                print(f"[AVISO] Doomschooling: {exc}", file=sys.stderr)

    total_cursos = len(datos["cursos"])
    total_asignaturas = sum(len(c["asignaturas"]) for c in datos["cursos"])
    total_examenes = sum(
        len(a["examenes"]) for c in datos["cursos"] for a in c["asignaturas"]
    )

    print("Actualizacion completada correctamente.")
    print(f"  Raiz del proyecto : {raiz_proyecto}")
    print(f"  Archivo actualizado: {ruta_index.name}")
    print(f"  Cursos detectados : {total_cursos}")
    print(f"  Asignaturas       : {total_asignaturas}")
    print(f"  Apuntes / Examenes: {total_examenes}")
    if datos_videos is not None:
        print(
            f"  Doomschooling     : {len(datos_videos['asignaturas'])} asignaturas · "
            f"{len(datos_videos['videos'])} videos"
        )

    if total_cursos == 0:
        print(
            "\nNota: No se encontraron carpetas de curso en la raiz.\n"
            "Crea carpetas siguiendo el formato /1_Primero/Asignatura/Examen.html "
            "y vuelve a ejecutar este script."
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
