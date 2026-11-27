/* ==========================================================================
   Contenido completo de Teoría U1–U4 fiel a las diapositivas de BBDD01 (UAH)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  BBDD.TEORIA_UNIDADES = [
    {
      id: 'u1',
      codigo: 'Unidad 1',
      titulo: 'Introducción a las Bases de Datos',
      fuente: 'S01-U1-Introduccion.pdf (37 diapositivas · Silberschatz 4ª Ed. pp. 1–16)',
      resumen: 'Fundamentos de BD y SGBD, problemas de los sistemas de ficheros, arquitectura a tres niveles, independencia de datos, esquema vs. instancia, lenguajes LDD/LMD, estructura interna del SGBD, usuarios y proceso de diseño.',
      bloques: [
        {
          titulo: '1. Conceptos básicos y problemas de los ficheros (1950–1980)',
          html: `
            <p><strong>Base de Datos (BD):</strong> colección de datos interrelacionados con el objetivo de <em>integrar y compartir</em> información sobre una parcela de la realidad (Universo del Discurso).</p>
            <p><strong>SGBD (Sistema Gestor de Bases de Datos):</strong> conjunto de programas que acceden a los datos y proporcionan un entorno conveniente y eficiente para crear, gestionar y administrar la BD (ej. Relacionales: PostgreSQL, Oracle, MySQL, SQL Server, SQLite; NoSQL: MongoDB, Redis, Cassandra).</p>
            <div class="callout callout-warn">
              <strong>7 Problemas de los antiguos sistemas basados en ficheros:</strong>
              <ul>
                <li><strong>Redundancia e inconsistencia:</strong> múltiples formatos y duplicidad de información que acaba contradiciéndose.</li>
                <li><strong>Dificultad para acceder a los datos:</strong> escribir un nuevo programa para cada nueva tarea de consulta.</li>
                <li><strong>Aislamiento de datos:</strong> datos dispersos en varios archivos con formatos distintos.</li>
                <li><strong>Problemas de integridad:</strong> las restricciones (ej. <code>saldo &gt; 0</code>) están incrustadas en el código del programa, no en la BD; es difícil añadir o cambiar reglas.</li>
                <li><strong>Atomicidad de las modificaciones:</strong> ante un fallo del sistema, una operación a medias (ej. transferencia bancaria) deja la BD inconsistente.</li>
                <li><strong>Concurrencia de múltiples usuarios:</strong> acceso simultáneo sin control provoca anomalías.</li>
                <li><strong>Problemas de seguridad:</strong> difícil controlar qué usuario accede a qué parte de los datos.</li>
              </ul>
            </div>
            <p><strong>Soluciones que aporta un SGBD:</strong> persistencia, soporte de al menos un modelo de datos, lenguajes de alto nivel para definir y manipular datos (SQL), control de acceso/seguridad y prevención de inconsistencias.</p>
          `
        },
        {
          titulo: '2. Niveles de abstracción e Independencia de datos',
          html: `
            <p>Arquitectura de <strong>tres niveles</strong> conectada mediante mapas (<em>mapa global/externo</em> y <em>mapa global/físico</em>):</p>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Nivel</th><th>Qué describe</th><th>Ejemplo práctico (Migración Oracle → SQL Server / Nuevo campo)</th></tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Nivel Físico (Interno)</strong></td>
                    <td>Cómo se almacenan realmente los registros en disco y estructuras de acceso. <strong>Depende del SGBD.</strong></td>
                    <td>Al migrar de Oracle a SQL Server, <strong>cambia el modelo físico</strong> para adaptarse a las reglas del nuevo SGBD.</td>
                  </tr>
                  <tr>
                    <td><strong>Nivel Lógico (Conceptual / Global)</strong></td>
                    <td>Qué datos se almacenan y qué relaciones hay entre ellos (esquema global de la BD).</td>
                    <td>En una migración entre SGBDs relacionales, <strong>no cambia</strong> ni el conceptual E/R ni el lógico relacional.</td>
                  </tr>
                  <tr>
                    <td><strong>Nivel Externo (Vistas)</strong></td>
                    <td>Oculta detalles y muestra solo lo necesario a cada usuario/aplicación (ej. ocultar salarios).</td>
                    <td>Si una nueva app necesita un campo nuevo en la tabla global, se crea un <strong>esquema externo nuevo</strong> para esa app y las demás apps no se ven afectadas.</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="callout">
              <strong>Independencia de datos (direccionalidad):</strong>
              <ul>
                <li><strong>Independencia Lógica:</strong> capacidad de modificar el esquema conceptual/lógico sin alterar los esquemas externos ni los programas de aplicación (solo cambia el mapa).</li>
                <li><strong>Independencia Física:</strong> capacidad de modificar el esquema físico/interno sin alterar el esquema conceptual.</li>
                <li><strong>Regla clave (Diap. 9):</strong> La independencia es <strong>sólo de abajo arriba</strong> (en la slide: "sólo de arriba abajo" refiriéndose a la propagación desde externo hacia abajo): si se añade un nuevo campo en el <em>nivel externo</em>, sí obliga a modificar el nivel global y el físico.</li>
              </ul>
            </div>
          `
        },
        {
          titulo: '3. Modelos de datos, Esquema, Instancia y Diccionario de Datos',
          html: `
            <p><strong>Clasificación de modelos de datos (Diap. 10):</strong></p>
            <ul>
              <li><strong>Modelos lógicos basados en objetos:</strong> Modelo Entidad-Relación (E-R), Modelo Orientado a Objetos (y semántico, funcional).</li>
              <li><strong>Modelos lógicos basados en registros:</strong> Modelo Relacional, Modelo de Red, Modelo Jerárquico.</li>
              <li><strong>Modelos físicos:</strong> describen almacenamiento a bajo nivel.</li>
            </ul>
            <p><strong>Analogía programación ↔ Bases de Datos (Diap. 15–17):</strong></p>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr><th>Programación</th><th>Base de Datos</th><th>Definición y términos sinónimos</th></tr>
                </thead>
                <tbody>
                  <tr><td>Variable</td><td><strong>Base de Datos</strong></td><td>Contenedor de información.</td></tr>
                  <tr><td>Tipo de la variable</td><td><strong>Esquema (Intensión)</strong></td><td>Estructura lógica que recoge las restricciones del mundo real. Se guarda como <em>metadatos</em> en el <strong>Diccionario de Datos</strong> (Meta-BD, BD del Sistema o Catálogo del Sistema).</td></tr>
                  <tr><td>Valor en un instante</td><td><strong>Instancia (Extensión)</strong></td><td>Contenido concreto en un momento dado. Sinónimos: <em>ocurrencia, ejemplar, estado o instantánea</em> (ej. un back-up). Estado vacío (recién creada) → Estado inicial (tras cargar datos maestros).</td></tr>
                </tbody>
              </table>
            </div>
            <p>El SGBD valida que toda instancia cumpla las reglas del esquema; si las reglas están mal diseñadas, pueden darse estados imposibles en el mundo real (ej. <code>Vehículo: bicicleta, motor=diesel</code>).</p>
          `
        },
        {
          titulo: '4. Lenguajes de un SGBD y Catálogo Relacional',
          html: `
            <ul>
              <li><strong>LDD (Lenguaje de Definición de Datos):</strong> define el esquema y genera los metadatos del catálogo. Se divide en <strong>LDA</strong> (Lenguaje de Definición de Almacenamiento) y <strong>LDV</strong> (Lenguaje de Definición de Vistas).</li>
              <li><strong>¿Qué guarda el Catálogo de un SGBD relacional?</strong> Nombres de relaciones y atributos, dominios, restricciones (PK, CK, FK, NULL/NOT NULL), vistas, estructura de almacenamiento, índices, autorización (usuarios/permisos) y en sistemas avanzados funciones, estadísticas y <em>triggers</em>.</li>
              <li><strong>LMD (Lenguaje de Manipulación de Datos):</strong>
                <ul>
                  <li><em>Alto nivel o no procedimental (declarativo):</em> orientado a conjuntos, indica <strong>qué</strong> obtener pero no cómo (ej. SQL). Si se usa de forma independiente se llama <em>lenguaje de consulta</em>.</li>
                  <li><em>Bajo nivel o procedimental:</em> trabaja registro a registro, integrado en un lenguaje anfitrión.</li>
                </ul>
              </li>
              <li><strong>Acceso desde aplicaciones:</strong> mediante SQL embebido/incorporado o mediante APIs como <strong>ODBC / JDBC</strong>.</li>
            </ul>
          `
        },
        {
          titulo: '5. Estructura interna del SGBD, Usuarios, Sistemas y Proceso de Diseño',
          html: `
            <div class="grid-2">
              <div class="card">
                <h4>Gestor de Almacenamiento</h4>
                <ul class="small">
                  <li><strong>Gestor de autorización e integridad:</strong> verifica permisos y restricciones.</li>
                  <li><strong>Gestor de transacciones:</strong> garantiza estado consistente ante fallos y concurrencia (ACID).</li>
                  <li><strong>Gestor de archivos:</strong> reserva espacio en disco y gestiona estructuras físicas.</li>
                  <li><strong>Gestor de memoria intermedia (buffer):</strong> sube datos del disco a RAM y gestiona la caché.</li>
                </ul>
              </div>
              <div class="card">
                <h4>Procesador de Consultas</h4>
                <ul class="small">
                  <li><strong>Intérprete del LDD:</strong> registra definiciones en tablas de metadatos.</li>
                  <li><strong>Compilador del LMD:</strong> traduce consultas LMD a instrucciones de bajo nivel.</li>
                  <li><strong>Precompilador del LMD:</strong> convierte SQL embebido en llamadas del lenguaje anfitrión.</li>
                  <li><strong>Optimizador de consultas:</strong> elige el plan de ejecución más eficiente.</li>
                  <li><strong>Motor de evaluación de consultas:</strong> ejecuta las instrucciones de bajo nivel.</li>
                </ul>
              </div>
            </div>
            <p class="mt-2"><strong>5 Tipos de usuarios (Diap. 29):</strong> Programadores de aplicaciones, Usuarios sofisticados (lenguaje de consultas), Usuarios especializados (aplicaciones especiales), Usuarios normales (aplicaciones permanentes/formularios) y <strong>ABD (Administrador de BD)</strong>: define el esquema y la organización física, concede autorizaciones y realiza mantenimiento (back-ups, espacio en disco, supervisión).</p>
            <p><strong>Sistemas informáticos (Diap. 30–35):</strong> Centralizado (monopuesto/multipuesto), Cliente-Servidor (servidor almacena/procesa, cliente interfaz), Paralelos (múltiples CPU/discos: miden <em>productividad</em> [tareas/tiempo] y <em>tiempo de respuesta</em>) y Distribuidos (datos repartidos en varios nodos conectados en red).</p>
            <p><strong>6 Fases del Proceso de Diseño (Diap. 37):</strong> 1) Captura de requisitos (Diccionario de Datos + ME/R Ext) → 2) Análisis: Modelo Lógico (ME/R Ext → MR) → 3) Diseño: Modelo Físico (MR específico del SGBD) → 4) Programación (SQL) → 5) Carga inicial (ficheros maestros) → 6) Pruebas.</p>
          `
        }
      ]
    },
    {
      id: 'u2',
      codigo: 'Unidad 2',
      titulo: 'Modelo Entidad-Relación (MER) y Extendido (MERE)',
      fuente: 'S02-U2-MER_modificado.pdf (33 diap.) + S03-U2-MERExtendido_revisado.pdf (33 diap.)',
      resumen: 'Entidades, atributos, relaciones, cardinalidades con flechas, participación total/parcial, claves, descomposición de ternarias, entidades débiles, especialización/generalización, agregación, caracterización entre relaciones y composición.',
      bloques: [
        {
          titulo: '1. Entidades, Atributos y Significado del Valor Nulo',
          html: `
            <ul>
              <li><strong>Entidad:</strong> objeto del mundo real distinguible (concreto como <em>libro</em> o abstracto como <em>vacación</em>). <strong>Entidad tipo</strong> es el conjunto de ocurrencias que comparten propiedades.</li>
              <li><strong>Tipos de atributos:</strong>
                <ul>
                  <li><em>Simples vs. Compuestos:</em> los compuestos agrupan sub-atributos (ej. <code>Dirección → Calle, Ciudad</code>).</li>
                  <li><em>Monovalorados vs. Multivalorados:</em> un valor vs. múltiples valores (ej. <code>teléfono</code>, doble óvalo).</li>
                  <li><em>Derivados / Calculados:</em> se calculan a partir de otros (ej. <code>edad</code> desde <code>fecha_nac</code>; óvalo discontinuo, en general no se almacenan).</li>
                </ul>
              </li>
              <li><strong>3 Casos de Valor Nulo (Diap. 7 S02):</strong>
                <ol>
                  <li><strong>No aplicable:</strong> el atributo no tiene sentido para esa instancia (ej. <code>num_embarazos</code> en paciente varón).</li>
                  <li><strong>Desconocido — Perdido:</strong> el valor existe en el mundo real pero no se dispone de él (ej. nombre de un paciente ingresado en coma).</li>
                  <li><strong>Desconocido — No se sabe si existe:</strong> ni siquiera se sabe si la instancia posee ese atributo (ej. piso en una dirección).</li>
                </ol>
              </li>
            </ul>
          `
        },
        {
          titulo: '2. Relaciones, Cardinalidad (Flechas), Participación y Claves',
          html: `
            <p><strong>Grado:</strong> número de entidades participantes (binarias = 2; ternarias = 3 — <em>evitar ternarias si es posible</em>). <strong>Papel (role):</strong> imprescindible aclararlo en relaciones recursivas (ej. <code>Empleado</code> en <code>trabaja_para</code>: <em>empleado / jefe</em>).</p>
            <div class="callout callout-danger">
              <strong>Notación oficial UAH de Cardinalidad y Participación</strong>
              <ul>
                <li><strong>Participación parcial:</strong> línea simple (puede haber instancias sin participar).</li>
                <li><strong>Participación total:</strong> doble línea paralela (toda instancia participa al menos una vez).</li>
                <li><strong>1:1:</strong> flecha hacia ambos lados.</li>
                <li><strong>1:N:</strong> <strong>flecha apuntando al lado 1</strong> (ej. <code>Persona ◀━━ Posee ━━ Automóvil</code> significa que un automóvil pertenece a 1 persona y una persona posee N automóviles).</li>
                <li><strong>N:M:</strong> líneas sin flechas en ambos lados.</li>
              </ul>
            </div>
            <p><strong>Claves:</strong> <em>Superclave</em> (identifica unívocamente, puede sobrar atributos) → <em>Clave candidata</em> (superclave mínima) → <em>Clave primaria</em> (candidata elegida, idealmente inmutable como el DNI).</p>
            <p><strong>Clave de una relación R(E₁, E₂):</strong> Para N:M es <code>k(E₁) ∪ k(E₂)</code>; para 1:N es <code>k(lado N)</code>; para 1:1 puede elegirse <code>k(E₁)</code> o <code>k(E₂)</code>. <em>Error típico:</em> meter la PK de una entidad como atributo de otra en lugar de usar una relación, o repetir las PKs como atributos descriptivos de la relación.</p>
          `
        },
        {
          titulo: '3. Descomposición de Ternarias y Entidades Débiles',
          html: `
            <p><strong>¿Cuándo se puede descomponer una ternaria en binarias? (Diap. 28–29 S02):</strong></p>
            <ul>
              <li><strong>Sí se puede (sin pérdida):</strong> Libro escrito por Autores, publicado en Editorial, Autor contratado por Editoriales → sabiendo la editorial del libro se deducen las editoriales de sus autores.</li>
              <li><strong>NO se puede (hay pérdida semántica):</strong> Autor escribe sobre Tema en un Libro concreto. Si lo descompones en tres binarias pierdes si ese autor trató ese tema <em>en ese libro específico</em>.</li>
            </ul>
            <p><strong>Entidades Débiles (Diap. 30–32 S02):</strong> carecen de suficientes atributos para formar PK propia; dependen existencialmente de una entidad fuerte (<em>propietaria/identificadora</em>). Se dibujan con <strong>rectángulo doble</strong> y <strong>rombo doble</strong>, participación total hacia el rombo y flecha hacia la entidad fuerte. Su PK es <code>PK(entidad fuerte) + discriminante (clave parcial, subrayado discontinuo)</code>.</p>
          `
        },
        {
          titulo: '4. Modelo E-R Extendido (MERE): Jerarquías, Agregación, Caracterización y Composición',
          html: `
            <ul>
              <li><strong>Especialización (descendente) / Generalización (ascendente):</strong> triángulo <code>ES</code>. Las subclases heredan atributos y relaciones de la superclase.
                <ul>
                  <li><em>Completitud:</em> <strong>Parcial</strong> (línea simple desde padre, por defecto) vs. <strong>Total</strong> (línea doble desde padre).</li>
                  <li><em>Pertenencia:</em> <strong>Solapada</strong> (por defecto, una instancia puede estar en varias subclases) vs. <strong>Disjunta / Exclusiva</strong> (arco cruzando las ramas + etiqueta <code>disjunta</code>).</li>
                  <li><em>Atributo discriminador:</em> se dibuja junto al símbolo <code>ES</code> si la pertenencia viene definida por condición (ej. <code>tiene_motor</code>).</li>
                </ul>
              </li>
              <li><strong>Agregación (Diap. 16–20 S03):</strong> abstrae una relación (y sus entidades) dentro de un rectángulo para poder relacionarla con otra entidad sin crear cuaternarias ni redundancia (ej. <code>Grupo de interés</code> = <code>político-apoya-localidad-tema</code> asesorado por <code>asesor</code>; o <code>Partido</code> financiado N:M por <code>Empresa</code>).</li>
              <li><strong>4 Caracterizaciones entre relaciones (Diap. 21–29 S03 — ¡pregunta segura!):</strong>
                <div class="table-wrap">
                  <table class="data-table">
                    <thead><tr><th>Nombre</th><th>Ámbito</th><th>Significado exacto</th></tr></thead>
                    <tbody>
                      <tr><td><strong>Inclusividad</strong></td><td>1 entidad común</td><td>Solo importa el valor de la PK de la entidad común. Para aparecer en la condicionada (ej. <code>Obtiene</code>), debe aparecer al menos <em>n</em> veces en la condicionante (ej. <code>(19, n)</code> en <code>Cursa</code>).</td></tr>
                      <tr><td><strong>Inclusión</strong></td><td>2 entidades (tupla completa)</td><td>Interesan <strong>AMBOS</strong> valores de la tupla. Para que <code>(a, b)</code> aparezca en R₂ (<code>Aprueba</code>), debe aparecer antes en R₁ (<code>Matricula</code>).</td></tr>
                      <tr><td><strong>Exclusividad</strong></td><td>1 entidad común</td><td>Una ocurrencia de la entidad participa en R₁ <strong>O</strong> en R₂, nunca en ambas (ej. <code>Trabajador</code> fabrica productos O genera informes).</td></tr>
                      <tr><td><strong>Exclusión</strong></td><td>2 entidades (tupla completa)</td><td>Si la tupla <code>(a, b)</code> está en R₁, <strong>NO debe</strong> estar en R₂ y viceversa (ej. <code>Persona</code> Cursa vs. Imparte <code>Asignatura</code>; <code>Empleado</code> Confecciona vs. Audita <code>Informe</code>).</td></tr>
                    </tbody>
                  </table>
                </div>
              </li>
              <li><strong>Composición (Diap. 30 S03):</strong> relación de pertenencia Compuesto–Partes con cardinalidades obligatorias (ej. <code>Coche</code> compuesto por <code>Rueda (3,4)</code>, <code>Volante (1,1)</code>, <code>Asiento (1,7)</code>).</li>
            </ul>
          `
        }
      ]
    },
    {
      id: 'u3',
      codigo: 'Unidad 3',
      titulo: 'Modelo Relacional, Álgebra Relacional y SQL',
      fuente: 'S06-U3-ModeloRelacional_revisado4.pdf + U3. Parte 2 + U3. Parte 3',
      resumen: 'Equivalencias terminológicas, integridad referencial, los 8 pasos de reducción E-R → Relacional con caso EMPRESA, operadores de Álgebra Relacional, DDL/DML SQL, joins, agregación, subconsultas, vistas, transacciones ACID, SQL incorporado y dinámico.',
      bloques: [
        {
          titulo: '1. Estructura Relacional, Terminología e Integridad Referencial',
          html: `
            <p>Una relación matemática es un subconjunto del producto cartesiano <code>D₁ × D₂ × … × Dₙ</code> donde los dominios son <strong>atómicos</strong>. Las filas son tuplas y los nombres de relación se escriben en minúsculas (ej. <code>cuenta</code>) mientras los esquemas empiezan por mayúscula.</p>
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Nomenclatura Relacional</th><th>Nomenclatura Visual / Tabla</th><th>Nomenclatura de Ficheros</th></tr></thead>
                <tbody>
                  <tr><td>Relación</td><td>Tabla</td><td>Fichero</td></tr>
                  <tr><td>Tupla</td><td>Fila</td><td>Registro</td></tr>
                  <tr><td>Atributo</td><td>Columna</td><td>Campo</td></tr>
                  <tr><td>Grado</td><td>Nº de columnas</td><td>Nº de campos</td></tr>
                  <tr><td>Cardinalidad</td><td>Nº de filas</td><td>Nº de registros</td></tr>
                </tbody>
              </table>
            </div>
            <p><strong>Integridad referencial:</strong> si <code>α ⊆ R₂</code> es clave externa (ajena/foránea) que referencia la PK <code>K₁</code> de <code>R₁</code>, toda tupla de <code>R₂</code> debe coincidir con una tupla existente en <code>R₁</code> (<code>t₁[K₁] = t₂[α]</code>), evitando <em>tuplas colgantes</em>. En el diagrama de esquema, <strong>la flecha sale de la FK hacia la PK</strong>.</p>
          `
        },
        {
          titulo: '2. Los 8 Pasos de Reducción E-R → Relacional (Caso EMPRESA)',
          html: `
            <ol>
              <li><strong>Entidades fuertes:</strong> una tabla por entidad con sus atributos simples (los compuestos se aplanan en sus componentes; los calculados se omiten). Ej: <code>Empleado(<u>Dni</u>, FechaNac, NombreP, Apellido1, Apellido2, Dirección, Sueldo, Sexo)</code>, <code>Departamento(<u>NúmDpto</u>, NombreDpto)</code>, <code>Proyecto(<u>NúmProyecto</u>, NombreProyecto, UbicaciónProyecto)</code>.</li>
              <li><strong>Entidades débiles:</strong> tabla con atributos simples + PK del propietario. <code>PK = PK(propietario) + discriminante</code>. Ej: <code>Subordinado(<u>DniEmpleado</u>, <u>NombreSubordinado</u>, Sexo, FechaNac, Relación)</code>.</li>
              <li><strong>Relaciones binarias 1:1:</strong> si una entidad tiene participación parcial y la otra total (T), se añaden la PK de P y atributos de la relación a T (o tabla aparte). Si ambas son totales, pueden fusionarse en una sola tabla.</li>
              <li><strong>Relaciones binarias 1:N:</strong> la PK del lado 1 pasa como FK al lado N (ej. <code>núm_Dpto</code> y <code>dniSupervisor</code> en <code>Empleado</code>; <code>numDptoProy</code> en <code>Proyecto</code>).</li>
              <li><strong>Relaciones binarias M:N:</strong> siempre generan nueva tabla con PK = combinación de ambas PKs + atributos de la relación (ej. <code>Trabaja_en(<u>DniEmpleado</u>, <u>NumProy</u>, Horas)</code>).</li>
              <li><strong>Atributos multivaluados:</strong> nueva tabla con <code>PK = PK(entidad) + atributo</code> (ej. <code>Localizaciones_Dpto(<u>NúmeroDpto</u>, <u>UbicaciónDpto</u>)</code>).</li>
              <li><strong>Relaciones n-arias (n &gt; 2):</strong> nueva tabla con todas las PKs participantes como PK/FK + atributos propios.</li>
              <li><strong>Integridad referencial y casos MERE:</strong>
                <ul>
                  <li><em>Generalización/Especialización:</em> Método general = tabla para padre + tabla por hija (con PK del padre). Si es <strong>disjunta y total</strong>, también puede hacerse solo una tabla por cada hija heredando todos los atributos del padre.</li>
                  <li><em>Agregación:</em> se usa directamente la tabla creada para la relación definidora (no se crea tabla extra para el recuadro).</li>
                </ul>
              </li>
            </ol>
          `
        },
        {
          titulo: '3. Álgebra Relacional (Básica y Extendida)',
          html: `
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Operador</th><th>Notación</th><th>Notas clave para examen</th></tr></thead>
                <tbody>
                  <tr><td>Selección</td><td><code>σ<sub>p</sub>(r)</code></td><td>Filtra filas. Comparar con <code>NULL</code> da <code>FALSE</code>. Conmutativa y combinable con <code>∧</code>.</td></tr>
                  <tr><td>Proyección</td><td><code>Π<sub>A₁,…,Aₖ</sub>(r)</code></td><td>Elige columnas y <strong>elimina duplicados automáticamente</strong> (SQL NO los elimina sin <code>DISTINCT</code>).</td></tr>
                  <tr><td>Unión / Diferencia / Intersección</td><td><code>r ∪ s</code> · <code>r - s</code> · <code>r ∩ s</code></td><td>Exigen relaciones <strong>compatibles</strong> (mismo grado y dominios iguales i-ésimos). <code>r ∩ s = r - (r - s)</code>.</td></tr>
                  <tr><td>Producto Cartesiano</td><td><code>r × s</code></td><td>Genera <code>n · m</code> tuplas y <code>grad(r) + grad(s)</code> columnas.</td></tr>
                  <tr><td>Renombramiento</td><td><code>ρ<sub>x(A₁,…,Aₙ)</sub>(E)</code></td><td>Imprescindible para comparar una tabla consigo misma (ej. hallar máximo sin agregación).</td></tr>
                  <tr><td>Natural Join</td><td><code>r ⋈ s</code></td><td>Equivale a <code>Π<sub>R∪S</sub>(σ<sub>r.A=s.A</sub>(r × s))</code>. Si <code>R ∩ S = ∅</code>, equivale a <code>r × s</code>.</td></tr>
                  <tr><td>Theta-Join / Equijoin</td><td><code>r ⋈<sub>θ</sub> s</code></td><td><code>σ<sub>θ</sub>(r × s)</code>. Úsalo cuando las tablas tienen columnas homónimas que NO deben igualarse (ej. <code>Profesores.Nombre</code> y <code>Asignaturas.Nombre</code>).</td></tr>
                  <tr><td>Outer Joins</td><td><code>⟕</code> (left) · <code>⟖</code> (right) · <code>⟗</code> (full)</td><td>Conservan tuplas sin pareja rellenando con <code>null</code>.</td></tr>
                  <tr><td>Asignación y División</td><td><code>temp ← E</code> · <code>r ÷ s</code></td><td><code>÷</code> sirve para consultas tipo "todos los..." y equivale a dos proyecciones, producto y resta.</td></tr>
                  <tr><td>Agregación</td><td><code><sub>G₁,…,Gₙ</sub> 𝒢<sub>F(A) as alias</sub>(E)</code></td><td><code>avg, min, max, sum, count</code> y <code>count-distinct</code>. Ignora <code>NULL</code> salvo <code>count(*)</code>.</td></tr>
                </tbody>
              </table>
            </div>
          `
        },
        {
          titulo: '4. SQL Completo, Valores Nulos, Vistas y Transacciones',
          html: `
            <ul>
              <li><strong>Lógica trivaluada con NULL (¡clave en U3.3!):</strong> cualquier aritmética con <code>NULL</code> da <code>NULL</code>; cualquier comparación con <code>NULL</code> da <code>UNKNOWN</code> (salvo <code>IS NULL / IS NOT NULL</code>). En <code>WHERE</code>, si el predicado es <code>FALSE</code> o <code>UNKNOWN</code>, la fila se descarta. Recuerda: <code>TRUE OR UNKNOWN = TRUE</code>; <code>FALSE AND UNKNOWN = FALSE</code>; <code>NOT UNKNOWN = UNKNOWN</code>.</li>
              <li><strong>Agregación en SQL:</strong> orden de evaluación <code>FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</code>. En <code>SELECT</code> y <code>HAVING</code> solo pueden ir columnas del <code>GROUP BY</code> o funciones agregadas. No se pueden anidar agregadas (<code>max(avg(...))</code> es ilegal). <code>COUNT(*)</code> de conjunto vacío = <code>0</code>; el resto sobre conjunto vacío = <code>NULL</code>.</li>
              <li><strong>Subconsultas:</strong> <code>(NOT) IN</code>, <code>SOME/ANY</code>, <code>ALL</code>, <code>(NOT) EXISTS</code>, <code>UNIQUE</code>. Patrón clásico de "en todos": <code>NOT EXISTS (B EXCEPT A)</code> (la relación A contiene a B).</li>
              <li><strong>Vistas:</strong> tabla virtual que guarda su definición, no los datos (salvo <em>vistas materializadas</em>). Generalmente no permiten <code>INSERT/UPDATE/DELETE</code> si faltan PKs o combinan varias tablas.</li>
              <li><strong>Cláusula <code>WITH</code> y <code>CASE</code>:</strong> <code>WITH</code> define vistas temporales para la consulta; <code>CASE</code> evita errores de orden al actualizar (ej. subir primero +6% a &gt;10000 y luego +5% al resto sin aplicar doble subida).</li>
              <li><strong>Transacciones (ACID):</strong> <strong>A</strong>tomicidad (todo o nada), <strong>C</strong>onsistencia, <strong>I</strong>slamiento (aislar datos sucios) y <strong>D</strong>urabilidad. Control con <code>COMMIT WORK</code> y <code>ROLLBACK WORK</code>.</li>
              <li><strong>SQL Incorporado vs. Dinámico:</strong> Incorporado usa precompilador (<code>EXEC SQL ... END-EXEC</code>) y cursores (<code>declare</code>, <code>open</code>, <code>fetch into</code>, <code>close</code>). Dinámico construye consultas en tiempo de ejecución mediante APIs estándar como <strong>ODBC</strong> (C/C++) y <strong>JDBC</strong> (Java).</li>
            </ul>
          `
        }
      ]
    },
    {
      id: 'u4',
      codigo: 'Unidad 4',
      titulo: 'Integridad, Disparadores, Seguridad y Dependencias Funcionales',
      fuente: 'U4-IntegridadYDependenciasFuncionales.pdf (45 diapositivas · Silberschatz pp. 140–189)',
      resumen: 'Dominios, CHECK, acciones referenciales en cascada, asertos, disparadores (triggers ECA), privilegios GRANT/REVOKE, cifrado/autenticación, Dependencias Funcionales, Axiomas de Armstrong, cierre de atributos α⁺ y Recubrimiento Canónico Fc.',
      bloques: [
        {
          titulo: '1. Restricciones de Integridad, Asertos y Disparadores (Triggers)',
          html: `
            <ul>
              <li><strong>Restricciones de dominio:</strong> <code>CREATE DOMAIN</code> y <code>CHECK(P)</code> garantizan valores válidos en cada columna.</li>
              <li><strong>Integridad referencial en SQL:</strong> en <code>FOREIGN KEY (...) REFERENCES T(...)</code> se puede especificar <code>ON DELETE</code> y <code>ON UPDATE</code> con: <code>CASCADE</code>, <code>SET NULL</code>, <code>SET DEFAULT</code> o prohibir la acción (por defecto / <code>NO ACTION / RESTRICT</code>).</li>
              <li><strong>Asertos (<code>CREATE ASSERTION</code>):</strong> predicados globales sobre toda la BD que no caben en una sola tabla (pueden sobrecargar mucho el rendimiento).</li>
              <li><strong>Disparadores (Triggers):</strong> modelo <strong>ECA (Evento – Condición – Acción)</strong>, persistentes en la BD. Eventos: <code>INSERT</code>, <code>DELETE</code>, <code>UPDATE [OF col]</code>. Activación: <code>BEFORE</code> o <code>AFTER</code>. Granularidad: <code>FOR EACH ROW</code> (con <code>REFERENCING OLD/NEW ROW</code>) o <code>FOR EACH STATEMENT</code>.</li>
            </ul>
          `
        },
        {
          titulo: '2. Seguridad, Autorización y Cifrado',
          html: `
            <ul>
              <li><strong>Violaciones de seguridad:</strong> lectura, modificación o destrucción no autorizada.</li>
              <li><strong>Privilegios SQL:</strong> <code>SELECT</code>, <code>INSERT</code>, <code>UPDATE</code>, <code>DELETE</code>, <code>REFERENCES</code>, <code>ALL PRIVILEGES</code>. Usuario especial <code>PUBLIC</code> (todos los usuarios actuales y futuros).</li>
              <li><strong><code>GRANT</code> y <code>REVOKE</code>:</strong> por defecto un usuario NO puede propagar privilegios recibidos salvo que incluya <strong><code>WITH GRANT OPTION</code></strong>. Al revocar con <code>REVOKE</code>, se retira en cascada salvo que el usuario tuviera otra ruta válida en el <em>grafo de autorización</em>.</li>
              <li><strong>Roles (Papeles):</strong> <code>CREATE ROLE</code>, <code>GRANT priv TO rol</code>, <code>GRANT rol TO usuario</code>.</li>
              <li><strong>Cifrado y Autenticación:</strong> cifrado simétrico (DES, AES) y asimétrico (clave pública/privada); autenticación mediante contraseña, desafío-respuesta o firmas digitales.</li>
            </ul>
          `
        },
        {
          titulo: '3. Dependencias Funcionales (DF), Axiomas de Armstrong y Cierre',
          html: `
            <p>Una <strong>Dependencia Funcional</strong> <code>α → β</code> indica que si dos tuplas coinciden en <code>α</code> (<code>t₁[α] = t₂[α]</code>), deben coincidir en <code>β</code> (<code>t₁[β] = t₂[β]</code>). <code>K</code> es superclave de <code>R</code> si y solo si <code>K → R</code>. Es <strong>trivial</strong> si <code>β ⊆ α</code>.</p>
            <div class="grid-2">
              <div class="card">
                <h4>3 Axiomas de Armstrong (Correctos y Completos)</h4>
                <ul class="small">
                  <li><strong>Reflexividad:</strong> si <code>β ⊆ α</code>, entonces <code>α → β</code>.</li>
                  <li><strong>Aumentatividad:</strong> si <code>α → β</code>, entonces <code>γα → γβ</code>.</li>
                  <li><strong>Transitividad:</strong> si <code>α → β</code> y <code>β → γ</code>, entonces <code>α → γ</code>.</li>
                </ul>
              </div>
              <div class="card">
                <h4>3 Reglas Derivadas</h4>
                <ul class="small">
                  <li><strong>Unión:</strong> si <code>α → β</code> y <code>α → γ</code>, entonces <code>α → βγ</code>.</li>
                  <li><strong>Descomposición:</strong> si <code>α → βγ</code>, entonces <code>α → β</code> y <code>α → γ</code>.</li>
                  <li><strong>Pseudotransitividad:</strong> si <code>α → β</code> y <code>γβ → δ</code>, entonces <code>αγ → δ</code>.</li>
                </ul>
              </div>
            </div>
            <p class="mt-2"><strong>Cierre de atributos <code>α⁺</code>:</strong> empezando con <code>resultado = α</code>, mientras exista una DF <code>β → γ ∈ F</code> tal que <code>β ⊆ resultado</code>, añadir <code>γ</code> a <code>resultado</code>. Sirve para: 1) verificar si <code>α</code> es superclave (<code>α⁺ = R</code>), 2) verificar si <code>α → β ∈ F⁺</code> (<code>β ⊆ α⁺</code>), 3) calcular <code>F⁺</code>.</p>
          `
        },
        {
          titulo: '4. Recubrimiento Canónico (Fc) y Calculadora Interactiva de Cierre α⁺',
          html: `
            <p>El <strong>Recubrimiento Canónico <code>F<sub>c</sub></code></strong> es un conjunto mínimo equivalente a <code>F</code> (<code>F<sub>c</sub>⁺ = F⁺</code>) tal que: 1) Ninguna DF tiene <em>atributos raros (extraños)</em>, y 2) Cada lado izquierdo es único.</p>
            <ul>
              <li><strong>Atributo raro a la izquierda (<code>A ∈ α</code> en <code>α → β</code>):</strong> quita <code>A</code> formando <code>γ = α - {A}</code> y calcula <code>γ⁺</code> bajo <code>F</code>. Si <code>β ⊆ γ⁺</code>, <code>A</code> es raro.</li>
              <li><strong>Atributo raro a la derecha (<code>A ∈ β</code> en <code>α → β</code>):</strong> sustituye la DF por <code>α → (β - {A})</code> en <code>F'</code> y calcula <code>α⁺</code> bajo <code>F'</code>. Si <code>A ∈ α⁺</code>, <code>A</code> es raro.</li>
            </ul>
            <div class="callout callout-ok">
              <strong>Ejemplo resuelto de clase (Diap. 45 U4):</strong>
              <code>R = (A, B, C)</code>, <code>F = { A → BC, B → C, A → B, AB → C }</code><br>
              1) Unir lados izquierdos iguales: <code>A → BC, B → C, AB → C</code>.<br>
              2) En <code>AB → C</code>: ¿<code>A</code> es raro? <code>B⁺ = BC</code> contiene a <code>C</code> ⇒ <code>A</code> es raro → queda <code>B → C</code>.<br>
              3) En <code>A → BC</code>: ¿<code>C</code> es raro bajo <code>F' = {A → B, B → C}</code>? <code>A⁺ = ABC</code> contiene a <code>C</code> ⇒ <code>C</code> es raro.<br>
              <strong>Resultado: <code>F<sub>c</sub> = { A → B, B → C }</code></strong>.
            </div>
            <div class="df-calc-box" id="df-calculator">
              <strong>Calculadora de Cierre de Atributos (α⁺) y Superclaves</strong>
              <p class="small text-muted">Introduce atributos (una letra cada uno, ej. <code>ABCGHI</code>) y dependencias separadas por comas (ej. <code>A->B, A->C, CG->H, CG->I, B->H</code>).</p>
              <div class="df-inputs">
                <label>Esquema R (opcional)<input id="df-rel" type="text" value="ABCGHI"></label>
                <label>Atributos iniciales α<input id="df-alpha" type="text" value="AG"></label>
                <label>Dependencias F<input id="df-fds" type="text" value="A->B, A->C, CG->H, CG->I, B->H"></label>
              </div>
              <div class="flex-row">
                <button class="btn btn-primary btn-sm" id="df-calc-btn" type="button">Calcular Cierre α⁺</button>
                <button class="btn btn-secondary btn-sm" id="df-preset-2" type="button">Cargar ejemplo F<sub>c</sub> (Diap. 45)</button>
              </div>
              <div id="df-calc-output" class="mt-2"></div>
            </div>
          `
        }
      ]
    }
  ];
})(window);
