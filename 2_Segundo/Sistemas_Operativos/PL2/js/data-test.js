(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  SSOO.testQuestions = [
    /* ================= U1: GCC, Make y GDB (9 preguntas) ================= */
    {
      id: 'q-u1-01',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 4',
      pregunta: '¿Qué herramienta invocada internamente por gcc se encarga de la fase de ensamblado para generar el archivo objeto (.o) y qué opción de gcc detiene el proceso justo tras dicha fase (antes de enlazar)?',
      opciones: [
        'as y la opción -c',
        'cpp y la opción -E',
        'comp y la opción -S',
        'ld y la opción -o'
      ],
      correcta: 0,
      explicacion: 'Según conceptos(5).pdf Diap. 4, gcc invoca cpp (-E -> .i), comp (-S -> .s), as (-c -> .o) y ld (enlazado -> a.out).'
    },
    {
      id: 'q-u1-02',
      unidad: 'U1',
      ref: 'practica2_minishell · Pág. 5',
      pregunta: 'En la tabla de opciones frecuentes de gcc, ¿para qué sirven respectivamente las opciones -L directorio y -lbiblioteca?',
      opciones: [
        '-L indica dónde buscar bibliotecas y -l enlaza libbiblioteca.a o libbiblioteca.so',
        '-L indica dónde buscar archivos de cabecera (.h) y -l genera un listado de símbolos',
        '-L fuerza el enlazado dinámico y -l define una macro de preprocesador',
        '-L optimiza los bucles y -l activa todos los avisos de compilación'
      ],
      correcta: 0,
      explicacion: 'En la Pág. 5 de practica2_minishell, -I busca cabeceras (.h), -L indica directorios donde buscar bibliotecas y -lbiblioteca enlaza libbiblioteca.a o libbiblioteca.so.'
    },
    {
      id: 'q-u1-03',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 6',
      pregunta: 'Al compilar con gcc -Wall aparece el aviso: "implicit declaration of function \'parser_orden\'". ¿Cuál es su causa habitual según las diapositivas?',
      opciones: [
        'No existe declaración previa a la llamada de la función, normalmente por faltar el archivo de cabecera (.h) correspondiente',
        'La función devuelve void pero intenta retornar un entero',
        'La función está declarada pero nunca se utiliza en el programa',
        'Se está realizando una asignación (=) en lugar de una comparación (==)'
      ],
      correcta: 0,
      explicacion: 'conceptos(5).pdf Diap. 6 define "implicit declaration of function" como la ausencia de declaración previa, habitualmente por faltar el #include de su .h.'
    },
    {
      id: 'q-u1-04',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 7',
      pregunta: '¿Qué indica exactamente el aviso de gcc -Wall "control reaches end of non-void function"?',
      opciones: [
        'Se ha alcanzado el final de una función no declarada como void sin que devuelva ningún valor',
        'El tipo devuelto por main no es int',
        'Se está devolviendo un valor desde una función declarada como void',
        'Se asigna un puntero a un entero sin conversión cast'
      ],
      correcta: 0,
      explicacion: 'conceptos(5).pdf Diap. 7 especifica que ocurre cuando termina una función no-void sin devolver ningún valor.'
    },
    {
      id: 'q-u1-05',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 9–11',
      pregunta: 'Respecto a la herramienta Make y los archivos Makefile, ¿qué afirmación es CORRECTA?',
      opciones: [
        'Las órdenes de una regla deben comenzar obligatoriamente por <TAB> y las reglas se evalúan con backtracking de arriba hacia abajo y se resuelven de abajo hacia arriba',
        'Make busca por defecto un archivo llamado build.mk salvo que se pase -o',
        'El objetivo especial .PHONY sirve para indicar que un archivo debe optimizarse con -O3',
        'Una regla correcta del Makefile debe evitar los .o y compilar todos los .c en una sola orden'
      ],
      correcta: 0,
      explicacion: 'conceptos(5).pdf Diap. 9–11 explica que Make busca makefile o Makefile (o -f archivo), recorre hacia abajo y resuelve de abajo hacia arriba, requiere <TAB> en cada orden y usa .PHONY para reglas ficticias como clean.'
    },
    {
      id: 'q-u1-06',
      unidad: 'U1',
      ref: 'practica2_minishell · Pág. 27 (Fase 4)',
      pregunta: 'En la Fase 4 de la minishell, ¿qué archivos objeto integran la biblioteca estática libshell.a y qué comando se propone para crearla?',
      opciones: [
        'parser.o e internas.o mediante ar -rs libshell.a parser.o internas.o',
        'ejecutar.o y redirecciones.o mediante gcc -static -o libshell.a',
        'minishell.o y entrada_minishell.o mediante ld -r libshell.a',
        'libmemoria.o y parser.o mediante ar -x libshell.a'
      ],
      correcta: 0,
      explicacion: 'En la Pág. 27 (Fase 4), libshell.a se genera con ar -rs libshell.a parser.o internas.o y se enlaza con -L. -lshell junto a libmemoria.o y el resto de objetos.'
    },
    {
      id: 'q-u1-07',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 18',
      pregunta: 'En GDB, ¿qué diferencia existe entre los comandos "step" y "next"?',
      opciones: [
        'step ejecuta la siguiente línea entrando en las funciones; next la ejecuta sin entrar en las funciones',
        'step continúa hasta salir de la función actual; next reinicia el programa',
        'step solo funciona en líneas sin llamadas a biblioteca; next equivale a continue',
        'next entra en las funciones y step salta al siguiente punto de ruptura'
      ],
      correcta: 0,
      explicacion: 'Según la tabla de GDB de conceptos(5).pdf Diap. 18: step entra en las funciones; next ejecuta la línea sin entrar; finish sale de la función actual.'
    },
    {
      id: 'q-u1-08',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 18',
      pregunta: 'En GDB, si deseas volcar 8 bytes en formato hexadecimal a partir de la dirección guardada en ptr, ¿qué comando sigue la sintaxis x/nfu de la diapositiva 18?',
      opciones: [
        'x/8xb ptr',
        'x/8hx ptr',
        'x/1wg ptr',
        'print/8xb ptr'
      ],
      correcta: 0,
      explicacion: 'En x/nfu (Diap. 18): n=8, f=x (hexadecimal), u=b (byte). h son 2 bytes, w 4 bytes y g 8 bytes.'
    },
    {
      id: 'q-u1-09',
      unidad: 'U1',
      ref: 'conceptos(5).pdf · Diap. 19–22',
      pregunta: 'En el ejercicio de clase ejemplo_gdb.c (for (i = 1; i <= argc; i++) { ptr = malloc(strlen(argv[i])+1); ... }), ¿cuál es el error detectado al depurar con el argumento -l?',
      opciones: [
        'Al llegar a i == argc, argv[argc] es NULL y strlen(argv[argc]) produce un fallo de memoria (Segmentation fault)',
        'argv[0] no contiene el nombre del programa y nomprograma apunta a basura',
        'free(ptr) libera un puntero no asignado en la primera iteración',
        'malloc() no suma 1 para el carácter nulo \\0'
      ],
      correcta: 0,
      explicacion: 'En C los argumentos válidos van de argv[0] a argv[argc-1], siendo argv[argc] == NULL. La condición i <= argc accede fuera de rango en la iteración i = 2 cuando se pasa -l.'
    },

    /* ================= U2: Modelo de Procesos y POSIX básicos (9 preguntas) ================= */
    {
      id: 'q-u2-01',
      unidad: 'U2',
      ref: 'practica2_minishell · Págs. 6–8',
      pregunta: 'Sobre la jerarquía de procesos en UNIX, ¿cuál de estas afirmaciones es verdadera?',
      opciones: [
        'Todo proceso tiene un único padre y desciende en última instancia del proceso init (PID 1)',
        'Un proceso hijo puede tener varios procesos padre si usa fork() múltiples veces',
        'El identificador numérico de los procesos se denomina nodo-i',
        'Las prioridades de los procesos solo pueden modificarse con la orden pstree'
      ],
      correcta: 0,
      explicacion: 'Págs. 6–8: todo hijo tiene un único padre; todos descienden de init (PID 1). El nodo-i identifica archivos; las prioridades se modifican con nice.'
    },
    {
      id: 'q-u2-02',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 8',
      pregunta: 'Cuando el servicio POSIX fork() se ejecuta correctamente, ¿qué valores retorna respectivamente al proceso padre y al proceso hijo?',
      opciones: [
        'Al padre el PID del hijo (> 0) y al hijo el valor 0',
        'Al padre el valor 0 y al hijo el PPID del padre',
        'A ambos procesos el PID del hijo recién creado',
        'Al padre 0 si tuvo éxito y -1 al hijo'
      ],
      correcta: 0,
      explicacion: 'Pág. 8: fork() retorna al padre el PID del hijo creado, al hijo 0, y si falla retorna -1 al padre sin crear ningún hijo.'
    },
    {
      id: 'q-u2-03',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 8',
      pregunta: '¿Qué características distinguen a execvp(archivo, argv) dentro de la familia exec()?',
      opciones: [
        'Recibe los argumentos en un array de punteros terminado en NULL y busca el ejecutable en la variable de entorno PATH',
        'Recibe una lista variable de argumentos y requiere obligatoriamente ruta absoluta',
        'Permite especificar un nuevo entorno envp[] y busca en PATH',
        'Crea un proceso hijo nuevo antes de cargar el binario y siempre retorna 0 al terminar'
      ],
      correcta: 0,
      explicacion: 'Pág. 8: "v" indica vector argv[] terminado en NULL; "p" indica búsqueda usando PATH. exec* no crea proceso nuevo y solo retorna (-1) si falla.'
    },
    {
      id: 'q-u2-04',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 8',
      pregunta: 'Si una llamada a execlp() o execvp() tiene éxito, ¿qué ocurre con el código que aparece justo después de esa llamada en el proceso hijo?',
      opciones: [
        'No se ejecuta jamás, porque la imagen del proceso (código, datos y pila) ha sido reemplazada por la del nuevo programa',
        'Se ejecuta una vez que finaliza el programa cargado por exec()',
        'Se ejecuta en paralelo mediante un hilo secundario',
        'Se ejecuta solo si el programa nuevo devuelve 0 en exit()'
      ],
      correcta: 0,
      explicacion: 'Pág. 8: tras exec() exitoso, el programa antiguo es sustituido por el nuevo y nunca se retorna al primero; las líneas posteriores (perror/_exit) solo se alcanzan si exec() devuelve -1.'
    },
    {
      id: 'q-u2-05',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 9',
      pregunta: 'Al abrir un archivo con open(), ¿qué descriptor numérico asigna el sistema operativo en la Tabla de Descriptores de Archivos (TDA)?',
      opciones: [
        'El índice de la entrada libre más baja de la TDA del proceso (normalmente 3 si 0, 1 y 2 siguen abiertos)',
        'Siempre el valor fijo 3, independientemente de qué descriptores estén cerrados',
        'Un número negativo si ya están abiertos stdin, stdout y stderr',
        'El PID del proceso multiplicado por el número de nodo-i'
      ],
      correcta: 0,
      explicacion: 'Pág. 9: open() devuelve el índice de la entrada más baja libre de la TDA. Por defecto 0, 1 y 2 corresponden a stdin, stdout y stderr.'
    },
    {
      id: 'q-u2-06',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 9',
      pregunta: '¿Qué es exactamente un proceso en estado "zombie"?',
      opciones: [
        'Un proceso hijo que ya ha terminado y devuelto sus recursos, pero conserva su entrada en la tabla de procesos porque su padre aún no ha invocado wait()/waitpid()',
        'Un proceso padre que murió antes que su hijo dejando a este huérfano',
        'Un proceso bloqueado indefinidamente leyendo de una tubería vacía',
        'Un proceso en segundo plano que ignora la señal SIGKILL'
      ],
      correcta: 0,
      explicacion: 'Pág. 9: cuando un hijo termina y su padre no está esperando, devuelve todos sus recursos salvo su entrada en la tabla de procesos hasta que el padre lo recoge con wait()/waitpid().'
    },
    {
      id: 'q-u2-07',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 9',
      pregunta: '¿Qué valor devuelve wait(&status) si el proceso que la invoca no tiene ningún hijo que pueda ser esperado?',
      opciones: [
        '-1',
        '0',
        'El PID del propio proceso padre',
        'Se bloquea indefinidamente hasta que nazca un hijo'
      ],
      correcta: 0,
      explicacion: 'Pág. 9: wait() devuelve -1 cuando no existe ningún hijo que pueda ser esperado (por ejemplo, si el proceso no tiene hijos).'
    },
    {
      id: 'q-u2-08',
      unidad: 'U2',
      ref: 'practica2_minishell · Pág. 10',
      pregunta: 'En waitpid(pid, &status, options), ¿qué combinación es equivalente al comportamiento de wait(&status)?',
      opciones: [
        'waitpid(-1, &status, 0)',
        'waitpid(0, &status, WNOHANG)',
        'waitpid(1, &status, 0)',
        'waitpid(-1, &status, WNOHANG)'
      ],
      correcta: 0,
      explicacion: 'Pág. 10: con pid = -1 y options = 0, waitpid() espera de forma bloqueante por cualquier hijo, correspondiendo a wait().'
    },
    {
      id: 'q-u2-09',
      unidad: 'U2',
      ref: 'practica2_minishell · Págs. 9–10',
      pregunta: '¿Qué efecto tiene pasar la opción WNOHANG en el tercer parámetro de waitpid(pid, &status, WNOHANG)?',
      opciones: [
        'Hace que la llamada sea no bloqueante si el estado del hijo especificado aún no está disponible',
        'Impide que el hijo pase a estado zombie aunque no termine',
        'Espera únicamente a hijos cuyo identificador de grupo sea |pid|',
        'Mata automáticamente al hijo con SIGKILL si tarda demasiado'
      ],
      correcta: 0,
      explicacion: 'Pág. 10: WNOHANG especifica que waitpid() no suspenderá (no bloqueará) al proceso llamante si ningún hijo ha terminado todavía.'
    },

    /* ================= U3: Señales y sigaction (9 preguntas) ================= */
    {
      id: 'q-u3-01',
      unidad: 'U3',
      ref: 'practica2_minishell · Págs. 10–11',
      pregunta: '¿Qué característica describe correctamente a las señales en UNIX/POSIX?',
      opciones: [
        'Son un mecanismo asíncrono de notificación por software gestionado por el SO que puede interrumpir el flujo secuencial del proceso',
        'Son un mecanismo de transmisión de grandes bloques de datos (byte stream) similar a los pipes',
        'Son interrupciones hardware generadas exclusivamente por el teclado sin intervención del SO',
        'Son síncronas y solo pueden enviarse entre procesos con relación padre-hijo'
      ],
      correcta: 0,
      explicacion: 'Pág. 10: las señales son un mecanismo asíncrono de notificación por software gestionado por el SO (solo de sincronización/notificación, no transmisión de datos).'
    },
    {
      id: 'q-u3-02',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 11',
      pregunta: '¿Qué par de señales POSIX NO pueden ser ignoradas ni capturadas mediante un manejador definido por el programador?',
      opciones: [
        'SIGKILL y SIGSTOP',
        'SIGINT y SIGQUIT',
        'SIGCHLD y SIGALRM',
        'SIGPIPE y SIGTERM'
      ],
      correcta: 0,
      explicacion: 'Pág. 11: "En particular, SIGKILL y SIGSTOP no pueden ignorarse ni capturarse mediante un manejador."'
    },
    {
      id: 'q-u3-03',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 11',
      pregunta: 'En la estructura struct sigaction, ¿qué representan respectivamente SIG_DFL y SIG_IGN en el campo sa_handler?',
      opciones: [
        'SIG_DFL aplica la acción predeterminada de la señal y SIG_IGN establece que se ignore la señal',
        'SIG_DFL borra la máscara sa_mask y SIG_IGN desbloquea SA_NODEFER',
        'SIG_DFL ignora la señal en el hijo y SIG_IGN solo afecta a SIGCHLD',
        'SIG_DFL reinicia llamadas al sistema y SIG_IGN ejecuta un manejador por defecto vacío'
      ],
      correcta: 0,
      explicacion: 'Pág. 11: SIG_DFL establece la disposición predeterminada y SIG_IGN establece ignorar la señal.'
    },
    {
      id: 'q-u3-04',
      unidad: 'U3',
      ref: 'practica2_minishell · Págs. 11–12',
      pregunta: '¿Cómo se inicializa el campo sa_mask de struct sigaction si no se desea bloquear ninguna señal adicional mientras se ejecuta el manejador?',
      opciones: [
        'Llamando a sigemptyset(&act.sa_mask)',
        'Asignando act.sa_mask = 0',
        'Activando act.sa_flags = SA_NODEFER',
        'Pasando NULL como segundo parámetro de sigaction()'
      ],
      correcta: 0,
      explicacion: 'Págs. 11–12: si no se desea bloquear ninguna señal adicional se inicializa sa_mask con sigemptyset(&act.sa_mask).'
    },
    {
      id: 'q-u3-05',
      unidad: 'U3',
      ref: 'practica2_minishell · Págs. 11–12',
      pregunta: 'En sa_flags de sigaction(), ¿qué diferencia existe entre SA_RESTART y SA_NODEFER?',
      opciones: [
        'SA_RESTART solicita reiniciar ciertas llamadas al sistema interrumpidas por el manejador; SA_NODEFER evita el bloqueo automático de la propia señal durante el manejador',
        'SA_RESTART evita el bloqueo automático de la señal; SA_NODEFER reinicia pause()',
        'SA_RESTART solo aplica a SIGKILL; SA_NODEFER reinicia execvp()',
        'Ambas realizan exactamente lo mismo y se usan juntas para ignorar SIGINT'
      ],
      correcta: 0,
      explicacion: 'Págs. 11–12: SA_NODEFER evita el bloqueo automático de la señal que activa el manejador; SA_RESTART solicita el reinicio de ciertas llamadas al sistema interrumpidas.'
    },
    {
      id: 'q-u3-06',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 12',
      pregunta: 'En sigaction(sig, act, oldact), ¿qué sucede si el parámetro act es NULL?',
      opciones: [
        'No se modifica la disposición actual de la señal (sirve para consultarla a través de oldact)',
        'Se restaura automáticamente la disposición SIG_DFL',
        'Se ignora la señal sig de forma permanente',
        'La llamada falla inmediatamente devolviendo -1'
      ],
      correcta: 0,
      explicacion: 'Pág. 12: "Si act es NULL, no se modifica la disposición actual." Y si oldact es NULL, no se almacena la disposición anterior.'
    },
    {
      id: 'q-u3-07',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 13',
      pregunta: 'En el servicio POSIX int kill(pid_t pid, int sig), ¿qué ocurre cuando se invoca con sig == 0?',
      opciones: [
        'No se envía ninguna señal, pero se comprueba si el proceso o grupo destinatario existe y si hay permisos para enviarle señales',
        'Se envía la señal SIGKILL de terminación inmediata',
        'Se reinicia el proceso destinatario desde main()',
        'Se ignoran todas las señales pendientes del proceso pid'
      ],
      correcta: 0,
      explicacion: 'Pág. 13: "Si vale 0, no se envía ninguna señal, pero se comprueba si el proceso o grupo de procesos destinatario existe y si se dispone de los permisos necesarios."'
    },
    {
      id: 'q-u3-08',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 13',
      pregunta: '¿Por qué la nota del ejemplo de sigaction() (Pág. 13) advierte que "alarm(5); pause();" presenta una condición de carrera?',
      opciones: [
        'Porque si SIGALRM se entrega antes de que se ejecute pause(), el proceso puede quedar bloqueado esperando otra señal',
        'Porque pause() destruye el manejador instalado con sigaction()',
        'Porque alarm(5) envía SIGCHLD en lugar de SIGALRM',
        'Porque write() dentro del manejador bloquea indefinidamente al proceso'
      ],
      correcta: 0,
      explicacion: 'Pág. 13: si SIGALRM llega entre alarm(5) y pause(), pause() nunca despertará con esa señal. Se evita bloqueando temporalmente la señal y usando sigsuspend().'
    },
    {
      id: 'q-u3-09',
      unidad: 'U3',
      ref: 'practica2_minishell · Pág. 26 (Fase 3)',
      pregunta: 'Según la nota de la Fase 3, ¿qué limitación tiene el manejador básico de SIGCHLD que llama a waitpid(-1, ..., WNOHANG)?',
      opciones: [
        'El manejador puede recoger también un proceso ejecutado en primer plano cuyo estado de finalización esté esperando el flujo principal de la minishell',
        'Solo puede recoger el primer hijo en segundo plano y deja zombie al segundo',
        'Convierte todas las órdenes en segundo plano en bloqueantes',
        'Solo funciona si se instala con signal() en lugar de sigaction()'
      ],
      correcta: 0,
      explicacion: 'Pág. 26: "Esta solución básica tiene una limitación: el manejador puede recoger también un proceso en primer plano cuyo estado de finalización esté esperando el flujo principal de la minishell."'
    },

    /* ================= U4: Descriptores, Redirecciones y Tuberías (9 preguntas) ================= */
    {
      id: 'q-u4-01',
      unidad: 'U4',
      ref: 'Tuberias.pdf · Diap. 2–3 | practica2_minishell · Pág. 14',
      pregunta: 'Sobre las tuberías sin nombre (pipes) en POSIX, ¿cuál de estas afirmaciones es CORRECTA?',
      opciones: [
        'Tienen flujo unidireccional FIFO (byte stream) y solo pueden usarse entre el proceso que las crea y sus descendientes vía fork()',
        'Permiten flujo bidireccional simultáneo a través de un único par de descriptores filedes[2]',
        'Conservan las fronteras exactas de cada mensaje escrito aunque se lea con tamaños distintos',
        'Sirven para comunicar procesos completamente independientes sin ancestro común'
      ],
      correcta: 0,
      explicacion: 'Tuberias.pdf Diap. 2–5 y Pág. 14: flujo unidireccional FIFO, byte stream; comunicación bidireccional requiere dos tuberías; procesos independientes requieren FIFO con nombre.'
    },
    {
      id: 'q-u4-02',
      unidad: 'U4',
      ref: 'practica2_minishell · Pág. 14 | Tuberias.pdf · Diap. 7',
      pregunta: 'Tras ejecutar con éxito int pipe(int filedes[2]), ¿para qué sirve cada elemento del array?',
      opciones: [
        'filedes[0] para leer de la tubería y filedes[1] para escribir en ella',
        'filedes[0] para escribir en la tubería y filedes[1] para leer de ella',
        'filedes[0] para el proceso padre y filedes[1] para el proceso hijo',
        'filedes[0] para errores (stderr) y filedes[1] para datos'
      ],
      correcta: 0,
      explicacion: 'Pág. 14 y Tuberias.pdf Diap. 7: filedes[0] se utiliza para leer y filedes[1] para escribir.'
    },
    {
      id: 'q-u4-03',
      unidad: 'U4',
      ref: 'Tuberias.pdf · Diap. 4 | practica2_minishell · Pág. 16',
      pregunta: 'Si una tubería almacena actualmente M bytes y un proceso ejecuta read(fd, buf, n) siendo M < n, ¿qué sucede?',
      opciones: [
        'La operación devuelve M (los bytes disponibles, eliminándolos de la tubería), sin bloquearse esperando los n - M restantes',
        'El proceso lector se bloquea hasta que se completen exactamente n bytes en la tubería',
        'read() devuelve -1 con error EPIPE',
        'La operación devuelve 0 (EOF) y deja los M bytes en la tubería'
      ],
      correcta: 0,
      explicacion: 'Tuberias.pdf Diap. 4: si M >= n devuelve n; si M < n devuelve M y elimina los datos leídos de la tubería.'
    },
    {
      id: 'q-u4-04',
      unidad: 'U4',
      ref: 'practica2_minishell · Págs. 14–16 | Tuberias.pdf · Diap. 4',
      pregunta: '¿Cuándo devuelve exactamente 0 (EOF) una operación read() sobre una tubería?',
      opciones: [
        'Cuando se han leído todos los datos que quedaban en la tubería y todos los descriptores del extremo de escritura están cerrados en todos los procesos',
        'Inmediatamente en cuanto la tubería se queda vacía aunque el proceso escritor siga vivo con fd[1] abierto',
        'Cuando el proceso padre cierra únicamente su descriptor de lectura fd[0]',
        'Cuando el proceso escritor llena el búfer circular de 4 KB'
      ],
      correcta: 0,
      explicacion: 'Págs. 14–16: para que read() devuelva 0 (EOF), deben haberse leído los datos restantes y cerrado TODOS los descriptores de escritura en todos los procesos.'
    },
    {
      id: 'q-u4-05',
      unidad: 'U4',
      ref: 'practica2_minishell · Págs. 15–16',
      pregunta: '¿Qué ocurre si un proceso intenta escribir con write() en una tubería cuyo extremo de lectura está cerrado en todos los procesos?',
      opciones: [
        'Se genera la señal SIGPIPE (termina el proceso por defecto); si se ignora o captura, write() falla con error EPIPE',
        'write() devuelve 0 indicando fin de archivo sin señal alguna',
        'El escritor se bloquea esperando a que algún proceso vuelva a abrir la tubería',
        'Los datos se descartan silenciosamente y write() devuelve n'
      ],
      correcta: 0,
      explicacion: 'Págs. 15–16: escribir sin lectores genera SIGPIPE; si se ignora o captura y continúa, la escritura falla con EPIPE.'
    },
    {
      id: 'q-u4-06',
      unidad: 'U4',
      ref: 'practica2_minishell · Pág. 17',
      pregunta: '¿Qué ventaja clave ofrece dup2(fd, new_fd) frente a close(new_fd); dup(fd);?',
      opciones: [
        'dup2() permite especificar explícitamente el descriptor destino new_fd (y lo cierra antes si estaba abierto y es distinto de fd), mientras que dup() usa el descriptor libre de menor valor',
        'dup2() crea automáticamente una tubería nueva si fd es -1',
        'dup2() cierra también el descriptor origen fd al terminar la duplicación',
        'dup() no sirve para descriptores de archivos regulares sino solo para sockets'
      ],
      correcta: 0,
      explicacion: 'Pág. 17: dup() siempre usa el descriptor libre más bajo (si otro menor estaba libre no devolvería STDOUT_FILENO); dup2() fuerza new_fd explícitamente.'
    },
    {
      id: 'q-u4-07',
      unidad: 'U4',
      ref: 'practica2_minishell · Pág. 17',
      pregunta: 'Según la especificación de dup2(fd, new_fd) en la página 17, ¿qué ocurre si fd y new_fd tienen exactamente el mismo valor (por ejemplo dup2(0, 0))?',
      opciones: [
        'No modifica (ni cierra) el descriptor y devuelve su valor',
        'Cierra el descriptor y devuelve -1',
        'Duplica el descriptor en el siguiente índice libre',
        'Provoca la señal SIGPIPE'
      ],
      correcta: 0,
      explicacion: 'Pág. 17: "Si ambos descriptores son iguales, dup2() no modifica el descriptor y devuelve su valor."'
    },
    {
      id: 'q-u4-08',
      unidad: 'U4',
      ref: 'practica2_minishell · Págs. 18–20 | Tuberias.pdf · Diap. 11',
      pregunta: 'En la implementación de "ls | wc -l", ¿por qué el proceso padre (shell) debe cerrar pipefd[0] y pipefd[1] después de crear ambos hijos?',
      opciones: [
        'Porque no utiliza la tubería y, si dejara pipefd[1] abierto, el proceso lector (wc -l) nunca detectaría EOF y quedaría bloqueado',
        'Para evitar que ls escriba antes de que nazca wc -l',
        'Para liberar los hijos del estado zombie sin llamar a waitpid()',
        'Porque execlp() falla si el proceso padre tiene algún descriptor abierto'
      ],
      correcta: 0,
      explicacion: 'Págs. 15 y 18–20: el padre hereda/posee ambos extremos; si no cierra pipefd[1], el kernel sigue viendo un escritor abierto y wc -l no recibe EOF.'
    },
    {
      id: 'q-u4-09',
      unidad: 'U4',
      ref: 'practica2_minishell · Pág. 15',
      pregunta: '¿Cuándo se liberan definitivamente una tubería y sus recursos asociados en el sistema operativo?',
      opciones: [
        'Cuando se cierran todos los descriptores que hacen referencia a ambos extremos en todos los procesos (perdiéndose los datos no leídos)',
        'Inmediatamente cuando el proceso padre ejecuta wait()',
        'En el instante en que el proceso escritor llama a execlp()',
        'Cuando se leen los primeros 4 KB de datos'
      ],
      correcta: 0,
      explicacion: 'Pág. 15: "La tubería y sus recursos asociados se liberan cuando se cierran todos los descriptores que hacen referencia a sus extremos en todos los procesos."'
    },

    /* ================= U5: Arquitectura y las 7 Fases de Minishell (11 preguntas) ================= */
    {
      id: 'q-u5-01',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 20',
      pregunta: '¿Cuál es el orden correcto de las 4 etapas del ciclo de ejecución de un intérprete de órdenes (sección 6.1)?',
      opciones: [
        'Imprimir el prompt -> Procesar la orden (parser) -> Interpretar la orden -> Ejecutar la orden',
        'Leer argumentos -> fork() -> Imprimir el prompt -> execvp()',
        'Interpretar la orden -> Imprimir el prompt -> Parser -> Liberar memoria',
        'Procesar tuberías -> Imprimir el prompt -> Parser -> waitpid()'
      ],
      correcta: 0,
      explicacion: 'Pág. 20: 1. Imprimir prompt, 2. Procesar la orden (parser), 3. Interpretar la orden (variables, metacaracteres, redirecciones, tuberías), 4. Ejecutar la orden.'
    },
    {
      id: 'q-u5-02',
      unidad: 'U5',
      ref: 'practica2_minishell · Págs. 21–23 (Fig. 8)',
      pregunta: 'En la minishell (Fase 1), ¿qué órdenes son internas y dónde se trata la orden "exit"?',
      opciones: [
        'cd, pwd, declare y umask en internas.c; exit se trata directamente en main() de minishell.c',
        'ls, cd, pwd y exit en internas.c; declare en ejecutar.c',
        'Todas las órdenes internas (incluida exit) crean un proceso hijo con fork()',
        'Solo cd y exit son internas; pwd y umask son externas ejecutadas con execvp()'
      ],
      correcta: 0,
      explicacion: 'Págs. 21–23: exit se trata directamente en main(); las internas proporcionadas en internas.c/.o son cd, pwd, declare y umask.'
    },
    {
      id: 'q-u5-03',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 22 y Anexo A (Fig. 10)',
      pregunta: '¿Qué archivo de cabecera NO se proporciona en el material inicial de la práctica y debe ser creado por el alumno?',
      opciones: [
        'ejecutar.h',
        'parser.h',
        'libmemoria.h',
        'redirecciones.h'
      ],
      correcta: 0,
      explicacion: 'Págs. 22 y 31: "El archivo ejecutar.h no se proporciona como material inicial. Debe crearlo el alumno con los prototipos necesarios para las funciones implementadas en ejecutar.c."'
    },
    {
      id: 'q-u5-04',
      unidad: 'U5',
      ref: 'practica2_minishell · Págs. 24–25 (Fig. 9)',
      pregunta: 'Si se llama a parser_orden("ls -l > archivo &", &ind_ent, &ind_sal, &backgr), ¿qué devuelve en los parámetros y en el array args[]?',
      opciones: [
        'args = {"ls", "-l", ">", "archivo", NULL}, ind_ent = -1, ind_sal = 2, backgr = 1 (eliminando "&")',
        'args = {"ls", "-l", ">", "archivo", "&", NULL}, ind_ent = -1, ind_sal = 2, backgr = 1',
        'args = {"ls", "-l", NULL}, ind_ent = -1, ind_sal = 2, backgr = 1',
        'args = {"ls", "-l", ">", "archivo", NULL}, ind_ent = 0, ind_sal = 3, backgr = 0'
      ],
      correcta: 0,
      explicacion: 'Pág. 25 y Fig. 9: parser_orden() conserva ">" y "archivo" en args[] (índices 2 y 3, indsalida=2), elimina "&" de args[] y activa background=1.'
    },
    {
      id: 'q-u5-05',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 24',
      pregunta: '¿Por qué parser_orden() elimina obligatoriamente el carácter "&" del array args[] devuelto?',
      opciones: [
        'Porque de lo contrario execvp() interpretaría "&" como un argumento más del programa, provocando un fallo en su ejecución',
        'Porque "&" es el terminador del array en lugar de NULL',
        'Porque el compilador gcc prohíbe cadenas con "&"',
        'Para que el proceso padre ejecute wait() sobre el hijo'
      ],
      correcta: 0,
      explicacion: 'Pág. 24 (Nota técnica): "Si no se elimina, execvp() interpretaría \'&\' como argumento, provocando un fallo en la ejecución."'
    },
    {
      id: 'q-u5-06',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 27 (Fase 5)',
      pregunta: 'En la Fase 5 (secuencias de órdenes separadas por ";"), ¿qué aspecto clave advierte la guía sobre strsep() o strtok()?',
      opciones: [
        'Que modifican la cadena que reciben como argumento, y las órdenes deben ejecutarse de izquierda a derecha',
        'Que ejecutan las órdenes en paralelo igual que "&"',
        'Que únicamente funcionan si las órdenes contienen tuberías',
        'Que requieren incluir obligatoriamente órdenes internas en las secuencias'
      ],
      correcta: 0,
      explicacion: 'Pág. 27: las órdenes se ejecutan de izquierda a derecha; las externas son obligatorias (internas opcional); strsep()/strtok() modifican la cadena recibida.'
    },
    {
      id: 'q-u5-07',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 28 (Fase 6)',
      pregunta: 'En la Fase 6, ¿qué dos redirecciones son obligatorias y qué funciones debe completar el alumno en redirecciones.c?',
      opciones: [
        'Entrada (<) y salida (>), implementando redirec_entrada() y redirec_salida()',
        'Entrada (<), salida (>) y error (2>), todas obligatorias en redirec_error()',
        'Únicamente redirec_salida() para > y >>',
        'redirec_pipe() y redirec_background()'
      ],
      correcta: 0,
      explicacion: 'Pág. 28: solo son obligatorias < y > (>> y 2> son opcionales), mediante redirec_entrada() y redirec_salida() en redirecciones.c.'
    },
    {
      id: 'q-u5-08',
      unidad: 'U5',
      ref: 'practica2_minishell · Págs. 28–29 (Fase 6)',
      pregunta: 'Además de abrir el archivo situado en args[indice+1] y devolver su descriptor, ¿qué debe hacer obligatoriamente redirec_entrada() / redirec_salida() sobre args[]?',
      opciones: [
        'Eliminar de args[] tanto el operador ("<" o ">") como el nombre del archivo',
        'Sustituir el operador por "--" y conservar el nombre del archivo',
        'Liberar todo el array args[] llamando a free_argumentos(args)',
        'Añadir "&" al final de args[]'
      ],
      correcta: 0,
      explicacion: 'Pág. 28: ambas funciones abren el archivo y eliminan la redirección completa (operador y nombre de archivo) de args[].'
    },
    {
      id: 'q-u5-09',
      unidad: 'U5',
      ref: 'practica2_minishell · Págs. 29–30 (Fase 7)',
      pregunta: 'En la Fase 7, para ejecutar una orden simple sin conexión a otras mediante tuberías, ¿qué valores se pasan en los parámetros entrada y salida de ejecutar_orden()?',
      opciones: [
        'entrada = 0 y salida = 1 (entrada y salida estándar)',
        'entrada = -1 y salida = -1',
        'entrada = 1 y salida = 2',
        'entrada = fds[0][0] y salida = fds[0][1]'
      ],
      correcta: 0,
      explicacion: 'Pág. 29: "Para ejecutar una orden simple sin conexión a otras órdenes mediante tuberías, se utilizarán los descriptores 0 para la entrada estándar y 1 para la salida estándar."'
    },
    {
      id: 'q-u5-10',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 30 (Fase 7)',
      pregunta: 'Para conectar nordenes órdenes simples mediante tuberías ("orden_1 | ... | orden_n"), ¿cuántas tuberías debe crear crear_pipes(nordenes)?',
      opciones: [
        'nordenes - 1 tuberías',
        'nordenes tuberías',
        'nordenes + 1 tuberías',
        '2 * nordenes tuberías'
      ],
      correcta: 0,
      explicacion: 'Pág. 30: "crear_pipes(int nordenes): se deberá implementar esta función para crear las nordenes-1 tuberías necesarias para conectar nordenes órdenes."'
    },
    {
      id: 'q-u5-11',
      unidad: 'U5',
      ref: 'practica2_minishell · Pág. 31 (Anexo A)',
      pregunta: '¿Qué función de libmemoria.c libera tanto el array de órdenes devuelto por parser_pipes() como la estructura dinámica de descriptores creada por crear_pipes()?',
      opciones: [
        'free_ordenes_pipes(char **ordenes, int **fds, int nordenes)',
        'free_argumentos(char **args)',
        'eliminar_salto_linea(char *buf)',
        'free_pipes_simple(int *fds)'
      ],
      correcta: 0,
      explicacion: 'Anexo A (Pág. 31): free_argumentos() libera lo de parser_orden(); free_ordenes_pipes() libera el array de parser_pipes() y la estructura de crear_pipes().'
    },

    /* ================= U6: Organización, Evaluación y Prueba PL2 (7 preguntas) ================= */
    {
      id: 'q-u6-01',
      unidad: 'U6',
      ref: 'Instrucciones-practica2 · Pág. 2',
      pregunta: 'En la organización del trabajo por fases, ¿qué rol es responsable de diseñar y ejecutar los casos de prueba relevantes y comprobar que las correcciones resuelven los fallos?',
      opciones: [
        'Evaluador (E)',
        'Líder (L)',
        'Documentalista (D)',
        'Programador (P)'
      ],
      correcta: 0,
      explicacion: 'Instrucciones Pág. 2: el Evaluador (E) determina casos de prueba, ejecuta pruebas, comunica errores a P y L, y verifica las correcciones.'
    },
    {
      id: 'q-u6-02',
      unidad: 'U6',
      ref: 'Instrucciones-practica2 · Págs. 4–6',
      pregunta: 'Si en un grupo de 4 alumnos un estudiante no tuvo el rol de Programador en la Fase 6 ni en la Fase 7, ¿qué puede exigirse en la prueba individual PL2?',
      opciones: [
        'Puede incluir preguntas sobre cualquiera de las 7 fases y decisiones de implementación, independientemente del rol desempeñado',
        'Solo se le evalúa de las fases en las que figuró como Programador (P) o Líder (L)',
        'Está exento de preguntas sobre tuberías y redirecciones',
        'Solo se evalúa el uso individual de GitHub sin preguntas técnicas'
      ],
      correcta: 0,
      explicacion: 'Instrucciones Págs. 5–6 y Guía Pág. 30: "La prueba podrá incluir preguntas sobre cualquiera de las fases de la práctica, independientemente del rol desempeñado."'
    },
    {
      id: 'q-u6-03',
      unidad: 'U6',
      ref: 'Instrucciones-practica2 · Págs. 5–6',
      pregunta: 'Dentro de la entrega grupal E2 (0,8 puntos), ¿qué criterio de la RúbricaPE2-práctica2 se valora de forma INDIVIDUAL?',
      opciones: [
        'El uso de GitHub durante el desarrollo de la práctica',
        'La existencia de la regla clean en el Makefile',
        'La redacción de la portada de la memoria PDF',
        'La implementación de la orden exit en main()'
      ],
      correcta: 0,
      explicacion: 'Instrucciones Pág. 6: "salvo el criterio relativo al uso de GitHub durante el desarrollo de la práctica, cuya valoración es individual."'
    },
    {
      id: 'q-u6-04',
      unidad: 'U6',
      ref: 'Instrucciones-practica2 · Pág. 6 | información_prueba2.md',
      pregunta: '¿Cuál es la ponderación exacta de la Práctica 2 en la nota final de Sistemas Operativos?',
      opciones: [
        '1,5 puntos sobre 10 en total: 0,8 puntos (8%) la entrega grupal E2 y 0,7 puntos (7%) la prueba individual PL2',
        '1,0 punto sobre 10: 0,5 la entrega grupal y 0,5 la prueba PL2',
        '2,0 puntos sobre 10: 1,2 la entrega grupal y 0,8 la prueba PL2',
        '0,7 puntos en total entre código y prueba escrita'
      ],
      correcta: 0,
      explicacion: 'Instrucciones Pág. 5–6 e información_prueba2.md: total 1,5 puntos/10 (15%), repartidos en E2 = 0,8 puntos (8%) y PL2 = 0,7 puntos (7%).'
    },
    {
      id: 'q-u6-05',
      unidad: 'U6',
      ref: 'información_prueba2.md',
      pregunta: 'Según el anuncio oficial de la Prueba PL2, ¿cuál es el formato exacto y el sistema de penalización del examen?',
      opciones: [
        '9 preguntas (8 tipo test de 4 opciones donde los fallos descuentan un 20% y blanco 0 + 1 pregunta de respuesta corta), duración aprox. 30 min',
        '20 preguntas tipo test sin penalización por fallo, duración 60 min',
        '10 preguntas tipo test donde cada fallo descuenta un 33% y sin pregunta corta',
        'Únicamente 2 ejercicios largos de programación en papel sin preguntas tipo test'
      ],
      correcta: 0,
      explicacion: 'información_prueba2.md: 9 preguntas en total (8 test con 4 alternativas y -20% por incorrecta + 1 pregunta de respuesta corta), duración ~30 minutos.'
    },
    {
      id: 'q-u6-06',
      unidad: 'U6',
      ref: 'Instrucciones-practica2 · Pág. 5',
      pregunta: '¿Dónde debe entregarse obligatoriamente la Memoria en formato PDF de la Práctica 2?',
      opciones: [
        'Tanto en GitHub Classroom 50 como en Blackboard',
        'Únicamente subida al repositorio GitHub del grupo',
        'Solo en papel al inicio de la prueba PL2',
        'Solo por correo electrónico al profesor de teoría'
      ],
      correcta: 0,
      explicacion: 'Instrucciones Pág. 5: "La memoria deberá entregarse en formato PDF tanto en Classroom 50 como en Blackboard."'
    },
    {
      id: 'q-u6-07',
      unidad: 'U6',
      ref: 'practica2_minishell · Anexo A (Fig. 10)',
      pregunta: 'Según el diagrama modular del Anexo A (Fig. 10), ¿qué módulos invoca directamente ejecutar.c?',
      opciones: [
        'libmemoria.c, parser.c y redirecciones.c',
        'entrada_minishell.c e internas.c',
        'minishell.c y libmemoria.c exclusivamente',
        'internas.c y redirecciones.c'
      ],
      correcta: 0,
      explicacion: 'Anexo A Fig. 10(a): ejecutar.c incluye ejecutar.h, parser.h, libmemoria.h y redirecciones.h e invoca funciones de libmemoria.c, parser.c y redirecciones.c.'
    }
  ];
})(window);
