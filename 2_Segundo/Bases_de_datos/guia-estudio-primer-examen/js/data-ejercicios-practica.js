/* ==========================================================================
   10 Ejercicios Adicionales de Práctica (MER / MERE + Modelo Relacional)
   Elaborados desde cero siguiendo estrictamente la notación BBDD01 (UAH)
   ========================================================================== */
(function (global) {
  'use strict';

  var BBDD = (global.BBDD = global.BBDD || {});

  BBDD.EJERCICIOS_PRACTICA = [
    // ========================================================================
    // PRÁCTICA 1: Clínica Veterinaria
    // ========================================================================
    {
      id: 'prac-1',
      numero: 1,
      titulo: 'Clínica Veterinaria',
      nivel: 'Básico',
      conceptos: ['1:N Propietario–Mascota', 'Histórico (fecha en PK)', 'N:M con atributos'],
      enunciado:
        'Una clínica veterinaria necesita gestionar sus pacientes y consultas médicas:\n' +
        '• De los propietarios se registra DNI, nombre, teléfono y dirección.\n' +
        '• De las mascotas se almacena nº de chip (único), nombre, especie, raza y fecha de nacimiento. Toda mascota pertenece obligatoriamente a un único propietario, aunque un propietario puede tener varias mascotas.\n' +
        '• De los veterinarios se registra nº de colegiado, nombre, especialidad y teléfono.\n' +
        '• Se registra el histórico de consultas (Atiende) en las que un veterinario atiende a una mascota, anotando fecha y hora, diagnóstico y precio. Una mascota puede acudir varias veces con el mismo veterinario en distintas fechas.\n' +
        '• En una consulta se pueden administrar varias vacunas (código, nombre comercial, laboratorio) y una vacuna se aplica en muchas consultas, anotando la dosis administrada.',
      analisis: [
        'Propietario (DNI) se relaciona 1:N con Mascota (chip): participación total en Mascota (toda mascota tiene propietario) y flecha hacia Propietario.',
        'Como Atiende (Mascota–Veterinario) guarda un histórico por fecha_hora, una relación binaria pura en el relacional tendría PK (chip, num_colegiado, fecha_hora). Como además en cada consulta se administran vacunas N:M, convertir Consulta en entidad débil o entidad fuerte con PK (chip, num_colegiado, fecha_hora) o id_consulta permite relacionarla limpiamente con Vacuna sin crear una relación sobre relación ni una cuaternaria.',
        'Aquí modelamos Consulta como entidad identificada por (id_consulta) —o mediante agregación— asociada 1:N con Mascota y Veterinario (total en Consulta) y N:M con Vacuna mediante Aplica(dosis).'
      ],
      trampasExamen: [
        'Intentar conectar Vacuna directamente a la relación Atiende sin usar agregación ni convertir Consulta en entidad (en E-R no se puede unir una entidad con una relación).',
        'Olvidar la participación total de Mascota en Pertenece_A.'
      ],
      relacionalTexto: [
        { tabla: 'Propietario', cols: '<span class="rel-pk">DNI</span>, nombre, telefono, direccion', fk: '' },
        { tabla: 'Mascota', cols: '<span class="rel-pk">chip</span>, nombre, especie, raza, fecha_nac, DNI_prop', fk: 'FK: DNI_prop → Propietario(DNI) NOT NULL' },
        { tabla: 'Veterinario', cols: '<span class="rel-pk">num_colegiado</span>, nombre, especialidad, telefono', fk: '' },
        { tabla: 'Consulta', cols: '<span class="rel-pk">id_consulta</span>, fecha_hora, diagnostico, precio, chip_mascota, col_vet', fk: 'CK: (chip_mascota, col_vet, fecha_hora) UNIQUE · FK → Mascota, Veterinario' },
        { tabla: 'Vacuna', cols: '<span class="rel-pk">cod_vacuna</span>, nombre_comercial, laboratorio', fk: '' },
        { tabla: 'Administra', cols: '<span class="rel-pk">id_consulta</span>, <span class="rel-pk">cod_vacuna</span>, dosis', fk: 'FK: id_consulta → Consulta · cod_vacuna → Vacuna' }
      ],
      erSpec: {
        entities: [
          {
            id: 'prop', label: 'Propietario', x: 165, y: 175,
            attributes: [
              { id: 'pr_dni', label: 'DNI', type: 'pk', x: 75, y: 80 },
              { id: 'pr_nom', label: 'nombre, tel, dir', x: 205, y: 75, rx: 56 }
            ]
          },
          {
            id: 'mascota', label: 'Mascota', x: 165, y: 410,
            attributes: [
              { id: 'ms_ch', label: 'chip', type: 'pk', x: 60, y: 375 },
              { id: 'ms_dt', label: 'nombre, especie\nraza, f_nac', x: 115, y: 505, rx: 60, ry: 22 }
            ]
          },
          {
            id: 'consulta', label: 'Consulta', x: 520, y: 410,
            attributes: [
              { id: 'cn_id', label: 'id_consulta', type: 'pk', x: 435, y: 505 },
              { id: 'cn_dt', label: 'fecha_hora, diag.\nprecio', x: 585, y: 515, rx: 62, ry: 22 }
            ]
          },
          {
            id: 'vet', label: 'Veterinario', x: 520, y: 175,
            attributes: [
              { id: 'vt_cl', label: 'nº_colegiado', type: 'pk', x: 435, y: 75 },
              { id: 'vt_dt', label: 'nombre, espec, tel', x: 590, y: 80, rx: 62 }
            ]
          },
          {
            id: 'vacuna', label: 'Vacuna', x: 890, y: 410,
            attributes: [
              { id: 'vc_cd', label: 'cod_vacuna', type: 'pk', x: 890, y: 300 },
              { id: 'vc_dt', label: 'nombre, lab.', x: 890, y: 510 }
            ]
          }
        ],
        relationships: [
          { id: 'pert', label: 'Pertenece', x: 165, y: 290 },
          { id: 'acude', label: 'Acude', x: 340, y: 410 },
          { id: 'atiende', label: 'Atiende', x: 520, y: 290 },
          { id: 'admin', label: 'Administra', x: 705, y: 410, attributes: [{ id: 'ad_ds', label: 'dosis', x: 705, y: 320 }] }
        ],
        links: [
          { from: 'mascota', to: 'pert', participation: 'total' },
          { from: 'pert', to: 'prop', participation: 'partial', arrow: true },
          { from: 'consulta', to: 'acude', participation: 'total' },
          { from: 'acude', to: 'mascota', participation: 'partial', arrow: true },
          { from: 'consulta', to: 'atiende', participation: 'total' },
          { from: 'atiende', to: 'vet', participation: 'partial', arrow: true },
          { from: 'consulta', to: 'admin', participation: 'partial' },
          { from: 'admin', to: 'vacuna', participation: 'partial' }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Propietario', name: 'Propietario', x: 30, y: 40, cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'telefono' }, { name: 'direccion' }] },
          { id: 'Mascota', name: 'Mascota', x: 30, y: 210, cols: [{ name: 'chip', pk: true }, { name: 'nombre' }, { name: 'especie' }, { name: 'raza' }, { name: 'DNI_prop', fk: true }] },
          { id: 'Veterinario', name: 'Veterinario', x: 320, y: 40, cols: [{ name: 'num_colegiado', pk: true }, { name: 'nombre' }, { name: 'especialidad' }] },
          { id: 'Consulta', name: 'Consulta', x: 320, y: 205, cols: [{ name: 'id_consulta', pk: true }, { name: 'fecha_hora' }, { name: 'diagnostico' }, { name: 'precio' }, { name: 'chip_mascota', fk: true }, { name: 'col_vet', fk: true }] },
          { id: 'Administra', name: 'Administra', x: 630, y: 220, cols: [{ name: 'id_consulta', pk: true, fk: true }, { name: 'cod_vacuna', pk: true, fk: true }, { name: 'dosis' }] },
          { id: 'Vacuna', name: 'Vacuna', x: 630, y: 50, cols: [{ name: 'cod_vacuna', pk: true }, { name: 'nombre_comercial' }, { name: 'laboratorio' }] }
        ],
        fks: [
          { fromTable: 'Mascota', fromCols: ['DNI_prop'], toTable: 'Propietario', toCols: ['DNI'], lane: 20 },
          { fromTable: 'Consulta', fromCols: ['chip_mascota'], toTable: 'Mascota', toCols: ['chip'] },
          { fromTable: 'Consulta', fromCols: ['col_vet'], toTable: 'Veterinario', toCols: ['num_colegiado'], lane: 24 },
          { fromTable: 'Administra', fromCols: ['id_consulta'], toTable: 'Consulta', toCols: ['id_consulta'] },
          { fromTable: 'Administra', fromCols: ['cod_vacuna'], toTable: 'Vacuna', toCols: ['cod_vacuna'], lane: 22 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 2: Red de Aerolíneas y Vuelos
    // ========================================================================
    {
      id: 'prac-2',
      numero: 2,
      titulo: 'Red de Aerolíneas y Vuelos',
      nivel: 'Intermedio',
      conceptos: ['Doble relación con Roles (Origen/Destino)', 'Entidad Débil Instancia_Vuelo', '1:N + N:M'],
      enunciado:
        'Se diseña la base de datos de una aerolínea:\n' +
        '• Los Aeropuertos se identifican por su código IATA (3 caracteres), nombre, ciudad y país.\n' +
        '• Un Vuelo (ruta regular) tiene un código único (ej. IB302), hora programada de salida, hora programada de llegada, un aeropuerto de origen y un aeropuerto de destino.\n' +
        '• Cada día en que opera un vuelo se genera una Instancia_Vuelo, diferenciada por la fecha de salida (por sí sola no basta sin el código de vuelo), con estado y puerta de embarque.\n' +
        '• Cada Instancia_Vuelo es operada por un único Avión (matrícula, modelo, capacidad).\n' +
        '• Los Pasajeros (pasaporte, nombre, email) reservan plazas en instancias de vuelo concretas indicando asiento y tarifa.',
      analisis: [
        'Vuelo tiene DOS relaciones 1:N distintas hacia Aeropuerto (Sale_De y Llega_A), ambas totales en Vuelo y flecha hacia Aeropuerto.',
        'Instancia_Vuelo es entidad débil de Vuelo con discriminante fecha_salida (rectángulo doble, rombo doble Tiene_Op, participación total hacia Vuelo).',
        'Opera es 1:N desde Avion hacia Instancia_Vuelo (flecha hacia Avion, total en Instancia_Vuelo).',
        'Reserva es N:M entre Pasajero e Instancia_Vuelo con atributos asiento y tarifa.'
      ],
      trampasExamen: [
        'Fusionar aeropuerto_origen y aeropuerto_destino en un único rombo N:M sin distinguir qué aeropuerto es origen y cuál es destino.',
        'Hacer Instancia_Vuelo entidad fuerte sin propagar cod_vuelo como parte de su clave primaria.'
      ],
      relacionalTexto: [
        { tabla: 'Aeropuerto', cols: '<span class="rel-pk">cod_IATA</span>, nombre, ciudad, pais', fk: '' },
        { tabla: 'Vuelo', cols: '<span class="rel-pk">cod_vuelo</span>, hora_salida, hora_llegada, IATA_origen, IATA_destino', fk: 'FK: ambos → Aeropuerto(cod_IATA) NOT NULL · CHECK (IATA_origen <> IATA_destino)' },
        { tabla: 'Avion', cols: '<span class="rel-pk">matricula</span>, modelo, capacidad', fk: '' },
        { tabla: 'Instancia_Vuelo', cols: '<span class="rel-pk">cod_vuelo</span>, <span class="rel-pk">fecha_salida</span>, estado, puerta, matricula_avion', fk: 'FK: cod_vuelo → Vuelo ON DELETE CASCADE · matricula_avion → Avion NOT NULL' },
        { tabla: 'Pasajero', cols: '<span class="rel-pk">pasaporte</span>, nombre, email', fk: '' },
        { tabla: 'Reserva', cols: '<span class="rel-pk">pasaporte</span>, <span class="rel-pk">cod_vuelo</span>, <span class="rel-pk">fecha_salida</span>, asiento, tarifa', fk: 'FK: pasaporte → Pasajero · (cod_vuelo, fecha_salida) → Instancia_Vuelo' }
      ],
      erSpec: {
        entities: [
          {
            id: 'aeropuerto', label: 'Aeropuerto', x: 165, y: 220,
            attributes: [
              { id: 'ap_id', label: 'cod_IATA', type: 'pk', x: 65, y: 125 },
              { id: 'ap_nm', label: 'nombre, ciudad, país', x: 75, y: 315, rx: 66 }
            ]
          },
          {
            id: 'vuelo', label: 'Vuelo', x: 510, y: 220,
            attributes: [
              { id: 'vl_cd', label: 'cod_vuelo', type: 'pk', x: 465, y: 105 },
              { id: 'vl_hr', label: 'h_salida, h_llegada', x: 590, y: 105, rx: 62 }
            ]
          },
          {
            id: 'instancia', label: 'Instancia_Vuelo', type: 'weak', x: 510, y: 465,
            attributes: [
              { id: 'in_fs', label: 'fecha_salida', type: 'partial', x: 345, y: 465 },
              { id: 'in_ep', label: 'estado, puerta', x: 510, y: 550 }
            ]
          },
          {
            id: 'avion', label: 'Avión', x: 865, y: 220,
            attributes: [
              { id: 'av_mt', label: 'matrícula', type: 'pk', x: 810, y: 110 },
              { id: 'av_mc', label: 'modelo, capacidad', x: 930, y: 115, rx: 60 }
            ]
          },
          {
            id: 'pasajero', label: 'Pasajero', x: 865, y: 465,
            attributes: [
              { id: 'ps_id', label: 'pasaporte', type: 'pk', x: 995, y: 420 },
              { id: 'ps_nm', label: 'nombre, email', x: 995, y: 505, rx: 52 }
            ]
          }
        ],
        relationships: [
          { id: 'sale', label: 'Origen', x: 335, y: 170 },
          { id: 'llega', label: 'Destino', x: 335, y: 270 },
          { id: 'tiene_op', label: 'Tiene_Op', type: 'identifying', x: 510, y: 340 },
          { id: 'opera', label: 'Opera', x: 700, y: 340 },
          {
            id: 'reserva', label: 'Reserva', x: 700, y: 465,
            attributes: [{ id: 'rs_at', label: 'asiento, tarifa', x: 700, y: 550 }]
          }
        ],
        links: [
          { from: 'vuelo', to: 'sale', participation: 'total' },
          { from: 'sale', to: 'aeropuerto', participation: 'partial', arrow: true },
          { from: 'vuelo', to: 'llega', participation: 'total' },
          { from: 'llega', to: 'aeropuerto', participation: 'partial', arrow: true },
          { from: 'instancia', to: 'tiene_op', participation: 'total' },
          { from: 'tiene_op', to: 'vuelo', participation: 'partial', arrow: true },
          { from: 'instancia', to: 'opera', participation: 'total' },
          { from: 'opera', to: 'avion', participation: 'partial', arrow: true },
          { from: 'instancia', to: 'reserva', participation: 'partial' },
          { from: 'reserva', to: 'pasajero', participation: 'partial' }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Aeropuerto', name: 'Aeropuerto', x: 30, y: 45, cols: [{ name: 'cod_IATA', pk: true }, { name: 'nombre' }, { name: 'ciudad' }, { name: 'pais' }] },
          { id: 'Vuelo', name: 'Vuelo', x: 275, y: 45, cols: [{ name: 'cod_vuelo', pk: true }, { name: 'hora_salida' }, { name: 'hora_llegada' }, { name: 'IATA_origen', fk: true }, { name: 'IATA_destino', fk: true }] },
          { id: 'Instancia_Vuelo', name: 'Instancia_Vuelo', x: 275, y: 245, cols: [{ name: 'cod_vuelo', pk: true, fk: true }, { name: 'fecha_salida', pk: true }, { name: 'estado' }, { name: 'puerta' }, { name: 'matricula_avion', fk: true }] },
          { id: 'Avion', name: 'Avion', x: 585, y: 45, cols: [{ name: 'matricula', pk: true }, { name: 'modelo' }, { name: 'capacidad' }] },
          { id: 'Reserva', name: 'Reserva', x: 585, y: 245, cols: [{ name: 'pasaporte', pk: true, fk: true }, { name: 'cod_vuelo', pk: true, fk: true }, { name: 'fecha_salida', pk: true, fk: true }, { name: 'asiento' }, { name: 'tarifa' }] },
          { id: 'Pasajero', name: 'Pasajero', x: 840, y: 245, cols: [{ name: 'pasaporte', pk: true }, { name: 'nombre' }, { name: 'email' }] }
        ],
        fks: [
          { fromTable: 'Vuelo', fromCols: ['IATA_origen', 'IATA_destino'], toTable: 'Aeropuerto', toCols: ['cod_IATA'] },
          { fromTable: 'Instancia_Vuelo', fromCols: ['cod_vuelo'], toTable: 'Vuelo', toCols: ['cod_vuelo'], lane: 22 },
          { fromTable: 'Instancia_Vuelo', fromCols: ['matricula_avion'], toTable: 'Avion', toCols: ['matricula'] },
          { fromTable: 'Reserva', fromCols: ['cod_vuelo', 'fecha_salida'], toTable: 'Instancia_Vuelo', toCols: ['cod_vuelo', 'fecha_salida'] },
          { fromTable: 'Reserva', fromCols: ['pasaporte'], toTable: 'Pasajero', toCols: ['pasaporte'] }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 3: Gestión Hospitalaria
    // ========================================================================
    {
      id: 'prac-3',
      numero: 3,
      titulo: 'Gestión Hospitalaria (Personal, Plantas e Ingresos)',
      nivel: 'Avanzado',
      conceptos: ['ES Disjunta Total', 'Recursiva Jefe_De', 'Entidad Débil Habitación', 'Histórico Ingreso'],
      enunciado:
        'Un hospital modela su funcionamiento interno:\n' +
        '• El Personal Sanitario (DNI, nombre, teléfono, salario) se clasifica obligatoriamente y de forma exclusiva en Médicos (nº colegiado, especialidad) o Enfermeros (turno).\n' +
        '• Todo médico puede supervisar a otros médicos (relación jerárquica de jefe de servicio).\n' +
        '• Las Plantas (num_planta, especialidad) contienen Habitaciones identificadas por su número dentro de la planta (ej. 301 en planta 3).\n' +
        '• Los Pacientes (NSS, nombre, fecha_nac) ingresan en habitaciones en una fecha_ingreso concreta (pudiendo ingresar en distintas fechas), anotando fecha_alta y el médico responsable del ingreso.',
      analisis: [
        'Personal_Sanitario tiene especialización ES disjunta y total hacia Medico y Enfermero (doble línea desde padre + arco).',
        'Supervisa es una relación recursiva 1:N sobre Medico con roles (jefe / subordinado) y flecha hacia jefe.',
        'Habitacion es entidad débil dependiente de Planta (discriminante num_hab).',
        'Ingreso se modela como relación ternaria o entidad fuerte/débil conectando Paciente, Habitacion y Medico responsable (con fecha_ingreso en su clave para permitir varios ingresos).'
      ],
      trampasExamen: [
        'Poner la relación recursiva Supervisa sobre Personal_Sanitario cuando el enunciado especifica que es entre médicos.',
        'No hacer Habitacion débil de Planta (num_hab es parcial respecto a num_planta).'
      ],
      relacionalTexto: [
        { tabla: 'Personal_Sanitario', cols: '<span class="rel-pk">DNI</span>, nombre, telefono, salario', fk: '' },
        { tabla: 'Medico', cols: '<span class="rel-pk">DNI</span>, num_colegiado, especialidad, DNI_jefe', fk: 'CK: num_colegiado UNIQUE · FK: DNI → Personal_Sanitario · DNI_jefe → Medico(DNI)' },
        { tabla: 'Enfermero', cols: '<span class="rel-pk">DNI</span>, turno', fk: 'FK: DNI → Personal_Sanitario' },
        { tabla: 'Planta', cols: '<span class="rel-pk">num_planta</span>, especialidad', fk: '' },
        { tabla: 'Habitacion', cols: '<span class="rel-pk">num_planta</span>, <span class="rel-pk">num_hab</span>, num_camas', fk: 'FK: num_planta → Planta ON DELETE CASCADE' },
        { tabla: 'Paciente', cols: '<span class="rel-pk">NSS</span>, nombre, fecha_nac', fk: '' },
        { tabla: 'Ingreso', cols: '<span class="rel-pk">NSS_paciente</span>, <span class="rel-pk">num_planta</span>, <span class="rel-pk">num_hab</span>, <span class="rel-pk">fecha_ingreso</span>, fecha_alta, DNI_medico', fk: 'FK → Paciente, Habitacion, Medico' }
      ],
      erSpec: {
        entities: [
          {
            id: 'personal', label: 'Personal_Sanitario', x: 250, y: 140,
            attributes: [
              { id: 'ps_dn', label: 'DNI', type: 'pk', x: 135, y: 55 },
              { id: 'ps_dt', label: 'nombre, tel, salario', x: 295, y: 50, rx: 64 }
            ]
          },
          {
            id: 'enfermero', label: 'Enfermero', x: 115, y: 365,
            attributes: [{ id: 'en_tr', label: 'turno', x: 55, y: 445 }]
          },
          {
            id: 'medico', label: 'Médico', x: 375, y: 365,
            attributes: [
              { id: 'md_nc', label: 'nº_coleg, espec.', x: 290, y: 455, rx: 58 }
            ]
          },
          {
            id: 'paciente', label: 'Paciente', x: 630, y: 150,
            attributes: [
              { id: 'pc_ns', label: 'NSS', type: 'pk', x: 560, y: 60 },
              { id: 'pc_nm', label: 'nombre, f_nac', x: 700, y: 60, rx: 54 }
            ]
          },
          {
            id: 'habitacion', label: 'Habitación', type: 'weak', x: 890, y: 365,
            attributes: [
              { id: 'hb_nm', label: 'num_hab', type: 'partial', x: 1010, y: 320 }
            ]
          },
          {
            id: 'planta', label: 'Planta', x: 890, y: 575,
            attributes: [
              { id: 'pl_np', label: 'num_planta', type: 'pk', x: 790, y: 650 },
              { id: 'pl_es', label: 'especialidad', x: 950, y: 650 }
            ]
          }
        ],
        relationships: [
          { id: 'supervisa', label: 'Supervisa', x: 375, y: 560 },
          {
            id: 'ingreso', label: 'Ingreso', x: 630, y: 365,
            attributes: [
              { id: 'ig_fi', label: 'fecha_ingreso', type: 'partial', x: 550, y: 270, rx: 52 },
              { id: 'ig_fa', label: 'fecha_alta', x: 720, y: 270 }
            ]
          },
          { id: 'contiene', label: 'Contiene', type: 'identifying', x: 890, y: 470 }
        ],
        isaHierarchies: [
          { id: 'isa_ps', parent: 'personal', children: ['enfermero', 'medico'], x: 250, y: 245, total: true, disjoint: true }
        ],
        links: [
          { from: 'medico', to: 'supervisa', waypoints: [[315, 495]], role: 'subordinado', roleDx: -30, roleDy: 0 },
          { from: 'supervisa', to: 'medico', waypoints: [[435, 495]], arrow: true, role: 'jefe', roleDx: 20, roleDy: 0 },
          { from: 'paciente', to: 'ingreso', participation: 'partial' },
          { from: 'medico', to: 'ingreso', participation: 'partial' },
          { from: 'habitacion', to: 'ingreso', participation: 'partial' },
          { from: 'habitacion', to: 'contiene', participation: 'total' },
          { from: 'contiene', to: 'planta', participation: 'partial', arrow: true }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Personal', name: 'Personal_Sanitario', x: 30, y: 40, cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'telefono' }, { name: 'salario' }] },
          { id: 'Enfermero', name: 'Enfermero', x: 30, y: 215, cols: [{ name: 'DNI', pk: true, fk: true }, { name: 'turno' }] },
          { id: 'Medico', name: 'Medico', x: 280, y: 170, cols: [{ name: 'DNI', pk: true, fk: true }, { name: 'num_colegiado' }, { name: 'especialidad' }, { name: 'DNI_jefe', fk: true }] },
          { id: 'Ingreso', name: 'Ingreso', x: 560, y: 120, cols: [{ name: 'NSS_paciente', pk: true, fk: true }, { name: 'num_planta', pk: true, fk: true }, { name: 'num_hab', pk: true, fk: true }, { name: 'fecha_ingreso', pk: true }, { name: 'fecha_alta' }, { name: 'DNI_medico', fk: true }] },
          { id: 'Paciente', name: 'Paciente', x: 560, y: 370, cols: [{ name: 'NSS', pk: true }, { name: 'nombre' }, { name: 'fecha_nac' }] },
          { id: 'Habitacion', name: 'Habitacion', x: 840, y: 140, cols: [{ name: 'num_planta', pk: true, fk: true }, { name: 'num_hab', pk: true }, { name: 'num_camas' }] },
          { id: 'Planta', name: 'Planta', x: 840, y: 340, cols: [{ name: 'num_planta', pk: true }, { name: 'especialidad' }] }
        ],
        fks: [
          { fromTable: 'Enfermero', fromCols: ['DNI'], toTable: 'Personal', toCols: ['DNI'], lane: 20 },
          { fromTable: 'Medico', fromCols: ['DNI'], toTable: 'Personal', toCols: ['DNI'] },
          { fromTable: 'Medico', fromCols: ['DNI_jefe'], toTable: 'Medico', toCols: ['DNI'], lane: 22 },
          { fromTable: 'Ingreso', fromCols: ['DNI_medico'], toTable: 'Medico', toCols: ['DNI'] },
          { fromTable: 'Ingreso', fromCols: ['NSS_paciente'], toTable: 'Paciente', toCols: ['NSS'], lane: 24 },
          { fromTable: 'Ingreso', fromCols: ['num_planta', 'num_hab'], toTable: 'Habitacion', toCols: ['num_planta', 'num_hab'] },
          { fromTable: 'Habitacion', fromCols: ['num_planta'], toTable: 'Planta', toCols: ['num_planta'], lane: 20 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 4: Plataforma Universitaria MOOC (MERE completo)
    // ========================================================================
    {
      id: 'prac-4',
      numero: 4,
      titulo: 'Plataforma Universitaria MOOC (Solapada, Inclusión y Exclusión)',
      nivel: 'Avanzado',
      conceptos: ['ES Solapada Parcial', 'Entidad Débil Módulo', '{Exclusión} Imparte–Matricula', '{Inclusión} Matricula→Evalua'],
      enunciado:
        'Una plataforma de cursos online (MOOC) almacena:\n' +
        '• Usuarios (id_usuario, email, nombre). Algunos usuarios son Estudiantes (nivel_estudios) y/o Instructores (bio, especialidad); un mismo usuario puede ser estudiante e instructor a la vez, o simplemente usuario invitado.\n' +
        '• Cursos (cod_curso, título, categoría). Cada curso se divide obligatoriamente en Módulos numerados (num_modulo dentro del curso, título, horas).\n' +
        '• Los Instructores imparten Cursos y los Estudiantes se matriculan en Cursos (fecha_matricula).\n' +
        '• Un usuario NO puede matricularse en un curso que él mismo imparte.\n' +
        '• Los Estudiantes pueden evaluar un Curso (puntuación 1–5, comentario) ÚNICAMENTE si están matriculados en él.',
      analisis: [
        'Usuario tiene especialización ES SOLAPADA y PARCIAL hacia Estudiante e Instructor (línea simple desde padre y sin arco de disjunta).',
        'Modulo es entidad débil de Curso con discriminante num_modulo (participación total en Curso también porque un curso tiene módulos).',
        'Entre Imparte y Matriculado existe restricción {Exclusión} (misma persona y mismo curso, pero sí puede impartir un curso y matricularse en otro distinto).',
        'De Matriculado hacia Evalua existe restricción {Inclusión} (ambos valores: mismo estudiante y mismo curso).'
      ],
      trampasExamen: [
        'Dibujar arco "disjunta" en la jerarquía de Usuario: el enunciado dice explícitamente que un mismo usuario puede ser estudiante e instructor a la vez.',
        'Olvidar la flecha direccional en {Inclusión} (va de Matriculado hacia Evalua).'
      ],
      relacionalTexto: [
        { tabla: 'Usuario', cols: '<span class="rel-pk">id_usuario</span>, email, nombre', fk: 'CK: email UNIQUE' },
        { tabla: 'Estudiante', cols: '<span class="rel-pk">id_usuario</span>, nivel_estudios', fk: 'FK: id_usuario → Usuario(id_usuario)' },
        { tabla: 'Instructor', cols: '<span class="rel-pk">id_usuario</span>, bio, especialidad', fk: 'FK: id_usuario → Usuario(id_usuario)' },
        { tabla: 'Curso', cols: '<span class="rel-pk">cod_curso</span>, titulo, categoria', fk: '' },
        { tabla: 'Modulo', cols: '<span class="rel-pk">cod_curso</span>, <span class="rel-pk">num_modulo</span>, titulo, horas', fk: 'FK: cod_curso → Curso ON DELETE CASCADE' },
        { tabla: 'Imparte', cols: '<span class="rel-pk">id_instructor</span>, <span class="rel-pk">cod_curso</span>', fk: 'FK: id_instructor → Instructor · cod_curso → Curso · {Exclusión} con Matriculado' },
        { tabla: 'Matriculado', cols: '<span class="rel-pk">id_estudiante</span>, <span class="rel-pk">cod_curso</span>, fecha_matricula', fk: 'FK: id_estudiante → Estudiante · cod_curso → Curso' },
        { tabla: 'Evalua', cols: '<span class="rel-pk">id_estudiante</span>, <span class="rel-pk">cod_curso</span>, puntuacion, comentario', fk: '{Inclusión} desde Matriculado · CHECK (puntuacion BETWEEN 1 AND 5)' }
      ],
      erSpec: {
        entities: [
          {
            id: 'usuario', label: 'Usuario', x: 165, y: 290,
            attributes: [
              { id: 'us_id', label: 'id_usuario', type: 'pk', x: 65, y: 210 },
              { id: 'us_em', label: 'email, nombre', x: 65, y: 365, rx: 52 }
            ]
          },
          {
            id: 'instructor', label: 'Instructor', x: 405, y: 120,
            attributes: [{ id: 'in_bi', label: 'bio, especialidad', x: 405, y: 40, rx: 58 }]
          },
          {
            id: 'estudiante', label: 'Estudiante', x: 405, y: 460,
            attributes: [{ id: 'es_nv', label: 'nivel_estudios', x: 405, y: 545, rx: 54 }]
          },
          {
            id: 'curso', label: 'Curso', x: 830, y: 290,
            attributes: [
              { id: 'cu_cd', label: 'cod_curso', type: 'pk', x: 960, y: 230 },
              { id: 'cu_tc', label: 'título, categoría', x: 965, y: 320, rx: 56 }
            ]
          },
          {
            id: 'modulo', label: 'Módulo', type: 'weak', x: 830, y: 530,
            attributes: [
              { id: 'md_nm', label: 'num_módulo', type: 'partial', x: 965, y: 495 },
              { id: 'md_th', label: 'título, horas', x: 965, y: 565 }
            ]
          }
        ],
        relationships: [
          { id: 'imparte', label: 'Imparte', x: 625, y: 120 },
          {
            id: 'matricula', label: 'Matriculado', x: 625, y: 340,
            attributes: [{ id: 'mt_fc', label: 'fecha_matríc.', x: 525, y: 285 }]
          },
          {
            id: 'evalua', label: 'Evalúa', x: 625, y: 480,
            attributes: [{ id: 'ev_pt', label: 'punt(1-5), coment.', x: 545, y: 565, rx: 64 }]
          },
          { id: 'tiene_mod', label: 'Contiene', type: 'identifying', x: 830, y: 410 }
        ],
        isaHierarchies: [
          { id: 'isa_us', parent: 'usuario', children: ['instructor', 'estudiante'], x: 285, y: 290, total: false, disjoint: false }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'imparte', to: 'matricula', label: '{Exclusión}', labelDx: 66, labelDy: -16 },
          { type: 'inclusion', from: 'matricula', to: 'evalua', label: '{Inclusión}', labelDx: 66, labelDy: 0 }
        ],
        links: [
          { from: 'instructor', to: 'imparte', participation: 'partial' },
          { from: 'imparte', to: 'curso', participation: 'total' },
          { from: 'estudiante', to: 'matricula', participation: 'partial' },
          { from: 'matricula', to: 'curso', participation: 'partial' },
          { from: 'estudiante', to: 'evalua', participation: 'partial' },
          { from: 'evalua', to: 'curso', participation: 'partial' },
          { from: 'modulo', to: 'tiene_mod', participation: 'total' },
          { from: 'tiene_mod', to: 'curso', participation: 'total', arrow: true }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Usuario', name: 'Usuario', x: 30, y: 165, cols: [{ name: 'id_usuario', pk: true }, { name: 'email' }, { name: 'nombre' }] },
          { id: 'Instructor', name: 'Instructor', x: 260, y: 45, cols: [{ name: 'id_usuario', pk: true, fk: true }, { name: 'bio' }, { name: 'especialidad' }] },
          { id: 'Estudiante', name: 'Estudiante', x: 260, y: 295, cols: [{ name: 'id_usuario', pk: true, fk: true }, { name: 'nivel_estudios' }] },
          { id: 'Imparte', name: 'Imparte', x: 510, y: 40, cols: [{ name: 'id_instructor', pk: true, fk: true }, { name: 'cod_curso', pk: true, fk: true }] },
          { id: 'Matriculado', name: 'Matriculado', x: 510, y: 185, cols: [{ name: 'id_estudiante', pk: true, fk: true }, { name: 'cod_curso', pk: true, fk: true }, { name: 'fecha_matricula' }] },
          { id: 'Evalua', name: 'Evalua', x: 510, y: 345, cols: [{ name: 'id_estudiante', pk: true, fk: true }, { name: 'cod_curso', pk: true, fk: true }, { name: 'puntuacion' }, { name: 'comentario' }] },
          { id: 'Curso', name: 'Curso', x: 785, y: 80, cols: [{ name: 'cod_curso', pk: true }, { name: 'titulo' }, { name: 'categoria' }] },
          { id: 'Modulo', name: 'Modulo', x: 785, y: 280, cols: [{ name: 'cod_curso', pk: true, fk: true }, { name: 'num_modulo', pk: true }, { name: 'titulo' }, { name: 'horas' }] }
        ],
        fks: [
          { fromTable: 'Instructor', fromCols: ['id_usuario'], toTable: 'Usuario', toCols: ['id_usuario'] },
          { fromTable: 'Estudiante', fromCols: ['id_usuario'], toTable: 'Usuario', toCols: ['id_usuario'] },
          { fromTable: 'Imparte', fromCols: ['id_instructor'], toTable: 'Instructor', toCols: ['id_usuario'] },
          { fromTable: 'Imparte', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'] },
          { fromTable: 'Matriculado', fromCols: ['id_estudiante'], toTable: 'Estudiante', toCols: ['id_usuario'] },
          { fromTable: 'Matriculado', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], dx: -15 },
          { fromTable: 'Evalua', fromCols: ['id_estudiante'], toTable: 'Estudiante', toCols: ['id_usuario'] },
          { fromTable: 'Evalua', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], dx: 15 },
          { fromTable: 'Modulo', fromCols: ['cod_curso'], toTable: 'Curso', toCols: ['cod_curso'], lane: 22 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 5: Agencia de Viajes y Paquetes (Agregación MERE)
    // ========================================================================
    {
      id: 'prac-5',
      numero: 5,
      titulo: 'Agencia de Viajes y Paquetes Turísticos (Agregación)',
      nivel: 'Avanzado',
      conceptos: ['Agregación MERE', 'Evitar cuaternaria redundante', 'Paquetes y Reservas'],
      enunciado:
        'Una agencia mayorista organiza paquetes turísticos:\n' +
        '• Ciudades (cod_ciudad, nombre, país) y Hoteles (id_hotel, nombre, estrellas). Un hotel se ubica en una única ciudad (1:N).\n' +
        '• Un Paquete turístico (cod_paquete, título, precio_base) incluye estancias en Hoteles concretos situados en Ciudades concretas durante un número de noches.\n' +
        '• Además, para cada combinación Paquete–Hotel–Ciudad (Estancia), se pueden contratar varias Excursiones opcionales (cod_excursion, descripción, precio_extra).\n' +
        '• Los Clientes (DNI, nombre, teléfono) reservan Paquetes indicando fecha_salida y número de viajeros.',
      analisis: [
        'Usamos una AGREGACIÓN llamada "Estancia" que engloba a Paquete, Hotel (y su relación Aloja_En) mediante la relación Incluye(num_noches), y conectamos esa agregación N:M con Excursion mediante Ofrece.',
        'Así evitamos crear una relación cuaternaria o redundante al asociar excursiones opcionales a una estancia concreta dentro de un paquete.',
        'En el Modelo Relacional (S06 Diap. 28), la agregación no crea tabla propia: se usa directamente la tabla generada por la relación definidora Incluye(cod_paquete, id_hotel, num_noches) y Ofrece referencia a su PK compuesta.'
      ],
      trampasExamen: [
        'Crear una tabla adicional llamada "Estancia" además de la relación definidora en el Modelo Relacional (S06 Diap. 28 especifica: "no se crea ninguna relación para la agregación").',
        'Intentar unir el rombo Ofrece directamente con el rombo Incluye sin rodear la relación con el bloque de agregación.'
      ],
      relacionalTexto: [
        { tabla: 'Ciudad', cols: '<span class="rel-pk">cod_ciudad</span>, nombre, pais', fk: '' },
        { tabla: 'Hotel', cols: '<span class="rel-pk">id_hotel</span>, nombre, estrellas, cod_ciudad', fk: 'FK: cod_ciudad → Ciudad(cod_ciudad) NOT NULL' },
        { tabla: 'Paquete', cols: '<span class="rel-pk">cod_paquete</span>, titulo, precio_base', fk: '' },
        { tabla: 'Incluye_Estancia', cols: '<span class="rel-pk">cod_paquete</span>, <span class="rel-pk">id_hotel</span>, num_noches', fk: 'FK: cod_paquete → Paquete · id_hotel → Hotel (representa la agregación Estancia)' },
        { tabla: 'Excursion', cols: '<span class="rel-pk">cod_excursion</span>, descripcion, precio_extra', fk: '' },
        { tabla: 'Ofrece_Excursion', cols: '<span class="rel-pk">cod_paquete</span>, <span class="rel-pk">id_hotel</span>, <span class="rel-pk">cod_excursion</span>', fk: 'FK: (cod_paquete, id_hotel) → Incluye_Estancia · cod_excursion → Excursion' },
        { tabla: 'Cliente', cols: '<span class="rel-pk">DNI</span>, nombre, telefono', fk: '' },
        { tabla: 'Reserva', cols: '<span class="rel-pk">DNI</span>, <span class="rel-pk">cod_paquete</span>, <span class="rel-pk">fecha_salida</span>, num_viajeros', fk: 'FK: DNI → Cliente · cod_paquete → Paquete' }
      ],
      erSpec: {
        aggregations: [
          { id: 'agg_estancia', label: 'Estancia (Agregación)', x: 295, y: 120, w: 480, h: 255 }
        ],
        entities: [
          {
            id: 'cliente', label: 'Cliente', x: 115, y: 500,
            attributes: [
              { id: 'cl_dn', label: 'DNI', type: 'pk', x: 55, y: 580 },
              { id: 'cl_nt', label: 'nombre, teléfono', x: 185, y: 585, rx: 56 }
            ]
          },
          {
            id: 'paquete', label: 'Paquete', x: 385, y: 245,
            attributes: [
              { id: 'pq_cd', label: 'cod_paquete', type: 'pk', x: 200, y: 185 },
              { id: 'pq_tp', label: 'título, precio_base', x: 195, y: 280, rx: 60 }
            ]
          },
          {
            id: 'hotel', label: 'Hotel', x: 690, y: 245,
            attributes: [
              { id: 'ht_id', label: 'id_hotel', type: 'pk', x: 865, y: 185 },
              { id: 'ht_ne', label: 'nombre, estrellas', x: 875, y: 270, rx: 58 }
            ]
          },
          {
            id: 'ciudad', label: 'Ciudad', x: 965, y: 455,
            attributes: [
              { id: 'cd_id', label: 'cod_ciudad', type: 'pk', x: 1030, y: 540 },
              { id: 'cd_np', label: 'nombre, país', x: 900, y: 550 }
            ]
          },
          {
            id: 'excursion', label: 'Excursión', x: 535, y: 545,
            attributes: [
              { id: 'ex_cd', label: 'cod_excursión', type: 'pk', x: 440, y: 630, rx: 52 },
              { id: 'ex_dp', label: 'descrip., precio', x: 635, y: 630, rx: 54 }
            ]
          }
        ],
        relationships: [
          {
            id: 'incluye', label: 'Incluye', x: 535, y: 245,
            attributes: [{ id: 'in_nc', label: 'num_noches', x: 535, y: 165 }]
          },
          { id: 'reserva', label: 'Reserva', x: 385, y: 500, attributes: [{ id: 'rs_fv', label: 'f_salida, viajeros', x: 385, y: 590, rx: 58 }] },
          { id: 'ubica', label: 'Ubica_En', x: 965, y: 345 },
          { id: 'ofrece', label: 'Ofrece', x: 535, y: 435 }
        ],
        links: [
          { from: 'paquete', to: 'incluye', participation: 'total' },
          { from: 'incluye', to: 'hotel', participation: 'partial' },
          { from: 'cliente', to: 'reserva', participation: 'partial' },
          { from: 'reserva', to: 'paquete', participation: 'partial' },
          { from: 'hotel', to: 'ubica', participation: 'total' },
          { from: 'ubica', to: 'ciudad', participation: 'partial', arrow: true },
          { from: 'agg_estancia', to: 'ofrece', participation: 'partial' },
          { from: 'ofrece', to: 'excursion', participation: 'partial' }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Cliente', name: 'Cliente', x: 30, y: 50, cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'telefono' }] },
          { id: 'Reserva', name: 'Reserva', x: 30, y: 225, cols: [{ name: 'DNI', pk: true, fk: true }, { name: 'cod_paquete', pk: true, fk: true }, { name: 'fecha_salida', pk: true }, { name: 'num_viajeros' }] },
          { id: 'Paquete', name: 'Paquete', x: 295, y: 50, cols: [{ name: 'cod_paquete', pk: true }, { name: 'titulo' }, { name: 'precio_base' }] },
          { id: 'Incluye_Estancia', name: 'Incluye_Estancia', x: 295, y: 225, cols: [{ name: 'cod_paquete', pk: true, fk: true }, { name: 'id_hotel', pk: true, fk: true }, { name: 'num_noches' }] },
          { id: 'Ofrece', name: 'Ofrece_Excursion', x: 295, y: 390, cols: [{ name: 'cod_paquete', pk: true, fk: true }, { name: 'id_hotel', pk: true, fk: true }, { name: 'cod_excursion', pk: true, fk: true }] },
          { id: 'Excursion', name: 'Excursion', x: 590, y: 390, cols: [{ name: 'cod_excursion', pk: true }, { name: 'descripcion' }, { name: 'precio_extra' }] },
          { id: 'Hotel', name: 'Hotel', x: 590, y: 120, cols: [{ name: 'id_hotel', pk: true }, { name: 'nombre' }, { name: 'estrellas' }, { name: 'cod_ciudad', fk: true }] },
          { id: 'Ciudad', name: 'Ciudad', x: 840, y: 120, cols: [{ name: 'cod_ciudad', pk: true }, { name: 'nombre' }, { name: 'pais' }] }
        ],
        fks: [
          { fromTable: 'Reserva', fromCols: ['DNI'], toTable: 'Cliente', toCols: ['DNI'], lane: 20 },
          { fromTable: 'Reserva', fromCols: ['cod_paquete'], toTable: 'Paquete', toCols: ['cod_paquete'] },
          { fromTable: 'Incluye_Estancia', fromCols: ['cod_paquete'], toTable: 'Paquete', toCols: ['cod_paquete'], lane: 24 },
          { fromTable: 'Incluye_Estancia', fromCols: ['id_hotel'], toTable: 'Hotel', toCols: ['id_hotel'] },
          { fromTable: 'Ofrece', fromCols: ['cod_paquete', 'id_hotel'], toTable: 'Incluye_Estancia', toCols: ['cod_paquete', 'id_hotel'], lane: 20 },
          { fromTable: 'Ofrece', fromCols: ['cod_excursion'], toTable: 'Excursion', toCols: ['cod_excursion'] },
          { fromTable: 'Hotel', fromCols: ['cod_ciudad'], toTable: 'Ciudad', toCols: ['cod_ciudad'] }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 6: Editorial de Revistas Científicas
    // ========================================================================
    {
      id: 'prac-6',
      numero: 6,
      titulo: 'Editorial de Revistas Científicas',
      nivel: 'Avanzado',
      conceptos: ['Atributo Multivaluado', 'Entidad Débil Número', 'ES Disjunta Total', '{Exclusión} Autor–Revisor'],
      enunciado:
        'Una editorial científica gestiona sus revistas:\n' +
        '• Revistas (ISSN, título, periodicidad). Cada revista publica Números identificados por (num_volumen, num_ejemplar) dentro de cada ISSN, con fecha de publicación.\n' +
        '• En cada Número se publican Artículos (DOI, título, páginas, y un conjunto multivaluado de palabras clave).\n' +
        '• Todo artículo pertenece obligatoriamente a un único tipo: Artículo Original (datos_experimentales) o Artículo de Revisión (num_referencias_analizadas).\n' +
        '• Los Investigadores (ORCID, nombre, afiliación) pueden ser Autores de artículos (indicando orden_firma) y también Revisores pares de artículos (fecha_revision, recomendacion). Un investigador nunca puede revisar un artículo del que es autor.',
      analisis: [
        'Numero_Revista es entidad débil de Revista con discriminante compuesto (volumen, ejemplar).',
        'palabras_clave es un atributo multivaluado en Articulo (doble elipse) → genera una tabla propia en el Modelo Relacional.',
        'Articulo tiene jerarquía ES disjunta total hacia Original y Revision.',
        'Entre Autor_De y Revisa_Par existe restricción {Exclusión} sobre el par (Investigador, Articulo).'
      ],
      trampasExamen: [
        'Olvidar convertir el atributo multivaluado palabras_clave en una tabla separada (DOI, palabra_clave) al pasar al Modelo Relacional.',
        'No indicar el discriminante compuesto en la entidad débil Numero_Revista.'
      ],
      relacionalTexto: [
        { tabla: 'Revista', cols: '<span class="rel-pk">ISSN</span>, titulo, periodicidad', fk: '' },
        { tabla: 'Numero_Revista', cols: '<span class="rel-pk">ISSN</span>, <span class="rel-pk">volumen</span>, <span class="rel-pk">ejemplar</span>, fecha_pub', fk: 'FK: ISSN → Revista(ISSN) ON DELETE CASCADE' },
        { tabla: 'Articulo', cols: '<span class="rel-pk">DOI</span>, titulo, paginas, ISSN, volumen, ejemplar', fk: 'FK: (ISSN, volumen, ejemplar) → Numero_Revista NOT NULL' },
        { tabla: 'Palabras_Clave_Art', cols: '<span class="rel-pk">DOI</span>, <span class="rel-pk">palabra_clave</span>', fk: 'FK: DOI → Articulo(DOI) ON DELETE CASCADE' },
        { tabla: 'Art_Original', cols: '<span class="rel-pk">DOI</span>, datos_experimentales', fk: 'FK: DOI → Articulo(DOI)' },
        { tabla: 'Art_Revision', cols: '<span class="rel-pk">DOI</span>, num_referencias', fk: 'FK: DOI → Articulo(DOI)' },
        { tabla: 'Investigador', cols: '<span class="rel-pk">ORCID</span>, nombre, afiliacion', fk: '' },
        { tabla: 'Autor_De', cols: '<span class="rel-pk">ORCID</span>, <span class="rel-pk">DOI</span>, orden_firma', fk: 'FK → Investigador, Articulo' },
        { tabla: 'Revisa_Par', cols: '<span class="rel-pk">ORCID</span>, <span class="rel-pk">DOI</span>, fecha_revision, recomendacion', fk: 'FK → Investigador, Articulo · {Exclusión} con Autor_De' }
      ],
      erSpec: {
        entities: [
          {
            id: 'revista', label: 'Revista', x: 145, y: 150,
            attributes: [
              { id: 'rv_is', label: 'ISSN', type: 'pk', x: 65, y: 65 },
              { id: 'rv_tp', label: 'título, periodicidad', x: 205, y: 60, rx: 62 }
            ]
          },
          {
            id: 'numero', label: 'Número_Revista', type: 'weak', x: 145, y: 400,
            attributes: [
              { id: 'nm_ve', label: 'volumen, ejemplar', type: 'partial', x: 100, y: 500, rx: 58 },
              { id: 'nm_fc', label: 'fecha_pub', x: 225, y: 500 }
            ]
          },
          {
            id: 'articulo', label: 'Artículo', x: 525, y: 400,
            attributes: [
              { id: 'ar_do', label: 'DOI', type: 'pk', x: 430, y: 295 },
              { id: 'ar_tp', label: 'título, páginas', x: 545, y: 285, rx: 52 },
              { id: 'ar_kw', label: 'palabras_clave', type: 'multivalued', x: 645, y: 315, rx: 56 }
            ]
          },
          {
            id: 'original', label: 'Art_Original', x: 410, y: 625,
            attributes: [{ id: 'or_dt', label: 'datos_exp.', x: 410, y: 700 }]
          },
          {
            id: 'revision', label: 'Art_Revisión', x: 640, y: 625,
            attributes: [{ id: 'rs_nr', label: 'num_ref.', x: 640, y: 700 }]
          },
          {
            id: 'investigador', label: 'Investigador', x: 940, y: 400,
            attributes: [
              { id: 'iv_or', label: 'ORCID', type: 'pk', x: 1045, y: 325 },
              { id: 'iv_na', label: 'nombre, afiliación', x: 1045, y: 465, rx: 58 }
            ]
          }
        ],
        relationships: [
          { id: 'edita', label: 'Edita', type: 'identifying', x: 145, y: 275 },
          { id: 'publica', label: 'Publica', x: 335, y: 400 },
          { id: 'autor', label: 'Autor_De', x: 745, y: 265, attributes: [{ id: 'au_or', label: 'orden_firma', x: 745, y: 175 }] },
          { id: 'revisa', label: 'Revisa_Par', x: 745, y: 455, attributes: [{ id: 'rv_at', label: 'fecha, recom.', x: 745, y: 545 }] }
        ],
        isaHierarchies: [
          { id: 'isa_ar', parent: 'articulo', children: ['original', 'revision'], x: 525, y: 515, total: true, disjoint: true }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'autor', to: 'revisa', label: '{Exclusión}', labelDx: 0, labelDy: 0 }
        ],
        links: [
          { from: 'numero', to: 'edita', participation: 'total' },
          { from: 'edita', to: 'revista', participation: 'partial', arrow: true },
          { from: 'articulo', to: 'publica', participation: 'total' },
          { from: 'publica', to: 'numero', participation: 'total', arrow: true },
          { from: 'articulo', to: 'autor', participation: 'total' },
          { from: 'autor', to: 'investigador', participation: 'partial' },
          { from: 'articulo', to: 'revisa', participation: 'partial' },
          { from: 'revisa', to: 'investigador', participation: 'partial' }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Revista', name: 'Revista', x: 30, y: 40, cols: [{ name: 'ISSN', pk: true }, { name: 'titulo' }, { name: 'periodicidad' }] },
          { id: 'Numero', name: 'Numero_Revista', x: 30, y: 205, cols: [{ name: 'ISSN', pk: true, fk: true }, { name: 'volumen', pk: true }, { name: 'ejemplar', pk: true }, { name: 'fecha_pub' }] },
          { id: 'Articulo', name: 'Articulo', x: 290, y: 140, cols: [{ name: 'DOI', pk: true }, { name: 'titulo' }, { name: 'paginas' }, { name: 'ISSN', fk: true }, { name: 'volumen', fk: true }, { name: 'ejemplar', fk: true }] },
          { id: 'Palabras', name: 'Palabras_Clave_Art', x: 290, y: 375, cols: [{ name: 'DOI', pk: true, fk: true }, { name: 'palabra_clave', pk: true }] },
          { id: 'Art_Original', name: 'Art_Original', x: 565, y: 375, cols: [{ name: 'DOI', pk: true, fk: true }, { name: 'datos_experimentales' }] },
          { id: 'Art_Revision', name: 'Art_Revision', x: 800, y: 375, cols: [{ name: 'DOI', pk: true, fk: true }, { name: 'num_referencias' }] },
          { id: 'Autor_De', name: 'Autor_De', x: 565, y: 40, cols: [{ name: 'ORCID', pk: true, fk: true }, { name: 'DOI', pk: true, fk: true }, { name: 'orden_firma' }] },
          { id: 'Revisa_Par', name: 'Revisa_Par', x: 565, y: 195, cols: [{ name: 'ORCID', pk: true, fk: true }, { name: 'DOI', pk: true, fk: true }, { name: 'fecha_revision' }, { name: 'recomendacion' }] },
          { id: 'Investigador', name: 'Investigador', x: 825, y: 110, cols: [{ name: 'ORCID', pk: true }, { name: 'nombre' }, { name: 'afiliacion' }] }
        ],
        fks: [
          { fromTable: 'Numero', fromCols: ['ISSN'], toTable: 'Revista', toCols: ['ISSN'], lane: 20 },
          { fromTable: 'Articulo', fromCols: ['ISSN', 'volumen', 'ejemplar'], toTable: 'Numero', toCols: ['ISSN', 'volumen', 'ejemplar'] },
          { fromTable: 'Palabras', fromCols: ['DOI'], toTable: 'Articulo', toCols: ['DOI'], lane: 20 },
          { fromTable: 'Art_Original', fromCols: ['DOI'], toTable: 'Articulo', toCols: ['DOI'] },
          { fromTable: 'Art_Revision', fromCols: ['DOI'], toTable: 'Articulo', toCols: ['DOI'], lane: 24 },
          { fromTable: 'Autor_De', fromCols: ['DOI'], toTable: 'Articulo', toCols: ['DOI'] },
          { fromTable: 'Autor_De', fromCols: ['ORCID'], toTable: 'Investigador', toCols: ['ORCID'] },
          { fromTable: 'Revisa_Par', fromCols: ['DOI'], toTable: 'Articulo', toCols: ['DOI'], dx: -15 },
          { fromTable: 'Revisa_Par', fromCols: ['ORCID'], toTable: 'Investigador', toCols: ['ORCID'] }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 7: Logística y Paquetería
    // ========================================================================
    {
      id: 'prac-7',
      numero: 7,
      titulo: 'Empresa de Logística y Paquetería',
      nivel: 'Intermedio',
      conceptos: ['ES Disjunta Total + Discriminador', 'Atributo Compuesto', 'Entidad Débil Bulto'],
      enunciado:
        'Una empresa de mensajería registra:\n' +
        '• Vehículos (matrícula, tara, tipo_vehiculo). Todo vehículo es necesariamente o Furgoneta (volumen_carga) o Camión (ejes, tacógrafo), determinado por el atributo discriminador tipo_vehiculo.\n' +
        '• Conductores (DNI, nombre, carnet). Cada conductor tiene asignado un vehículo en exclusiva (1:1 total en ambos).\n' +
        '• Envíos (cod_envio, fecha_creacion, y dirección de entrega compuesta por calle, ciudad y código postal). Cada envío lo transporta un único vehículo.\n' +
        '• Cada envío consta de al menos un Bulto, identificado por su num_bulto dentro del envío, con peso y fragilidad.',
      analisis: [
        'Vehiculo presenta especialización ES disjunta y total definida por condición, dibujando el atributo discriminador "tipo_vehiculo" junto al triángulo ES (S03 Diap. 10).',
        'Conduce es 1:1 con participación total (flechas hacia ambos lados y doble línea), por lo que en el Modelo Relacional puede incorporarse matricula en Conductor o DNI_conductor en Vehiculo.',
        'direccion_entrega es un atributo compuesto de Envio (calle, ciudad, cp) que se aplana en tres columnas simples en el Modelo Relacional.',
        'Bulto es entidad débil de Envio con discriminante num_bulto.'
      ],
      trampasExamen: [
        'Crear una columna "direccion_entrega" además de calle, ciudad y cp en la tabla Envio (S06 Diap. 13: "no hay columna para el atributo compuesto").',
        'Olvidar dibujar el atributo discriminador al lado del triángulo ES cuando la especialización está definida por condición.'
      ],
      relacionalTexto: [
        { tabla: 'Conductor', cols: '<span class="rel-pk">DNI</span>, nombre, carnet', fk: '' },
        { tabla: 'Vehiculo', cols: '<span class="rel-pk">matricula</span>, tara, tipo_vehiculo, DNI_conductor', fk: 'CK: DNI_conductor UNIQUE NOT NULL · FK: DNI_conductor → Conductor(DNI) · CHECK (tipo_vehiculo IN (\'Furgoneta\',\'Camion\'))' },
        { tabla: 'Furgoneta', cols: '<span class="rel-pk">matricula</span>, volumen_carga', fk: 'FK: matricula → Vehiculo(matricula)' },
        { tabla: 'Camion', cols: '<span class="rel-pk">matricula</span>, num_ejes, tacografo', fk: 'FK: matricula → Vehiculo(matricula)' },
        { tabla: 'Envio', cols: '<span class="rel-pk">cod_envio</span>, fecha_creacion, calle, ciudad, cp, matricula_veh', fk: 'FK: matricula_veh → Vehiculo(matricula) NOT NULL' },
        { tabla: 'Bulto', cols: '<span class="rel-pk">cod_envio</span>, <span class="rel-pk">num_bulto</span>, peso, fragil', fk: 'FK: cod_envio → Envio(cod_envio) ON DELETE CASCADE' }
      ],
      erSpec: {
        entities: [
          {
            id: 'conductor', label: 'Conductor', x: 155, y: 185,
            attributes: [
              { id: 'cd_dn', label: 'DNI', type: 'pk', x: 65, y: 95 },
              { id: 'cd_nc', label: 'nombre, carnet', x: 195, y: 85 }
            ]
          },
          {
            id: 'vehiculo', label: 'Vehículo', x: 525, y: 185,
            attributes: [
              { id: 'vh_mt', label: 'matrícula', type: 'pk', x: 470, y: 80 },
              { id: 'vh_tr', label: 'tara', x: 595, y: 85 }
            ]
          },
          {
            id: 'furgoneta', label: 'Furgoneta', x: 405, y: 465,
            attributes: [{ id: 'fg_vl', label: 'volumen_carga', x: 405, y: 550, rx: 56 }]
          },
          {
            id: 'camion', label: 'Camión', x: 645, y: 465,
            attributes: [{ id: 'cm_et', label: 'ejes, tacógrafo', x: 645, y: 550, rx: 56 }]
          },
          {
            id: 'envio', label: 'Envío', x: 895, y: 185,
            attributes: [
              { id: 'ev_cd', label: 'cod_envio', type: 'pk', x: 855, y: 75 },
              { id: 'ev_fc', label: 'fecha_creac.', x: 965, y: 75 },
              {
                id: 'ev_dr', label: 'dirección', type: 'composite', x: 1035, y: 185,
                children: [
                  { id: 'ev_c1', label: 'calle', x: 1125, y: 130 },
                  { id: 'ev_c2', label: 'ciudad', x: 1135, y: 185 },
                  { id: 'ev_c3', label: 'cp', x: 1120, y: 240 }
                ]
              }
            ]
          },
          {
            id: 'bulto', label: 'Bulto', type: 'weak', x: 895, y: 465,
            attributes: [
              { id: 'bl_nm', label: 'num_bulto', type: 'partial', x: 825, y: 555 },
              { id: 'bl_pf', label: 'peso, frágil', x: 965, y: 555 }
            ]
          }
        ],
        relationships: [
          { id: 'conduce', label: 'Conduce', x: 340, y: 185 },
          { id: 'transporta', label: 'Transporta', x: 710, y: 185 },
          { id: 'contiene', label: 'Contiene', type: 'identifying', x: 895, y: 325 }
        ],
        isaHierarchies: [
          { id: 'isa_vh', parent: 'vehiculo', children: ['furgoneta', 'camion'], x: 525, y: 325, total: true, disjoint: true, discriminator: 'tipo_vehiculo' }
        ],
        links: [
          { from: 'conduce', to: 'conductor', participation: 'total', arrow: true },
          { from: 'conduce', to: 'vehiculo', participation: 'total', arrow: true },
          { from: 'envio', to: 'transporta', participation: 'total' },
          { from: 'transporta', to: 'vehiculo', participation: 'partial', arrow: true },
          { from: 'bulto', to: 'contiene', participation: 'total' },
          { from: 'contiene', to: 'envio', participation: 'total', arrow: true }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Conductor', name: 'Conductor', x: 30, y: 50, cols: [{ name: 'DNI', pk: true }, { name: 'nombre' }, { name: 'carnet' }] },
          { id: 'Vehiculo', name: 'Vehiculo', x: 265, y: 50, cols: [{ name: 'matricula', pk: true }, { name: 'tara' }, { name: 'tipo_vehiculo' }, { name: 'DNI_conductor', fk: true }] },
          { id: 'Furgoneta', name: 'Furgoneta', x: 205, y: 270, cols: [{ name: 'matricula', pk: true, fk: true }, { name: 'volumen_carga' }] },
          { id: 'Camion', name: 'Camion', x: 425, y: 270, cols: [{ name: 'matricula', pk: true, fk: true }, { name: 'num_ejes' }, { name: 'tacografo' }] },
          { id: 'Envio', name: 'Envio', x: 640, y: 50, cols: [{ name: 'cod_envio', pk: true }, { name: 'fecha_creacion' }, { name: 'calle' }, { name: 'ciudad' }, { name: 'cp' }, { name: 'matricula_veh', fk: true }] },
          { id: 'Bulto', name: 'Bulto', x: 640, y: 280, cols: [{ name: 'cod_envio', pk: true, fk: true }, { name: 'num_bulto', pk: true }, { name: 'peso' }, { name: 'fragil' }] }
        ],
        fks: [
          { fromTable: 'Vehiculo', fromCols: ['DNI_conductor'], toTable: 'Conductor', toCols: ['DNI'] },
          { fromTable: 'Furgoneta', fromCols: ['matricula'], toTable: 'Vehiculo', toCols: ['matricula'], lane: 20 },
          { fromTable: 'Camion', fromCols: ['matricula'], toTable: 'Vehiculo', toCols: ['matricula'], lane: 34 },
          { fromTable: 'Envio', fromCols: ['matricula_veh'], toTable: 'Vehiculo', toCols: ['matricula'] },
          { fromTable: 'Bulto', fromCols: ['cod_envio'], toTable: 'Envio', toCols: ['cod_envio'], lane: 20 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 8: Subastas Online
    // ========================================================================
    {
      id: 'prac-8',
      numero: 8,
      titulo: 'Plataforma de Subastas Online',
      nivel: 'Avanzado',
      conceptos: ['Recursiva 1:N Subcategoría', 'Entidad Débil Puja', '{Exclusión} Vendedor–Pujador'],
      enunciado:
        'Un portal de subastas gestiona:\n' +
        '• Usuarios (id_usuario, alias, email, reputación). Un usuario puede publicar Subastas (vendedor) y pujar en Subastas de otros.\n' +
        '• Categorías (cod_cat, nombre). Una categoría puede tener una categoría padre (jerarquía recursiva).\n' +
        '• Subastas (id_subasta, título, precio_salida, fecha_cierre). Toda subasta pertenece a una única Categoría y es publicada por un único Usuario.\n' +
        '• Las Pujas dependen de cada Subasta, diferenciándose por la marca temporal exacta (fecha_hora) en esa subasta, con un importe.\n' +
        '• Un usuario NO puede pujar en una subasta que él mismo ha publicado.',
      analisis: [
        'Subcategoria_De es recursiva 1:N sobre Categoria (roles hija / padre, flecha hacia padre).',
        'Puja es entidad débil de Subasta (discriminante fecha_hora) y se relaciona 1:N con Usuario (Realiza_Puja, total en Puja).',
        'Entre Publica (Usuario–Subasta) y la participación en Pujas sobre esa Subasta existe regla de negocio / {Exclusión} (el vendedor no puede autopujarse). Si se refleja Pujador–Subasta o mediante restricción entre Publica y Realiza_Puja/Subasta, conviene anotarlo explícitamente.'
      ],
      trampasExamen: [
        'Poner la relación recursiva Subcategoria_De como N:M cuando una categoría tiene una única categoría padre.',
        'Olvidar la restricción que impide al vendedor pujar en su propia subasta.'
      ],
      relacionalTexto: [
        { tabla: 'Usuario', cols: '<span class="rel-pk">id_usuario</span>, alias, email, reputacion', fk: 'CK: alias, email UNIQUE' },
        { tabla: 'Categoria', cols: '<span class="rel-pk">cod_cat</span>, nombre, cod_cat_padre', fk: 'FK: cod_cat_padre → Categoria(cod_cat) (nullable para raíz)' },
        { tabla: 'Subasta', cols: '<span class="rel-pk">id_subasta</span>, titulo, precio_salida, fecha_cierre, cod_cat, id_vendedor', fk: 'FK: cod_cat → Categoria NOT NULL · id_vendedor → Usuario NOT NULL' },
        { tabla: 'Puja', cols: '<span class="rel-pk">id_subasta</span>, <span class="rel-pk">fecha_hora</span>, importe, id_pujador', fk: 'FK: id_subasta → Subasta ON DELETE CASCADE · id_pujador → Usuario NOT NULL · Regla: id_pujador <> Subasta.id_vendedor' }
      ],
      erSpec: {
        entities: [
          {
            id: 'usuario', label: 'Usuario', x: 175, y: 290,
            attributes: [
              { id: 'us_id', label: 'id_usuario', type: 'pk', x: 65, y: 205 },
              { id: 'us_al', label: 'alias, email, reput.', x: 75, y: 375, rx: 60 }
            ]
          },
          {
            id: 'subasta', label: 'Subasta', x: 590, y: 170,
            attributes: [
              { id: 'sb_id', label: 'id_subasta', type: 'pk', x: 525, y: 60 },
              { id: 'sb_dt', label: 'título, p_salida, cierre', x: 675, y: 60, rx: 68 }
            ]
          },
          {
            id: 'puja', label: 'Puja', type: 'weak', x: 590, y: 425,
            attributes: [
              { id: 'pj_fh', label: 'fecha_hora', type: 'partial', x: 515, y: 520 },
              { id: 'pj_im', label: 'importe', x: 655, y: 520 }
            ]
          },
          {
            id: 'categoria', label: 'Categoría', x: 960, y: 170,
            attributes: [
              { id: 'ct_cd', label: 'cod_cat', type: 'pk', x: 960, y: 65 },
              { id: 'ct_nm', label: 'nombre', x: 1080, y: 170 }
            ]
          }
        ],
        relationships: [
          { id: 'publica', label: 'Publica', x: 375, y: 170 },
          { id: 'pujas_en', label: 'Puja_En', x: 375, y: 425 },
          { id: 'tiene_pj', label: 'Recibe', type: 'identifying', x: 590, y: 295 },
          { id: 'pert_cat', label: 'Pertenece', x: 780, y: 170 },
          { id: 'subcat', label: 'Subcat_De', x: 960, y: 335 }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'publica', to: 'pujas_en', label: '{Exclusión}', labelDx: 0, labelDy: 0 }
        ],
        links: [
          { from: 'subasta', to: 'publica', participation: 'total' },
          { from: 'publica', to: 'usuario', participation: 'partial', arrow: true },
          { from: 'puja', to: 'pujas_en', participation: 'total' },
          { from: 'pujas_en', to: 'usuario', participation: 'partial', arrow: true },
          { from: 'puja', to: 'tiene_pj', participation: 'total' },
          { from: 'tiene_pj', to: 'subasta', participation: 'partial', arrow: true },
          { from: 'subasta', to: 'pert_cat', participation: 'total' },
          { from: 'pert_cat', to: 'categoria', participation: 'partial', arrow: true },
          { from: 'categoria', to: 'subcat', waypoints: [[885, 255]], role: 'hija', roleDx: -15, roleDy: 0 },
          { from: 'subcat', to: 'categoria', waypoints: [[1035, 255]], arrow: true, role: 'padre', roleDx: 18, roleDy: 0 }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Usuario', name: 'Usuario', x: 30, y: 140, cols: [{ name: 'id_usuario', pk: true }, { name: 'alias' }, { name: 'email' }, { name: 'reputacion' }] },
          { id: 'Subasta', name: 'Subasta', x: 310, y: 45, cols: [{ name: 'id_subasta', pk: true }, { name: 'titulo' }, { name: 'precio_salida' }, { name: 'fecha_cierre' }, { name: 'cod_cat', fk: true }, { name: 'id_vendedor', fk: true }] },
          { id: 'Puja', name: 'Puja', x: 310, y: 265, cols: [{ name: 'id_subasta', pk: true, fk: true }, { name: 'fecha_hora', pk: true }, { name: 'importe' }, { name: 'id_pujador', fk: true }] },
          { id: 'Categoria', name: 'Categoria', x: 640, y: 70, cols: [{ name: 'cod_cat', pk: true }, { name: 'nombre' }, { name: 'cod_cat_padre', fk: true }] }
        ],
        fks: [
          { fromTable: 'Subasta', fromCols: ['id_vendedor'], toTable: 'Usuario', toCols: ['id_usuario'] },
          { fromTable: 'Subasta', fromCols: ['cod_cat'], toTable: 'Categoria', toCols: ['cod_cat'] },
          { fromTable: 'Puja', fromCols: ['id_subasta'], toTable: 'Subasta', toCols: ['id_subasta'], lane: 24 },
          { fromTable: 'Puja', fromCols: ['id_pujador'], toTable: 'Usuario', toCols: ['id_usuario'] },
          { fromTable: 'Categoria', fromCols: ['cod_cat_padre'], toTable: 'Categoria', toCols: ['cod_cat'], lane: 22 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 9: Foro Técnico de Ingeniería
    // ========================================================================
    {
      id: 'prac-9',
      numero: 9,
      titulo: 'Foro Técnico de Ingeniería',
      nivel: 'Avanzado',
      conceptos: ['ES Disjunta Parcial', 'Recursiva N:M Sigue', 'Entidad Débil Respuesta', '{Exclusión} Autor–Vota'],
      enunciado:
        'Un foro técnico modela su comunidad:\n' +
        '• Miembros (id_miembro, username, fecha_alta). Un miembro puede seguir a otros miembros (N:M recursiva).\n' +
        '• Publicaciones (id_pub, título, cuerpo, fecha_creación). Algunas publicaciones son Preguntas (resuelta S/N) o Tutoriales (dificultad), de forma excluyente, aunque también existen debates generales sin subtipo.\n' +
        '• Todo miembro escribe publicaciones (1:N) y puede votar publicaciones (N:M, voto +1/-1), pero nadie puede votar sus propias publicaciones.\n' +
        '• Las Preguntas reciben Respuestas identificadas por (num_respuesta) dentro de la pregunta, redactadas por un Miembro.',
      analisis: [
        'Publicacion tiene especialización ES DISJUNTA y PARCIAL hacia Pregunta y Tutorial (línea simple desde padre + arco "disjunta", porque existen debates generales).',
        'Respuesta es entidad débil de Pregunta (discriminante num_respuesta) y se relaciona 1:N con Miembro (Redacta).',
        'Sigue es recursiva N:M sobre Miembro con roles (seguidor / seguido).',
        'Entre Escribe y Vota sobre (Miembro, Publicacion) existe {Exclusión}.'
      ],
      trampasExamen: [
        'Poner la jerarquía de Publicacion como total (doble línea): el enunciado dice expresamente que existen "debates generales sin subtipo", luego es parcial.',
        'Colgar Respuesta de Publicacion en vez de Pregunta.'
      ],
      relacionalTexto: [
        { tabla: 'Miembro', cols: '<span class="rel-pk">id_miembro</span>, username, fecha_alta', fk: 'CK: username UNIQUE' },
        { tabla: 'Sigue', cols: '<span class="rel-pk">id_seguidor</span>, <span class="rel-pk">id_seguido</span>', fk: 'FK: ambos → Miembro · CHECK (id_seguidor <> id_seguido)' },
        { tabla: 'Publicacion', cols: '<span class="rel-pk">id_pub</span>, titulo, cuerpo, fecha_creacion, id_autor', fk: 'FK: id_autor → Miembro NOT NULL' },
        { tabla: 'Pregunta', cols: '<span class="rel-pk">id_pub</span>, resuelta', fk: 'FK: id_pub → Publicacion' },
        { tabla: 'Tutorial', cols: '<span class="rel-pk">id_pub</span>, dificultad', fk: 'FK: id_pub → Publicacion' },
        { tabla: 'Vota', cols: '<span class="rel-pk">id_miembro</span>, <span class="rel-pk">id_pub</span>, valor', fk: 'FK → Miembro, Publicacion · CHECK (valor IN (1,-1)) · {Exclusión} con autor' },
        { tabla: 'Respuesta', cols: '<span class="rel-pk">id_pub_pregunta</span>, <span class="rel-pk">num_respuesta</span>, texto, id_miembro', fk: 'FK: id_pub_pregunta → Pregunta ON DELETE CASCADE · id_miembro → Miembro' }
      ],
      erSpec: {
        entities: [
          {
            id: 'miembro', label: 'Miembro', x: 205, y: 255,
            attributes: [
              { id: 'mb_id', label: 'id_miembro', type: 'pk', x: 85, y: 170 },
              { id: 'mb_un', label: 'username, f_alta', x: 85, y: 340, rx: 56 }
            ]
          },
          {
            id: 'publicacion', label: 'Publicación', x: 645, y: 255,
            attributes: [
              { id: 'pb_id', label: 'id_pub', type: 'pk', x: 625, y: 135 },
              { id: 'pb_tc', label: 'título, cuerpo, fecha', x: 775, y: 150, rx: 64 }
            ]
          },
          {
            id: 'pregunta', label: 'Pregunta', x: 525, y: 500,
            attributes: [{ id: 'pg_rs', label: 'resuelta', x: 410, y: 500 }]
          },
          {
            id: 'tutorial', label: 'Tutorial', x: 765, y: 500,
            attributes: [{ id: 'tt_df', label: 'dificultad', x: 880, y: 500 }]
          },
          {
            id: 'respuesta', label: 'Respuesta', type: 'weak', x: 205, y: 585,
            attributes: [
              { id: 'rp_nm', label: 'num_resp', type: 'partial', x: 80, y: 585 },
              { id: 'rp_tx', label: 'texto', x: 205, y: 665 }
            ]
          }
        ],
        relationships: [
          { id: 'sigue', label: 'Sigue', x: 205, y: 75 },
          { id: 'escribe', label: 'Escribe', x: 425, y: 190 },
          { id: 'vota', label: 'Vota', x: 425, y: 325, attributes: [{ id: 'vt_vl', label: 'valor (+1/-1)', x: 350, y: 405 }] },
          { id: 'redacta', label: 'Redacta', x: 205, y: 420 },
          { id: 'tiene_rp', label: 'Responde_A', type: 'identifying', x: 525, y: 625 }
        ],
        isaHierarchies: [
          { id: 'isa_pb', parent: 'publicacion', children: ['pregunta', 'tutorial'], x: 645, y: 375, total: false, disjoint: true }
        ],
        relConstraints: [
          { type: 'exclusion', from: 'escribe', to: 'vota', label: '{Exclusión}', labelDx: 0, labelDy: 0 }
        ],
        links: [
          { from: 'miembro', to: 'sigue', waypoints: [[140, 150]], role: 'seguidor', roleDx: -24, roleDy: 0 },
          { from: 'miembro', to: 'sigue', waypoints: [[270, 150]], role: 'seguido', roleDx: 24, roleDy: 0 },
          { from: 'publicacion', to: 'escribe', participation: 'total' },
          { from: 'escribe', to: 'miembro', participation: 'partial', arrow: true },
          { from: 'miembro', to: 'vota', participation: 'partial' },
          { from: 'vota', to: 'publicacion', participation: 'partial' },
          { from: 'respuesta', to: 'redacta', participation: 'total' },
          { from: 'redacta', to: 'miembro', participation: 'partial', arrow: true },
          { from: 'respuesta', to: 'tiene_rp', participation: 'total', waypoints: [[355, 625]] },
          { from: 'tiene_rp', to: 'pregunta', participation: 'partial', arrow: true }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Miembro', name: 'Miembro', x: 30, y: 170, cols: [{ name: 'id_miembro', pk: true }, { name: 'username' }, { name: 'fecha_alta' }] },
          { id: 'Sigue', name: 'Sigue', x: 30, y: 40, cols: [{ name: 'id_seguidor', pk: true, fk: true }, { name: 'id_seguido', pk: true, fk: true }] },
          { id: 'Publicacion', name: 'Publicacion', x: 310, y: 150, cols: [{ name: 'id_pub', pk: true }, { name: 'titulo' }, { name: 'cuerpo' }, { name: 'fecha_creacion' }, { name: 'id_autor', fk: true }] },
          { id: 'Vota', name: 'Vota', x: 310, y: 35, cols: [{ name: 'id_miembro', pk: true, fk: true }, { name: 'id_pub', pk: true, fk: true }, { name: 'valor' }] },
          { id: 'Pregunta', name: 'Pregunta', x: 605, y: 110, cols: [{ name: 'id_pub', pk: true, fk: true }, { name: 'resuelta' }] },
          { id: 'Tutorial', name: 'Tutorial', x: 605, y: 230, cols: [{ name: 'id_pub', pk: true, fk: true }, { name: 'dificultad' }] },
          { id: 'Respuesta', name: 'Respuesta', x: 605, y: 355, cols: [{ name: 'id_pub_pregunta', pk: true, fk: true }, { name: 'num_respuesta', pk: true }, { name: 'texto' }, { name: 'id_miembro', fk: true }] }
        ],
        fks: [
          { fromTable: 'Sigue', fromCols: ['id_seguidor', 'id_seguido'], toTable: 'Miembro', toCols: ['id_miembro'], lane: 24 },
          { fromTable: 'Publicacion', fromCols: ['id_autor'], toTable: 'Miembro', toCols: ['id_miembro'] },
          { fromTable: 'Vota', fromCols: ['id_miembro'], toTable: 'Miembro', toCols: ['id_miembro'], dx: -12 },
          { fromTable: 'Vota', fromCols: ['id_pub'], toTable: 'Publicacion', toCols: ['id_pub'], dx: 12 },
          { fromTable: 'Pregunta', fromCols: ['id_pub'], toTable: 'Publicacion', toCols: ['id_pub'] },
          { fromTable: 'Tutorial', fromCols: ['id_pub'], toTable: 'Publicacion', toCols: ['id_pub'], lane: 22 },
          { fromTable: 'Respuesta', fromCols: ['id_pub_pregunta'], toTable: 'Pregunta', toCols: ['id_pub'], lane: 26 },
          { fromTable: 'Respuesta', fromCols: ['id_miembro'], toTable: 'Miembro', toCols: ['id_miembro'], lane: 38 }
        ]
      }
    },

    // ========================================================================
    // PRÁCTICA 10: Fábrica de Automóviles (BOM Recursiva + Ternaria)
    // ========================================================================
    {
      id: 'prac-10',
      numero: 10,
      titulo: 'Fábrica de Automóviles (Lista de Materiales y Suministro Ternario)',
      nivel: 'Avanzado',
      conceptos: ['Recursiva N:M BOM (cantidad)', 'Relación Ternaria Irreductible', 'Entidad Débil Lote'],
      enunciado:
        'Una planta de fabricación automotriz diseña su sistema de producción:\n' +
        '• Modelos de vehículo (cod_modelo, nombre, año). Cada modelo se fabrica en Lotes de producción diferenciados por su num_lote dentro del modelo, con fecha y unidades.\n' +
        '• Un Modelo está formado por múltiples Piezas (cod_pieza, descripción, peso).\n' +
        '• Lista de materiales (BOM): una Pieza puede estar compuesta por otras sub-piezas, anotando la cantidad necesaria de cada sub-pieza.\n' +
        '• Suministro: los Proveedores (CIF, nombre, país) suministran Piezas a Plantas de montaje (id_planta, ciudad), siendo imprescindible saber qué proveedor suministra qué pieza a qué planta concreta junto con el precio_unitario y el plazo_entrega.',
      analisis: [
        'Compuesto_Por es una relación recursiva N:M sobre Pieza con roles (pieza_padre / subpieza) y atributo cantidad.',
        'Suministra es una relación TERNARIA irreductible (S02 Diap. 29) entre Proveedor, Pieza y Planta: descomponerla en tres binarias perdería qué proveedor abastece qué pieza a qué planta exacta.',
        'Lote_Produccion es entidad débil de Modelo con discriminante num_lote.'
      ],
      trampasExamen: [
        'Descomponer Suministra en tres relaciones binarias (Proveedor–Pieza, Pieza–Planta, Proveedor–Planta): provoca pérdida semántica al no poder asignar precio y plazo por planta y proveedor.',
        'Olvidar los roles en la relación recursiva Compuesto_Por.'
      ],
      relacionalTexto: [
        { tabla: 'Modelo', cols: '<span class="rel-pk">cod_modelo</span>, nombre, anio', fk: '' },
        { tabla: 'Lote_Produccion', cols: '<span class="rel-pk">cod_modelo</span>, <span class="rel-pk">num_lote</span>, fecha, unidades', fk: 'FK: cod_modelo → Modelo ON DELETE CASCADE' },
        { tabla: 'Pieza', cols: '<span class="rel-pk">cod_pieza</span>, descripcion, peso', fk: '' },
        { tabla: 'Usa_Pieza', cols: '<span class="rel-pk">cod_modelo</span>, <span class="rel-pk">cod_pieza</span>, cantidad', fk: 'FK → Modelo, Pieza' },
        { tabla: 'Compuesto_Por', cols: '<span class="rel-pk">cod_pieza_padre</span>, <span class="rel-pk">cod_subpieza</span>, cantidad', fk: 'FK: ambas → Pieza(cod_pieza) · CHECK (cod_pieza_padre <> cod_subpieza)' },
        { tabla: 'Proveedor', cols: '<span class="rel-pk">CIF</span>, nombre, pais', fk: '' },
        { tabla: 'Planta', cols: '<span class="rel-pk">id_planta</span>, ciudad', fk: '' },
        { tabla: 'Suministra', cols: '<span class="rel-pk">CIF</span>, <span class="rel-pk">cod_pieza</span>, <span class="rel-pk">id_planta</span>, precio_unitario, plazo_entrega', fk: 'FK → Proveedor, Pieza, Planta' }
      ],
      erSpec: {
        entities: [
          {
            id: 'modelo', label: 'Modelo', x: 160, y: 170,
            attributes: [
              { id: 'md_cd', label: 'cod_modelo', type: 'pk', x: 65, y: 80 },
              { id: 'md_na', label: 'nombre, año', x: 205, y: 75 }
            ]
          },
          {
            id: 'lote', label: 'Lote_Producción', type: 'weak', x: 160, y: 420,
            attributes: [
              { id: 'lt_nm', label: 'num_lote', type: 'partial', x: 80, y: 510 },
              { id: 'lt_fu', label: 'fecha, unidades', x: 230, y: 515 }
            ]
          },
          {
            id: 'pieza', label: 'Pieza', x: 525, y: 170,
            attributes: [
              { id: 'pz_cd', label: 'cod_pieza', type: 'pk', x: 455, y: 65 },
              { id: 'pz_dp', label: 'descrip., peso', x: 590, y: 65 }
            ]
          },
          {
            id: 'proveedor', label: 'Proveedor', x: 880, y: 170,
            attributes: [
              { id: 'pv_cf', label: 'CIF', type: 'pk', x: 840, y: 70 },
              { id: 'pv_np', label: 'nombre, país', x: 970, y: 75 }
            ]
          },
          {
            id: 'planta', label: 'Planta', x: 880, y: 445,
            attributes: [
              { id: 'pl_id', label: 'id_planta', type: 'pk', x: 840, y: 535 },
              { id: 'pl_cd', label: 'ciudad', x: 965, y: 535 }
            ]
          }
        ],
        relationships: [
          { id: 'fabrica', label: 'Fabrica_Lote', type: 'identifying', x: 160, y: 295 },
          { id: 'usa', label: 'Usa_Pieza', x: 340, y: 170, attributes: [{ id: 'us_cn', label: 'cantidad', x: 340, y: 80 }] },
          { id: 'compuesto', label: 'Compuesto_Por', x: 525, y: 375, attributes: [{ id: 'cp_cn', label: 'cantidad', x: 525, y: 465 }] },
          {
            id: 'suministra', label: 'Suministra', x: 745, y: 305,
            attributes: [{ id: 'sm_pp', label: 'precio_unit, plazo', x: 645, y: 245, rx: 58 }]
          }
        ],
        links: [
          { from: 'lote', to: 'fabrica', participation: 'total' },
          { from: 'fabrica', to: 'modelo', participation: 'partial', arrow: true },
          { from: 'modelo', to: 'usa', participation: 'total' },
          { from: 'usa', to: 'pieza', participation: 'partial' },
          { from: 'pieza', to: 'compuesto', waypoints: [[460, 275]], role: 'padre', roleDx: -20, roleDy: 0 },
          { from: 'pieza', to: 'compuesto', waypoints: [[590, 275]], role: 'subpieza', roleDx: 26, roleDy: 0 },
          { from: 'pieza', to: 'suministra', participation: 'partial' },
          { from: 'proveedor', to: 'suministra', participation: 'partial' },
          { from: 'planta', to: 'suministra', participation: 'partial' }
        ]
      },
      relSpec: {
        tables: [
          { id: 'Modelo', name: 'Modelo', x: 30, y: 50, cols: [{ name: 'cod_modelo', pk: true }, { name: 'nombre' }, { name: 'anio' }] },
          { id: 'Lote', name: 'Lote_Produccion', x: 30, y: 210, cols: [{ name: 'cod_modelo', pk: true, fk: true }, { name: 'num_lote', pk: true }, { name: 'fecha' }, { name: 'unidades' }] },
          { id: 'Usa_Pieza', name: 'Usa_Pieza', x: 285, y: 45, cols: [{ name: 'cod_modelo', pk: true, fk: true }, { name: 'cod_pieza', pk: true, fk: true }, { name: 'cantidad' }] },
          { id: 'Compuesto_Por', name: 'Compuesto_Por', x: 285, y: 205, cols: [{ name: 'cod_pieza_padre', pk: true, fk: true }, { name: 'cod_subpieza', pk: true, fk: true }, { name: 'cantidad' }] },
          { id: 'Pieza', name: 'Pieza', x: 540, y: 120, cols: [{ name: 'cod_pieza', pk: true }, { name: 'descripcion' }, { name: 'peso' }] },
          { id: 'Suministra', name: 'Suministra', x: 765, y: 105, cols: [{ name: 'CIF', pk: true, fk: true }, { name: 'cod_pieza', pk: true, fk: true }, { name: 'id_planta', pk: true, fk: true }, { name: 'precio_unitario' }, { name: 'plazo_entrega' }] },
          { id: 'Proveedor', name: 'Proveedor', x: 540, y: 305, cols: [{ name: 'CIF', pk: true }, { name: 'nombre' }, { name: 'pais' }] },
          { id: 'Planta', name: 'Planta', x: 765, y: 325, cols: [{ name: 'id_planta', pk: true }, { name: 'ciudad' }] }
        ],
        fks: [
          { fromTable: 'Lote', fromCols: ['cod_modelo'], toTable: 'Modelo', toCols: ['cod_modelo'], lane: 20 },
          { fromTable: 'Usa_Pieza', fromCols: ['cod_modelo'], toTable: 'Modelo', toCols: ['cod_modelo'] },
          { fromTable: 'Usa_Pieza', fromCols: ['cod_pieza'], toTable: 'Pieza', toCols: ['cod_pieza'] },
          { fromTable: 'Compuesto_Por', fromCols: ['cod_pieza_padre', 'cod_subpieza'], toTable: 'Pieza', toCols: ['cod_pieza'] },
          { fromTable: 'Suministra', fromCols: ['cod_pieza'], toTable: 'Pieza', toCols: ['cod_pieza'] },
          { fromTable: 'Suministra', fromCols: ['CIF'], toTable: 'Proveedor', toCols: ['CIF'], dx: -15 },
          { fromTable: 'Suministra', fromCols: ['id_planta'], toTable: 'Planta', toCols: ['id_planta'], lane: 22 }
        ]
      }
    }
  ];
})(window);
