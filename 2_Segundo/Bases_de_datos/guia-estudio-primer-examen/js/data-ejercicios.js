/* ==========================================================================
   10 Ejercicios completos de MER/MERE y Modelo Relacional (Teoría BBDD01 UAH)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  BBDD.EJERCICIOS_ER = [
    // ========================================================================
    // EJERCICIO 1: Departamento de Formación (S03 Slides 31-32)
    // ========================================================================
    {
      id: 'ej1-formacion',
      numero: 1,
      titulo: 'Departamento de Formación de Empresa',
      fuente: 'S03-U2-MERExtendido_revisado.pdf (Diap. 31–32)',
      nivel: 'Intermedio',
      conceptos: ['Entidad Débil', 'Relación Recursiva', 'Inclusión {Inclusión}', 'Discriminante'],
      enunciado:
        'El departamento de formación de una empresa desea construir una BD para planificar y gestionar la formación de sus empleados:\n' +
        '• La empresa organiza cursos internos de formación de los que se desea conocer el código de curso, nombre, descripción, número de horas de duración y coste.\n' +
        '• Un curso puede tener como prerrequisito haber realizado otro(s) previamente, y la realización de un curso puede ser prerrequisito de otros. Un curso prerrequisito puede serlo de forma obligatoria u opcional.\n' +
        '• Un mismo curso tiene diferentes ediciones (distintos lugares, fechas y horarios: intensivo, mañana o tarde). En una misma fecha de inicio sólo puede impartirse una edición de un curso concreto.\n' +
        '• Los cursos se imparten por personal de la propia empresa.\n' +
        '• De los empleados se almacena código de empleado, nombre y apellidos, dirección, teléfono, NIF, fecha de nacimiento, nacionalidad, sexo, firma y salario, así como qué cursos está capacitado para impartir.',
      analisis: [
        'Curso es entidad fuerte con PK cod_curso.',
        'Edicion es entidad débil dependiente de Curso: en una misma fecha_inicio solo hay una edición de ese curso, luego fecha_inicio es su discriminante (clave parcial).',
        'Prerrequisito es una relación recursiva N:M sobre Curso con roles (requiere / es_requisito_de) y atributo tipo = {obligatorio, opcional}.',
        'Empleado es entidad fuerte con PK cod_empleado (y NIF como clave candidata / UNIQUE).',
        'Capacitado (N:M) indica qué cursos puede impartir cada empleado; Imparte (1:N o N:M según si una edición la da 1 empleado) asocia Empleado con Edicion. Además, existe restricción de {Inclusión} semántica: solo puede impartir ediciones de cursos para los que esté capacitado.'
      ],
      trampasExamen: [
        'Olvidar los roles en la relación recursiva Prerrequisito sobre Curso.',
        'Modelar Edicion como entidad fuerte inventando un id_edicion en lugar de entidad débil identificada por (cod_curso, fecha_inicio) como dice el enunciado ("en una misma fecha de inicio sólo puede impartirse una edición de un curso concreto").',
        'Olvidar la restricción de que el empleado que imparte una edición debe estar capacitado para ese curso.'
      ],
      relacionalTexto: [
        { tabla: 'Curso', cols: '<span class="rel-pk">cod_curso</span>, nombre, descripcion, horas, coste', fk: '' },
        { tabla: 'Edicion', cols: '<span class="rel-pk">cod_curso</span>, <span class="rel-pk">fecha_inicio</span>, lugar, horario, cod_empleado_imparte', fk: 'FK: cod_curso → Curso(cod_curso) ON DELETE CASCADE · cod_empleado_imparte → Empleado(cod_empleado) · CHECK (horario IN (\'intensivo\',\'mañana\',\'tarde\'))' },
        { tabla: 'Prerrequisito', cols: '<span class="rel-pk">cod_curso</span>, <span class="rel-pk">cod_curso_req</span>, tipo', fk: 'FK: cod_curso → Curso(cod_curso) · cod_curso_req → Curso(cod_curso) · CHECK (tipo IN (\'obligatorio\',\'opcional\'))' },
        { tabla: 'Empleado', cols: '<span class="rel-pk">cod_empleado</span>, NIF, nombre, apellidos, direccion, telefono, fecha_nac, nacionalidad, sexo, firma, salario', fk: 'CK: NIF UNIQUE NOT NULL' },
        { tabla: 'Capacitado', cols: '<span class="rel-pk">cod_empleado</span>, <span class="rel-pk">cod_curso</span>', fk: 'FK: cod_empleado → Empleado(cod_empleado) · cod_curso → Curso(cod_curso)' }
      ],
      erSpec: {
        width: 1060,
        height: 620,
        entities: [
          {
            id: 'curso', label: 'Curso', x: 280, y: 200,
            attributes: [
              { id: 'c_cod', label: 'cod_curso', type: 'pk', x: 110, y: 120 },
              { id: 'c_nom', label: 'nombre', x: 200, y: 80 },
              { id: 'c_desc', label: 'descripción', x: 310, y: 75 },
              { id: 'c_hrs', label: 'horas', x: 410, y: 95 },
              { id: 'c_cost', label: 'coste', x: 110, y: 200 }
            ]
          },
          {
            id: 'edicion', label: 'Edicion', type: 'weak', x: 280, y: 455,
            attributes: [
              { id: 'ed_fec', label: 'fecha_inicio', type: 'partial', x: 105, y: 420 },
              { id: 'ed_lug', label: 'lugar', x: 130, y: 525 },
              { id: 'ed_hor', label: 'horario', x: 280, y: 550 }
            ]
          },
          {
            id: 'empleado', label: 'Empleado', x: 770, y: 330,
            attributes: [
              { id: 'e_cod', label: 'cod_empleado', type: 'pk', x: 730, y: 185 },
              { id: 'e_nif', label: 'NIF', x: 860, y: 195 },
              { id: 'e_nom', label: 'nombre_comp', type: 'composite', x: 960, y: 270,
                children: [
                  { id: 'e_n1', label: 'nombre', x: 990, y: 195 },
                  { id: 'e_ap', label: 'apellidos', x: 1005, y: 345 }
                ]
              },
              { id: 'e_dir', label: 'dirección', x: 950, y: 410 },
              { id: 'e_tel', label: 'teléfono', x: 870, y: 485 },
              { id: 'e_fn', label: 'fecha_nac', x: 760, y: 515 },
              { id: 'e_nac', label: 'nacionalidad', x: 650, y: 485 },
              { id: 'e_sex', label: 'sexo / firma\nsalario', x: 820, y: 570, rx: 56, ry: 22 }
            ]
          }
        ],
        relationships: [
          {
            id: 'prereq', label: 'Prerrequisito', x: 100, y: 310,
            attributes: [{ id: 'pr_tipo', label: 'tipo', x: 95, y: 390 }]
          },
          { id: 'tiene_ed', label: 'Tiene_Edicion', type: 'identifying', x: 280, y: 325 },
          { id: 'capacitado', label: 'Capacitado', x: 540, y: 200 },
          { id: 'imparte', label: 'Imparte', x: 540, y: 455 }
        ],
        links: [
          { from: 'curso', to: 'prereq', waypoints: [[190, 250]], role: 'requiere', roleDx: -15, roleDy: -10 },
          { from: 'curso', to: 'prereq', waypoints: [[190, 310]], role: 'es_req_de', roleDx: 12, roleDy: 14 },
          { from: 'edicion', to: 'tiene_ed', participation: 'total' },
          { from: 'tiene_ed', to: 'curso', participation: 'partial', arrow: true },
          { from: 'curso', to: 'capacitado', participation: 'partial' },
          { from: 'capacitado', to: 'empleado', participation: 'partial' },
          { from: 'edicion', to: 'imparte', participation: 'total' },
          { from: 'imparte', to: 'empleado', participation: 'partial', arrow: true }
        ]
      },
      relSpec: {
        width: 960,
        height: 480,
        tables: [
          {
            id: 'Curso', name: 'Curso', x: 40, y: 50,
            cols: [
              { name: 'cod_curso', pk: true },
              { name: 'nombre' }, { name: 'descripcion' }, { name: 'horas' }, { name: 'coste' }
            ]
          },
          {
            id: 'Prerrequisito', name: 'Prerrequisito', x: 40, y: 260,
            cols: [
              { name: 'cod_curso', pk: true, fk: true },
              { name: 'cod_curso_req', pk: true, fk: true },
              { name: 'tipo' }
            ]
          },
          {
            id: 'Edicion', name: 'Edicion', x: 360, y: 250,
            cols: [
              { name: 'cod_curso', pk: true, fk: true },
              { name: 'fecha_inicio', pk: true },
              { name: 'lugar' }, { name: 'horario' },
              { name: 'cod_empleado_imparte', fk: true }
            ]
          },
          {
            id: 'Capacitado', name: 'Capacitado', x: 360, y: 50,
            cols: [
              { name: 'cod_empleado', pk: true, fk: true },
              { name: 'cod_curso', pk: true, fk: true }
            ]
          },
          {
            id: 'Empleado', name: 'Empleado', x: 690, y: 70,
            cols: [
              { name: 'cod_empleado', pk: true },
              { name: 'NIF' }, { name: 'nombre' }, { name: 'apellidos' },
              { name: 'direccion' }, { name: 'telefono' }, { name: 'fecha_nac' },
              { name: 'nacionalidad' }, { name: 'sexo' }, { name: 'salario' }
            ]
          }
        ],
        fks: [
          { fromTable: 'Prerrequisito', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], lane: 24 },
          { fromTable: 'Prerrequisito', fromCols: ['cod_curso_req'], toTable: 'Curso', toCols: ['cod_curso'], lane: 38 },
          { fromTable: 'Edicion', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], dx: -15 },
          { fromTable: 'Edicion', fromCols: ['cod_empleado_imparte'], toTable: 'Empleado', toCols: ['cod_empleado'], dx: 10 },
          { fromTable: 'Capacitado', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], dx: 0 },
          { fromTable: 'Capacitado', fromCols: ['cod_empleado'], toTable: 'Empleado', toCols: ['cod_empleado'], dx: 0 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 2: Alquiler de Coches (Ejemplo_farmacia.pdf Ej. 1)
    // ========================================================================
    {
      id: 'ej2-alquiler',
      numero: 2,
      titulo: 'Compañía de Alquiler de Coches',
      fuente: 'Ejemplo_farmacia.pdf (Ejercicio 1)',
      nivel: 'Básico',
      conceptos: ['Relación N:M', 'Histórico (fecha en PK)', 'Atributo vs. Especialización', 'Atributo derivado'],
      enunciado:
        'Una compañía de alquiler de coches necesita tener registro de sus clientes, así como un histórico de los alquileres:\n' +
        '• De los clientes hay que almacenar su DNI, nombre, apellidos, dirección y edad.\n' +
        '• De los automóviles hay que almacenar su matrícula, marca, modelo, tipo de combustible y si el automóvil es turismo, monovolumen o furgoneta.\n' +
        '• Histórico de los alquileres realizados por los clientes junto con la fecha de alquiler y devolución.',
      analisis: [
        'Cliente tiene PK DNI. Nota: aunque en el enunciado pide almacenar edad, en teoría (S02 Diap. 6) la edad es un atributo calculado/derivado si se tiene fecha_nac, o simple si solo dan edad.',
        'Automovil tiene PK matricula y atributo categoria con dominio cerrado {turismo, monovolumen, furgoneta}. (No requiere jerarquía ES porque ninguna subclase tiene atributos propios ni relaciones propias, aunque podría hacerse como especialización disjunta total sin atributos propios).',
        'Alquila es una relación N:M entre Cliente y Automovil (un cliente alquila varios coches a lo largo del tiempo, un coche es alquilado por varios clientes), con atributos fecha_alquiler y fecha_devolucion.',
        '¡Clave para el histórico en el Modelo Relacional! Si un mismo cliente puede volver a alquilar el mismo coche en otra fecha, la PK de Alquila debe incluir fecha_alquiler: (DNI, matricula, fecha_alquiler).'
      ],
      trampasExamen: [
        'Poner como PK de Alquila solo (DNI, matricula): impediría guardar el histórico si un cliente alquila el mismo coche dos veces en fechas distintas.',
        'Crear una jerarquía ES innecesaria para Turismo/Monovolumen/Furgoneta cuando no aportan atributos ni relaciones específicas (basta un atributo categoria con dominio enumerado).'
      ],
      relacionalTexto: [
        { tabla: 'Cliente', cols: '<span class="rel-pk">DNI</span>, nombre, apellidos, direccion, edad', fk: '' },
        { tabla: 'Automovil', cols: '<span class="rel-pk">matricula</span>, marca, modelo, tipo_combustible, categoria', fk: 'CHECK (categoria IN (\'turismo\',\'monovolumen\',\'furgoneta\'))' },
        { tabla: 'Alquila', cols: '<span class="rel-pk">DNI</span>, <span class="rel-pk">matricula</span>, <span class="rel-pk">fecha_alquiler</span>, fecha_devolucion', fk: 'FK: DNI → Cliente(DNI) · matricula → Automovil(matricula) · CHECK (fecha_devolucion IS NULL OR fecha_devolucion >= fecha_alquiler)' }
      ],
      erSpec: {
        width: 960,
        height: 440,
        entities: [
          {
            id: 'cliente', label: 'Cliente', x: 190, y: 220,
            attributes: [
              { id: 'cl_dni', label: 'DNI', type: 'pk', x: 90, y: 110 },
              { id: 'cl_nom', label: 'nombre', x: 205, y: 95 },
              { id: 'cl_ape', label: 'apellidos', x: 300, y: 120 },
              { id: 'cl_dir', label: 'dirección', x: 100, y: 330 },
              { id: 'cl_edad', label: 'edad', x: 240, y: 340 }
            ]
          },
          {
            id: 'auto', label: 'Automovil', x: 760, y: 220,
            attributes: [
              { id: 'au_mat', label: 'matrícula', type: 'pk', x: 660, y: 105 },
              { id: 'au_mar', label: 'marca', x: 785, y: 95 },
              { id: 'au_mod', label: 'modelo', x: 880, y: 140 },
              { id: 'au_comb', label: 'tipo_combustible', x: 870, y: 305, rx: 58 },
              { id: 'au_cat', label: 'categoría', x: 710, y: 340 }
            ]
          }
        ],
        relationships: [
          {
            id: 'alquila', label: 'Alquila', x: 475, y: 220,
            attributes: [
              { id: 'alq_fa', label: 'fecha_alquiler', type: 'partial', x: 420, y: 110, rx: 52 },
              { id: 'alq_fd', label: 'fecha_devolucion', x: 540, y: 330, rx: 60 }
            ]
          }
        ],
        links: [
          { from: 'cliente', to: 'alquila', participation: 'partial' },
          { from: 'alquila', to: 'auto', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 860,
        height: 300,
        tables: [
          {
            id: 'Cliente', name: 'Cliente', x: 40, y: 60,
            cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'apellidos' }, { name: 'direccion' }, { name: 'edad' }]
          },
          {
            id: 'Alquila', name: 'Alquila', x: 330, y: 70,
            cols: [
              { name: 'DNI', pk: true, fk: true },
              { name: 'matricula', pk: true, fk: true },
              { name: 'fecha_alquiler', pk: true },
              { name: 'fecha_devolucion' }
            ]
          },
          {
            id: 'Automovil', name: 'Automovil', x: 630, y: 60,
            cols: [{ name: 'matricula', pk: true }, { name: 'marca' }, { name: 'modelo' }, { name: 'tipo_combustible' }, { name: 'categoria' }]
          }
        ],
        fks: [
          { fromTable: 'Alquila', fromCols: ['DNI'], toTable: 'Cliente', toCols: ['DNI'] },
          { fromTable: 'Alquila', fromCols: ['matricula'], toTable: 'Automovil', toCols: ['matricula'] }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 3: Biblioteca (Ejemplo_farmacia.pdf Ej. 2)
    // ========================================================================
    {
      id: 'ej3-biblioteca',
      numero: 3,
      titulo: 'Biblioteca (Libros, Ediciones, Copias y Préstamos)',
      fuente: 'Ejemplo_farmacia.pdf (Ejercicio 2)',
      nivel: 'Avanzado',
      conceptos: ['Atributo Multivaluado Compuesto', 'Recursiva Total-Total', 'Entidad Débil', 'Histórico Préstamo'],
      enunciado:
        'Una reconocida Biblioteca modela su base de datos:\n' +
        '• De cada libro interesa título (único entre todos los libros), género y un conjunto de reseñas (revista, fecha y texto descriptivo).\n' +
        '• Un libro tiene referencias hacia otros libros: todo libro tiene al menos una referencia y es referido al menos una vez en otro libro.\n' +
        '• Todo autor escribe al menos un libro y todo libro tiene al menos un autor. Del autor interesa nombre (único), nacionalidad y año de nacimiento.\n' +
        '• Un libro tiene al menos una edición (año, ISBN único e idioma). Las ediciones tienen al menos una copia; cada copia se diferencia por su número, pero necesita la edición a la que pertenece.\n' +
        '• Las copias son pedidas en préstamo por usuarios (DNI único, nombre, apellido, email) en una fecha específica y con fecha de devolución. Un usuario puede no pedir copias y una copia puede nunca ser pedida.',
      analisis: [
        'Libro (PK titulo): reseñas es un atributo multivaluado compuesto (revista, fecha, texto) — o entidad débil Reseña si varias revistas hicieran reseñas largas, pero siguiendo S06 paso 6 un multivaluado compuesto se convierte en tabla propia.',
        'Refiere es recursiva N:M sobre Libro con participación TOTAL en ambos roles (refiere / es_referido) porque "todo libro tiene al menos una referencia y es referido al menos una vez".',
        'Autor (PK nombre) y Escribe (N:M) con participación TOTAL en ambos extremos.',
        'Edicion (PK ISBN) se asocia 1:N con Libro ("un libro tiene al menos una edición" → participación total de Libro y de Edicion, flecha hacia Libro).',
        'Copia es entidad débil dependiente de Edicion con discriminante numero (participación total hacia Tiene_Copia y flecha hacia Edicion; Edicion también tiene participación total porque toda edición tiene como mínimo una copia).',
        'Usuario (PK DNI) y Presta (N:M, parcial-parcial) con (fecha_prestamo, fecha_devolucion). En el relacional, la PK de Presta incluye fecha_prestamo para soportar histórico.'
      ],
      trampasExamen: [
        'Olvidar la participación TOTAL (doble línea) en Refiere (ambos lados), Escribe (ambos lados), Libro-Edicion y Edicion-Copia.',
        'Poner Copia como entidad fuerte en lugar de débil respecto a Edicion (el enunciado dice explícitamente que "su número por sí solo no basta para diferenciarla").',
        'Olvidar incluir fecha_prestamo en la PK de Presta si un usuario vuelve a pedir la misma copia otro día.'
      ],
      relacionalTexto: [
        { tabla: 'Libro', cols: '<span class="rel-pk">titulo</span>, genero', fk: '' },
        { tabla: 'Resena_Libro', cols: '<span class="rel-pk">titulo_libro</span>, <span class="rel-pk">revista</span>, <span class="rel-pk">fecha</span>, texto_descriptivo', fk: 'FK: titulo_libro → Libro(titulo) ON DELETE CASCADE (de atributo multivaluado compuesto)' },
        { tabla: 'Refiere', cols: '<span class="rel-pk">titulo_origen</span>, <span class="rel-pk">titulo_referido</span>', fk: 'FK: ambos → Libro(titulo) · CHECK (titulo_origen <> titulo_referido)' },
        { tabla: 'Autor', cols: '<span class="rel-pk">nombre</span>, nacionalidad, anio_nacimiento', fk: '' },
        { tabla: 'Escribe', cols: '<span class="rel-pk">nombre_autor</span>, <span class="rel-pk">titulo_libro</span>', fk: 'FK: nombre_autor → Autor(nombre) · titulo_libro → Libro(titulo)' },
        { tabla: 'Edicion', cols: '<span class="rel-pk">ISBN</span>, anio, idioma, titulo_libro', fk: 'FK: titulo_libro → Libro(titulo) NOT NULL' },
        { tabla: 'Copia', cols: '<span class="rel-pk">ISBN</span>, <span class="rel-pk">numero</span>', fk: 'FK: ISBN → Edicion(ISBN) ON DELETE CASCADE' },
        { tabla: 'Usuario', cols: '<span class="rel-pk">DNI</span>, nombre, apellido, email', fk: '' },
        { tabla: 'Presta', cols: '<span class="rel-pk">DNI</span>, <span class="rel-pk">ISBN</span>, <span class="rel-pk">numero_copia</span>, <span class="rel-pk">fecha_prestamo</span>, fecha_devolucion', fk: 'FK: DNI → Usuario(DNI) · (ISBN, numero_copia) → Copia(ISBN, numero)' }
      ],
      erSpec: {
        width: 1120,
        height: 700,
        entities: [
          {
            id: 'autor', label: 'Autor', x: 180, y: 140,
            attributes: [
              { id: 'au_n', label: 'nombre', type: 'pk', x: 85, y: 65 },
              { id: 'au_nac', label: 'nacionalidad', x: 195, y: 50 },
              { id: 'au_an', label: 'año_nac', x: 295, y: 70 }
            ]
          },
          {
            id: 'libro', label: 'Libro', x: 520, y: 200,
            attributes: [
              { id: 'lib_t', label: 'título', type: 'pk', x: 430, y: 75 },
              { id: 'lib_g', label: 'género', x: 545, y: 65 },
              {
                id: 'lib_res', label: 'reseñas', type: 'multivalued', x: 690, y: 115,
                children: [
                  { id: 'res_r', label: 'revista', x: 790, y: 55 },
                  { id: 'res_f', label: 'fecha', x: 830, y: 120 },
                  { id: 'res_t', label: 'texto', x: 785, y: 185 }
                ]
              }
            ]
          },
          {
            id: 'edicion', label: 'Edicion', x: 520, y: 420,
            attributes: [
              { id: 'ed_isbn', label: 'ISBN', type: 'pk', x: 360, y: 390 },
              { id: 'ed_an', label: 'año', x: 375, y: 465 },
              { id: 'ed_id', label: 'idioma', x: 455, y: 500 }
            ]
          },
          {
            id: 'copia', label: 'Copia', type: 'weak', x: 840, y: 420,
            attributes: [
              { id: 'cop_num', label: 'número', type: 'partial', x: 970, y: 420 }
            ]
          },
          {
            id: 'usuario', label: 'Usuario', x: 840, y: 615,
            attributes: [
              { id: 'us_dni', label: 'DNI', type: 'pk', x: 690, y: 615 },
              { id: 'us_nom', label: 'nombre', x: 775, y: 675 },
              { id: 'us_ap', label: 'apellido', x: 895, y: 675 },
              { id: 'us_em', label: 'email', x: 985, y: 615 }
            ]
          }
        ],
        relationships: [
          { id: 'escribe', label: 'Escribe', x: 345, y: 170 },
          { id: 'refiere', label: 'Refiere', x: 180, y: 310 },
          { id: 'tiene_ed', label: 'Tiene_Ed', x: 520, y: 310 },
          { id: 'tiene_cop', label: 'Tiene_Copia', type: 'identifying', x: 680, y: 420 },
          {
            id: 'presta', label: 'Presta', x: 840, y: 518,
            attributes: [
              { id: 'pr_fp', label: 'fecha_préstamo', type: 'partial', x: 685, y: 510, rx: 56 },
              { id: 'pr_fd', label: 'fecha_devolución', x: 995, y: 518, rx: 60 }
            ]
          }
        ],
        links: [
          { from: 'autor', to: 'escribe', participation: 'total' },
          { from: 'escribe', to: 'libro', participation: 'total' },
          { from: 'libro', to: 'refiere', participation: 'total', waypoints: [[350, 260]], role: 'refiere', roleDx: -10, roleDy: -10 },
          { from: 'libro', to: 'refiere', participation: 'total', waypoints: [[350, 340]], role: 'referido', roleDx: -5, roleDy: 14 },
          { from: 'libro', to: 'tiene_ed', participation: 'total' },
          { from: 'edicion', to: 'tiene_ed', participation: 'total' },
          { from: 'tiene_ed', to: 'libro', participation: 'total', arrow: true },
          { from: 'edicion', to: 'tiene_cop', participation: 'total' },
          { from: 'copia', to: 'tiene_cop', participation: 'total' },
          { from: 'tiene_cop', to: 'edicion', participation: 'total', arrow: true },
          { from: 'copia', to: 'presta', participation: 'partial' },
          { from: 'presta', to: 'usuario', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 1020,
        height: 580,
        tables: [
          { id: 'Autor', name: 'Autor', x: 30, y: 50, cols: [{ name: 'nombre', pk: true }, { name: 'nacionalidad' }, { name: 'anio_nacimiento' }] },
          { id: 'Escribe', name: 'Escribe', x: 250, y: 50, cols: [{ name: 'nombre_autor', pk: true, fk: true }, { name: 'titulo_libro', pk: true, fk: true }] },
          { id: 'Libro', name: 'Libro', x: 480, y: 50, cols: [{ name: 'titulo', pk: true }, { name: 'genero' }] },
          { id: 'Refiere', name: 'Refiere', x: 720, y: 40, cols: [{ name: 'titulo_origen', pk: true, fk: true }, { name: 'titulo_referido', pk: true, fk: true }] },
          { id: 'Resena', name: 'Resena_Libro', x: 720, y: 175, cols: [{ name: 'titulo_libro', pk: true, fk: true }, { name: 'revista', pk: true }, { name: 'fecha', pk: true }, { name: 'texto' }] },
          { id: 'Edicion', name: 'Edicion', x: 30, y: 270, cols: [{ name: 'ISBN', pk: true }, { name: 'anio' }, { name: 'idioma' }, { name: 'titulo_libro', fk: true }] },
          { id: 'Copia', name: 'Copia', x: 290, y: 290, cols: [{ name: 'ISBN', pk: true, fk: true }, { name: 'numero', pk: true }] },
          { id: 'Presta', name: 'Presta', x: 520, y: 330, cols: [{ name: 'DNI', pk: true, fk: true }, { name: 'ISBN', pk: true, fk: true }, { name: 'numero_copia', pk: true, fk: true }, { name: 'fecha_prestamo', pk: true }, { name: 'fecha_devolucion' }] },
          { id: 'Usuario', name: 'Usuario', x: 810, y: 360, cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'apellido' }, { name: 'email' }] }
        ],
        fks: [
          { fromTable: 'Escribe', fromCols: ['nombre_autor'], toTable: 'Autor', toCols: ['nombre'] },
          { fromTable: 'Escribe', fromCols: ['titulo_libro'], toTable: 'Libro', toCols: ['titulo'] },
          { fromTable: 'Refiere', fromCols: ['titulo_origen', 'titulo_referido'], toTable: 'Libro', toCols: ['titulo'] },
          { fromTable: 'Resena', fromCols: ['titulo_libro'], toTable: 'Libro', toCols: ['titulo'] },
          { fromTable: 'Edicion', fromCols: ['titulo_libro'], toTable: 'Libro', toCols: ['titulo'], dx: -20 },
          { fromTable: 'Copia', fromCols: ['ISBN'], toTable: 'Edicion', toCols: ['ISBN'] },
          { fromTable: 'Presta', fromCols: ['ISBN', 'numero_copia'], toTable: 'Copia', toCols: ['ISBN', 'numero'] },
          { fromTable: 'Presta', fromCols: ['DNI'], toTable: 'Usuario', toCols: ['DNI'] }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 4: Cadena de Farmacias (Ejemplo_farmacia.pdf Ej. 3)
    // ========================================================================
    {
      id: 'ej4-farmacia',
      numero: 4,
      titulo: 'Cadena de Farmacias (Recetas y Contratos)',
      fuente: 'Ejemplo_farmacia.pdf (Ejercicio 3)',
      nivel: 'Avanzado',
      conceptos: ['Relación Ternaria', 'Entidad Débil', 'Última receta (PK sin fecha)', 'Contrato N:M'],
      enunciado:
        '• Pacientes (NSS, nombre, dirección, edad) y Médicos (NSS, nombre, especialidad, años_experiencia).\n' +
        '• Cada paciente tiene un médico de cabecera y cada médico tiene al menos un paciente.\n' +
        '• Empresas farmacéuticas (nombre único, teléfono). Cada medicamento (nombre_comercial, fórmula) pertenece a una empresa farmacéutica y su nombre comercial lo identifica únicamente dentro de esa empresa (si la empresa se elimina, no se guarda el medicamento).\n' +
        '• Farmacias (nombre, dirección, teléfono). Cada farmacia vende varios medicamentos con un precio distinto por farmacia.\n' +
        '• Los médicos recetan medicamentos a pacientes (fecha y cantidad). Si un médico prescribe el mismo medicamento al mismo paciente más de una vez, solo se guarda la última receta.\n' +
        '• Las farmacéuticas tienen contratos N:M con farmacias (fecha_inicio, fecha_fin, texto) y las farmacias designan un supervisor (siempre debe haber uno, pero puede cambiar).',
      analisis: [
        'Medicamento es entidad débil de Empresa_Farmaceutica (discriminante nombre_comercial) por borrado dependiente y unicidad local.',
        'Medico_Cabecera es 1:N con participación TOTAL en ambos extremos (cada paciente tiene 1 médico, cada médico tiene al menos 1 paciente).',
        'Receta es una relación TERNARIA entre Medico, Paciente y Medicamento. Como solo se guarda la última receta por (medico, paciente, medicamento), la PK es exactamente (NSS_medico, NSS_paciente, nombre_empresa, nombre_comercial) SIN incluir la fecha.',
        'Vende es N:M entre Farmacia y Medicamento con atributo precio.',
        'Contrato es N:M entre Empresa_Farmaceutica y Farmacia con atributos (fecha_inicio, fecha_fin, texto, supervisor). Nota: en Farmacia el nombre identifica cada sucursal (o nombre + dirección si hubiera varias).'
      ],
      trampasExamen: [
        'Incluir fecha en la PK de Receta: el enunciado dice explícitamente que si se prescribe otra vez solo se almacena la última, luego solo hay 1 fila por (médico, paciente, medicamento).',
        'Poner Medicamento como entidad fuerte ignorando "identifica únicamente entre los productos de esa empresa; si se elimina la empresa no hay seguimiento".'
      ],
      relacionalTexto: [
        { tabla: 'Medico', cols: '<span class="rel-pk">NSS_medico</span>, nombre, especialidad, anios_exp', fk: '' },
        { tabla: 'Paciente', cols: '<span class="rel-pk">NSS_paciente</span>, nombre, direccion, edad, NSS_cabecera', fk: 'FK: NSS_cabecera → Medico(NSS_medico) NOT NULL' },
        { tabla: 'Empresa_Farmaceutica', cols: '<span class="rel-pk">nombre_empresa</span>, telefono', fk: '' },
        { tabla: 'Medicamento', cols: '<span class="rel-pk">nombre_empresa</span>, <span class="rel-pk">nombre_comercial</span>, formula', fk: 'FK: nombre_empresa → Empresa_Farmaceutica(nombre_empresa) ON DELETE CASCADE' },
        { tabla: 'Farmacia', cols: '<span class="rel-pk">nombre_farmacia</span>, direccion, telefono', fk: '' },
        { tabla: 'Vende', cols: '<span class="rel-pk">nombre_farmacia</span>, <span class="rel-pk">nombre_empresa</span>, <span class="rel-pk">nombre_comercial</span>, precio', fk: 'FK: nombre_farmacia → Farmacia · (nombre_empresa, nombre_comercial) → Medicamento' },
        { tabla: 'Receta', cols: '<span class="rel-pk">NSS_medico</span>, <span class="rel-pk">NSS_paciente</span>, <span class="rel-pk">nombre_empresa</span>, <span class="rel-pk">nombre_comercial</span>, fecha, cantidad', fk: 'FK: NSS_medico → Medico · NSS_paciente → Paciente · (nombre_empresa, nombre_comercial) → Medicamento' },
        { tabla: 'Contrato', cols: '<span class="rel-pk">nombre_empresa</span>, <span class="rel-pk">nombre_farmacia</span>, fecha_inicio, fecha_fin, texto, supervisor', fk: 'FK: nombre_empresa → Empresa_Farmaceutica · nombre_farmacia → Farmacia · supervisor NOT NULL' }
      ],
      erSpec: {
        width: 1120,
        height: 690,
        entities: [
          {
            id: 'medico', label: 'Medico', x: 180, y: 140,
            attributes: [
              { id: 'm_nss', label: 'NSS', type: 'pk', x: 80, y: 60 },
              { id: 'm_nom', label: 'nombre', x: 185, y: 50 },
              { id: 'm_esp', label: 'especialidad', x: 295, y: 65 },
              { id: 'm_exp', label: 'años_exp', x: 80, y: 150 }
            ]
          },
          {
            id: 'paciente', label: 'Paciente', x: 180, y: 420,
            attributes: [
              { id: 'p_nss', label: 'NSS', type: 'pk', x: 70, y: 360 },
              { id: 'p_nom', label: 'nombre', x: 75, y: 455 },
              { id: 'p_dir', label: 'dirección', x: 140, y: 525 },
              { id: 'p_ed', label: 'edad', x: 255, y: 525 }
            ]
          },
          {
            id: 'medicamento', label: 'Medicamento', type: 'weak', x: 640, y: 270,
            attributes: [
              { id: 'md_nc', label: 'nombre_comercial', type: 'partial', x: 640, y: 165, rx: 64 },
              { id: 'md_for', label: 'fórmula', x: 775, y: 210 }
            ]
          },
          {
            id: 'empresa', label: 'Empresa\nFarmacéutica', x: 940, y: 270,
            attributes: [
              { id: 'ef_nom', label: 'nombre', type: 'pk', x: 940, y: 160 },
              { id: 'ef_tel', label: 'teléfono', x: 1050, y: 270 }
            ]
          },
          {
            id: 'farmacia', label: 'Farmacia', x: 640, y: 555,
            attributes: [
              { id: 'fa_nom', label: 'nombre', type: 'pk', x: 520, y: 635 },
              { id: 'fa_dir', label: 'dirección', x: 640, y: 650 },
              { id: 'fa_tel', label: 'teléfono', x: 760, y: 635 }
            ]
          }
        ],
        relationships: [
          { id: 'cabecera', label: 'Cabecera', x: 180, y: 280 },
          {
            id: 'receta', label: 'Receta', x: 405, y: 270,
            attributes: [
              { id: 'rc_fec', label: 'fecha', x: 375, y: 175 },
              { id: 'rc_cant', label: 'cantidad', x: 455, y: 175 }
            ]
          },
          { id: 'fabrica', label: 'Fabrica', type: 'identifying', x: 790, y: 270 },
          {
            id: 'vende', label: 'Vende', x: 640, y: 415,
            attributes: [{ id: 'vd_pr', label: 'precio', x: 530, y: 415 }]
          },
          {
            id: 'contrato', label: 'Contrato', x: 940, y: 555,
            attributes: [
              { id: 'ct_fi', label: 'fecha_inicio', x: 845, y: 645 },
              { id: 'ct_ff', label: 'fecha_fin', x: 950, y: 655 },
              { id: 'ct_tx', label: 'texto', x: 1045, y: 640 },
              { id: 'ct_sp', label: 'supervisor', x: 1055, y: 545 }
            ]
          }
        ],
        links: [
          { from: 'medico', to: 'cabecera', participation: 'total' },
          { from: 'cabecera', to: 'medico', participation: 'total', arrow: true },
          { from: 'paciente', to: 'cabecera', participation: 'total' },
          { from: 'medico', to: 'receta', participation: 'partial' },
          { from: 'paciente', to: 'receta', participation: 'partial' },
          { from: 'medicamento', to: 'receta', participation: 'partial' },
          { from: 'medicamento', to: 'fabrica', participation: 'total' },
          { from: 'fabrica', to: 'empresa', participation: 'partial', arrow: true },
          { from: 'medicamento', to: 'vende', participation: 'partial' },
          { from: 'vende', to: 'farmacia', participation: 'partial' },
          { from: 'farmacia', to: 'contrato', participation: 'partial' },
          { from: 'contrato', to: 'empresa', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 1040,
        height: 580,
        tables: [
          { id: 'Medico', name: 'Medico', x: 30, y: 50, cols: [{ name: 'NSS_medico', pk: true }, { name: 'nombre' }, { name: 'especialidad' }, { name: 'anios_exp' }] },
          { id: 'Paciente', name: 'Paciente', x: 30, y: 240, cols: [{ name: 'NSS_paciente', pk: true }, { name: 'nombre' }, { name: 'direccion' }, { name: 'edad' }, { name: 'NSS_cabecera', fk: true }] },
          { id: 'Receta', name: 'Receta', x: 300, y: 120, cols: [{ name: 'NSS_medico', pk: true, fk: true }, { name: 'NSS_paciente', pk: true, fk: true }, { name: 'nombre_empresa', pk: true, fk: true }, { name: 'nombre_comercial', pk: true, fk: true }, { name: 'fecha' }, { name: 'cantidad' }] },
          { id: 'Medicamento', name: 'Medicamento', x: 600, y: 50, cols: [{ name: 'nombre_empresa', pk: true, fk: true }, { name: 'nombre_comercial', pk: true }, { name: 'formula' }] },
          { id: 'Empresa', name: 'Empresa_Farmaceutica', x: 840, y: 50, cols: [{ name: 'nombre_empresa', pk: true }, { name: 'telefono' }] },
          { id: 'Vende', name: 'Vende', x: 520, y: 360, cols: [{ name: 'nombre_farmacia', pk: true, fk: true }, { name: 'nombre_empresa', pk: true, fk: true }, { name: 'nombre_comercial', pk: true, fk: true }, { name: 'precio' }] },
          { id: 'Farmacia', name: 'Farmacia', x: 250, y: 410, cols: [{ name: 'nombre_farmacia', pk: true }, { name: 'direccion' }, { name: 'telefono' }] },
          { id: 'Contrato', name: 'Contrato', x: 810, y: 350, cols: [{ name: 'nombre_empresa', pk: true, fk: true }, { name: 'nombre_farmacia', pk: true, fk: true }, { name: 'fecha_inicio' }, { name: 'fecha_fin' }, { name: 'texto' }, { name: 'supervisor' }] }
        ],
        fks: [
          { fromTable: 'Paciente', fromCols: ['NSS_cabecera'], toTable: 'Medico', toCols: ['NSS_medico'], lane: 22 },
          { fromTable: 'Receta', fromCols: ['NSS_medico'], toTable: 'Medico', toCols: ['NSS_medico'] },
          { fromTable: 'Receta', fromCols: ['NSS_paciente'], toTable: 'Paciente', toCols: ['NSS_paciente'] },
          { fromTable: 'Receta', fromCols: ['nombre_empresa', 'nombre_comercial'], toTable: 'Medicamento', toCols: ['nombre_empresa', 'nombre_comercial'] },
          { fromTable: 'Medicamento', fromCols: ['nombre_empresa'], toTable: 'Empresa', toCols: ['nombre_empresa'] },
          { fromTable: 'Vende', fromCols: ['nombre_farmacia'], toTable: 'Farmacia', toCols: ['nombre_farmacia'] },
          { fromTable: 'Vende', fromCols: ['nombre_empresa', 'nombre_comercial'], toTable: 'Medicamento', toCols: ['nombre_empresa', 'nombre_comercial'], lane: 30 },
          { fromTable: 'Contrato', fromCols: ['nombre_empresa'], toTable: 'Empresa', toCols: ['nombre_empresa'], lane: 24 },
          { fromTable: 'Contrato', fromCols: ['nombre_farmacia'], toTable: 'Farmacia', toCols: ['nombre_farmacia'], dx: 20 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 5: Músicos, Canciones, Discos y Grupos (S04 Ej. 1)
    // ========================================================================
    {
      id: 'ej5-musicos',
      numero: 5,
      titulo: 'Músicos, Canciones, Discos y Grupos',
      fuente: 'S04_Ejercicios_MER.pdf (Ejercicio 1)',
      nivel: 'Básico',
      conceptos: ['Doble relación independiente', 'Relación N:M vs 1:N', 'Claves naturales / subrogadas'],
      enunciado:
        'Se desea diseñar una base de datos donde se almacena información de músicos, canciones que han compuesto o interpretado, discos y grupos:\n' +
        '• De los músicos: nombre real y nombre artístico (opcional).\n' +
        '• De las canciones: título y duración.\n' +
        '• Un músico puede interpretar canciones compuestas por él o por otros; también es posible que no interprete sus propias composiciones.\n' +
        '• Discos: canciones que lo componen, título y el grupo que lo ha grabado. Una misma canción puede estar grabada en varios discos.\n' +
        '• Grupos: nombre, género musical y músicos que lo componen.',
      analisis: [
        'Compone e Interpreta son DOS relaciones N:M independientes entre Musico y Cancion (no existe ni inclusión ni exclusión entre ambas, pues puede interpretar canciones ajenas y puede no interpretar las suyas).',
        'Disco se relaciona N:M con Cancion (Contiene) y 1:N con Grupo (Graba: un disco lo graba un grupo, un grupo graba varios discos; flecha hacia Grupo).',
        'Grupo se relaciona N:M con Musico (Forma_parte).'
      ],
      trampasExamen: [
        'Unir Compone e Interpreta en una sola relación o añadir erróneamente {Inclusión}/{Exclusión} entre ellas.',
        'Como los enunciados no especifican DNI/ID único y dos canciones/discos pueden compartir título, es buena práctica añadir id_musico, id_cancion, id_disco o usar (nombre_real) si se asume único.'
      ],
      relacionalTexto: [
        { tabla: 'Musico', cols: '<span class="rel-pk">id_musico</span>, nombre_real, nombre_artistico', fk: 'nombre_artistico admite NULL' },
        { tabla: 'Cancion', cols: '<span class="rel-pk">id_cancion</span>, titulo, duracion', fk: '' },
        { tabla: 'Compone', cols: '<span class="rel-pk">id_musico</span>, <span class="rel-pk">id_cancion</span>', fk: 'FK: id_musico → Musico · id_cancion → Cancion' },
        { tabla: 'Interpreta', cols: '<span class="rel-pk">id_musico</span>, <span class="rel-pk">id_cancion</span>', fk: 'FK: id_musico → Musico · id_cancion → Cancion' },
        { tabla: 'Grupo', cols: '<span class="rel-pk">nombre_grupo</span>, genero_musical', fk: '' },
        { tabla: 'Forma_Parte', cols: '<span class="rel-pk">id_musico</span>, <span class="rel-pk">nombre_grupo</span>', fk: 'FK: id_musico → Musico · nombre_grupo → Grupo' },
        { tabla: 'Disco', cols: '<span class="rel-pk">id_disco</span>, titulo, nombre_grupo', fk: 'FK: nombre_grupo → Grupo NOT NULL' },
        { tabla: 'Contiene', cols: '<span class="rel-pk">id_disco</span>, <span class="rel-pk">id_cancion</span>', fk: 'FK: id_disco → Disco · id_cancion → Cancion' }
      ],
      erSpec: {
        width: 1020,
        height: 580,
        entities: [
          {
            id: 'musico', label: 'Músico', x: 200, y: 200,
            attributes: [
              { id: 'mu_id', label: 'id_músico', type: 'pk', x: 80, y: 120 },
              { id: 'mu_nr', label: 'nombre_real', x: 185, y: 80 },
              { id: 'mu_na', label: 'nombre_artístico', x: 300, y: 95, rx: 56 }
            ]
          },
          {
            id: 'cancion', label: 'Canción', x: 790, y: 200,
            attributes: [
              { id: 'ca_id', label: 'id_canción', type: 'pk', x: 750, y: 80 },
              { id: 'ca_ti', label: 'título', x: 870, y: 95 },
              { id: 'ca_du', label: 'duración', x: 940, y: 180 }
            ]
          },
          {
            id: 'grupo', label: 'Grupo', x: 200, y: 460,
            attributes: [
              { id: 'gr_nom', label: 'nombre', type: 'pk', x: 90, y: 460 },
              { id: 'gr_gen', label: 'género_musical', x: 200, y: 545, rx: 56 }
            ]
          },
          {
            id: 'disco', label: 'Disco', x: 790, y: 460,
            attributes: [
              { id: 'di_id', label: 'id_disco', type: 'pk', x: 920, y: 440 },
              { id: 'di_ti', label: 'título', x: 850, y: 540 }
            ]
          }
        ],
        relationships: [
          { id: 'compone', label: 'Compone', x: 495, y: 145 },
          { id: 'interpreta', label: 'Interpreta', x: 495, y: 255 },
          { id: 'forma_parte', label: 'Forma_Parte', x: 200, y: 330 },
          { id: 'graba', label: 'Graba', x: 495, y: 460 },
          { id: 'contiene', label: 'Contiene', x: 790, y: 330 }
        ],
        links: [
          { from: 'musico', to: 'compone', participation: 'partial' },
          { from: 'compone', to: 'cancion', participation: 'partial' },
          { from: 'musico', to: 'interpreta', participation: 'partial' },
          { from: 'interpreta', to: 'cancion', participation: 'partial' },
          { from: 'musico', to: 'forma_parte', participation: 'partial' },
          { from: 'forma_parte', to: 'grupo', participation: 'total' },
          { from: 'grupo', to: 'graba', participation: 'partial' },
          { from: 'disco', to: 'graba', participation: 'total' },
          { from: 'graba', to: 'grupo', participation: 'partial', arrow: true },
          { from: 'disco', to: 'contiene', participation: 'total' },
          { from: 'contiene', to: 'cancion', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 980,
        height: 460,
        tables: [
          { id: 'Musico', name: 'Musico', x: 30, y: 40, cols: [{ name: 'id_musico', pk: true }, { name: 'nombre_real' }, { name: 'nombre_artistico' }] },
          { id: 'Compone', name: 'Compone', x: 280, y: 35, cols: [{ name: 'id_musico', pk: true, fk: true }, { name: 'id_cancion', pk: true, fk: true }] },
          { id: 'Interpreta', name: 'Interpreta', x: 280, y: 145, cols: [{ name: 'id_musico', pk: true, fk: true }, { name: 'id_cancion', pk: true, fk: true }] },
          { id: 'Cancion', name: 'Cancion', x: 540, y: 80, cols: [{ name: 'id_cancion', pk: true }, { name: 'titulo' }, { name: 'duracion' }] },
          { id: 'Forma_Parte', name: 'Forma_Parte', x: 30, y: 260, cols: [{ name: 'id_musico', pk: true, fk: true }, { name: 'nombre_grupo', pk: true, fk: true }] },
          { id: 'Grupo', name: 'Grupo', x: 280, y: 300, cols: [{ name: 'nombre_grupo', pk: true }, { name: 'genero_musical' }] },
          { id: 'Disco', name: 'Disco', x: 540, y: 300, cols: [{ name: 'id_disco', pk: true }, { name: 'titulo' }, { name: 'nombre_grupo', fk: true }] },
          { id: 'Contiene', name: 'Contiene', x: 780, y: 200, cols: [{ name: 'id_disco', pk: true, fk: true }, { name: 'id_cancion', pk: true, fk: true }] }
        ],
        fks: [
          { fromTable: 'Compone', fromCols: ['id_musico'], toTable: 'Musico', toCols: ['id_musico'] },
          { fromTable: 'Compone', fromCols: ['id_cancion'], toTable: 'Cancion', toCols: ['id_cancion'] },
          { fromTable: 'Interpreta', fromCols: ['id_musico'], toTable: 'Musico', toCols: ['id_musico'] },
          { fromTable: 'Interpreta', fromCols: ['id_cancion'], toTable: 'Cancion', toCols: ['id_cancion'] },
          { fromTable: 'Forma_Parte', fromCols: ['id_musico'], toTable: 'Musico', toCols: ['id_musico'], lane: 20 },
          { fromTable: 'Forma_Parte', fromCols: ['nombre_grupo'], toTable: 'Grupo', toCols: ['nombre_grupo'] },
          { fromTable: 'Disco', fromCols: ['nombre_grupo'], toTable: 'Grupo', toCols: ['nombre_grupo'] },
          { fromTable: 'Contiene', fromCols: ['id_disco'], toTable: 'Disco', toCols: ['id_disco'] },
          { fromTable: 'Contiene', fromCols: ['id_cancion'], toTable: 'Cancion', toCols: ['id_cancion'] }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 6: Proyectos de Investigación UAH (S04 Ej. 2)
    // ========================================================================
    {
      id: 'ej6-investigacion',
      numero: 6,
      titulo: 'Proyectos de Investigación y Publicaciones (UAH)',
      fuente: 'S04_Ejercicios_MER.pdf (Ejercicio 2: apartados a, b y c)',
      nivel: 'Avanzado',
      conceptos: ['Múltiples épocas (fecha en PK)', 'Especialización Disjunta Total', 'Exclusión {Exclusión}'],
      enunciado:
        'El Dpto. de Ciencias de la Computación de la UAH desea gestionar:\n' +
        'a) Proyectos de investigación (id único, nombre, presupuesto, programa I+D, fecha_inicio, fecha_fin, descripción) y Profesores (id único, nombre, apellidos, despacho, teléfono). Un profesor trabaja en varios proyectos durante un periodo (fecha_inicio, fecha_fin), pudiendo trabajar en el mismo proyecto en diferentes épocas. Cada proyecto tiene un Investigador Principal (IP).\n' +
        'b) Publicaciones escritas por varios profesores (código único, título). Una publicación puede ser de dos tipos: en Revista o en Congreso.\n' +
        'c) Registrar si un profesor ha actuado como revisor de una publicación.',
      analisis: [
        'Dos relaciones distintas entre Profesor y Proyecto: Trabaja_En (N:M con fecha_inicio en PK por las diferentes épocas) y Dirige_IP (1:N con participación total de Proyecto y flecha hacia Profesor).',
        'Publicacion tiene jerarquía ES disjunta y total hacia Revista y Congreso (todo artículo es revista o congreso, nunca ambos).',
        'Apartado c): se añade la relación Revisa (N:M) entre Profesor y Publicacion, con restricción {Exclusión} respecto a Escribe (un profesor no puede revisar una publicación de la que es autor).'
      ],
      trampasExamen: [
        'Olvidar incluir fecha_inicio en la clave primaria de Trabaja_En (el enunciado avisa: "en el mismo proyecto en diferentes épocas").',
        'Olvidar la restricción {Exclusión} entre Escribe y Revisa (similar al ejemplo de Confecciona y Audita en S03 Diap. 29).'
      ],
      relacionalTexto: [
        { tabla: 'Profesor', cols: '<span class="rel-pk">id_profesor</span>, nombre, apellidos, despacho, telefono', fk: '' },
        { tabla: 'Proyecto', cols: '<span class="rel-pk">id_proyecto</span>, nombre, presupuesto, programa_ID, fecha_inicio, fecha_fin, descripcion, id_prof_IP', fk: 'FK: id_prof_IP → Profesor(id_profesor) NOT NULL' },
        { tabla: 'Trabaja_En', cols: '<span class="rel-pk">id_profesor</span>, <span class="rel-pk">id_proyecto</span>, <span class="rel-pk">fecha_inicio</span>, fecha_fin', fk: 'FK: id_profesor → Profesor · id_proyecto → Proyecto' },
        { tabla: 'Publicacion', cols: '<span class="rel-pk">cod_publicacion</span>, titulo', fk: 'Jerarquía padre (Método general)' },
        { tabla: 'Pub_Revista', cols: '<span class="rel-pk">cod_publicacion</span>, nombre_revista, volumen, paginas', fk: 'FK: cod_publicacion → Publicacion(cod_publicacion)' },
        { tabla: 'Pub_Congreso', cols: '<span class="rel-pk">cod_publicacion</span>, nombre_congreso, ciudad, anio', fk: 'FK: cod_publicacion → Publicacion(cod_publicacion)' },
        { tabla: 'Escribe', cols: '<span class="rel-pk">id_profesor</span>, <span class="rel-pk">cod_publicacion</span>', fk: 'FK: id_profesor → Profesor · cod_publicacion → Publicacion' },
        { tabla: 'Revisa', cols: '<span class="rel-pk">id_profesor</span>, <span class="rel-pk">cod_publicacion</span>', fk: 'FK: id_profesor → Profesor · cod_publicacion → Publicacion · Regla {Exclusión} con Escribe' }
      ],
      erSpec: {
        width: 1120,
        height: 660,
        entities: [
          {
            id: 'proyecto', label: 'Proyecto', x: 185, y: 240,
            attributes: [
              { id: 'py_id', label: 'id_proyecto', type: 'pk', x: 75, y: 125 },
              { id: 'py_nom', label: 'nombre', x: 185, y: 95 },
              { id: 'py_pre', label: 'presupuesto', x: 295, y: 115 },
              { id: 'py_prg', label: 'programa_ID', x: 75, y: 245 },
              { id: 'py_fec', label: 'f_inicio / f_fin', x: 110, y: 350, rx: 54 },
              { id: 'py_des', label: 'descripción', x: 250, y: 360 }
            ]
          },
          {
            id: 'profesor', label: 'Profesor', x: 540, y: 240,
            attributes: [
              { id: 'pf_id', label: 'id_profesor', type: 'pk', x: 460, y: 95 },
              { id: 'pf_nom', label: 'nombre', x: 560, y: 75 },
              { id: 'pf_ap', label: 'apellidos', x: 645, y: 105 },
              { id: 'pf_des', label: 'despacho', x: 475, y: 370 },
              { id: 'pf_tel', label: 'teléfono', x: 605, y: 370 }
            ]
          },
          {
            id: 'publicacion', label: 'Publicación', x: 920, y: 240,
            attributes: [
              { id: 'pb_cod', label: 'código', type: 'pk', x: 880, y: 110 },
              { id: 'pb_tit', label: 'título', x: 995, y: 120 }
            ]
          },
          { id: 'revista', label: 'Revista', x: 825, y: 520 },
          { id: 'congreso', label: 'Congreso', x: 1015, y: 520 }
        ],
        relationships: [
          { id: 'dirige_ip', label: 'Dirige_IP', x: 360, y: 175 },
          {
            id: 'trabaja_en', label: 'Trabaja_En', x: 360, y: 300,
            attributes: [
              { id: 'te_fi', label: 'fecha_inicio', type: 'partial', x: 315, y: 420 },
              { id: 'te_ff', label: 'fecha_fin', x: 425, y: 420 }
            ]
          },
          { id: 'escribe', label: 'Escribe', x: 730, y: 175 },
          { id: 'revisa', label: 'Revisa', x: 730, y: 305 }
        ],
        isaHierarchies: [
          { id: 'isa_pub', parent: 'publicacion', children: ['revista', 'congreso'], x: 920, y: 375, total: true, disjoint: true }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'escribe', to: 'revisa', label: '{Exclusión}', labelDx: 0, labelDy: 0 }
        ],
        links: [
          { from: 'proyecto', to: 'dirige_ip', participation: 'total' },
          { from: 'dirige_ip', to: 'profesor', participation: 'partial', arrow: true },
          { from: 'proyecto', to: 'trabaja_en', participation: 'partial' },
          { from: 'trabaja_en', to: 'profesor', participation: 'partial' },
          { from: 'profesor', to: 'escribe', participation: 'partial' },
          { from: 'escribe', to: 'publicacion', participation: 'total' },
          { from: 'profesor', to: 'revisa', participation: 'partial' },
          { from: 'revisa', to: 'publicacion', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 1000,
        height: 490,
        tables: [
          { id: 'Profesor', name: 'Profesor', x: 350, y: 40, cols: [{ name: 'id_profesor', pk: true }, { name: 'nombre' }, { name: 'apellidos' }, { name: 'despacho' }, { name: 'telefono' }] },
          { id: 'Proyecto', name: 'Proyecto', x: 30, y: 40, cols: [{ name: 'id_proyecto', pk: true }, { name: 'nombre' }, { name: 'presupuesto' }, { name: 'programa_ID' }, { name: 'id_prof_IP', fk: true }] },
          { id: 'Trabaja_En', name: 'Trabaja_En', x: 30, y: 260, cols: [{ name: 'id_profesor', pk: true, fk: true }, { name: 'id_proyecto', pk: true, fk: true }, { name: 'fecha_inicio', pk: true }, { name: 'fecha_fin' }] },
          { id: 'Escribe', name: 'Escribe', x: 640, y: 35, cols: [{ name: 'id_profesor', pk: true, fk: true }, { name: 'cod_publicacion', pk: true, fk: true }] },
          { id: 'Revisa', name: 'Revisa', x: 640, y: 155, cols: [{ name: 'id_profesor', pk: true, fk: true }, { name: 'cod_publicacion', pk: true, fk: true }] },
          { id: 'Publicacion', name: 'Publicacion', x: 840, y: 80, cols: [{ name: 'cod_publicacion', pk: true }, { name: 'titulo' }] },
          { id: 'Pub_Revista', name: 'Pub_Revista', x: 650, y: 310, cols: [{ name: 'cod_publicacion', pk: true, fk: true }, { name: 'revista' }, { name: 'volumen' }] },
          { id: 'Pub_Congreso', name: 'Pub_Congreso', x: 840, y: 310, cols: [{ name: 'cod_publicacion', pk: true, fk: true }, { name: 'congreso' }, { name: 'ciudad' }] }
        ],
        fks: [
          { fromTable: 'Proyecto', fromCols: ['id_prof_IP'], toTable: 'Profesor', toCols: ['id_profesor'] },
          { fromTable: 'Trabaja_En', fromCols: ['id_profesor'], toTable: 'Profesor', toCols: ['id_profesor'] },
          { fromTable: 'Trabaja_En', fromCols: ['id_proyecto'], toTable: 'Proyecto', toCols: ['id_proyecto'] },
          { fromTable: 'Escribe', fromCols: ['id_profesor'], toTable: 'Profesor', toCols: ['id_profesor'] },
          { fromTable: 'Escribe', fromCols: ['cod_publicacion'], toTable: 'Publicacion', toCols: ['cod_publicacion'] },
          { fromTable: 'Revisa', fromCols: ['id_profesor'], toTable: 'Profesor', toCols: ['id_profesor'] },
          { fromTable: 'Revisa', fromCols: ['cod_publicacion'], toTable: 'Publicacion', toCols: ['cod_publicacion'] },
          { fromTable: 'Pub_Revista', fromCols: ['cod_publicacion'], toTable: 'Publicacion', toCols: ['cod_publicacion'], lane: 24 },
          { fromTable: 'Pub_Congreso', fromCols: ['cod_publicacion'], toTable: 'Publicacion', toCols: ['cod_publicacion'], lane: 38 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 7: Liga de Fútbol (S04 Ej. 3)
    // ========================================================================
    {
      id: 'ej7-futbol',
      numero: 7,
      titulo: 'Liga de Fútbol (Equipos, Partidos, Miembros y Clubes)',
      fuente: 'S04_Ejercicios_MER.pdf (Ejercicio 3: apartados a, b y c)',
      nivel: 'Avanzado',
      conceptos: ['Evitar Ternaria (Partido como Entidad)', 'Roles Local/Visitante', 'ES Disjunta Total', 'Cesiones (Club vs Equipo)'],
      enunciado:
        'a) Equipos (nombre, localidad, socios), Partidos (equipo local, equipo visitante, árbitro, resultado, fecha) y Árbitros (nombre, apellidos, nº colegiado).\n' +
        'b) Jugadores y Entrenadores: nombre, año de nacimiento, nacionalidad, equipo actual y equipos anteriores junto con la temporada. Jugadores tienen posición; Entrenadores tienen títulos conseguidos.\n' +
        'c) Clubes de fútbol: todo equipo pertenece a un club (que puede tener varios equipos en distintas categorías). Reflejar jugadores cedidos (pertenecen a un club y juegan en un equipo de otro club).',
      analisis: [
        'Partido como entidad (id_partido, fecha, resultado) evita una ternaria problemática y se relaciona mediante dos relaciones 1:N con Equipo (Juega_Local, Juega_Visitante) y una 1:N con Arbitro (Dirige).',
        'Generalización/Especialización ES disjunta y total: Miembro (id_miembro, nombre, anio_nac, nacionalidad) → Jugador (posicion) y Entrenador (titulos_conseguidos).',
        'Como ambos tienen equipo actual e histórico por temporadas, las relaciones Pertenece_Actual (1:N) e Historico_En (N:M con temporada) cuelgan de la superclase Miembro (herencia de relaciones!).',
        'Apartado c): Club (id_club, nombre) se relaciona 1:N con Equipo (Pertenece_Club, total en Equipo). Y para reflejar cesiones, Jugador tiene relación N:1 Tiene_Ficha_En con Club: si el club dueño de la ficha es distinto del club del equipo en el que juega, ¡está cedido!'
      ],
      trampasExamen: [
        'Duplicar las relaciones Equipo_Actual e Histórico en Jugador y en Entrenador en lugar de subirlas a la superclase Miembro.',
        'Modelar Partido como relación recursiva ternaria con Arbitro: al convertir Partido en entidad se evita duplicar atributos y se simplifican las claves.'
      ],
      relacionalTexto: [
        { tabla: 'Club', cols: '<span class="rel-pk">id_club</span>, nombre', fk: '' },
        { tabla: 'Equipo', cols: '<span class="rel-pk">nombre_equipo</span>, localidad, num_socios, categoria, id_club', fk: 'FK: id_club → Club(id_club) NOT NULL' },
        { tabla: 'Arbitro', cols: '<span class="rel-pk">num_colegiado</span>, nombre, apellidos', fk: '' },
        { tabla: 'Partido', cols: '<span class="rel-pk">id_partido</span>, fecha, resultado, equipo_local, equipo_visitante, num_colegiado', fk: 'FK: equipo_local, equipo_visitante → Equipo · num_colegiado → Arbitro · CHECK (equipo_local <> equipo_visitante)' },
        { tabla: 'Miembro', cols: '<span class="rel-pk">id_miembro</span>, nombre, anio_nac, nacionalidad, equipo_actual', fk: 'FK: equipo_actual → Equipo(nombre_equipo)' },
        { tabla: 'Jugador', cols: '<span class="rel-pk">id_miembro</span>, posicion, id_club_ficha', fk: 'FK: id_miembro → Miembro · id_club_ficha → Club(id_club) (si id_club_ficha <> Equipo.id_club ⇒ cedido)' },
        { tabla: 'Entrenador', cols: '<span class="rel-pk">id_miembro</span>, titulos_conseguidos', fk: 'FK: id_miembro → Miembro' },
        { tabla: 'Historico_Miembro', cols: '<span class="rel-pk">id_miembro</span>, <span class="rel-pk">nombre_equipo</span>, <span class="rel-pk">temporada</span>', fk: 'FK: id_miembro → Miembro · nombre_equipo → Equipo' }
      ],
      erSpec: {
        width: 1140,
        height: 700,
        entities: [
          {
            id: 'club', label: 'Club', x: 160, y: 120,
            attributes: [
              { id: 'cl_id', label: 'id_club', type: 'pk', x: 65, y: 55 },
              { id: 'cl_nm', label: 'nombre', x: 190, y: 45 }
            ]
          },
          {
            id: 'equipo', label: 'Equipo', x: 460, y: 120,
            attributes: [
              { id: 'eq_nm', label: 'nombre', type: 'pk', x: 390, y: 45 },
              { id: 'eq_loc', label: 'localidad', x: 495, y: 40 },
              { id: 'eq_soc', label: 'socios / cat', x: 590, y: 65 }
            ]
          },
          {
            id: 'partido', label: 'Partido', x: 850, y: 120,
            attributes: [
              { id: 'pa_id', label: 'id_partido', type: 'pk', x: 785, y: 45 },
              { id: 'pa_fe', label: 'fecha', x: 885, y: 40 },
              { id: 'pa_re', label: 'resultado', x: 970, y: 65 }
            ]
          },
          {
            id: 'arbitro', label: 'Árbitro', x: 1030, y: 285,
            attributes: [
              { id: 'ar_nc', label: 'nº_colegiado', type: 'pk', x: 1030, y: 370 },
              { id: 'ar_nm', label: 'nombre, apell.', x: 1030, y: 205 }
            ]
          },
          {
            id: 'miembro', label: 'Miembro', x: 460, y: 350,
            attributes: [
              { id: 'mb_id', label: 'id_miembro', type: 'pk', x: 605, y: 300 },
              { id: 'mb_nm', label: 'nombre', x: 625, y: 355 },
              { id: 'mb_an', label: 'año_nac / nac.', x: 605, y: 410, rx: 52 }
            ]
          },
          {
            id: 'jugador', label: 'Jugador', x: 300, y: 595,
            attributes: [{ id: 'jg_pos', label: 'posición', x: 300, y: 665 }]
          },
          {
            id: 'entrenador', label: 'Entrenador', x: 620, y: 595,
            attributes: [{ id: 'en_tit', label: 'títulos', x: 620, y: 665 }]
          }
        ],
        relationships: [
          { id: 'pert_club', label: 'Pertenece', x: 305, y: 120 },
          { id: 'local', label: 'Local', x: 655, y: 80 },
          { id: 'visitante', label: 'Visitante', x: 655, y: 165 },
          { id: 'dirige', label: 'Dirige', x: 850, y: 285 },
          { id: 'actual', label: 'Actual', x: 375, y: 235 },
          {
            id: 'historico', label: 'Histórico', x: 545, y: 235,
            attributes: [{ id: 'hs_tmp', label: 'temporada', x: 665, y: 235 }]
          },
          { id: 'ficha', label: 'Tiene_Ficha\n(Cesión)', x: 160, y: 410 }
        ],
        isaHierarchies: [
          { id: 'isa_mb', parent: 'miembro', children: ['jugador', 'entrenador'], x: 460, y: 475, total: true, disjoint: true }
        ],
        links: [
          { from: 'equipo', to: 'pert_club', participation: 'total' },
          { from: 'pert_club', to: 'club', participation: 'partial', arrow: true },
          { from: 'partido', to: 'local', participation: 'total' },
          { from: 'local', to: 'equipo', participation: 'partial', arrow: true },
          { from: 'partido', to: 'visitante', participation: 'total' },
          { from: 'visitante', to: 'equipo', participation: 'partial', arrow: true },
          { from: 'partido', to: 'dirige', participation: 'total' },
          { from: 'dirige', to: 'arbitro', participation: 'partial', arrow: true },
          { from: 'miembro', to: 'actual', participation: 'partial' },
          { from: 'actual', to: 'equipo', participation: 'partial', arrow: true },
          { from: 'miembro', to: 'historico', participation: 'partial' },
          { from: 'historico', to: 'equipo', participation: 'partial' },
          { from: 'jugador', to: 'ficha', participation: 'total', waypoints: [[160, 595]] },
          { from: 'ficha', to: 'club', participation: 'partial', arrow: true }
        ]
      },
      relSpec: {
        width: 1020,
        height: 530,
        tables: [
          { id: 'Club', name: 'Club', x: 30, y: 40, cols: [{ name: 'id_club', pk: true }, { name: 'nombre' }] },
          { id: 'Equipo', name: 'Equipo', x: 260, y: 40, cols: [{ name: 'nombre_equipo', pk: true }, { name: 'localidad' }, { name: 'num_socios' }, { name: 'id_club', fk: true }] },
          { id: 'Partido', name: 'Partido', x: 560, y: 40, cols: [{ name: 'id_partido', pk: true }, { name: 'fecha' }, { name: 'resultado' }, { name: 'equipo_local', fk: true }, { name: 'equipo_visitante', fk: true }, { name: 'num_colegiado', fk: true }] },
          { id: 'Arbitro', name: 'Arbitro', x: 840, y: 50, cols: [{ name: 'num_colegiado', pk: true }, { name: 'nombre' }, { name: 'apellidos' }] },
          { id: 'Miembro', name: 'Miembro', x: 260, y: 260, cols: [{ name: 'id_miembro', pk: true }, { name: 'nombre' }, { name: 'anio_nac' }, { name: 'nacionalidad' }, { name: 'equipo_actual', fk: true }] },
          { id: 'Jugador', name: 'Jugador', x: 30, y: 290, cols: [{ name: 'id_miembro', pk: true, fk: true }, { name: 'posicion' }, { name: 'id_club_ficha', fk: true }] },
          { id: 'Entrenador', name: 'Entrenador', x: 560, y: 310, cols: [{ name: 'id_miembro', pk: true, fk: true }, { name: 'titulos' }] },
          { id: 'Historico', name: 'Historico_Miembro', x: 780, y: 290, cols: [{ name: 'id_miembro', pk: true, fk: true }, { name: 'nombre_equipo', pk: true, fk: true }, { name: 'temporada', pk: true }] }
        ],
        fks: [
          { fromTable: 'Equipo', fromCols: ['id_club'], toTable: 'Club', toCols: ['id_club'] },
          { fromTable: 'Partido', fromCols: ['equipo_local', 'equipo_visitante'], toTable: 'Equipo', toCols: ['nombre_equipo'] },
          { fromTable: 'Partido', fromCols: ['num_colegiado'], toTable: 'Arbitro', toCols: ['num_colegiado'] },
          { fromTable: 'Miembro', fromCols: ['equipo_actual'], toTable: 'Equipo', toCols: ['nombre_equipo'], lane: 24 },
          { fromTable: 'Jugador', fromCols: ['id_miembro'], toTable: 'Miembro', toCols: ['id_miembro'] },
          { fromTable: 'Jugador', fromCols: ['id_club_ficha'], toTable: 'Club', toCols: ['id_club'], lane: 24 },
          { fromTable: 'Entrenador', fromCols: ['id_miembro'], toTable: 'Miembro', toCols: ['id_miembro'] },
          { fromTable: 'Historico', fromCols: ['id_miembro'], toTable: 'Miembro', toCols: ['id_miembro'], dx: -10 },
          { fromTable: 'Historico', fromCols: ['nombre_equipo'], toTable: 'Equipo', toCols: ['nombre_equipo'], lane: 30 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 8: Plataforma de Streaming (S04 Ej. 4)
    // ========================================================================
    {
      id: 'ej8-streaming',
      numero: 8,
      titulo: 'Plataforma de Streaming (Perfiles, Contenidos y Reglas MERE)',
      fuente: 'S04_Ejercicios_MER.pdf (Ejercicio 4)',
      nivel: 'Avanzado',
      conceptos: ['ES Disjunta Total', 'Entidad Débil Perfil', '{Exclusión} Sugiere–Visualiza', '{Inclusión} Visualiza→Valora'],
      enunciado:
        '• Usuarios (id, DNI, nombre, apellidos, dirección completa, email, teléfono) y Suscripciones (modalidad Básico/Familiar/Premium, precio, acceso a contenidos).\n' +
        '• Contenidos: Películas y Capítulos de Series (id, título, duración, fecha_lanzamiento, sinopsis). Cada capítulo pertenece a una Serie (título, num_temporadas, descripción).\n' +
        '• Pagos realizados por cada usuario (num_pago, cantidad, IBAN).\n' +
        '• Cada usuario crea varios Perfiles (nick, password, edad).\n' +
        '• Cada perfil tiene Sugerencias de contenidos y un Histórico de Visualizaciones (hora, IP). Si un perfil ya ha visto un contenido, no debe aparecer en sugerencias.\n' +
        '• Cada perfil puede Valorar un contenido (puntuación 0–5, comentario, fecha/hora, IP) SOLO si lo ha visto.',
      analisis: [
        'Contenido es superclase con jerarquía ES disjunta y total hacia Pelicula y Capitulo (y Capitulo pertenece N:1 total a Serie).',
        'Perfil es entidad débil de Usuario (discriminante nick) ya que pertenece a una cuenta de usuario.',
        'Las dos restricciones estrella de MERE entre Perfil y Contenido: {Exclusión} entre Sugiere y Visualiza ("si ya lo ha visto no puede aparecer en sugerencias") e {Inclusión} de Visualiza → Valora ("solo puede valorar si lo ha visto").',
        'Suscripcion se relaciona con Usuario (1:N o N:M si guarda histórico) y da acceso N:M a Contenido.'
      ],
      trampasExamen: [
        'Olvidar las dos caracterizaciones entre relaciones: {Exclusión} entre Sugiere y Visualiza, e {Inclusión} de Visualiza hacia Valora.',
        'Olvidar que Capitulo es subclase de Contenido (y por tanto hereda id_contenido, título, duración...) y además se relaciona con Serie.'
      ],
      relacionalTexto: [
        { tabla: 'Suscripcion', cols: '<span class="rel-pk">modalidad</span>, precio', fk: 'CHECK (modalidad IN (\'Basico\',\'Familiar\',\'Premium\'))' },
        { tabla: 'Usuario', cols: '<span class="rel-pk">id_usuario</span>, DNI, nombre, apellidos, calle, cp, ciudad, provincia, email, telefono, modalidad_susc', fk: 'CK: DNI UNIQUE · FK: modalidad_susc → Suscripcion(modalidad)' },
        { tabla: 'Pago', cols: '<span class="rel-pk">num_pago</span>, cantidad, IBAN, id_usuario', fk: 'FK: id_usuario → Usuario(id_usuario)' },
        { tabla: 'Perfil', cols: '<span class="rel-pk">id_usuario</span>, <span class="rel-pk">nick</span>, password, edad', fk: 'FK: id_usuario → Usuario(id_usuario) ON DELETE CASCADE' },
        { tabla: 'Contenido', cols: '<span class="rel-pk">id_contenido</span>, titulo, duracion, fecha_lanzamiento, sinopsis', fk: '' },
        { tabla: 'Pelicula', cols: '<span class="rel-pk">id_contenido</span>', fk: 'FK: id_contenido → Contenido(id_contenido)' },
        { tabla: 'Serie', cols: '<span class="rel-pk">id_serie</span>, titulo, num_temporadas, descripcion', fk: '' },
        { tabla: 'Capitulo', cols: '<span class="rel-pk">id_contenido</span>, num_episodio, num_temporada, id_serie', fk: 'FK: id_contenido → Contenido · id_serie → Serie' },
        { tabla: 'Incluye_Acceso', cols: '<span class="rel-pk">modalidad</span>, <span class="rel-pk">id_contenido</span>', fk: 'FK: modalidad → Suscripcion · id_contenido → Contenido' },
        { tabla: 'Sugiere', cols: '<span class="rel-pk">id_usuario</span>, <span class="rel-pk">nick</span>, <span class="rel-pk">id_contenido</span>', fk: '{Exclusión} con Visualiza' },
        { tabla: 'Visualiza', cols: '<span class="rel-pk">id_usuario</span>, <span class="rel-pk">nick</span>, <span class="rel-pk">id_contenido</span>, <span class="rel-pk">fecha_hora</span>, IP', fk: 'FK → Perfil, Contenido' },
        { tabla: 'Valora', cols: '<span class="rel-pk">id_usuario</span>, <span class="rel-pk">nick</span>, <span class="rel-pk">id_contenido</span>, puntuacion, comentario, fecha_hora, IP', fk: '{Inclusión} desde Visualiza · CHECK (puntuacion BETWEEN 0 AND 5)' }
      ],
      erSpec: {
        width: 1160,
        height: 740,
        entities: [
          {
            id: 'suscripcion', label: 'Suscripción', x: 160, y: 110,
            attributes: [
              { id: 'su_m', label: 'modalidad', type: 'pk', x: 75, y: 40 },
              { id: 'su_p', label: 'precio', x: 195, y: 38 }
            ]
          },
          {
            id: 'usuario', label: 'Usuario', x: 180, y: 350,
            attributes: [
              { id: 'u_id', label: 'id_usuario', type: 'pk', x: 70, y: 260 },
              { id: 'u_dni', label: 'DNI, nom, email', x: 68, y: 350, rx: 64 },
              { id: 'u_dir', label: 'dirección', type: 'composite', x: 78, y: 440,
                children: [{ id: 'u_dc', label: 'cp, ciudad, prov.', x: 78, y: 515, rx: 60 }]
              }
            ]
          },
          {
            id: 'pago', label: 'Pago', x: 160, y: 630,
            attributes: [
              { id: 'pg_n', label: 'num_pago', type: 'pk', x: 75, y: 695 },
              { id: 'pg_c', label: 'cantidad, IBAN', x: 225, y: 695, rx: 52 }
            ]
          },
          {
            id: 'perfil', label: 'Perfil', type: 'weak', x: 465, y: 350,
            attributes: [
              { id: 'pr_nk', label: 'nick', type: 'partial', x: 430, y: 265 },
              { id: 'pr_pw', label: 'password, edad', x: 525, y: 265, rx: 52 }
            ]
          },
          {
            id: 'contenido', label: 'Contenido', x: 865, y: 350,
            attributes: [
              { id: 'cn_id', label: 'id_contenido', type: 'pk', x: 965, y: 260 },
              { id: 'cn_ti', label: 'título, durac.\nlanzamiento', x: 1055, y: 350, rx: 52 }
            ]
          },
          { id: 'pelicula', label: 'Película', x: 740, y: 615 },
          { id: 'capitulo', label: 'Capítulo', x: 930, y: 615 },
          {
            id: 'serie', label: 'Serie', x: 1095, y: 470,
            attributes: [
              { id: 'sr_id', label: 'id_serie', type: 'pk', x: 1095, y: 560 },
              { id: 'sr_nm', label: 'título, n_temp', x: 1095, y: 645, rx: 56 }
            ]
          }
        ],
        relationships: [
          { id: 'contrata', label: 'Contrata', x: 160, y: 225 },
          { id: 'accede', label: 'Da_Acceso', x: 520, y: 110 },
          { id: 'realiza', label: 'Realiza', x: 160, y: 500 },
          { id: 'tiene_perf', label: 'Tiene_Perfil', type: 'identifying', x: 320, y: 350 },
          { id: 'sugiere', label: 'Sugiere', x: 665, y: 225 },
          {
            id: 'visualiza', label: 'Visualiza', x: 665, y: 350,
            attributes: [{ id: 'vs_at', label: 'hora, IP', x: 765, y: 292 }]
          },
          {
            id: 'valora', label: 'Valora', x: 665, y: 475,
            attributes: [{ id: 'vl_at', label: 'punt(0-5), coment.\nfecha_hora, IP', x: 545, y: 555, rx: 68, ry: 22 }]
          },
          { id: 'pert_serie', label: 'Pertenece', x: 1005, y: 545 }
        ],
        isaHierarchies: [
          { id: 'isa_cn', parent: 'contenido', children: ['pelicula', 'capitulo'], x: 835, y: 485, total: true, disjoint: true }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'sugiere', to: 'visualiza', label: '{Exclusión}', labelDx: 68, labelDy: -18 },
          { type: 'inclusion', from: 'visualiza', to: 'valora', label: '{Inclusión}', labelDx: 68, labelDy: 0 }
        ],
        links: [
          { from: 'usuario', to: 'contrata', participation: 'total' },
          { from: 'contrata', to: 'suscripcion', participation: 'partial', arrow: true },
          { from: 'suscripcion', to: 'accede', participation: 'total' },
          { from: 'accede', to: 'contenido', participation: 'total', waypoints: [[865, 110]] },
          { from: 'pago', to: 'realiza', participation: 'total' },
          { from: 'realiza', to: 'usuario', participation: 'partial', arrow: true },
          { from: 'perfil', to: 'tiene_perf', participation: 'total' },
          { from: 'tiene_perf', to: 'usuario', participation: 'partial', arrow: true },
          { from: 'perfil', to: 'sugiere', participation: 'partial' },
          { from: 'sugiere', to: 'contenido', participation: 'partial' },
          { from: 'perfil', to: 'visualiza', participation: 'partial' },
          { from: 'visualiza', to: 'contenido', participation: 'partial' },
          { from: 'perfil', to: 'valora', participation: 'partial' },
          { from: 'valora', to: 'contenido', participation: 'partial' },
          { from: 'capitulo', to: 'pert_serie', participation: 'total' },
          { from: 'pert_serie', to: 'serie', participation: 'total', arrow: true }
        ]
      },
      relSpec: {
        width: 1040,
        height: 580,
        tables: [
          { id: 'Suscripcion', name: 'Suscripcion', x: 30, y: 40, cols: [{ name: 'modalidad', pk: true }, { name: 'precio' }] },
          { id: 'Usuario', name: 'Usuario', x: 30, y: 170, cols: [{ name: 'id_usuario', pk: true }, { name: 'DNI' }, { name: 'nombre' }, { name: 'email' }, { name: 'modalidad_susc', fk: true }] },
          { id: 'Pago', name: 'Pago', x: 30, y: 380, cols: [{ name: 'num_pago', pk: true }, { name: 'cantidad' }, { name: 'IBAN' }, { name: 'id_usuario', fk: true }] },
          { id: 'Perfil', name: 'Perfil', x: 280, y: 210, cols: [{ name: 'id_usuario', pk: true, fk: true }, { name: 'nick', pk: true }, { name: 'password' }, { name: 'edad' }] },
          { id: 'Visualiza', name: 'Visualiza', x: 520, y: 170, cols: [{ name: 'id_usuario', pk: true, fk: true }, { name: 'nick', pk: true, fk: true }, { name: 'id_contenido', pk: true, fk: true }, { name: 'fecha_hora', pk: true }, { name: 'IP' }] },
          { id: 'Valora', name: 'Valora', x: 520, y: 345, cols: [{ name: 'id_usuario', pk: true, fk: true }, { name: 'nick', pk: true, fk: true }, { name: 'id_contenido', pk: true, fk: true }, { name: 'puntuacion' }, { name: 'comentario' }] },
          { id: 'Contenido', name: 'Contenido', x: 800, y: 40, cols: [{ name: 'id_contenido', pk: true }, { name: 'titulo' }, { name: 'duracion' }, { name: 'sinopsis' }] },
          { id: 'Pelicula', name: 'Pelicula', x: 800, y: 220, cols: [{ name: 'id_contenido', pk: true, fk: true }] },
          { id: 'Capitulo', name: 'Capitulo', x: 800, y: 310, cols: [{ name: 'id_contenido', pk: true, fk: true }, { name: 'num_episodio' }, { name: 'id_serie', fk: true }] },
          { id: 'Serie', name: 'Serie', x: 800, y: 450, cols: [{ name: 'id_serie', pk: true }, { name: 'titulo' }, { name: 'num_temporadas' }] }
        ],
        fks: [
          { fromTable: 'Usuario', fromCols: ['modalidad_susc'], toTable: 'Suscripcion', toCols: ['modalidad'], lane: 20 },
          { fromTable: 'Pago', fromCols: ['id_usuario'], toTable: 'Usuario', toCols: ['id_usuario'], lane: 24 },
          { fromTable: 'Perfil', fromCols: ['id_usuario'], toTable: 'Usuario', toCols: ['id_usuario'] },
          { fromTable: 'Visualiza', fromCols: ['id_usuario', 'nick'], toTable: 'Perfil', toCols: ['id_usuario', 'nick'] },
          { fromTable: 'Visualiza', fromCols: ['id_contenido'], toTable: 'Contenido', toCols: ['id_contenido'] },
          { fromTable: 'Valora', fromCols: ['id_usuario', 'nick'], toTable: 'Perfil', toCols: ['id_usuario', 'nick'], dx: -15 },
          { fromTable: 'Valora', fromCols: ['id_contenido'], toTable: 'Contenido', toCols: ['id_contenido'], dx: 15 },
          { fromTable: 'Pelicula', fromCols: ['id_contenido'], toTable: 'Contenido', toCols: ['id_contenido'], lane: 20 },
          { fromTable: 'Capitulo', fromCols: ['id_contenido'], toTable: 'Contenido', toCols: ['id_contenido'], lane: 34 },
          { fromTable: 'Capitulo', fromCols: ['id_serie'], toTable: 'Serie', toCols: ['id_serie'], lane: 20 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 9: Supermercado (S04 Ej. 5)
    // ========================================================================
    {
      id: 'ej9-supermercado',
      numero: 9,
      titulo: 'Cadena de Supermercados',
      fuente: 'S04_Ejercicios_MER.pdf (Ejercicio 5)',
      nivel: 'Avanzado',
      conceptos: ['ES Disjunta Total', 'Atributo Calculado (nota_media, precio_IVA)', 'Relación Evalua', 'Tickets/Ofertas/Cupones'],
      enunciado:
        '• Tiendas distribuidas por territorio nacional (puede haber varias en barrios de una ciudad).\n' +
        '• Trabajadores de cada tienda: Cajeros (jornada completa) o Reponedores (tiempo parcial con num_horas). Nombre, fijo, móvil, turno (mañana/tarde) y nota_media (calculada tras evaluación de sus compañeros).\n' +
        '• Socios (num_socio, email, nombre, dirección, teléfono opcional). Acumulan 5% de cada compra y pueden usar saldo acumulado para pagar tickets; reciben Cupones de descuento sobre productos y escriben Opiniones (texto, puntuación 0–10, fecha y hora).\n' +
        '• Ofertas semanales (descuento %, fecha_inicio, fecha_fin) sobre productos.\n' +
        '• Tickets emitidos por cajeros (id_ticket, fecha_hora, nombre_cajero, saldo_acumulado, lista de productos con cantidad, total). Productos (codigo_barras, precio_sin_IVA, precio_con_IVA [derivado], stock).',
      analisis: [
        'Trabajador tiene especialización ES disjunta total → Cajero y Reponedor (con num_horas). nota_media es atributo derivado (y Evalua es recursiva N:M con puntuación).',
        'Ticket se asocia 1:N con Cajero (Emite, total en Ticket), 1:N opcional con Socio (Compra_Socio, parcial en ambos porque hay clientes no socios) y N:M con Producto mediante Incluye(cantidad).',
        'precio_con_IVA y total_ticket pueden marcarse como atributos calculados (óvalo discontinuo) en el MER.',
        'Socio recibe Cupones (N:M) y escribe Opiniones (entidad débil o fuerte con id_opinion); Oferta afecta N:M a Producto.'
      ],
      trampasExamen: [
        'Olvidar que los clientes no socios también compran: la relación entre Ticket y Socio es parcial (FK id_socio nullable en Ticket).',
        'No poner cantidad como atributo de la relación N:M Incluye entre Ticket y Producto.'
      ],
      relacionalTexto: [
        { tabla: 'Tienda', cols: '<span class="rel-pk">id_tienda</span>, ciudad, barrio, direccion', fk: '' },
        { tabla: 'Trabajador', cols: '<span class="rel-pk">id_trabajador</span>, nombre, tel_fijo, tel_movil, turno, id_tienda', fk: 'FK: id_tienda → Tienda · CHECK (turno IN (\'mañana\',\'tarde\'))' },
        { tabla: 'Cajero', cols: '<span class="rel-pk">id_trabajador</span>', fk: 'FK: id_trabajador → Trabajador' },
        { tabla: 'Reponedor', cols: '<span class="rel-pk">id_trabajador</span>, num_horas', fk: 'FK: id_trabajador → Trabajador' },
        { tabla: 'Evalua', cols: '<span class="rel-pk">id_evaluador</span>, <span class="rel-pk">id_evaluado</span>, nota', fk: 'FK: ambos → Trabajador · CHECK (id_evaluador <> id_evaluado)' },
        { tabla: 'Socio', cols: '<span class="rel-pk">num_socio</span>, email, nombre, direccion, telefono, saldo_acumulado', fk: 'telefono admite NULL' },
        { tabla: 'Opinion', cols: '<span class="rel-pk">id_opinion</span>, texto, puntuacion, fecha_hora, num_socio', fk: 'FK: num_socio → Socio · CHECK (puntuacion BETWEEN 0 AND 10)' },
        { tabla: 'Producto', cols: '<span class="rel-pk">codigo_barras</span>, nombre, precio_sin_iva, stock', fk: '' },
        { tabla: 'Oferta', cols: '<span class="rel-pk">id_oferta</span>, porcentaje_dto, fecha_inicio, fecha_fin', fk: '' },
        { tabla: 'Aplica_Oferta', cols: '<span class="rel-pk">id_oferta</span>, <span class="rel-pk">codigo_barras</span>', fk: 'FK: id_oferta → Oferta · codigo_barras → Producto' },
        { tabla: 'Cupon', cols: '<span class="rel-pk">id_cupon</span>, descuento, codigo_barras', fk: 'FK: codigo_barras → Producto' },
        { tabla: 'Generado_Para', cols: '<span class="rel-pk">id_cupon</span>, <span class="rel-pk">num_socio</span>', fk: 'FK: id_cupon → Cupon · num_socio → Socio' },
        { tabla: 'Ticket', cols: '<span class="rel-pk">id_ticket</span>, fecha_hora, saldo_usado, saldo_generado, total, id_cajero, num_socio', fk: 'FK: id_cajero → Cajero(id_trabajador) NOT NULL · num_socio → Socio (nullable)' },
        { tabla: 'Incluye_Producto', cols: '<span class="rel-pk">id_ticket</span>, <span class="rel-pk">codigo_barras</span>, cantidad', fk: 'FK: id_ticket → Ticket · codigo_barras → Producto · CHECK (cantidad > 0)' }
      ],
      erSpec: {
        width: 1180,
        height: 760,
        entities: [
          {
            id: 'tienda', label: 'Tienda', x: 145, y: 120,
            attributes: [
              { id: 'td_id', label: 'id_tienda', type: 'pk', x: 65, y: 45 },
              { id: 'td_cb', label: 'ciudad, barrio', x: 185, y: 40 }
            ]
          },
          {
            id: 'trabajador', label: 'Trabajador', x: 145, y: 350,
            attributes: [
              { id: 'tr_id', label: 'id_trab', type: 'pk', x: 50, y: 270 },
              { id: 'tr_nm', label: 'nombre, tels, turno', x: 65, y: 365, rx: 56 },
              { id: 'tr_nt', label: 'nota_media', type: 'derived', x: 65, y: 445 }
            ]
          },
          { id: 'cajero', label: 'Cajero', x: 245, y: 585 },
          {
            id: 'reponedor', label: 'Reponedor', x: 75, y: 585,
            attributes: [{ id: 'rp_hr', label: 'num_horas', x: 75, y: 675 }]
          },
          {
            id: 'ticket', label: 'Ticket', x: 560, y: 585,
            attributes: [
              { id: 'tk_id', label: 'id_ticket', type: 'pk', x: 465, y: 680 },
              { id: 'tk_fh', label: 'fecha_hora, total', x: 605, y: 690, rx: 56 }
            ]
          },
          {
            id: 'socio', label: 'Socio', x: 560, y: 240,
            attributes: [
              { id: 'sc_id', label: 'num_socio', type: 'pk', x: 460, y: 120 },
              { id: 'sc_dt', label: 'email, nom, dir\ntel, saldo', x: 585, y: 105, rx: 56, ry: 22 }
            ]
          },
          {
            id: 'opinion', label: 'Opinión', x: 790, y: 120,
            attributes: [
              { id: 'op_id', label: 'id_opinion', type: 'pk', x: 785, y: 40 },
              { id: 'op_dt', label: 'texto, punt(0-10)', x: 930, y: 55, rx: 56 }
            ]
          },
          {
            id: 'cupon', label: 'Cupón', x: 830, y: 280,
            attributes: [{ id: 'cp_id', label: 'id_cupón, dto', x: 965, y: 230, rx: 50 }]
          },
          {
            id: 'producto', label: 'Producto', x: 900, y: 585,
            attributes: [
              { id: 'pd_cb', label: 'cod_barras', type: 'pk', x: 1045, y: 530 },
              { id: 'pd_pr', label: 'precio_sin_IVA, stock', x: 1055, y: 600, rx: 62 },
              { id: 'pd_pi', label: 'precio_IVA', type: 'derived', x: 1045, y: 670 }
            ]
          },
          {
            id: 'oferta', label: 'Oferta', x: 1055, y: 380,
            attributes: [{ id: 'of_id', label: 'id_oferta, dto\nf_ini, f_fin', x: 1085, y: 285, rx: 54, ry: 22 }]
          }
        ],
        relationships: [
          { id: 'trabaja_en', label: 'Trabaja_En', x: 145, y: 235 },
          { id: 'evalua', label: 'Evalúa', x: 310, y: 315, attributes: [{ id: 'ev_n', label: 'nota', x: 350, y: 235 }] },
          { id: 'emite', label: 'Emite', x: 390, y: 585 },
          { id: 'compra', label: 'Compra', x: 560, y: 410 },
          { id: 'escribe_op', label: 'Escribe', x: 675, y: 170 },
          { id: 'recibe_cp', label: 'Genera', x: 695, y: 280 },
          { id: 'desc_cp', label: 'Aplica_A', x: 830, y: 420 },
          { id: 'en_oferta', label: 'En_Oferta', x: 970, y: 475 },
          { id: 'incluye', label: 'Incluye', x: 730, y: 585, attributes: [{ id: 'in_c', label: 'cantidad', x: 730, y: 675 }] }
        ],
        isaHierarchies: [
          { id: 'isa_tr', parent: 'trabajador', children: ['reponedor', 'cajero'], x: 145, y: 475, total: true, disjoint: true }
        ],
        links: [
          { from: 'trabajador', to: 'trabaja_en', participation: 'total' },
          { from: 'trabaja_en', to: 'tienda', participation: 'partial', arrow: true },
          { from: 'trabajador', to: 'evalua', waypoints: [[250, 290]] },
          { from: 'trabajador', to: 'evalua', waypoints: [[250, 355]] },
          { from: 'ticket', to: 'emite', participation: 'total' },
          { from: 'emite', to: 'cajero', participation: 'partial', arrow: true },
          { from: 'ticket', to: 'compra', participation: 'partial' },
          { from: 'compra', to: 'socio', participation: 'partial', arrow: true },
          { from: 'opinion', to: 'escribe_op', participation: 'total' },
          { from: 'escribe_op', to: 'socio', participation: 'partial', arrow: true },
          { from: 'socio', to: 'recibe_cp', participation: 'partial' },
          { from: 'recibe_cp', to: 'cupon', participation: 'total' },
          { from: 'cupon', to: 'desc_cp', participation: 'total' },
          { from: 'desc_cp', to: 'producto', participation: 'partial', arrow: true },
          { from: 'oferta', to: 'en_oferta', participation: 'total' },
          { from: 'en_oferta', to: 'producto', participation: 'partial' },
          { from: 'ticket', to: 'incluye', participation: 'total' },
          { from: 'incluye', to: 'producto', participation: 'partial' }
        ]
      },
      relSpec: {
        width: 1060,
        height: 580,
        tables: [
          { id: 'Tienda', name: 'Tienda', x: 25, y: 40, cols: [{ name: 'id_tienda', pk: true }, { name: 'ciudad' }, { name: 'barrio' }] },
          { id: 'Trabajador', name: 'Trabajador', x: 25, y: 185, cols: [{ name: 'id_trabajador', pk: true }, { name: 'nombre' }, { name: 'turno' }, { name: 'id_tienda', fk: true }] },
          { id: 'Cajero', name: 'Cajero', x: 25, y: 365, cols: [{ name: 'id_trabajador', pk: true, fk: true }] },
          { id: 'Reponedor', name: 'Reponedor', x: 25, y: 465, cols: [{ name: 'id_trabajador', pk: true, fk: true }, { name: 'num_horas' }] },
          { id: 'Ticket', name: 'Ticket', x: 295, y: 360, cols: [{ name: 'id_ticket', pk: true }, { name: 'fecha_hora' }, { name: 'total' }, { name: 'id_cajero', fk: true }, { name: 'num_socio', fk: true }] },
          { id: 'Socio', name: 'Socio', x: 295, y: 60, cols: [{ name: 'num_socio', pk: true }, { name: 'email' }, { name: 'nombre' }, { name: 'saldo_acumulado' }] },
          { id: 'Opinion', name: 'Opinion', x: 560, y: 40, cols: [{ name: 'id_opinion', pk: true }, { name: 'texto' }, { name: 'puntuacion' }, { name: 'num_socio', fk: true }] },
          { id: 'Cupon', name: 'Cupon', x: 560, y: 205, cols: [{ name: 'id_cupon', pk: true }, { name: 'descuento' }, { name: 'codigo_barras', fk: true }] },
          { id: 'Incluye', name: 'Incluye_Producto', x: 560, y: 390, cols: [{ name: 'id_ticket', pk: true, fk: true }, { name: 'codigo_barras', pk: true, fk: true }, { name: 'cantidad' }] },
          { id: 'Producto', name: 'Producto', x: 840, y: 260, cols: [{ name: 'codigo_barras', pk: true }, { name: 'nombre' }, { name: 'precio_sin_iva' }, { name: 'stock' }] },
          { id: 'Aplica_Oferta', name: 'Aplica_Oferta', x: 840, y: 430, cols: [{ name: 'id_oferta', pk: true, fk: true }, { name: 'codigo_barras', pk: true, fk: true }] },
          { id: 'Oferta', name: 'Oferta', x: 840, y: 40, cols: [{ name: 'id_oferta', pk: true }, { name: 'porcentaje_dto' }, { name: 'fecha_inicio' }, { name: 'fecha_fin' }] }
        ],
        fks: [
          { fromTable: 'Trabajador', fromCols: ['id_tienda'], toTable: 'Tienda', toCols: ['id_tienda'], lane: 18 },
          { fromTable: 'Cajero', fromCols: ['id_trabajador'], toTable: 'Trabajador', toCols: ['id_trabajador'], lane: 24 },
          { fromTable: 'Reponedor', fromCols: ['id_trabajador'], toTable: 'Trabajador', toCols: ['id_trabajador'], lane: 38 },
          { fromTable: 'Ticket', fromCols: ['id_cajero'], toTable: 'Cajero', toCols: ['id_trabajador'] },
          { fromTable: 'Ticket', fromCols: ['num_socio'], toTable: 'Socio', toCols: ['num_socio'], lane: 22 },
          { fromTable: 'Opinion', fromCols: ['num_socio'], toTable: 'Socio', toCols: ['num_socio'] },
          { fromTable: 'Cupon', fromCols: ['codigo_barras'], toTable: 'Producto', toCols: ['codigo_barras'] },
          { fromTable: 'Incluye', fromCols: ['id_ticket'], toTable: 'Ticket', toCols: ['id_ticket'] },
          { fromTable: 'Incluye', fromCols: ['codigo_barras'], toTable: 'Producto', toCols: ['codigo_barras'] },
          { fromTable: 'Aplica_Oferta', fromCols: ['codigo_barras'], toTable: 'Producto', toCols: ['codigo_barras'], lane: 22 },
          { fromTable: 'Aplica_Oferta', fromCols: ['id_oferta'], toTable: 'Oferta', toCols: ['id_oferta'], lane: 34 }
        ]
      }
    },

    // ========================================================================
    // EJERCICIO 10: Base de Datos de Profesores (EJERCICIOS DE BASE DE DATOS DE PROFESORES.pdf Ap. 1)
    // ========================================================================
    {
      id: 'ej10-profesores',
      numero: 10,
      titulo: 'Base de Datos de Profesores (Apartado 1 · Modelo Relacional)',
      fuente: 'EJERCICIOS DE BASE DE DATOS DE PROFESORES.pdf (Apartado 1)',
      nivel: 'Básico',
      conceptos: ['Reducción E-R → Relacional', '1:N con Participación Parcial', 'N:M Imparten', 'Base para Álgebra y SQL'],
      enunciado:
        'Partiendo del diagrama Entidad-Relación proporcionado en el PDF (Profesores, Despachos y Asignaturas con las relaciones Tiene, Imparten y Coordina [etiquetada "Relationship" en el original]), obtener el modelo relacional completo que servirá de base para todas las consultas de Álgebra Relacional y SQL.',
      analisis: [
        'Entidades fuertes: Profesores(IDP, Nombre, Apellidos), Despachos(Número, Sector, Planta, Pasillo, Puerta) y Asignaturas(codalf, Nombre).',
        'Tiene (1:N): flecha hacia Despachos y línea simple en ambos extremos → un profesor tiene como máximo 1 despacho (puede no tener ninguno, como muestra la consulta 12: "sin despacho asignado") y un despacho alberga 0 o varios profesores. La PK de Despachos (Número) pasa como FK nullable a Profesores.',
        'Coordina ("Relationship", 1:N): flecha hacia Profesores, participación total en Asignaturas → toda asignatura es coordinada por 1 profesor, un profesor puede no coordinar ninguna. La PK de Profesores (IDP) pasa como FK NOT NULL a Asignaturas (ej. IDP_coordinador).',
        'Imparten (N:M): participación total en Profesores y Asignaturas → tabla propia Imparten(IDP, codalf).'
      ],
      trampasExamen: [
        '¡OJO con el atributo homónimo Nombre! Tanto Profesores como Asignaturas tienen un atributo llamado Nombre. En Álgebra Relacional, hacer Profesores ⋈ Asignaturas o Profesores ⋈ Imparten ⋈ Asignaturas directamente igualaría Profesores.Nombre = Asignaturas.Nombre, devolviendo vacío. ¡Usa Theta-join o renombramiento ρ!',
        'No permitir NULL en Profesores.Numero_despacho: la consulta 12 y la 14 explícitamente hablan de profesores sin despacho asignado.'
      ],
      relacionalTexto: [
        { tabla: 'Despachos', cols: '<span class="rel-pk">Numero</span>, Sector, Planta, Pasillo, Puerta', fk: '' },
        { tabla: 'Profesores', cols: '<span class="rel-pk">IDP</span>, Nombre, Apellidos, Numero_despacho', fk: 'FK: Numero_despacho → Despachos(Numero) (admite NULL)' },
        { tabla: 'Asignaturas', cols: '<span class="rel-pk">codalf</span>, Nombre, IDP_coordinador', fk: 'FK: IDP_coordinador → Profesores(IDP) NOT NULL' },
        { tabla: 'Imparten', cols: '<span class="rel-pk">IDP</span>, <span class="rel-pk">codalf</span>', fk: 'FK: IDP → Profesores(IDP) · codalf → Asignaturas(codalf)' }
      ],
      erSpec: {
        width: 960,
        height: 540,
        entities: [
          {
            id: 'profesores', label: 'Profesores', x: 250, y: 170,
            attributes: [
              { id: 'pr_idp', label: 'IDP', type: 'pk', x: 310, y: 65 },
              { id: 'pr_nom', label: 'Nombre', x: 185, y: 65 },
              { id: 'pr_ap', label: 'Apellidos', x: 85, y: 170 }
            ]
          },
          {
            id: 'despachos', label: 'Despachos', x: 670, y: 170,
            attributes: [
              { id: 'ds_num', label: 'Número', type: 'pk', x: 620, y: 65 },
              { id: 'ds_sec', label: 'Sector', x: 745, y: 65 },
              { id: 'ds_pla', label: 'Planta', x: 830, y: 120 },
              { id: 'ds_pas', label: 'Pasillo', x: 835, y: 195 },
              { id: 'ds_pue', label: 'Puerta', x: 790, y: 265 }
            ]
          },
          {
            id: 'asignaturas', label: 'Asignaturas', x: 250, y: 430,
            attributes: [
              { id: 'as_cod', label: 'codalf', type: 'pk', x: 115, y: 470 },
              { id: 'as_nom', label: 'Nombre', x: 250, y: 505 }
            ]
          }
        ],
        relationships: [
          { id: 'tiene', label: 'Tiene', x: 460, y: 170 },
          { id: 'imparten', label: 'Imparten', x: 250, y: 300 },
          { id: 'coordina', label: 'Coordina\n(Relationship)', x: 520, y: 315 }
        ],
        links: [
          { from: 'profesores', to: 'tiene', participation: 'partial' },
          { from: 'tiene', to: 'despachos', participation: 'partial', arrow: true },
          { from: 'profesores', to: 'imparten', participation: 'total' },
          { from: 'imparten', to: 'asignaturas', participation: 'total' },
          { from: 'asignaturas', to: 'coordina', participation: 'total' },
          { from: 'coordina', to: 'profesores', participation: 'partial', arrow: true }
        ]
      },
      relSpec: {
        width: 880,
        height: 360,
        tables: [
          {
            id: 'Despachos', name: 'Despachos', x: 50, y: 50,
            cols: [{ name: 'Numero', pk: true }, { name: 'Sector' }, { name: 'Planta' }, { name: 'Pasillo' }, { name: 'Puerta' }]
          },
          {
            id: 'Profesores', name: 'Profesores', x: 330, y: 50,
            cols: [{ name: 'IDP', pk: true }, { name: 'Nombre' }, { name: 'Apellidos' }, { name: 'Numero_despacho', fk: true }]
          },
          {
            id: 'Asignaturas', name: 'Asignaturas', x: 630, y: 40,
            cols: [{ name: 'codalf', pk: true }, { name: 'Nombre' }, { name: 'IDP_coordinador', fk: true }]
          },
          {
            id: 'Imparten', name: 'Imparten', x: 630, y: 210,
            cols: [{ name: 'IDP', pk: true, fk: true }, { name: 'codalf', pk: true, fk: true }]
          }
        ],
        fks: [
          { fromTable: 'Profesores', fromCols: ['Numero_despacho'], toTable: 'Despachos', toCols: ['Numero'] },
          { fromTable: 'Asignaturas', fromCols: ['IDP_coordinador'], toTable: 'Profesores', toCols: ['IDP'] },
          { fromTable: 'Imparten', fromCols: ['IDP'], toTable: 'Profesores', toCols: ['IDP'] },
          { fromTable: 'Imparten', fromCols: ['codalf'], toTable: 'Asignaturas', toCols: ['codalf'] }
        ]
      }
    }
  ];
})(window);
