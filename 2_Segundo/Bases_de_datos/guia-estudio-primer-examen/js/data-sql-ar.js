/* ==========================================================================
   Consultas SQL y Álgebra Relacional: BD Profesores (28) + Patrones Banca (6)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  BBDD.PROFESORES_DDL = `-- Esquema Relacional completo de la BD de Profesores (PostgreSQL / SQL estándar)
CREATE TABLE Despachos (
  Numero   VARCHAR(10) PRIMARY KEY,
  Sector   VARCHAR(30) NOT NULL,
  Planta   INTEGER NOT NULL,
  Pasillo  INTEGER NOT NULL,
  Puerta   INTEGER NOT NULL
);

CREATE TABLE Profesores (
  IDP              INTEGER PRIMARY KEY,
  Nombre           VARCHAR(50) NOT NULL,
  Apellidos        VARCHAR(80) NOT NULL,
  Numero_despacho  VARCHAR(10) REFERENCES Despachos(Numero) -- Nullable: puede no tener despacho
);

CREATE TABLE Asignaturas (
  codalf           VARCHAR(12) PRIMARY KEY,
  Nombre           VARCHAR(100) NOT NULL,
  IDP_coordinador  INTEGER NOT NULL REFERENCES Profesores(IDP)
);

CREATE TABLE Imparten (
  IDP     INTEGER REFERENCES Profesores(IDP),
  codalf  VARCHAR(12) REFERENCES Asignaturas(codalf),
  PRIMARY KEY (IDP, codalf)
);`;

  BBDD.CONSULTAS_PROFESORES_AP23 = [
    {
      id: 'p23-1',
      numero: '2.1 / 3.1',
      categoria: 'Básicas',
      enunciado: 'Obtener nombre y apellidos de todos los profesores.',
      ar: '<span class="ar-op">Π</span><sub>Nombre, Apellidos</sub>(Profesores)',
      sql: 'SELECT DISTINCT Nombre, Apellidos\nFROM Profesores;',
      nota: 'En Álgebra Relacional Π elimina duplicados automáticamente; en SQL se añade DISTINCT si se busca equivalencia exacta de conjunto (sin DISTINCT devuelve todas las filas aunque haya homónimos).'
    },
    {
      id: 'p23-2',
      numero: '2.2 / 3.2',
      categoria: 'Básicas',
      enunciado: 'Obtener el código de la asignatura de Estadística.',
      ar: '<span class="ar-op">Π</span><sub>codalf</sub>(<span class="ar-op">σ</span><sub>Nombre = \'Estadística\'</sub>(Asignaturas))',
      sql: 'SELECT codalf\nFROM Asignaturas\nWHERE Nombre = \'Estadística\';',
      nota: 'Primero selección σ para filtrar las tuplas y después proyección Π para quedarnos solo con codalf.'
    },
    {
      id: 'p23-3',
      numero: '2.3 / 3.3',
      categoria: 'Básicas',
      enunciado: 'Obtener el código de la asignatura y el nombre de las asignaturas de Base de Datos.',
      ar: '<span class="ar-op">Π</span><sub>codalf, Nombre</sub>(<span class="ar-op">σ</span><sub>Nombre LIKE \'%Base de Datos%\'</sub>(Asignaturas))',
      sql: 'SELECT codalf, Nombre\nFROM Asignaturas\nWHERE Nombre ILIKE \'%Base de Datos%\';\n-- En SQL estándar: WHERE Nombre LIKE \'%Base de Datos%\'',
      nota: 'Si hubiera varias asignaturas (ej. "Base de Datos I", "Bases de Datos Avanzadas"), el patrón %Base%Dato% o LIKE \'%Base de Datos%\' las recoge todas.'
    },
    {
      id: 'p23-4',
      numero: '2.4 / 3.4',
      categoria: 'Conjuntos',
      enunciado: 'Obtener el nombre y apellidos de los profesores que no tienen ningún apellido terminado en "ez".',
      ar: '<span class="ar-op">Π</span><sub>Nombre, Apellidos</sub>(<span class="ar-op">σ</span><sub>¬(Apellidos LIKE \'%ez\' ∨ Apellidos LIKE \'%ez %\')</sub>(Profesores))\n<br><small>Forma con diferencia: <span class="ar-op">Π</span><sub>Nombre, Apellidos</sub>(Profesores) - <span class="ar-op">Π</span><sub>Nombre, Apellidos</sub>(<span class="ar-op">σ</span><sub>Apellidos LIKE \'%ez\' ∨ Apellidos LIKE \'%ez %\'</sub>(Profesores))</small>',
      sql: 'SELECT Nombre, Apellidos\nFROM Profesores\nWHERE Apellidos NOT LIKE \'%ez\'\n  AND Apellidos NOT LIKE \'%ez %\';',
      nota: '¡Trampa clásica! Un profesor tiene dos apellidos en un único atributo Apellidos (ej. "Pérez García" o "García López"). Comprobar solo "%ez" dejaría pasar "Pérez García", por eso se excluye también "%ez %".'
    },
    {
      id: 'p23-5',
      numero: '2.5 / 3.5',
      categoria: 'Joins',
      enunciado: 'Nombre de los profesores que tengan despacho en la 3ª planta.',
      ar: '<span class="ar-op">Π</span><sub>Profesores.Nombre</sub>(Profesores <span class="ar-op">⋈</span><sub>Numero_despacho = Numero ∧ Planta = 3</sub> Despachos)',
      sql: 'SELECT DISTINCT P.Nombre\nFROM Profesores P\nJOIN Despachos D ON P.Numero_despacho = D.Numero\nWHERE D.Planta = 3;',
      nota: 'No podemos usar Natural Join (⋈) directamente porque la FK en Profesores se llama Numero_despacho y en Despachos se llama Numero. Se usa θ-join (⋈_θ) o renombramiento ρ.'
    },
    {
      id: 'p23-6',
      numero: '2.6 / 3.6',
      categoria: 'Joins',
      enunciado: 'Obtener nombre y apellidos de todos los profesores que imparten alguna asignatura de Base de Datos.',
      ar: '<span class="ar-op">Π</span><sub>P.Nombre, P.Apellidos</sub>(<span class="ar-op">ρ</span><sub>P</sub>(Profesores) <span class="ar-op">⋈</span><sub>P.IDP = Imparten.IDP</sub> Imparten <span class="ar-op">⋈</span><sub>Imparten.codalf = A.codalf</sub> <span class="ar-op">σ</span><sub>Nombre = \'Base de Datos\'</sub>(<span class="ar-op">ρ</span><sub>A</sub>(Asignaturas)))',
      sql: 'SELECT DISTINCT P.Nombre, P.Apellidos\nFROM Profesores P\nJOIN Imparten I ON P.IDP = I.IDP\nJOIN Asignaturas A ON I.codalf = A.codalf\nWHERE A.Nombre LIKE \'%Base de Datos%\';',
      nota: '¡OJO EXAMEN! Profesores y Asignaturas comparten una columna llamada Nombre. Si escribes Profesores ⋈ Imparten ⋈ Asignaturas con Natural Join, ¡exigirías Profesores.Nombre = Asignaturas.Nombre! Solución: usar θ-join o renombrar Asignaturas(codalf, NomAsig, IDP_coord).'
    },
    {
      id: 'p23-7',
      numero: '2.7 / 3.7',
      categoria: 'Conjuntos',
      enunciado: 'Profesores que imparten la asignatura de Base de Datos y tienen despacho en la tercera planta.',
      ar: '(<span class="ar-op">Π</span><sub>P.IDP, P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP=I.IDP</sub> Imparten I <span class="ar-op">⋈</span><sub>I.codalf=A.codalf</sub> <span class="ar-op">σ</span><sub>A.Nombre=\'Base de Datos\'</sub>(A)))\n<span class="ar-op">∩</span>\n(<span class="ar-op">Π</span><sub>P.IDP, P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.Numero_despacho=D.Numero</sub> <span class="ar-op">σ</span><sub>Planta=3</sub>(Despachos D)))',
      sql: 'SELECT DISTINCT P.IDP, P.Nombre, P.Apellidos\nFROM Profesores P\nJOIN Imparten I ON P.IDP = I.IDP\nJOIN Asignaturas A ON I.codalf = A.codalf\nJOIN Despachos D ON P.Numero_despacho = D.Numero\nWHERE A.Nombre = \'Base de Datos\'\n  AND D.Planta = 3;',
      nota: 'Incluir IDP antes de hacer la intersección ∩ evita confundir a dos profesores distintos con el mismo nombre y apellidos.'
    },
    {
      id: 'p23-8',
      numero: '2.8 / 3.8',
      categoria: 'Conjuntos',
      enunciado: 'Profesores que imparten la asignatura de Base de Datos o tienen despacho en la tercera planta.',
      ar: '(<span class="ar-op">Π</span><sub>P.IDP, P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP=I.IDP</sub> Imparten I <span class="ar-op">⋈</span><sub>I.codalf=A.codalf</sub> <span class="ar-op">σ</span><sub>A.Nombre=\'Base de Datos\'</sub>(A)))\n<span class="ar-op">∪</span>\n(<span class="ar-op">Π</span><sub>P.IDP, P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.Numero_despacho=D.Numero</sub> <span class="ar-op">σ</span><sub>Planta=3</sub>(Despachos D)))',
      sql: '(SELECT P.IDP, P.Nombre, P.Apellidos\n FROM Profesores P\n JOIN Imparten I ON P.IDP = I.IDP\n JOIN Asignaturas A ON I.codalf = A.codalf\n WHERE A.Nombre = \'Base de Datos\')\nUNION\n(SELECT P.IDP, P.Nombre, P.Apellidos\n FROM Profesores P\n JOIN Despachos D ON P.Numero_despacho = D.Numero\n WHERE D.Planta = 3);',
      nota: 'UNION elimina duplicados automáticamente (igual que ∪ en Álgebra Relacional). Ambas subconsultas deben tener exactamente las mismas columnas y tipos compatibles.'
    },
    {
      id: 'p23-9',
      numero: '2.9 / 3.9',
      categoria: 'Joins',
      enunciado: 'Lista de Nombre y apellidos de los profesores y su correspondiente despacho.',
      ar: '<span class="ar-op">Π</span><sub>Nombre, Apellidos, Numero_despacho</sub>(Profesores)\n<br><small>Si se quieren todos los datos del despacho sin perder profesores sin despacho: <span class="ar-op">Π</span><sub>Nombre, Apellidos, Numero, Planta, Sector</sub>(Profesores <span class="ar-op">⟕</span><sub>Numero_despacho = Numero</sub> Despachos)</small>',
      sql: 'SELECT P.Nombre, P.Apellidos, P.Numero_despacho\nFROM Profesores P;\n-- Con datos del despacho incluyendo profesores sin despacho:\nSELECT P.Nombre, P.Apellidos, D.Numero, D.Sector, D.Planta\nFROM Profesores P\nLEFT JOIN Despachos D ON P.Numero_despacho = D.Numero;',
      nota: 'Usar LEFT OUTER JOIN (⟕) garantiza que no desaparezcan profesores que aún tienen Numero_despacho = NULL.'
    },
    {
      id: 'p23-10',
      numero: '2.10 / 3.10',
      categoria: 'Conjuntos',
      enunciado: 'Lista los despachos que no tienen asignado ningún profesor.',
      ar: '<span class="ar-op">Π</span><sub>Numero</sub>(Despachos) - <span class="ar-op">Π</span><sub>Numero_despacho</sub>(<span class="ar-op">σ</span><sub>Numero_despacho IS NOT NULL</sub>(Profesores))',
      sql: 'SELECT D.Numero\nFROM Despachos D\nWHERE D.Numero NOT IN (\n  SELECT P.Numero_despacho\n  FROM Profesores P\n  WHERE P.Numero_despacho IS NOT NULL\n);\n-- Alternativa segura con NOT EXISTS o EXCEPT:\nSELECT Numero FROM Despachos\nEXCEPT\nSELECT Numero_despacho FROM Profesores WHERE Numero_despacho IS NOT NULL;',
      nota: '¡TRAMPA MORTAL DE SQL! Si usas NOT IN (SELECT Numero_despacho FROM Profesores) y algún profesor tiene Numero_despacho = NULL, la condición x NOT IN (..., NULL) evalúa a UNKNOWN para TODAS las filas y devuelve 0 resultados. ¡Siempre filtra IS NOT NULL o usa NOT EXISTS!'
    }
  ];

  BBDD.CONSULTAS_PROFESORES_AP4 = [
    {
      id: 'p4-1', numero: '4.1', categoria: 'Básicas',
      enunciado: 'Mostrar código de asignatura y nombre de asignaturas que sean de Base de Datos.',
      ar: '<span class="ar-op">Π</span><sub>codalf, Nombre</sub>(<span class="ar-op">σ</span><sub>Nombre LIKE \'%Base de Datos%\'</sub>(Asignaturas))',
      sql: 'SELECT codalf, Nombre\nFROM Asignaturas\nWHERE Nombre LIKE \'%Base de Datos%\';',
      nota: 'Idéntica a 3.3.'
    },
    {
      id: 'p4-2', numero: '4.2', categoria: 'Joins',
      enunciado: 'Mostrar el nombre de los profesores que coordinan alguna asignatura.',
      ar: '<span class="ar-op">Π</span><sub>P.Nombre</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP = A.IDP_coordinador</sub> Asignaturas A)',
      sql: 'SELECT DISTINCT P.Nombre\nFROM Profesores P\nJOIN Asignaturas A ON P.IDP = A.IDP_coordinador;',
      nota: 'DISTINCT evita repetir el nombre si un profesor coordina varias asignaturas.'
    },
    {
      id: 'p4-3', numero: '4.3', categoria: 'Conjuntos',
      enunciado: 'Mostrar el nombre de los profesores que no coordinan ninguna asignatura.',
      ar: '<span class="ar-op">Π</span><sub>Nombre</sub>(Profesores <span class="ar-op">⋈</span> (<span class="ar-op">Π</span><sub>IDP</sub>(Profesores) - <span class="ar-op">ρ</span><sub>(IDP)</sub>(<span class="ar-op">Π</span><sub>IDP_coordinador</sub>(Asignaturas))))',
      sql: 'SELECT Nombre\nFROM Profesores\nWHERE IDP NOT IN (\n  SELECT IDP_coordinador FROM Asignaturas\n);',
      nota: '¡Ojo en AR! No restes Π_Nombre(Profesores) - Π_Nombre(Coordinadores) directamente porque dos profesores distintos podrían llamarse igual ("Carlos"). Resta siempre por clave primaria IDP.'
    },
    {
      id: 'p4-4', numero: '4.4', categoria: 'Joins',
      enunciado: 'Obtener nombre y apellidos de todos los profesores que imparten alguna asignatura de Base de Datos.',
      ar: '<span class="ar-op">Π</span><sub>P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP=I.IDP</sub> Imparten I <span class="ar-op">⋈</span><sub>I.codalf=A.codalf</sub> <span class="ar-op">σ</span><sub>A.Nombre LIKE \'%Base de Datos%\'</sub>(Asignaturas A))',
      sql: 'SELECT DISTINCT P.Nombre, P.Apellidos\nFROM Profesores P\nJOIN Imparten I ON P.IDP = I.IDP\nJOIN Asignaturas A ON I.codalf = A.codalf\nWHERE A.Nombre LIKE \'%Base de Datos%\';',
      nota: 'Equivalente a 3.6.'
    },
    {
      id: 'p4-5', numero: '4.5', categoria: 'Conjuntos',
      enunciado: 'Muestra el número de despacho que no tenga ningún profesor asignado.',
      ar: '<span class="ar-op">Π</span><sub>Numero</sub>(Despachos) - <span class="ar-op">Π</span><sub>Numero_despacho</sub>(<span class="ar-op">σ</span><sub>Numero_despacho IS NOT NULL</sub>(Profesores))',
      sql: 'SELECT D.Numero\nFROM Despachos D\nLEFT JOIN Profesores P ON D.Numero = P.Numero_despacho\nWHERE P.IDP IS NULL;',
      nota: 'El patrón LEFT JOIN ... WHERE P.PK IS NULL es otra forma elegante y segura frente a nulos.'
    },
    {
      id: 'p4-6', numero: '4.6', categoria: 'DML/Vistas',
      enunciado: 'Borrar el despacho N342 y los profesores que tengan asignado ese despacho.',
      ar: 'Profesores ← Profesores - <span class="ar-op">σ</span><sub>Numero_despacho=\'N342\'</sub>(Profesores)\n<br>Despachos ← Despachos - <span class="ar-op">σ</span><sub>Numero=\'N342\'</sub>(Despachos)',
      sql: '-- ¡Orden obligatorio por Integridad Referencial!\n-- 1º Borrar (o limpiar) referencias en tablas hijas si los profesores impartieran/coordinaran,\n-- 2º Borrar profesores del despacho N342,\n-- 3º Borrar el despacho N342.\nDELETE FROM Profesores WHERE Numero_despacho = \'N342\';\nDELETE FROM Despachos WHERE Numero = \'N342\';',
      nota: 'Si borras Despachos antes que Profesores, la FK Numero_despacho → Despachos(Numero) rechazará el DELETE por violación de integridad referencial (salvo ON DELETE CASCADE).'
    },
    {
      id: 'p4-7', numero: '4.7', categoria: 'Agregación',
      enunciado: 'Mostrar el número de despachos por planta.',
      ar: '<sub>Planta</sub> <span class="ar-op">𝒢</span><sub>count(Numero) as num_despachos</sub>(Despachos)',
      sql: 'SELECT Planta, COUNT(*) AS num_despachos\nFROM Despachos\nGROUP BY Planta\nORDER BY Planta;',
      nota: 'Cada despacho es una fila única en Despachos, luego COUNT(*) y COUNT(Numero) coinciden.'
    },
    {
      id: 'p4-8', numero: '4.8', categoria: 'Agregación',
      enunciado: 'Mostrar el número de cada despacho junto con el número de profesores que hay en dichos despachos.',
      ar: '<sub>D.Numero</sub> <span class="ar-op">𝒢</span><sub>count(P.IDP) as num_profesores</sub>(Despachos D <span class="ar-op">⟕</span><sub>D.Numero = P.Numero_despacho</sub> Profesores P)',
      sql: 'SELECT D.Numero, COUNT(P.IDP) AS num_profesores\nFROM Despachos D\nLEFT JOIN Profesores P ON D.Numero = P.Numero_despacho\nGROUP BY D.Numero;',
      nota: '¡TRAMPA CLÁSICA! Usa LEFT JOIN + COUNT(P.IDP) (NO COUNT(*)), porque si un despacho está vacío, COUNT(*) devolvería 1 por la fila rellena con NULL, mientras COUNT(P.IDP) ignora los NULL y devuelve 0.'
    },
    {
      id: 'p4-9', numero: '4.9', categoria: 'Agregación',
      enunciado: 'Mostrar el número de los despachos que están ocupados por más de un profesor.',
      ar: '<span class="ar-op">Π</span><sub>Numero_despacho</sub>(<span class="ar-op">σ</span><sub>num_prof &gt; 1</sub>(<sub>Numero_despacho</sub> <span class="ar-op">𝒢</span><sub>count(IDP) as num_prof</sub>(<span class="ar-op">σ</span><sub>Numero_despacho IS NOT NULL</sub>(Profesores))))',
      sql: 'SELECT Numero_despacho\nFROM Profesores\nWHERE Numero_despacho IS NOT NULL\nGROUP BY Numero_despacho\nHAVING COUNT(*) > 1;',
      nota: 'Las condiciones sobre funciones agregadas (COUNT(*) > 1) SIEMPRE van en HAVING, nunca en WHERE.'
    },
    {
      id: 'p4-10', numero: '4.10', categoria: 'Joins',
      enunciado: 'Mostrar el nombre y apellidos de los profesores que coordinan alguna asignatura.',
      ar: '<span class="ar-op">Π</span><sub>P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP = A.IDP_coordinador</sub> Asignaturas A)',
      sql: 'SELECT DISTINCT P.Nombre, P.Apellidos\nFROM Profesores P\nJOIN Asignaturas A ON P.IDP = A.IDP_coordinador;',
      nota: 'También puede resolverse con WHERE IDP IN (SELECT IDP_coordinador FROM Asignaturas).'
    },
    {
      id: 'p4-11', numero: '4.11', categoria: 'Joins',
      enunciado: 'Mostrar el nombre de los profesores que coordinan asignaturas junto a la asignatura que coordinan y el número de despacho que tienen.',
      ar: '<span class="ar-op">Π</span><sub>P.Nombre, A.Nombre, P.Numero_despacho</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP = A.IDP_coordinador</sub> Asignaturas A)',
      sql: 'SELECT P.Nombre AS profesor, A.Nombre AS asignatura, P.Numero_despacho\nFROM Profesores P\nJOIN Asignaturas A ON P.IDP = A.IDP_coordinador;',
      nota: 'Usar alias (AS profesor, AS asignatura) evita columnas duplicadas con el mismo nombre Nombre.'
    },
    {
      id: 'p4-12', numero: '4.12', categoria: 'DML/Vistas',
      enunciado: 'Insertar un profesor y un despacho con: Idf=8, Alberto Garcés, sin despacho asignado; Despacho N342, zona Norte, planta 3, pasillo 4, puerta 2.',
      ar: 'Profesores ← Profesores <span class="ar-op">∪</span> {(8, \'Alberto\', \'Garcés\', null)}\n<br>Despachos ← Despachos <span class="ar-op">∪</span> {(\'N342\', \'Norte\', 3, 4, 2)}',
      sql: 'INSERT INTO Despachos (Numero, Sector, Planta, Pasillo, Puerta)\nVALUES (\'N342\', \'Norte\', 3, 4, 2);\n\nINSERT INTO Profesores (IDP, Nombre, Apellidos, Numero_despacho)\nVALUES (8, \'Alberto\', \'Garcés\', NULL);',
      nota: 'En el PDF aparece escrito "Idf=8" por errata tipográfica: corresponde al atributo IDP del diagrama E-R. Como Alberto entra sin despacho, el orden de inserción entre Despachos y Profesores aquí es indistinto, pero insertar Despachos primero es buena costumbre.'
    },
    {
      id: 'p4-13', numero: '4.13', categoria: 'Conjuntos',
      enunciado: 'Mostrar despachos vacíos que no tengan ningún profesor asignado.',
      ar: 'Despachos <span class="ar-op">⋈</span> (<span class="ar-op">Π</span><sub>Numero</sub>(Despachos) - <span class="ar-op">Π</span><sub>Numero_despacho</sub>(<span class="ar-op">σ</span><sub>Numero_despacho IS NOT NULL</sub>(Profesores)))',
      sql: 'SELECT D.*\nFROM Despachos D\nWHERE NOT EXISTS (\n  SELECT 1 FROM Profesores P\n  WHERE P.Numero_despacho = D.Numero\n);',
      nota: 'NOT EXISTS es inmune a valores NULL y devuelve toda la fila del despacho vacío.'
    },
    {
      id: 'p4-14', numero: '4.14', categoria: 'DML/Vistas',
      enunciado: 'Modificar el número de despacho a N342 para aquellos profesores que no tengan despacho asignado.',
      ar: 'Profesores ← <span class="ar-op">Π</span><sub>IDP, Nombre, Apellidos, \'N342\'</sub>(<span class="ar-op">σ</span><sub>Numero_despacho IS NULL</sub>(Profesores)) <span class="ar-op">∪</span> <span class="ar-op">σ</span><sub>Numero_despacho IS NOT NULL</sub>(Profesores)',
      sql: 'UPDATE Profesores\nSET Numero_despacho = \'N342\'\nWHERE Numero_despacho IS NULL;',
      nota: '¡Nunca escribas = NULL! En SQL comparar con NULL siempre da UNKNOWN; es obligatorio usar IS NULL.'
    },
    {
      id: 'p4-15', numero: '4.15', categoria: 'DML/Vistas',
      enunciado: 'Crear una vista con todas las asignaturas, el nombre y apellidos del profesor que la coordina y el número de despacho que ocupa.',
      ar: 'Vista_Coordinacion ← <span class="ar-op">Π</span><sub>A.codalf, A.Nombre, P.Nombre, P.Apellidos, P.Numero_despacho</sub>(Asignaturas A <span class="ar-op">⋈</span><sub>A.IDP_coordinador = P.IDP</sub> Profesores P)',
      sql: 'CREATE VIEW Vista_Asignaturas_Coordinador AS\nSELECT A.codalf, A.Nombre AS asignatura,\n       P.Nombre AS nombre_prof, P.Apellidos, P.Numero_despacho\nFROM Asignaturas A\nJOIN Profesores P ON A.IDP_coordinador = P.IDP;',
      nota: 'Es obligatorio renombrar A.Nombre y P.Nombre porque una vista no puede tener dos columnas con el mismo nombre.'
    },
    {
      id: 'p4-16', numero: '4.16', categoria: 'Agregación',
      enunciado: 'Muestra el número de la planta y la cantidad total de profesores que tienen su despacho en ella.',
      ar: '<sub>D.Planta</sub> <span class="ar-op">𝒢</span><sub>count(P.IDP) as total_profesores</sub>(Despachos D <span class="ar-op">⟕</span><sub>D.Numero = P.Numero_despacho</sub> Profesores P)',
      sql: 'SELECT D.Planta, COUNT(P.IDP) AS total_profesores\nFROM Despachos D\nLEFT JOIN Profesores P ON D.Numero = P.Numero_despacho\nGROUP BY D.Planta\nORDER BY D.Planta;',
      nota: 'Con LEFT JOIN + COUNT(P.IDP) también salen con 0 las plantas cuyos despachos están vacíos.'
    },
    {
      id: 'p4-17', numero: '4.17', categoria: 'Agregación',
      enunciado: 'Calcula la media de asignaturas que imparte un profesor en la universidad (total de asignaturas impartidas dividido entre los profesores que imparten clase).',
      ar: 'temp ← <sub>IDP</sub> <span class="ar-op">𝒢</span><sub>count(codalf) as num_asig</sub>(Imparten)\n<br><span class="ar-op">𝒢</span><sub>avg(num_asig) as media</sub>(temp)',
      sql: 'SELECT COUNT(*)::NUMERIC / COUNT(DISTINCT IDP) AS media_asignaturas\nFROM Imparten;\n\n-- Forma equivalente con relación derivada:\nSELECT AVG(num_asig) AS media_asignaturas\nFROM (\n  SELECT IDP, COUNT(*) AS num_asig\n  FROM Imparten\n  GROUP BY IDP\n) AS t;',
      nota: '¡Ojo en PostgreSQL! Dividir entero / entero trunca decimales (ej. 5/2 = 2). Castear a ::NUMERIC o * 1.0 evita pérdida de decimales. Además, no usar COUNT(DISTINCT Profesores.IDP) porque el enunciado pide dividir entre los que imparten clase.'
    },
    {
      id: 'p4-18', numero: '4.18', categoria: 'Subconsultas',
      enunciado: 'Obtener el nombre y apellidos del profesor (o profesores) que coordina el mayor número de asignaturas.',
      ar: 'conteo ← <sub>IDP_coordinador</sub> <span class="ar-op">𝒢</span><sub>count(codalf) as total</sub>(Asignaturas)\n<br>maximo ← <span class="ar-op">𝒢</span><sub>max(total) as max_tot</sub>(conteo)\n<br><span class="ar-op">Π</span><sub>P.Nombre, P.Apellidos</sub>(Profesores P <span class="ar-op">⋈</span><sub>P.IDP = C.IDP_coordinador ∧ C.total = M.max_tot</sub> (conteo C <span class="ar-op">×</span> maximo M))',
      sql: 'WITH conteo AS (\n  SELECT IDP_coordinador, COUNT(*) AS total\n  FROM Asignaturas\n  GROUP BY IDP_coordinador\n)\nSELECT P.Nombre, P.Apellidos, C.total\nFROM Profesores P\nJOIN conteo C ON P.IDP = C.IDP_coordinador\nWHERE C.total >= ALL (SELECT total FROM conteo);',
      nota: '¡NO uses LIMIT 1! Si dos profesores empatan con el máximo, LIMIT 1 devolvería solo uno. Usar >= ALL (...) o = (SELECT MAX(total) ...) devuelve todos los empatados.'
    }
  ];

  BBDD.PATRONES_BANCA = [
    {
      id: 'ban-1',
      numero: 'Patrón 1',
      categoria: 'Subconsultas',
      enunciado: 'División / Continencia de conjuntos: Clientes que tienen cuenta en TODAS las sucursales de Barcelona (U3.3 Diap. 3 y 27).',
      ar: 'B ← <span class="ar-op">Π</span><sub>nombre_sucursal</sub>(<span class="ar-op">σ</span><sub>ciudad_sucursal=\'Barcelona\'</sub>(sucursal))\n<br>A ← <span class="ar-op">Π</span><sub>nombre_cliente, nombre_sucursal</sub>(impositor <span class="ar-op">⋈</span> cuenta)\n<br>Resultado ← A <span class="ar-op">÷</span> B',
      sql: 'SELECT DISTINCT S.nombre_cliente\nFROM impositor S\nWHERE NOT EXISTS (\n  -- B: sucursales de Barcelona\n  SELECT nombre_sucursal FROM sucursal WHERE ciudad_sucursal = \'Barcelona\'\n  EXCEPT\n  -- A: sucursales donde S tiene cuenta\n  SELECT C.nombre_sucursal\n  FROM impositor I JOIN cuenta C ON I.numero_cuenta = C.numero_cuenta\n  WHERE I.nombre_cliente = S.nombre_cliente\n);',
      nota: 'Regla de oro U3.3: "A contiene a B" ⇔ NOT EXISTS (B EXCEPT A).'
    },
    {
      id: 'ban-2',
      numero: 'Patrón 2',
      categoria: 'Básicas',
      enunciado: 'Hallar el máximo saldo sin usar funciones agregadas (Operador ρ · U3.2 Diap. 18).',
      ar: 'no_max ← <span class="ar-op">Π</span><sub>cuenta.saldo</sub>(<span class="ar-op">σ</span><sub>cuenta.saldo &lt; d.saldo</sub>(cuenta <span class="ar-op">×</span> <span class="ar-op">ρ</span><sub>d</sub>(cuenta)))\n<br><span class="ar-op">Π</span><sub>saldo</sub>(cuenta) - no_max',
      sql: 'SELECT DISTINCT saldo\nFROM cuenta\nWHERE saldo >= ALL (SELECT saldo FROM cuenta);',
      nota: 'En AR básica no existe max(): se buscan los saldos para los que existe otro mayor y se restan del total.'
    },
    {
      id: 'ban-3',
      numero: 'Patrón 3',
      categoria: 'Subconsultas',
      enunciado: 'SOME vs. ALL: Sucursales con activos mayores que AL MENOS una (SOME) o que TODAS (ALL) las sucursales de Barcelona (U3.3 Diap. 23–24).',
      ar: '<span class="ar-op">Π</span><sub>S1.nombre_sucursal</sub>(<span class="ar-op">σ</span><sub>S1.activos &gt; S2.activos</sub>(<span class="ar-op">ρ</span><sub>S1</sub>(sucursal) <span class="ar-op">×</span> <span class="ar-op">ρ</span><sub>S2</sub>(<span class="ar-op">σ</span><sub>ciudad=\'Barcelona\'</sub>(sucursal))))',
      sql: '-- Mayor que al menos una (SOME):\nSELECT nombre_sucursal FROM sucursal\nWHERE activos > SOME (SELECT activos FROM sucursal WHERE ciudad_sucursal = \'Barcelona\');\n\n-- Mayor que todas (ALL):\nSELECT nombre_sucursal FROM sucursal\nWHERE activos > ALL (SELECT activos FROM sucursal WHERE ciudad_sucursal = \'Barcelona\');',
      nota: 'SOME es sinónimo de ANY. Cuidado: > ALL sobre una subconsulta vacía devuelve TRUE, y si contiene NULL devuelve UNKNOWN.'
    },
    {
      id: 'ban-4',
      numero: 'Patrón 4',
      categoria: 'Agregación',
      enunciado: 'Cláusula WITH: Sucursales cuyo saldo total es mayor o igual que la media de los saldos totales de todas las sucursales (U3.3 Diap. 32).',
      ar: 'totales ← <sub>nombre_sucursal</sub> <span class="ar-op">𝒢</span><sub>sum(saldo) as total</sub>(cuenta)\n<br>media ← <span class="ar-op">𝒢</span><sub>avg(total) as media_total</sub>(totales)\n<br><span class="ar-op">Π</span><sub>nombre_sucursal</sub>(<span class="ar-op">σ</span><sub>total &ge; media_total</sub>(totales <span class="ar-op">×</span> media))',
      sql: 'WITH total_sucursal (nombre_sucursal, valor) AS (\n  SELECT nombre_sucursal, SUM(saldo)\n  FROM cuenta\n  GROUP BY nombre_sucursal\n),\nmedia_sucursal (valor) AS (\n  SELECT AVG(valor) FROM total_sucursal\n)\nSELECT T.nombre_sucursal\nFROM total_sucursal T, media_sucursal M\nWHERE T.valor >= M.valor;',
      nota: 'Recuerda que en SQL no se puede anidar AVG(SUM(saldo)) directamente; WITH o una subconsulta en FROM lo resuelve limpiamente.'
    },
    {
      id: 'ban-5',
      numero: 'Patrón 5',
      categoria: 'DML/Vistas',
      enunciado: 'UPDATE condicional con CASE: Subir +6% a cuentas con saldo > 10.000€ y +5% al resto (U3.2 Diap. 55).',
      ar: 'cuenta ← <span class="ar-op">Π</span><sub>num, suc, saldo * 1.06</sub>(<span class="ar-op">σ</span><sub>saldo &gt; 10000</sub>(cuenta)) <span class="ar-op">∪</span> <span class="ar-op">Π</span><sub>num, suc, saldo * 1.05</sub>(<span class="ar-op">σ</span><sub>saldo &le; 10000</sub>(cuenta))',
      sql: '-- Correcto con CASE (evita doble incremento):\nUPDATE cuenta\nSET saldo = CASE\n  WHEN saldo > 10000 THEN saldo * 1.06\n  ELSE saldo * 1.05\nEND;',
      nota: 'Si hicieras dos UPDATE seguidos empezando por el del +5%, una cuenta de 9.800€ subiría a 10.290€ y luego recibiría también el +6% (un 11,3% en total).'
    },
    {
      id: 'ban-6',
      numero: 'Patrón 6',
      categoria: 'Subconsultas',
      enunciado: 'Clientes que tienen A LO SUMO una cuenta en Navacerrada (UNIQUE · U3.3 Diap. 28).',
      ar: '<span class="ar-op">Π</span><sub>nombre_cliente</sub>(<span class="ar-op">σ</span><sub>num_cuentas &le; 1</sub>(<sub>nombre_cliente</sub> <span class="ar-op">𝒢</span><sub>count(numero_cuenta) as num_cuentas</sub>(impositor <span class="ar-op">⋈</span> <span class="ar-op">σ</span><sub>nombre_sucursal=\'Navacerrada\'</sub>(cuenta))))',
      sql: '-- Con UNIQUE (SQL estándar):\nSELECT C.nombre_cliente\nFROM cliente C\nWHERE UNIQUE (\n  SELECT I.nombre_cliente\n  FROM impositor I JOIN cuenta CU ON I.numero_cuenta = CU.numero_cuenta\n  WHERE C.nombre_cliente = I.nombre_cliente\n    AND CU.nombre_sucursal = \'Navacerrada\'\n);\n-- Equivalente en PostgreSQL (sin UNIQUE de subconsulta):\nSELECT nombre_cliente\nFROM impositor NATURAL JOIN cuenta\nWHERE nombre_sucursal = \'Navacerrada\'\nGROUP BY nombre_cliente\nHAVING COUNT(*) <= 1;',
      nota: 'UNIQUE evalúa a TRUE si la subconsulta no devuelve tuplas duplicadas (0 o 1 fila en este caso).'
    }
  ];
})(window);
