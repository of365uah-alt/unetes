/* ==========================================================================
   Banco de 56 preguntas tipo test fieles a las presentaciones BBDD01 (UAH)
   Foco especial en U1 Introducción (22) + U2 (12) + U3 (12) + U4 (10)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  BBDD.PREGUNTAS_TEST = [
    // --- UNIDAD 1: INTRODUCCIÓN (22 preguntas) ---
    {
      id: 'q-u1-01', unidad: 'U1', ref: 'S01 Diap. 3',
      pregunta: '¿Qué es un Sistema Gestor de Bases de Datos (SGBD) según la Unidad 1?',
      opciones: [
        'Una colección de datos interrelacionados con el objetivo de integrar y compartir',
        'Un conjunto de programas que acceden a los datos y proporcionan un entorno conveniente y eficiente',
        'El fichero físico donde se guardan exclusivamente los metadatos del usuario',
        'Una tabla virtual que oculta los salarios a los usuarios normales'
      ],
      correcta: 1,
      explicacion: 'BD es la colección de datos interrelacionados; SGBD es el conjunto de programas que acceden a esos datos para crear, gestionar y administrar la BD.'
    },
    {
      id: 'q-u1-02', unidad: 'U1', ref: 'S01 Diap. 4',
      pregunta: 'En los sistemas antiguos basados en ficheros (1950–1980), ¿cuál era el problema conocido como "aislamiento de datos"?',
      opciones: [
        'Que los datos estuvieran dispersos en múltiples archivos con distintos formatos difíciles de combinar',
        'Que las restricciones de integridad estuvieran dentro del catálogo del SGBD',
        'Que un fallo del sistema dejara una transferencia bancaria a la mitad',
        'Que dos usuarios modificaran a la vez el mismo registro'
      ],
      correcta: 0,
      explicacion: 'Aislamiento de datos se refiere a tener la información repartida en múltiples ficheros y formatos heterogéneos. Los otros casos corresponden a atomicidad y concurrencia.'
    },
    {
      id: 'q-u1-03', unidad: 'U1', ref: 'S01 Diap. 4',
      pregunta: '¿Cuál de los siguientes NO es un problema típico de los sistemas basados en ficheros?',
      opciones: [
        'Redundancia e inconsistencia de datos',
        'Problemas de atomicidad ante fallos durante una modificación',
        'Restricciones de integridad incrustadas en el código de los programas',
        'Dependencia obligatoria del optimizador de consultas relacionales'
      ],
      correcta: 3,
      explicacion: 'El optimizador de consultas es un componente interno de los SGBD modernos, no un problema de los ficheros.'
    },
    {
      id: 'q-u1-04', unidad: 'U1', ref: 'S01 Diap. 7–8',
      pregunta: 'Al migrar una BD de Oracle a SQL Server (ambos SGBDs relacionales), ¿qué nivel(es) de la arquitectura cambia(n)?',
      opciones: [
        'Cambian el modelo conceptual E/R y el modelo lógico relacional',
        'Solo cambia el modelo físico, regenerándolo para el nuevo SGBD',
        'Cambia únicamente el nivel externo o de vistas',
        'Cambian los tres niveles por completo'
      ],
      correcta: 1,
      explicacion: 'Diap. 8 (Ejemplo 1): en una migración de Oracle a SQL Server NO cambian ni el modelo conceptual ni el lógico; cambia el modelo físico para cumplir las peculiaridades del nuevo SGBD.'
    },
    {
      id: 'q-u1-05', unidad: 'U1', ref: 'S01 Diap. 8',
      pregunta: 'Si una nueva aplicación requiere un nuevo campo en una tabla del modelo global, ¿qué ocurre con el resto de aplicaciones existentes?',
      opciones: [
        'Todas las aplicaciones existentes dejan de funcionar y deben recompilarse',
        'No se ven afectadas porque sus esquemas externos no han cambiado',
        'Deben migrar al nivel físico obligatoriamente',
        'Pierden automáticamente sus permisos de acceso'
      ],
      correcta: 1,
      explicacion: 'Diap. 8 (Ejemplo 2): se crea un esquema externo nuevo para esa aplicación con el campo nuevo y el resto de aplicaciones no se ven afectadas.'
    },
    {
      id: 'q-u1-06', unidad: 'U1', ref: 'S01 Diap. 9',
      pregunta: '¿Qué es la independencia lógica de datos?',
      opciones: [
        'La capacidad de modificar el esquema interno sin alterar el esquema conceptual',
        'La capacidad de modificar el esquema conceptual sin alterar los esquemas externos ni los programas de aplicación',
        'La capacidad de cambiar de servidor sin modificar las direcciones IP',
        'La capacidad de añadir un campo en el nivel externo sin afectar al nivel global ni al físico'
      ],
      correcta: 1,
      explicacion: 'Independencia lógica = modificar esquema conceptual sin alterar los esquemas externos ni los programas. Modificar el esquema interno sin alterar el conceptual es independencia física.'
    },
    {
      id: 'q-u1-07', unidad: 'U1', ref: 'S01 Diap. 9',
      pregunta: 'Respecto a la direccionalidad de la independencia de datos en la arquitectura de 3 niveles:',
      opciones: [
        'Si añades un nuevo campo en el nivel externo, también afecta al nivel global y al físico',
        'Añadir un campo en el nivel externo nunca afecta al nivel global ni al físico',
        'La independencia física es imposible en SGBDs relacionales',
        'Cambiar el almacenamiento en disco obliga a reescribir todas las vistas de usuario'
      ],
      correcta: 0,
      explicacion: 'Diap. 9 ("Ojo"): si hay que incluir un campo en el nivel externo, sí afecta al global y al físico; cambios en niveles inferiores se absorben en el mapa sin afectar arriba.'
    },
    {
      id: 'q-u1-08', unidad: 'U1', ref: 'S01 Diap. 10',
      pregunta: '¿Dentro de qué categoría se clasifica el Modelo Entidad-Relación (E-R)?',
      opciones: [
        'Modelos lógicos basados en registros',
        'Modelos físicos de almacenamiento',
        'Modelos lógicos basados en objetos',
        'Modelos de acceso secuencial'
      ],
      correcta: 2,
      explicacion: 'Diap. 10: El modelo E-R y el orientado a objetos son modelos lógicos basados en objetos; el relacional, jerárquico y de red son modelos lógicos basados en registros.'
    },
    {
      id: 'q-u1-09', unidad: 'U1', ref: 'S01 Diap. 10',
      pregunta: '¿Cuál de los siguientes modelos pertenece a los modelos lógicos basados en registros?',
      opciones: [
        'Modelo Entidad-Relación',
        'Modelo Relacional, Jerárquico y de Red',
        'Modelo Semántico y Funcional',
        'Modelo Orientado a Objetos'
      ],
      correcta: 1,
      explicacion: 'Diap. 10: Los tres modelos lógicos basados en registros son Jerárquico, de Red y Relacional.'
    },
    {
      id: 'q-u1-10', unidad: 'U1', ref: 'S01 Diap. 15',
      pregunta: 'En la analogía entre lenguajes de programación y bases de datos, ¿con qué conceptos se corresponden respectivamente BD, Esquema e Instancia?',
      opciones: [
        'Tipo, Variable, Valor',
        'Variable, Tipo, Valor',
        'Valor, Tipo, Variable',
        'Función, Variable, Puntero'
      ],
      correcta: 1,
      explicacion: 'Diap. 15: BD ⇔ variable (contenedor), Esquema ⇔ tipo de la variable, Instancia ⇔ valor en un instante determinado.'
    },
    {
      id: 'q-u1-11', unidad: 'U1', ref: 'S01 Diap. 16–17',
      pregunta: '¿Cómo se denomina al contenido concreto de la base de datos en un instante determinado (por ejemplo, en un back-up)?',
      opciones: [
        'Intensión o metadato',
        'Catálogo del sistema',
        'Instancia, ocurrencia, ejemplar, estado o extensión',
        'Esquema físico'
      ],
      correcta: 2,
      explicacion: 'Diap. 15 y 17: Instancia = ocurrencia = ejemplar = estado = instantánea = extensión del esquema. Los metadatos/esquema forman la intensión.'
    },
    {
      id: 'q-u1-12', unidad: 'U1', ref: 'S01 Diap. 16',
      pregunta: 'Cuando se acaba de crear una base de datos definiendo su esquema pero aún sin datos cargados, se dice que tiene:',
      opciones: [
        'Instancia inicial',
        'Estado vacío o instancia vacía',
        'Estado corrupto',
        'Extensión infinita'
      ],
      correcta: 1,
      explicacion: 'Diap. 16: Sin datos tiene estado vacío/instancia vacía; al cargar los datos maestros pasa a estado inicial o instancia inicial.'
    },
    {
      id: 'q-u1-13', unidad: 'U1', ref: 'S01 Diap. 17, 19–20',
      pregunta: '¿Dónde guarda el SGBD los metadatos (intensión) que describen tablas, atributos, restricciones e índices?',
      opciones: [
        'En el Diccionario de Datos (Meta-BD o Catálogo del Sistema)',
        'En el lenguaje anfitrión COBOL o Java',
        'Exclusivamente en las copias de seguridad externas',
        'En el gestor de memoria intermedia (buffer)'
      ],
      correcta: 0,
      explicacion: 'Diap. 17 y 20: El esquema (metadatos) se almacena en el Diccionario de Datos / Meta-BD / Catálogo del Sistema.'
    },
    {
      id: 'q-u1-14', unidad: 'U1', ref: 'S01 Diap. 19',
      pregunta: 'El Lenguaje de Definición de Datos (LDD) se puede dividir en:',
      opciones: [
        'SQL y NoSQL',
        'LDA (Definición de Almacenamiento) y LDV (Definición de Vistas)',
        'ODBC y JDBC',
        'SELECT y UPDATE'
      ],
      correcta: 1,
      explicacion: 'Diap. 19: El LDD se divide en LDA (Lenguaje de Definición de Almacenamiento) y LDV (Lenguaje de Definición de Vistas).'
    },
    {
      id: 'q-u1-15', unidad: 'U1', ref: 'S01 Diap. 23',
      pregunta: 'Un LMD de alto nivel (no procedimental), como SQL:',
      opciones: [
        'Trabaja registro a registro integrado en un lenguaje anfitrión',
        'Está orientado a conjuntos, es declarativo e indica qué obtener pero no cómo',
        'Solo sirve para definir el esquema físico en disco',
        'No puede usarse como lenguaje de consulta independiente'
      ],
      correcta: 1,
      explicacion: 'Diap. 23: LMD de alto nivel = orientado a conjuntos, declarativo, qué obtener pero no cómo. El de bajo nivel trabaja registro a registro.'
    },
    {
      id: 'q-u1-16', unidad: 'U1', ref: 'S01 Diap. 26',
      pregunta: '¿Cuál de los siguientes componentes pertenece al GESTOR DE ALMACENAMIENTO y NO al Procesador de Consultas?',
      opciones: [
        'Optimizador de consultas',
        'Compilador del LMD',
        'Gestor de transacciones y Gestor de memoria intermedia (buffer)',
        'Intérprete del LDD'
      ],
      correcta: 2,
      explicacion: 'Diap. 26–27: Gestor de almacenamiento = Autorización e integridad, Transacciones, Archivos, Memoria intermedia. Procesador de consultas = Intérprete LDD, Compilador LMD, Precompilador LMD, Optimizador, Motor de evaluación.'
    },
    {
      id: 'q-u1-17', unidad: 'U1', ref: 'S01 Diap. 27',
      pregunta: 'Dentro del Procesador de Consultas, ¿qué componente transforma las instrucciones del LMD en un plan equivalente lo más eficiente posible?',
      opciones: [
        'Intérprete del LDD',
        'Optimizador de consultas',
        'Gestor de archivos',
        'Precompilador del LMD'
      ],
      correcta: 1,
      explicacion: 'Diap. 27: El optimizador de consultas obtiene la consulta equivalente más eficiente para ser procesada posteriormente por el motor de evaluación.'
    },
    {
      id: 'q-u1-18', unidad: 'U1', ref: 'S01 Diap. 29',
      pregunta: '¿Qué tipo de usuario interactúa con la BD mediante aplicaciones permanentes ya construidas (ej. un oficinista o un cliente en una web de reservas)?',
      opciones: [
        'Usuario sofisticado',
        'Programador de aplicaciones',
        'Usuario normal (no sofisticado)',
        'Administrador de Base de Datos (ABD)'
      ],
      correcta: 2,
      explicacion: 'Diap. 29: Los usuarios normales interactúan con el sistema mediante aplicaciones permanentes. Los sofisticados usan lenguajes de consulta directamente.'
    },
    {
      id: 'q-u1-19', unidad: 'U1', ref: 'S01 Diap. 29',
      pregunta: '¿Cuál de las siguientes tareas es responsabilidad directa del Administrador de la Base de Datos (ABD)?',
      opciones: [
        'Definición del esquema, estructura física, concesión de autorizaciones y back-ups',
        'Escribir exclusivamente consultas de usuario normal en formularios web',
        'Diseñar únicamente la interfaz gráfica del cliente',
        'Sustituir al gestor de memoria intermedia manualmente'
      ],
      correcta: 0,
      explicacion: 'Diap. 29: El ABD tiene el control central: define esquema, estructura y métodos de acceso, modifica esquema/organización física, concede autorizaciones y realiza mantenimiento rutinario.'
    },
    {
      id: 'q-u1-20', unidad: 'U1', ref: 'S01 Diap. 34',
      pregunta: 'En los sistemas informáticos paralelos (múltiples CPU y discos), las dos métricas principales de rendimiento son:',
      opciones: [
        'Grado y cardinalidad',
        'Productividad (tareas por intervalo de tiempo) y tiempo de respuesta',
        'Intensión y extensión',
        'Atomicidad y durabilidad'
      ],
      correcta: 1,
      explicacion: 'Diap. 34: En sistemas paralelos se mide productividad (nº tareas completadas en un intervalo) y tiempo de respuesta (tiempo en completar una tarea).'
    },
    {
      id: 'q-u1-21', unidad: 'U1', ref: 'S01 Diap. 37',
      pregunta: '¿Cuál es el orden correcto de las primeras fases en el proceso de diseño de una BD?',
      opciones: [
        'Modelo Físico → Modelo Lógico → Captura de requisitos → Carga inicial',
        'Captura de requisitos (Diccionario + ME/R Ext) → Análisis: Modelo Lógico (MR) → Diseño: Modelo Físico → Programación SQL → Carga inicial → Pruebas',
        'Programación SQL → Pruebas → Modelo Conceptual → Carga inicial',
        'Carga inicial → Modelo Lógico → Captura de requisitos'
      ],
      correcta: 1,
      explicacion: 'Diap. 37: Captura de requisitos → Análisis (Modelo Lógico MR) → Diseño (Modelo Físico específico SGBD) → Programación (SQL) → Carga inicial → Pruebas.'
    },
    {
      id: 'q-u1-22', unidad: 'U1', ref: 'S01 Diap. 37',
      pregunta: '¿Por qué es tan crítico evitar errores en las fases iniciales (requisitos y diseño conceptual E/R)?',
      opciones: [
        'Porque los errores en las primeras fases se magnifican en las fases siguientes',
        'Porque el SQL no permite crear tablas si no hay vista materializada',
        'Porque la fase física siempre borra los datos maestros',
        'Porque en E/R no existen relaciones binarias'
      ],
      correcta: 0,
      explicacion: 'Diap. 37: Partimos de lenguaje natural ambiguo y los errores iniciales se magnifican en fases posteriores; además los cambios futuros deben hacerse sin perder datos.'
    },

    // --- UNIDAD 2: MER Y MERE (12 preguntas) ---
    {
      id: 'q-u2-01', unidad: 'U2', ref: 'S02 Diap. 6, 20',
      pregunta: 'Un atributo como "Edad" cuando ya se almacena "fecha_nacimiento" es un atributo:',
      opciones: [
        'Multivaluado (doble óvalo)',
        'Derivado o calculado (óvalo con línea discontinua)',
        'Compuesto (óvalo con sub-óvalos)',
        'Discriminante (subrayado discontinuo)'
      ],
      correcta: 1,
      explicacion: 'S02 Diap. 6 y 20: los atributos derivados/calculados se representan con óvalo discontinuo y normalmente no se almacenan, sino que se calculan.'
    },
    {
      id: 'q-u2-02', unidad: 'U2', ref: 'S02 Diap. 7',
      pregunta: 'En el ejemplo del paciente que ha ingresado en coma y no sabemos su nombre, el valor NULL indica:',
      opciones: [
        'No aplicable',
        'Valor desconocido — Perdido (existe en la realidad pero no se dispone de él)',
        'Valor desconocido — No se sabe si existe',
        'Error de dominio sintáctico'
      ],
      correcta: 1,
      explicacion: 'S02 Diap. 7: Perdido = el valor existe pero no disponemos de la información (nombre del paciente en coma). No aplicable = num_embarazos en varón. Desconocido si existe = piso.'
    },
    {
      id: 'q-u2-03', unidad: 'U2', ref: 'S02 Diap. 21–22',
      pregunta: 'En la notación oficial de la asignatura (Silberschatz / UAH), ¿qué significa una flecha desde el rombo Posee hacia Persona (`Persona ◀── Posee ── Automóvil`)?',
      opciones: [
        'Que la relación es N:M',
        'Que la flecha apunta al lado "1" (una Persona posee varios Automóviles, un Automóvil pertenece solo a una Persona)',
        'Que Persona tiene participación total obligatoria',
        'Que Automóvil es una entidad débil'
      ],
      correcta: 1,
      explicacion: 'S02 Diap. 22: la flecha siempre apunta al lado 1. Dos flechas = 1:1; sin flechas = N:M; doble línea = participación total.'
    },
    {
      id: 'q-u2-04', unidad: 'U2', ref: 'S02 Diap. 15–17',
      pregunta: '¿Qué diferencia a una clave candidata de una superclave?',
      opciones: [
        'La clave candidata puede contener atributos innecesarios',
        'La clave candidata es una superclave mínima (ningún subconjunto propio suyo es superclave)',
        'La superclave nunca puede tener más de un atributo',
        'La clave candidata siempre admite valores nulos'
      ],
      correcta: 1,
      explicacion: 'S02 Diap. 16: Cualquier superconjunto de una superclave sigue siendo superclave. Las superclaves mínimas son las claves candidatas.'
    },
    {
      id: 'q-u2-05', unidad: 'U2', ref: 'S02 Diap. 28–29',
      pregunta: 'Queremos modelar qué autor ha escrito sobre qué tema EN qué libro concreto. ¿Podemos descomponer esta relación ternaria en tres binarias sin perder información?',
      opciones: [
        'Sí, siempre toda ternaria se descompone sin pérdida',
        'No, porque sabiendo qué temas escribe un autor, qué temas tiene un libro y qué libros escribió un autor, se pierde si ese autor trató ese tema en ese libro concreto',
        'Sí, usando un atributo calculado',
        'No, porque las relaciones binarias no existen en el modelo E-R'
      ],
      correcta: 1,
      explicacion: 'S02 Diap. 29 (Ejemplo 2): mantener la ternaria es necesario cuando la combinación exacta de las tres entidades aporta semántica irreductible.'
    },
    {
      id: 'q-u2-06', unidad: 'U2', ref: 'S02 Diap. 30–32',
      pregunta: 'Sobre una entidad débil, ¿cuál de estas afirmaciones es CORRECTA?',
      opciones: [
        'Puede existir independientemente de su entidad fuerte propietaria',
        'Tiene participación parcial en su relación identificadora',
        'Su clave primaria es PK(entidad identificadora) + su discriminante (clave parcial)',
        'Se representa con un rectángulo simple y línea discontinua'
      ],
      correcta: 2,
      explicacion: 'S02 Diap. 30–32: Entidad débil = rectángulo doble, rombo doble, participación TOTAL del lado débil, dependencia existencial y PK = PK(propietaria) + discriminante.'
    },
    {
      id: 'q-u2-07', unidad: 'U2', ref: 'S03 Diap. 5–6',
      pregunta: '¿Qué distingue a la Especialización frente a la Generalización?',
      opciones: [
        'La especialización es descendente (de lo general a subclases) y la generalización es ascendente (sintetizar entidades similares en una superclase)',
        'En la generalización no se heredan atributos',
        'La especialización no usa el triángulo ES',
        'La generalización siempre es disjunta y la especialización siempre solapada'
      ],
      correcta: 0,
      explicacion: 'S03 Diap. 5–6: Especialización = top-down (descendente); Generalización = bottom-up (ascendente). En ambos casos las subclases heredan atributos y relaciones.'
    },
    {
      id: 'q-u2-08', unidad: 'U2', ref: 'S03 Diap. 11–15',
      pregunta: 'En un diagrama MERE, una jerarquía ES con doble línea desde el padre y un arco cruzando las ramas hacia las hijas representa una especialización:',
      opciones: [
        'Parcial y solapada',
        'Total y solapada',
        'Parcial y disjunta',
        'Total y disjunta (exclusiva total)'
      ],
      correcta: 3,
      explicacion: 'S03 Diap. 11 y 15: Doble línea desde el padre = total (toda instancia pertenece al menos a una subclase). Arco / etiqueta "disjunta" = disjunta (como máximo a una).'
    },
    {
      id: 'q-u2-09', unidad: 'U2', ref: 'S03 Diap. 16–20',
      pregunta: '¿Para qué se utiliza la "Agregación" en el MERE?',
      opciones: [
        'Para calcular sumas y medias en SQL',
        'Para tratar una relación (y sus entidades) como una entidad de nivel superior y poder relacionarla con otra entidad sin crear redundancias ni cuaternarias',
        'Para eliminar atributos multivaluados',
        'Para representar claves candidatas compuestas'
      ],
      correcta: 1,
      explicacion: 'S03 Diap. 18–20: El E-R básico no permite unir una relación con otra relación; la agregación envuelve la relación en un bloque nombrado para conectarlo con otra relación.'
    },
    {
      id: 'q-u2-10', unidad: 'U2', ref: 'S03 Diap. 22–25',
      pregunta: '¿Cuál es la diferencia fundamental entre INCLUSIVIDAD e INCLUSIÓN en MERE?',
      opciones: [
        'Inclusividad afecta a una sola entidad común (número mínimo de apariciones en otra relación); Inclusión exige que AMBOS valores de la tupla existan antes en la relación condicionante',
        'Inclusión es para 1 entidad e Inclusividad para 3 entidades',
        'Son exactamente sinónimos',
        'Inclusión se representa con un arco sin flecha y texto {Exclusión}'
      ],
      correcta: 0,
      explicacion: 'S03 Diap. 22–24: En Inclusividad (ej. Alumno cursa 19 asignaturas para obtener título) solo importa la PK de la entidad común; en Inclusión (Matricula → Aprueba) interesan AMBOS valores de la tupla.'
    },
    {
      id: 'q-u2-11', unidad: 'U2', ref: 'S03 Diap. 26–29',
      pregunta: 'En una universidad, si una Persona NO puede cursar e impartir la MISMA asignatura a la vez (aunque sí puede cursar BD e impartir Redes), ¿qué caracterización aplicamos?',
      opciones: [
        'Exclusividad (sobre la entidad Persona)',
        'Exclusión {Exclusión} entre las relaciones Cursa e Imparte',
        'Inclusión {Inclusión}',
        'Composición'
      ],
      correcta: 1,
      explicacion: 'S03 Diap. 28: Como interesan AMBOS valores de la tupla (Persona, Asignatura) y se prohíbe estar en ambas relaciones a la vez, es Exclusión. Si una Persona no pudiera hacer ambas cosas en absoluto, sería Exclusividad.'
    },
    {
      id: 'q-u2-12', unidad: 'U2', ref: 'S03 Diap. 30',
      pregunta: 'La Composición (Coche compuesto por Rueda (3,4), Volante (1,1), Asiento (1,7)) expresa:',
      opciones: [
        'Herencia de atributos del coche a la rueda',
        'Una relación de pertenencia Compuesto–Partes con cardinalidades necesarias para que el compuesto cobre sentido',
        'Una agregación ternaria',
        'Una entidad débil sin discriminante'
      ],
      correcta: 1,
      explicacion: 'S03 Diap. 30: La composición indica que una entidad compuesto está hecha de entidades partes con cardinalidades mínimas y máximas.'
    },

    // --- UNIDAD 3: RELACIONAL, ÁLGEBRA Y SQL (12 preguntas) ---
    {
      id: 'q-u3-01', unidad: 'U3', ref: 'S06 Diap. 5',
      pregunta: 'En la tabla de equivalencias terminológicas del Modelo Relacional, "Grado" y "Cardinalidad" corresponden respectivamente a:',
      opciones: [
        'Nº de filas y Nº de columnas',
        'Nº de columnas (campos) y Nº de filas (registros)',
        'Nº de tablas y Nº de índices',
        'Nº de claves candidatas y Nº de claves foráneas'
      ],
      correcta: 1,
      explicacion: 'S06 Diap. 5: Grado = nº de columnas/atributos/campos; Cardinalidad = nº de filas/tuplas/registros.'
    },
    {
      id: 'q-u3-02', unidad: 'U3', ref: 'S06 Diap. 10–11',
      pregunta: 'En un diagrama de esquema relacional, ¿qué sentido tienen las flechas de integridad referencial?',
      opciones: [
        'De la clave primaria hacia la clave externa',
        'De la clave externa (en la tabla referenciante) hacia la clave primaria referenciada',
        'Siempre bidireccionales',
        'Del lado 1 hacia el lado N'
      ],
      correcta: 1,
      explicacion: 'S06 Diap. 11: "La flecha sale de la clave externa, hacia la primaria (si compuesta, poned llave)".'
    },
    {
      id: 'q-u3-03', unidad: 'U3', ref: 'S06 Diap. 13, 19–25',
      pregunta: 'Al traducir un diagrama E-R al Modelo Relacional, ¿qué sucede con un atributo compuesto y un atributo multivaluado?',
      opciones: [
        'Ambos se guardan en una sola columna concatenada',
        'El compuesto se descompone en columnas simples en la propia tabla; el multivaluado crea una tabla nueva (PK entidad + atributo)',
        'El compuesto crea una tabla nueva y el multivaluado se ignora',
        'Ambos se eliminan igual que los calculados'
      ],
      correcta: 1,
      explicacion: 'S06 Diap. 13 y 24: Compuesto → columna por componente sin columna para el compuesto. Multivaluado → tabla nueva con PK(entidad) + atributo.'
    },
    {
      id: 'q-u3-04', unidad: 'U3', ref: 'S06 Diap. 27',
      pregunta: 'Al reducir una jerarquía Generalización/Especialización al Modelo Relacional, ¿cuándo es válido crear SOLO tablas para las entidades hijas (sin tabla padre) heredando todos los atributos del padre?',
      opciones: [
        'Siempre, en cualquier jerarquía',
        'Solo cuando es parcial y solapada',
        'Cuando la jerarquía es disjunta y total',
        'Nunca está permitido'
      ],
      correcta: 2,
      explicacion: 'S06 Diap. 27: El método general (tabla padre + tablas hijas con PK del padre) sirve siempre; si además es disjunta y total, puede usarse una tabla por cada hija con todos los atributos.'
    },
    {
      id: 'q-u3-05', unidad: 'U3', ref: 'U3.2 Diap. 7 y 38',
      pregunta: '¿Qué diferencia existe entre la proyección Π en Álgebra Relacional y la cláusula SELECT en SQL respecto a las filas duplicadas?',
      opciones: [
        'Ambos eliminan duplicados por defecto',
        'Π elimina duplicados automáticamente (conjuntos); SQL mantiene duplicados salvo que se use DISTINCT',
        'SQL elimina duplicados siempre y Π no',
        'Ninguno permite eliminar duplicados'
      ],
      correcta: 1,
      explicacion: 'U3.2 Diap. 7 y 38: En AR las relaciones son conjuntos y Π elimina duplicados; SQL usa multiconjuntos por rendimiento y requiere DISTINCT para quitarlos.'
    },
    {
      id: 'q-u3-06', unidad: 'U3', ref: 'U3.2 Diap. 11, 13, 20',
      pregunta: '¿Qué condición es indispensable para aplicar r ∪ s, r - s o r ∩ s (y UNION / INTERSECT / EXCEPT en SQL)?',
      opciones: [
        'Que tengan el mismo número de filas',
        'Que sean compatibles: mismo número de atributos y mismos dominios en cada posición i-ésima',
        'Que ambas tengan al menos una clave foránea hacia la otra',
        'Que estén ordenadas por clave primaria'
      ],
      correcta: 1,
      explicacion: 'U3.2 Diap. 11: Compatibilidad = mismo grado (nº atributos) y dominio igual para el atributo i-ésimo.'
    },
    {
      id: 'q-u3-07', unidad: 'U3', ref: 'U3.2 Diap. 22',
      pregunta: 'En Álgebra Relacional, si dos relaciones r(R) y s(S) NO tienen ningún atributo en común (R ∩ S = ∅), entonces r ⋈ s equivale a:',
      opciones: [
        'El conjunto vacío ∅',
        'El producto cartesiano r × s',
        'La diferencia r - s',
        'Un error sintáctico'
      ],
      correcta: 1,
      explicacion: 'U3.2 Diap. 22: Si R ∩ S = ∅, no hay condición de igualdad y el natural join r ⋈ s se reduce al producto cartesiano r × s.'
    },
    {
      id: 'q-u3-08', unidad: 'U3', ref: 'U3.3 Diap. 7, 17–18',
      pregunta: 'En SQL con lógica trivaluada, ¿qué devuelve (TRUE OR UNKNOWN) y (FALSE AND UNKNOWN)?',
      opciones: [
        'UNKNOWN y UNKNOWN',
        'TRUE y FALSE respectivamente',
        'TRUE y UNKNOWN',
        'FALSE y TRUE'
      ],
      correcta: 1,
      explicacion: 'U3.3 Diap. 17: En OR basta un TRUE para dar TRUE (TRUE OR UNKNOWN = TRUE). En AND basta un FALSE para dar FALSE (FALSE AND UNKNOWN = FALSE).'
    },
    {
      id: 'q-u3-09', unidad: 'U3', ref: 'U3.3 Diap. 15–18',
      pregunta: '¿Cómo trata SQL los valores NULL en las funciones de agregación (SUM, AVG, COUNT) y sobre colecciones vacías?',
      opciones: [
        'SUM y AVG consideran NULL como 0',
        'Ignora los NULL salvo COUNT(*); sobre colección vacía COUNT(*) devuelve 0 y el resto devuelven NULL',
        'Si hay un NULL, COUNT(columna) devuelve siempre NULL',
        'COUNT(*) permite usar DISTINCT dentro: COUNT(DISTINCT *)'
      ],
      correcta: 1,
      explicacion: 'U3.3 Diap. 15 y 18: Todas ignoran NULL salvo COUNT(*) (que no admite DISTINCT). Colección vacía: COUNT(*) = 0, resto = NULL.'
    },
    {
      id: 'q-u3-10', unidad: 'U3', ref: 'U3.3 Diap. 16',
      pregunta: 'En una consulta con WHERE, GROUP BY y HAVING, ¿cuál es el orden correcto de evaluación?',
      opciones: [
        'GROUP BY → WHERE → HAVING → SELECT',
        'WHERE (filtra tuplas) → GROUP BY (agrupa) → HAVING (filtra grupos) → SELECT',
        'HAVING → GROUP BY → WHERE',
        'SELECT → WHERE → HAVING'
      ],
      correcta: 1,
      explicacion: 'U3.3 Diap. 16: Primero se aplica WHERE sobre tuplas individuales, luego se agrupa con GROUP BY y después se aplica HAVING sobre los grupos.'
    },
    {
      id: 'q-u3-11', unidad: 'U3', ref: 'U3.3 Diap. 9–11, 30, 33',
      pregunta: 'Sobre las vistas en SQL, ¿qué afirmación es FALSA?',
      opciones: [
        'El SGBD guarda la definición de la vista y la recalcula al consultarla (salvo vistas materializadas)',
        'Se pueden definir vistas sobre otras vistas sin recursividad',
        'Siempre es posible hacer INSERT/UPDATE/DELETE sobre cualquier vista aunque combine varias tablas sin PK',
        'Sirven para ocultar datos sensibles a ciertos usuarios'
      ],
      correcta: 2,
      explicacion: 'U3.3 Diap. 11 y 33: Las actualizaciones sobre vistas producen ambigüedades y valores nulos en claves si combinan tablas o faltan PKs, por lo que generalmente están prohibidas.'
    },
    {
      id: 'q-u3-12', unidad: 'U3', ref: 'U3.3 Diap. 34–39',
      pregunta: 'En las propiedades ACID de una transacción, ¿qué significa la "I" (Aislamiento / Isolation)?',
      opciones: [
        'Que una vez confirmada con COMMIT, los cambios persisten ante fallos de disco',
        'Que los datos "sucios" no confirmados quedan ocultos a otras transacciones concurrentes hasta que validen',
        'Que o se ejecutan todas las operaciones o ninguna',
        'Que solo usa SQL incorporado con cursores'
      ],
      correcta: 1,
      explicacion: 'U3.3 Diap. 34: Atomicidad (todo o nada), Consistencia (estado válido), Aislamiento (aislar datos sucios entre transacciones concurrentes), Durabilidad (cambios permanentes tras COMMIT).'
    },

    // --- UNIDAD 4: INTEGRIDAD, SEGURIDAD Y DEPENDENCIAS FUNCIONALES (10 preguntas) ---
    {
      id: 'q-u4-01', unidad: 'U4', ref: 'U4 Diap. 10–11',
      pregunta: 'Si borramos una fila en la tabla referenciada r₁ y existen filas en r₂ apuntando a ella por FK, ¿qué acción ocurre POR DEFECTO en SQL si no especificamos ON DELETE?',
      opciones: [
        'Borrado en cascada (CASCADE)',
        'Se ponen a NULL las FKs de r₂',
        'Se rechaza/prohíbe la acción de borrado',
        'Se borra toda la tabla r₂'
      ],
      correcta: 2,
      explicacion: 'U4 Diap. 10–11: Por defecto SQL rechaza la acción para no violar la integridad referencial. Hay que indicar explícitamente ON DELETE CASCADE / SET NULL / SET DEFAULT si se desea otro comportamiento.'
    },
    {
      id: 'q-u4-02', unidad: 'U4', ref: 'U4 Diap. 12–16',
      pregunta: '¿Qué es un Disparador (Trigger) y qué modelo sigue?',
      opciones: [
        'Un tipo de índice físico; sigue el modelo B-Tree',
        'Una orden persistente que se ejecuta automáticamente ante modificaciones de la BD; sigue el modelo ECA (Evento–Condición–Acción)',
        'Un permiso de acceso equivalente a GRANT PUBLIC',
        'Una dependencia funcional trivial'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 13–15: Los triggers siguen el modelo Evento (INSERT/DELETE/UPDATE) – Condición – Acción, con activación BEFORE/AFTER y FOR EACH ROW/STATEMENT.'
    },
    {
      id: 'q-u4-03', unidad: 'U4', ref: 'U4 Diap. 23–25',
      pregunta: 'Si el usuario A concede `SELECT` sobre `cuenta` a B SIN `WITH GRANT OPTION`, ¿puede B conceder ese permiso a C?',
      opciones: [
        'Sí, todo privilegio es transitivo por defecto',
        'No, por defecto no puede propagar el privilegio salvo que se haya concedido WITH GRANT OPTION',
        'Sí, si C usa el rol PUBLIC',
        'Sí, usando CREATE ASSERTION'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 25: Un usuario no puede conceder un privilegio recibido a otro usuario a menos que lo recibiera con WITH GRANT OPTION.'
    },
    {
      id: 'q-u4-04', unidad: 'U4', ref: 'U4 Diap. 27',
      pregunta: '¿Cuál de los siguientes es un algoritmo de cifrado simétrico mencionado en la Unidad 4?',
      opciones: [
        'RSA con clave pública y privada',
        'DES y AES',
        'ODBC y JDBC',
        'Axiomas de Armstrong'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 27: DES (Data Encryption Standard) y AES (Advanced Encryption Standard) usan clave secreta compartida; el cifrado asimétrico usa clave pública y privada.'
    },
    {
      id: 'q-u4-05', unidad: 'U4', ref: 'U4 Diap. 31–33',
      pregunta: '¿Cuándo es TRIVIAL una dependencia funcional α → β?',
      opciones: [
        'Cuando α y β son disjuntos',
        'Cuando β ⊆ α (por ejemplo, AB → A)',
        'Cuando α es clave primaria',
        'Cuando solo tiene un atributo en el lado izquierdo'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 33: α → β es trivial si β ⊆ α, pues se cumple en cualquier relación posible por el axioma de reflexividad.'
    },
    {
      id: 'q-u4-06', unidad: 'U4', ref: 'U4 Diap. 38–39',
      pregunta: '¿Cuáles son los tres Axiomas de Armstrong básicos (reglas de inferencia correctas y completas)?',
      opciones: [
        'Unión, Descomposición y Pseudotransitividad',
        'Reflexividad, Aumentatividad y Transitividad',
        'Selección, Proyección y Reunión',
        'Atomicidad, Consistencia y Durabilidad'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 38–39: Los 3 axiomas básicos son Reflexividad, Aumentatividad y Transitividad. Unión, Descomposición y Pseudotransitividad son reglas derivadas.'
    },
    {
      id: 'q-u4-07', unidad: 'U4', ref: 'U4 Diap. 40–41',
      pregunta: 'Dado R = (A, B, C, G, H, I) y F = {A → B, A → C, CG → H, CG → I, B → H}, ¿cuál es el cierre (AG)⁺?',
      opciones: [
        'ABG',
        'ABCG',
        'ABCGHI (luego AG es superclave)',
        'AGHI'
      ],
      correcta: 2,
      explicacion: 'U4 Diap. 41: AG → (por A→B, A→C) ABCG → (por CG→H, CG→I) ABCGHI = R. Por tanto AG es superclave.'
    },
    {
      id: 'q-u4-08', unidad: 'U4', ref: 'U4 Diap. 42–43',
      pregunta: 'Dado F = {AB → CD, A → E, E → C}, ¿por qué el atributo C es "raro" en el lado derecho de AB → CD?',
      opciones: [
        'Porque C aparece en A → E',
        'Porque si quitamos C dejando F\' = {AB → D, A → E, E → C}, el cierre de AB bajo F\' sigue conteniendo a C (AB → A → E → C)',
        'Porque AB no es superclave',
        'Porque D depende de E'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 43: C es raro en el lado derecho porque sigue pudiendo inferirse desde AB usando A → E y E → C sin necesitar que aparezca en AB → CD.'
    },
    {
      id: 'q-u4-09', unidad: 'U4', ref: 'U4 Diap. 44',
      pregunta: '¿Qué dos propiedades cumple siempre un Recubrimiento Canónico Fc de un conjunto de dependencias F?',
      opciones: [
        'Ninguna DF contiene atributos raros y el lado izquierdo de cada DF en Fc es único',
        'Todas las DFs tienen un único atributo en el lado derecho y al menos dos en el izquierdo',
        'Todas sus DFs son triviales',
        'Fc contiene exactamente las mismas DFs que F⁺'
      ],
      correcta: 0,
      explicacion: 'U4 Diap. 44: 1) Ninguna DF de Fc contiene atributos raros; 2) El lado izquierdo de cada DF de Fc es único (no hay dos DFs con igual α).'
    },
    {
      id: 'q-u4-10', unidad: 'U4', ref: 'U4 Diap. 45',
      pregunta: 'Para R = (A, B, C) con F = {A → BC, B → C, A → B, AB → C}, ¿cuál es su recubrimiento canónico Fc?',
      opciones: [
        '{A → BC, AB → C}',
        '{A → B, B → C}',
        '{A → C, B → C}',
        '{A → B, A → C, B → C}'
      ],
      correcta: 1,
      explicacion: 'U4 Diap. 45: A→BC y A→B se unen en A→BC; en AB→C, A es raro (pues B→C); y en A→BC, C es raro (por A→B y B→C). Queda Fc = {A → B, B → C}.'
    }
  ];
})(window);
