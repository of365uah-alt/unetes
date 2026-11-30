(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  SSOO.ejercicios = [
    {
      id: 'ej-2-1',
      num: '2.1',
      title: 'Compilación separada y enlazado: principal.c, sumar.h y sumar.c',
      source: 'conceptos(5).pdf · Diap. 5',
      level: 'Básico',
      tags: ['GCC', 'Compilación separada', '-g', '-Wall', '-c'],
      enunciado:
        'Dado un proyecto compuesto por tres archivos:\n' +
        '• sumar.h: int sumar(int, int);\n' +
        '• sumar.c: definición de int sumar(int sumando1, int sumando2)\n' +
        '• principal.c: función main() que llama a sumar(a, b) e imprime "Resultado suma: %d\\n".\n\n' +
        'Indica la secuencia de órdenes GCC necesaria para compilar ambos módulos por separado con información de depuración y avisos activados, y enlazarlos finalmente en el ejecutable "programa".',
      decisiones: [
        'Compilar cada archivo fuente .c por separado con la opción -c detiene a GCC justo tras el ensamblado (as), generando principal.o y sumar.o sin invocar aún al enlazador (ld).',
        'Incluir -g en la compilación añade tablas de símbolos para poder depurar posteriormente con GDB, y -Wall activa todos los avisos relevantes.',
        'En el paso final se pasan ambos objetos (principal.o sumar.o) a gcc sin -c y con -o programa para invocar al enlazador ld y obtener el ejecutable.'
      ],
      errores: [
        'Ejecutar gcc -c principal.c sumar.c -o programa falla porque -c no puede combinarse con varios fuentes y un único -o.',
        'Omitir sumar.o en el paso de enlazado provoca un error de referencia indefinida ("undefined reference to sumar") en ld.',
        'Intentar ejecutar "programa" en lugar de "./programa" cuando el directorio actual (.) no está en $PATH.'
      ],
      solucionHtml:
        '<p>Secuencia exacta de compilación y enlazado propuesta en la diapositiva 5:</p>' +
        '<pre data-lang="bash"><code># 1. Compilar principal.c a código objeto (sin enlazar)\ngcc -g -Wall -c principal.c\n\n# 2. Compilar sumar.c a código objeto (sin enlazar)\ngcc -g -Wall -c sumar.c\n\n# 3. Enlazar los archivos objeto en el ejecutable final\ngcc -g -Wall principal.o sumar.o -o programa\n\n# 4. Ejecutar desde el directorio actual\n./programa</code></pre>' +
        '<div class="callout callout-ok"><strong>Observación sobre el ejemplo de clase:</strong> En <code>principal.c</code> (Diap. 5), se incluye el prototipo <code>int sumar(int, int);</code> directamente en <code>principal.c</code>; lo recomendable en proyectos modulares es hacer <code>#include "sumar.h"</code> en ambos <code>.c</code> para evitar discrepancias de firma.</div>'
    },
    {
      id: 'ej-2-2',
      num: '2.2',
      title: 'Construcción de un Makefile correcto vs Makefile incorrecto',
      source: 'conceptos(5).pdf · Diap. 15–16 | practica2_minishell_2026-2027.pdf · Pág. 27',
      level: 'Básico',
      tags: ['Make', 'Makefile', '.PHONY', 'libshell.a', 'Fase 4'],
      enunciado:
        'Analiza el ejemplo de Makefile correcto e incorrecto para el programa "saludos" (Diap. 15–16) y construye el Makefile completo de la aplicación minishell (Fase 4 + Fase 6) sabiendo que:\n' +
        '• parser.o e internas.o deben empaquetarse en la biblioteca estática libshell.a.\n' +
        '• minishell se enlaza con minishell.o, entrada_minishell.o, ejecutar.o, libmemoria.o, redirecciones.o y libshell.a.\n' +
        '• Debe existir una regla ficticia clean.',
      decisiones: [
        'El objetivo principal (minishell) debe colocarse siempre al principio del Makefile para que al ejecutar "make" sin argumentos sea el objetivo por defecto.',
        'Cada archivo .o depende tanto de su .c como de todos los .h que incluye (según el grafo de dependencias del Anexo A, Fig. 10).',
        'libshell.a depende de parser.o e internas.o y se actualiza con "ar -rs libshell.a parser.o internas.o". El enlazado final usa "-L. -lshell" tras los .o que dependen de ella.',
        'Se declara ".PHONY: clean" para garantizar que "make clean" funcione aunque exista un archivo llamado clean.'
      ],
      errores: [
        'Error típico (Diap. 16): escribir una única regla que compila directamente los .c en lugar de usar los .o ("saludos: saludos.o ... -> gcc ... saludos.c bienvenida.c -o saludos"). Eso anula la compilación incremental.',
        'Usar espacios en lugar de un carácter <TAB> al inicio de las órdenes (provoca "missing separator. Stop.").',
        'Poner "-lshell -L." antes de los .o que usan sus símbolos: el enlazador ld resuelve símbolos estáticos de izquierda a derecha, por lo que las bibliotecas van al final.'
      ],
      diagram: {
        title: 'Proceso de compilación y generación de libshell.a y minishell (Anexo A, Fig. 10b)',
        spec: {
          type: 'flow',
          nodes: [
            { id: 'pc', x: 20, y: 20, w: 125, h: 34, label: 'parser.c', tone: 'blue', mono: true },
            { id: 'ic', x: 20, y: 66, w: 125, h: 34, label: 'internas.c', tone: 'blue', mono: true },
            { id: 'ec', x: 20, y: 122, w: 150, h: 34, label: 'entrada_minishell.c', tone: 'green', mono: true },
            { id: 'xc', x: 20, y: 168, w: 125, h: 34, label: 'ejecutar.c', tone: 'amber', mono: true },
            { id: 'mc', x: 20, y: 214, w: 125, h: 34, label: 'libmemoria.c', tone: 'green', mono: true },
            { id: 'rc', x: 20, y: 260, w: 140, h: 34, label: 'redirecciones.c', tone: 'amber', mono: true },
            { id: 'nc', x: 20, y: 306, w: 125, h: 34, label: 'minishell.c', tone: 'amber', mono: true },

            { id: 'po', x: 215, y: 20, w: 125, h: 34, label: 'parser.o', tone: 'gray', mono: true },
            { id: 'io', x: 215, y: 66, w: 125, h: 34, label: 'internas.o', tone: 'gray', mono: true },
            { id: 'eo', x: 215, y: 122, w: 155, h: 34, label: 'entrada_minishell.o', tone: 'gray', mono: true },
            { id: 'xo', x: 215, y: 168, w: 125, h: 34, label: 'ejecutar.o', tone: 'gray', mono: true },
            { id: 'mo', x: 215, y: 214, w: 125, h: 34, label: 'libmemoria.o', tone: 'gray', mono: true },
            { id: 'ro', x: 215, y: 260, w: 140, h: 34, label: 'redirecciones.o', tone: 'gray', mono: true },
            { id: 'no', x: 215, y: 306, w: 125, h: 34, label: 'minishell.o', tone: 'gray', mono: true },

            { id: 'lib', x: 420, y: 36, w: 160, h: 52, label: 'libshell.a\n(ar -rs)', tone: 'purple', mono: true },
            { id: 'ld', x: 640, y: 155, w: 120, h: 64, label: 'Enlazador\n(ld)', tone: 'amber' },
            { id: 'bin', x: 815, y: 161, w: 135, h: 52, label: 'minishell\n(ejecutable)', tone: 'green', mono: true }
          ],
          edges: [
            { from: 'pc', to: 'po' }, { from: 'ic', to: 'io' }, { from: 'ec', to: 'eo' },
            { from: 'xc', to: 'xo' }, { from: 'mc', to: 'mo' }, { from: 'rc', to: 'ro' }, { from: 'nc', to: 'no' },
            { from: 'po', to: 'lib' }, { from: 'io', to: 'lib' },
            { from: 'lib', to: 'ld' }, { from: 'eo', to: 'ld' }, { from: 'xo', to: 'ld' },
            { from: 'mo', to: 'ld' }, { from: 'ro', to: 'ld' }, { from: 'no', to: 'ld' },
            { from: 'ld', to: 'bin' }
          ]
        }
      },
      solucionHtml:
        '<pre data-lang="makefile"><code>CC = gcc\nCFLAGS = -g -Wall\nOBJS = minishell.o entrada_minishell.o ejecutar.o libmemoria.o redirecciones.o\n\nminishell: $(OBJS) libshell.a\n\t$(CC) $(CFLAGS) $(OBJS) -L. -lshell -o minishell\n\nlibshell.a: parser.o internas.o\n\tar -rs libshell.a parser.o internas.o\n\nminishell.o: minishell.c internas.h entrada_minishell.h ejecutar.h\n\t$(CC) $(CFLAGS) -c minishell.c\n\nentrada_minishell.o: entrada_minishell.c entrada_minishell.h\n\t$(CC) $(CFLAGS) -c entrada_minishell.c\n\nejecutar.o: ejecutar.c ejecutar.h parser.h libmemoria.h redirecciones.h\n\t$(CC) $(CFLAGS) -c ejecutar.c\n\nredirecciones.o: redirecciones.c redirecciones.h\n\t$(CC) $(CFLAGS) -c redirecciones.c\n\nlibmemoria.o: libmemoria.c libmemoria.h\n\t$(CC) $(CFLAGS) -c libmemoria.c\n\nparser.o: parser.c parser.h\n\t$(CC) $(CFLAGS) -c parser.c\n\ninternas.o: internas.c internas.h libmemoria.h parser.h\n\t$(CC) $(CFLAGS) -c internas.c\n\n.PHONY: clean\nclean:\n\trm -f minishell libshell.a *.o</code></pre>'
    },
    {
      id: 'ej-2-3',
      num: '2.3',
      title: 'Depuración guiada con GDB de ejemplo_gdb.c (19 pasos de clase)',
      source: 'conceptos(5).pdf · Diap. 19–22',
      level: 'Intermedio',
      tags: ['GDB', 'Segmentation fault', 'argv[argc]', 'step vs next'],
      enunciado:
        'Se dispone del código ejemplo_gdb.c (Diap. 19–20):\n' +
        '• Línea 8: int main(int argc, char *argv[])\n' +
        '• Línea 12: nomprograma = argv[0];\n' +
        '• Línea 14-15: printf(...) x 2\n' +
        '• Línea 17: for (i = 1; i <= argc; i++)\n' +
        '• Línea 19: ptr = malloc(strlen(argv[i])+1);\n' +
        '• Línea 20: strcpy(ptr, argv[i]);\n' +
        '• Línea 22: if (imprimir) printf(" %s\\n", ptr);\n' +
        '• Línea 25: free(ptr);\n\n' +
        'Resuelve los 19 pasos de depuración propuestos en las diapositivas 21–22 e identifica el error del programa.',
      decisiones: [
        'Compilar primero sin -g ("gcc -Wall ejemplo_gdb.c -o ejemplo_gdb") y ejecutar "./ejemplo_gdb -l" produce una violación de segmento (Segmentation fault) al intentar leer más allá del último argumento válido.',
        'Recompilar con "gcc -g -Wall ejemplo_gdb.c -o ejemplo_gdb" e iniciar "gdb ./ejemplo_gdb" permite inspeccionar línea por línea con "next" (sin entrar en printf/malloc/strlen) y "print".',
        'En la segunda iteración cuando se pasa "-l" como único argumento, argc vale 2 (argv[0]="./ejemplo_gdb", argv[1]="-l", argv[2]=NULL). Al cumplirse i <= argc para i = 2, strlen(argv[2]) desreferencia NULL.'
      ],
      errores: [
        'Confundir "step" (entra dentro del código fuente/ensamblador de funciones como printf o strlen) con "next" (ejecuta la llamada completa sin entrar en ella, como pide el paso 12 y 16).',
        'Olvidar "set args -l" antes de "run" dentro de gdb (sin ello argc sería 1 y el fallo ocurriría ya en i = 1).',
        'Creer que el fallo está en malloc(0) cuando realmente ocurre antes, al evaluar strlen(argv[2]) con argv[2] == NULL.'
      ],
      solucionHtml:
        '<p><strong>Comandos GDB paso a paso (Diap. 21–22):</strong></p>' +
        '<pre data-lang="bash"><code># Pasos 1–3: Compilar sin -g, probar con -l (falla con SIGSEGV) y recompilar con -g\ngcc -Wall ejemplo_gdb.c -o ejemplo_gdb\n./ejemplo_gdb -l\ngcc -g -Wall ejemplo_gdb.c -o ejemplo_gdb\n\n# Pasos 4–9: Iniciar gdb, ayuda, funciones, argumentos y puntos de ruptura\ngdb ./ejemplo_gdb\n(gdb) help\n(gdb) info functions\n(gdb) set args -l\n(gdb) run          # Se produce SIGSEGV en strlen(argv[2])\n(gdb) break 8\n(gdb) break 17\n(gdb) break 22\n\n# Pasos 10–19: Traza hasta el fallo\n(gdb) run          # Para en línea 8 (main)\n(gdb) next         # Ejecuta línea 12\n(gdb) next         # Primer printf (sin entrar)\n(gdb) next         # Segundo printf (sin entrar)\n(gdb) next         # Entra en for (línea 17)\n(gdb) print i      # Muestra i = 1\n(gdb) continue     # Avanza hasta breakpoint en línea 22\n(gdb) next         # Línea 23 (printf)\n(gdb) next         # Línea 25 (free)\n(gdb) next         # Vuelve a línea 17 (segunda iteración)\n(gdb) print i      # i = 2 (igual a argc!)\n(gdb) print argv[2]# 0x0 (NULL)\n(gdb) next         # En línea 19, strlen(argv[2]) provoca Segmentation fault</code></pre>' +
        '<div class="callout callout-ok"><strong>Error detectado y corrección:</strong> La condición del bucle es <code>i &lt;= argc</code> en lugar de <code>i &lt; argc</code>. En C, los argumentos válidos ocupan índices de <code>0</code> a <code>argc - 1</code>, y <code>argv[argc]</code> es siempre <code>NULL</code>.</div>'
    },
    {
      id: 'ej-2-4',
      num: '2.4',
      title: 'Uso de sigaction() para SIGALRM e ignorar SIGINT',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 12–13',
      level: 'Intermedio',
      tags: ['sigaction', 'SIGALRM', 'SIGINT', 'SIG_IGN', 'Condición de carrera'],
      enunciado:
        'Explica el funcionamiento línea a línea del programa de ejemplo de la sección 5.1.1 (Págs. 12–13) que imprime un mensaje cada 5 segundos al recibir SIGALRM e ignora SIGINT (Ctrl+C), y justifica por qué utiliza write() dentro del manejador y qué problema de sincronización tiene alarm(5) + pause().',
      decisiones: [
        'Se inicializa siempre act.sa_mask con sigemptyset(&act.sa_mask) y act.sa_flags = 0 antes de invocar sigaction(), evitando basura en la pila.',
        'Dentro del manejador tratar_alarma(int sennal) se utiliza write(STDOUT_FILENO, mensaje, sizeof(mensaje) - 1) en lugar de printf(), porque write() es segura frente a señales asíncronas (async-signal-safe).',
        'Para ignorar SIGINT se reutiliza la estructura act cambiando act.sa_handler = SIG_IGN y llamando a sigaction(SIGINT, &act, NULL).'
      ],
      errores: [
        'No inicializar sa_mask ni sa_flags antes de llamar a sigaction() puede provocar bloqueo aleatorio de señales o flags espurios.',
        'Creer que alarm(5); pause(); es una sincronización robusta: si SIGALRM llega antes de que el proceso ejecute pause() (p. ej. por desplanificación de CPU), pause() se quedará bloqueado indefinidamente esperando otra señal.'
      ],
      solucionHtml:
        '<pre data-lang="c"><code>void tratar_alarma(int sennal)\n{\n    const char mensaje[] = "Se activa la alarma\\n\\n";\n    (void)sennal;\n    (void)write(STDOUT_FILENO, mensaje, sizeof(mensaje) - 1);\n}\n\nint main(void)\n{\n    struct sigaction act;\n    if (sigemptyset(&act.sa_mask) == -1) { perror("sigemptyset"); return 1; }\n    act.sa_handler = tratar_alarma;\n    act.sa_flags = 0;\n    if (sigaction(SIGALRM, &act, NULL) == -1) { perror("sigaction SIGALRM"); return 1; }\n\n    act.sa_handler = SIG_IGN;\n    if (sigaction(SIGINT, &act, NULL) == -1) { perror("sigaction SIGINT"); return 1; }\n\n    for (;;) {\n        alarm(5);\n        pause();\n    }\n    return 0;\n}</code></pre>' +
        '<p><strong>Comportamiento al ejecutar:</strong> Cada 5 segundos el núcleo envía <code>SIGALRM</code>, se ejecuta <code>tratar_alarma</code> y <code>pause()</code> retorna permitiendo la siguiente iteración. Al pulsar <code>Ctrl+C</code>, <code>SIGINT</code> es ignorada y el programa no termina. La solución robusta a la condición de carrera de <code>alarm()+pause()</code> consiste en bloquear la señal y esperar atómicamente con <code>sigsuspend()</code> (Pág. 13).</p>'
    },
    {
      id: 'ej-2-5',
      num: '2.5',
      title: 'Implementación completa de la tubería ls | wc -l en C',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 18–20 (Fig. 6) | Tuberias.pdf · Diap. 10–11',
      level: 'Avanzado',
      tags: ['pipe', 'fork', 'dup2', 'close', 'execlp', 'waitpid', 'EINTR'],
      enunciado:
        'Describe detalladamente las acciones del proceso padre y de los dos procesos hijos en la implementación oficial de "ls | wc -l" (Págs. 18–20) y justifica el orden exacto de cada cierre de descriptor y de esperar_hijo().',
      decisiones: [
        'El padre debe llamar a pipe(pipefd) ANTES de los fork() para que ambos hijos hereden los mismos descriptores pipefd[0] (lectura) y pipefd[1] (escritura).',
        'El hijo 1 (ls) cierra pipefd[0] (no lee), redirige STDOUT_FILENO hacia pipefd[1] con dup2(pipefd[1], STDOUT_FILENO) y cierra pipefd[1] antes de execlp("ls", ...).',
        'El hijo 2 (wc -l) cierra pipefd[1] (no escribe), redirige STDIN_FILENO desde pipefd[0] con dup2(pipefd[0], STDIN_FILENO) y cierra pipefd[0] antes de execlp("wc", ...).',
        'El padre cierra pipefd[0] y pipefd[1] inmediatamente tras el segundo fork() (si no cerrara pipefd[1], wc -l nunca recibiría EOF y quedaría colgado). Luego espera a ambos hijos reintentando waitpid() si falla con EINTR.'
      ],
      errores: [
        'Olvidar cerrar pipefd[1] en el padre o en el hijo 2: wc -l lee los datos de ls y después queda bloqueado esperando más escritura porque el extremo pipefd[1] sigue abierto.',
        'Llamar a waitpid() para el hijo 1 ANTES de crear al hijo 2 o antes de cerrar pipefd[1] en el padre: si ls produce más de 4 KB (tamaño del búfer del pipe) se bloquearía esperando a que alguien lea.',
        'Usar exit() en lugar de _exit(EXIT_FAILURE) dentro del hijo tras un fallo de dup2() o execlp().'
      ],
      diagram: {
        title: 'Flujo completo de ls | wc -l (Tuberias.pdf · Diap. 10–11 / Fig. 6)',
        spec: {
          type: 'pipe-scene',
          showParent: true,
          parentLines: ['Proceso padre (shell)', 'close(pipefd[0]); close(pipefd[1]);', 'esperar_hijo(pid1) y esperar_hijo(pid2)'],
          pipes: ['pipefd[0..1]'],
          stages: [
            { title: 'Hijo 1 (pid1)', cmd: 'execlp("ls", "ls", NULL)', fdNote: 'dup2(pipefd[1], 1)', tone: 'blue' },
            { title: 'Hijo 2 (pid2)', cmd: 'execlp("wc", "wc", "-l", NULL)', fdNote: 'dup2(pipefd[0], 0)', tone: 'purple' }
          ],
          footerNote: 'Con WIFEXITED(estado) y WEXITSTATUS(estado) == 0 el padre verifica si ambos hijos terminaron con éxito.'
        }
      },
      solucionHtml:
        '<p>Puntos clave de verificación del código oficial (Págs. 18–20):</p>' +
        '<ul>' +
          '<li><code>esperar_hijo(pid, &amp;estado)</code> envuelve <code>waitpid(pid, estado, 0)</code> en un bucle <code>do { ... } while (resultado == -1 && errno == EINTR);</code> para resistir interrupciones por señales.</li>' +
          '<li>Si falla el segundo <code>fork()</code>, el código limpia cerrando <code>pipefd[0]</code> y <code>pipefd[1]</code> y esperando a <code>pid1</code> para no dejar un zombie.</li>' +
          '<li>Tras esperar a ambos hijos, devuelve <code>EXIT_SUCCESS</code> únicamente si ambos verifican <code>WIFEXITED(st) && WEXITSTATUS(st) == 0</code>.</li>' +
        '</ul>'
    },
    {
      id: 'ej-2-6',
      num: '2.6',
      title: 'FASE 1: Implementación del ciclo principal en minishell.c',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 21–23 (Código 1, Fig. 8)',
      level: 'Básico',
      tags: ['Fase 1', 'minishell.c', 'exit', 'es_ord_interna', 'ejecutar.h'],
      enunciado:
        'A partir del esqueleto Código 1 de minishell.c y del diagrama de flujo de la Figura 8, implementa el cuerpo del bucle while (1) en main() teniendo en cuenta las funciones proporcionadas en entrada_minishell.c e internas.c y el tratamiento de la orden "exit".',
      decisiones: [
        'Cada iteración imprime el prompt con imprimir_prompt() y lee la línea en buf[BUFSIZ] mediante leer_linea_ordenes(buf).',
        'La orden "exit" se comprueba directamente en main() con strcmp(buf, "exit") == 0 para romper el bucle (break) o salir con return 0.',
        'Si es_ord_interna(buf) devuelve 1 (cd, pwd, declare, umask), se invoca ejecutar_ord_interna(buf) en el propio proceso minishell (sin fork()).',
        'Si no es interna (Fase 2 en adelante), se invoca ejecutar_linea_ordenes(buf), cuyo prototipo debe declararse en el archivo ejecutar.h creado por el alumno.'
      ],
      errores: [
        'Intentar ejecutar "cd" o "exit" dentro de un proceso hijo creado con fork(): cambiaría el directorio del hijo y terminaría el hijo, sin afectar a la minishell padre.',
        'Olvidar crear la cabecera ejecutar.h (no viene en el material inicial) o no incluirla en minishell.c, generando "implicit declaration of function".',
        'No comprobar si la cadena leída está vacía (usuario pulsa solo Enter) antes de enviarla a ejecutar_linea_ordenes().'
      ],
      solucionHtml:
        '<pre data-lang="c"><code>/* ejecutar.h (creado por el alumno) */\n#ifndef EJECUTAR_H\n#define EJECUTAR_H\n#include &lt;sys/types.h&gt;\n\nvoid ejecutar_linea_ordenes(const char *orden);\npid_t ejecutar_orden(const char *orden, int *pbackgr); /* Fase 2-6 */\n/* En Fase 7: pid_t ejecutar_orden(const char *orden, int entrada, int salida, int *pbackgr); */\n#endif\n\n/* Dentro de while (1) en minishell.c (Fase 1 + conexión Fase 2) */\nwhile (1)\n{\n    imprimir_prompt();\n    leer_linea_ordenes(buf);\n    if (strcmp(buf, "exit") == 0) {\n        break;\n    }\n    if (strlen(buf) == 0) {\n        continue;\n    }\n    if (es_ord_interna(buf)) {\n        ejecutar_ord_interna(buf);\n    } else {\n        ejecutar_linea_ordenes(buf);\n    }\n}</code></pre>'
    },
    {
      id: 'ej-2-7',
      num: '2.7',
      title: 'FASE 2 y FASE 3: Primer plano, segundo plano (&) y manejador SIGCHLD',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 23–26 (Código 2, Fig. 9)',
      level: 'Intermedio',
      tags: ['Fase 2', 'Fase 3', 'parser_orden', 'fork', 'execvp', 'SIGCHLD', 'WNOHANG'],
      enunciado:
        'Completa ejecutar_orden() y ejecutar_linea_ordenes() de ejecutar.c (Código 2) para ejecutar órdenes externas simples tanto en primer plano como en segundo plano (&), e implementa el manejador de SIGCHLD mediante sigaction() para evitar procesos zombie tras ejecutar "sleep 12 &" y "sleep 10 &".',
      decisiones: [
        'parser_orden(orden, &indice_ent, &indice_sal, pbackgr) devuelve el array dinámico args terminado en NULL y asigna *pbackgr = 1 si la orden terminaba en "&" (eliminando el "&" de args).',
        'En el hijo (pid == 0) se llama a execvp(args[0], args); si falla, perror() y _exit(EXIT_FAILURE).',
        'En el padre, ejecutar_orden() libera siempre la memoria de args con free_argumentos(args) y devuelve pid.',
        'En ejecutar_linea_ordenes(), si backgr == 0 (primer plano), el padre espera con waitpid(pid, &status, 0); si backgr == 1 (segundo plano), no espera y retorna para mostrar el prompt inmediatamente.',
        'En minishell.c (antes del while(1)), se instala con sigaction() un manejador para SIGCHLD que hace un bucle while (waitpid(-1, &status, WNOHANG) > 0) ; para recoger cualquier hijo en background terminado.'
      ],
      errores: [
        'Liberar args[] ANTES de fork() (el hijo necesita args para execvp) o olvidar llamar a free_argumentos(args) en el padre (fuga de memoria).',
        'Usar signal(SIGCHLD, ...) en lugar de sigaction(), prohibido explícitamente en la Fase 3 (Pág. 26).',
        'No usar bucle en el manejador de SIGCHLD: si dos hijos en background terminan casi a la vez, las señales pendientes pueden colapsar en una sola entrega y un único waitpid() dejaría un zombie.',
        'Confundir la limitación conocida de la solución básica: el manejador SIGCHLD puede recoger también un hijo en primer plano si no se protege/ignora o si no se controla con sigprocmask/PID.'
      ],
      diagram: {
        title: 'Estructura devuelta por parser_orden("ls -l > archivo &", ...) (Fig. 9)',
        spec: {
          type: 'parser-array',
          orden: 'ls -l > archivo &',
          tokens: ['ls', '-l', '>', 'archivo'],
          indentrada: -1,
          indsalida: 2,
          background: 1
        }
      },
      solucionHtml:
        '<pre data-lang="c"><code>/* Manejador SIGCHLD en minishell.c (Fase 3) */\nstatic void manejar_sigchld(int sig)\n{\n    int saved_errno = errno;\n    (void)sig;\n    while (waitpid(-1, NULL, WNOHANG) &gt; 0) {\n        /* Recoge procesos hijos terminados sin bloquear */\n    }\n    errno = saved_errno;\n}\n\n/* Instalación en main() con sigaction() */\nstruct sigaction sa;\nsigemptyset(&sa.sa_mask);\nsa.sa_handler = manejar_sigchld;\nsa.sa_flags = SA_RESTART;\nif (sigaction(SIGCHLD, &sa, NULL) == -1) {\n    perror("sigaction SIGCHLD");\n    exit(EXIT_FAILURE);\n}\n\n/* ejecutar.c (Fases 2 y 3) */\npid_t ejecutar_orden(const char *orden, int *pbackgr)\n{\n    char **args;\n    pid_t pid;\n    int indice_ent = -1, indice_sal = -1;\n\n    if ((args = parser_orden(orden, &indice_ent, &indice_sal, pbackgr)) == NULL)\n        return -1;\n\n    pid = fork();\n    if (pid == -1) {\n        perror("fork");\n        free_argumentos(args);\n        return -1;\n    }\n    if (pid == 0) {\n        execvp(args[0], args);\n        perror("execvp");\n        free_argumentos(args);\n        _exit(EXIT_FAILURE);\n    }\n    free_argumentos(args);\n    return pid;\n}\n\nvoid ejecutar_linea_ordenes(const char *orden)\n{\n    pid_t pid;\n    int backgr = 0, status;\n    pid = ejecutar_orden(orden, &backgr);\n    if (pid &gt; 0 &amp;&amp; !backgr) {\n        waitpid(pid, &status, 0);\n    }\n}</code></pre>'
    },
    {
      id: 'ej-2-8',
      num: '2.8',
      title: 'FASE 5 y FASE 6: Secuencias (;) y redirecciones (< y >)',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 27–29 (Código 3)',
      level: 'Avanzado',
      tags: ['Fase 5', 'Fase 6', 'strsep', 'strtok', 'redirec_entrada', 'redirec_salida', 'open', 'dup2'],
      enunciado:
        'Explica cómo implementar secuencias de órdenes separadas por ";" (Fase 5) y completa las funciones redirec_entrada() y redirec_salida() de redirecciones.c (Código 3, Fase 6) junto con su integración en ejecutar_orden() para líneas como "sort < /etc/passwd > ordenado_passwd &".',
      decisiones: [
        'En Fase 5, como strsep() o strtok() modifican la cadena recibida y ejecutar_linea_ordenes(const char *orden) recibe const char *, debe duplicarse la cadena (p. ej. strdup(orden)) antes de trocear por ";" y liberarse al acabar.',
        'En Fase 6, las redirecciones deben aplicarse SOLO en el proceso hijo (o restaurarse si se hicieran fuera, pero en órdenes externas se abren en el hijo o se pasan al hijo y se cierran en el padre) para no alterar permanentemente stdin/stdout de la minishell padre.',
        'redirec_entrada(args, indice_entrada, &entrada) abre args[indice_entrada + 1] con O_RDONLY, guarda el fd en *entrada y compacta args[] eliminando tanto "<" como el nombre de archivo (desplazando los punteros restantes o poniendo NULL si estaban al final y liberando las dos cadenas eliminadas si procede).',
        'redirec_salida(args, indice_salida, &salida) abre args[indice_salida + 1] con O_WRONLY | O_CREAT | O_TRUNC y permisos 0644 (o 0666 & ~umask), guarda el fd en *salida y elimina ">" y el nombre del archivo de args[].'
      ],
      errores: [
        'Aplicar dup2() en el proceso padre sin guardar/restaurar 0 y 1: dejaría a la minishell leyendo o escribiendo permanentemente en el archivo redirigido.',
        'Olvidar eliminar el operador ("<" o ">") y el nombre del archivo del array args[]: execvp() los pasaría como argumentos al comando (ej. ls intentaría listar un fichero llamado ">").',
        'Si una línea tiene "<" antes de ">", al eliminar "<" y su fichero (2 elementos), el índice de ">" (indice_sal) se desplaza 2 posiciones hacia la izquierda. Hay que ajustar indice_sal -= 2 si indice_sal > indice_ent (o procesar primero el índice mayor).'
      ],
      solucionHtml:
        '<pre data-lang="c"><code>/* redirecciones.c (Fase 6) */\nstatic void eliminar_redireccion(char **args, int idx)\n{\n    int i;\n    free(args[idx]);\n    free(args[idx + 1]);\n    for (i = idx; args[i + 2] != NULL; i++) {\n        args[i] = args[i + 2];\n    }\n    args[i] = NULL;\n    args[i + 1] = NULL;\n}\n\nvoid redirec_entrada(char **args, int indice_entrada, int *entrada)\n{\n    int fd = open(args[indice_entrada + 1], O_RDONLY);\n    if (fd == -1) {\n        perror("open entrada");\n        return;\n    }\n    *entrada = fd;\n    eliminar_redireccion(args, indice_entrada);\n}\n\nvoid redirec_salida(char **args, int indice_salida, int *salida)\n{\n    int fd = open(args[indice_salida + 1], O_WRONLY | O_CREAT | O_TRUNC, 0644);\n    if (fd == -1) {\n        perror("open salida");\n        return;\n    }\n    *salida = fd;\n    eliminar_redireccion(args, indice_salida);\n}</code></pre>' +
        '<div class="callout callout-warn"><strong>Orden seguro si hay <code>&lt;</code> y <code>&gt;</code> en la misma orden (<code>sort &lt; in &gt; out</code>):</strong> Procesando primero el índice mayor (<code>if (indice_sal &gt; indice_ent)</code> tratar salida antes que entrada, o restar <code>2</code> al índice mayor tras compactar el menor) se evita que la compactación desplace el segundo índice. En el hijo, antes de <code>execvp()</code>: si <code>entrada != STDIN_FILENO</code> se llama a <code>dup2(entrada, STDIN_FILENO); close(entrada);</code> y análogamente para <code>salida</code> con <code>STDOUT_FILENO</code>.</div>'
    },
    {
      id: 'ej-2-9',
      num: '2.9',
      title: 'FASE 7: Tuberías múltiples (orden_1 | ... | orden_n) y crear_pipes()',
      source: 'practica2_minishell_2026-2027.pdf · Págs. 29–31',
      level: 'Avanzado',
      tags: ['Fase 7', 'crear_pipes', 'parser_pipes', 'free_ordenes_pipes', 'dup2', 'pipe'],
      enunciado:
        'Diseña la implementación de la Fase 7 en ejecutar.c para soportar N órdenes conectadas por tuberías ("orden_1 | ... | orden_i | ... | orden_n"), completando crear_pipes(int nordenes) y la lógica de descriptores de entrada/salida de ejecutar_orden(orden, entrada, salida, pbackgr).',
      decisiones: [
        'parser_pipes(orden, &nordenes) devuelve un array de nordenes cadenas simples. Si nordenes == 1, no se crean pipes y se llama a ejecutar_orden(ordenes[0], STDIN_FILENO, STDOUT_FILENO, &backgr).',
        'Para nordenes > 1, crear_pipes(nordenes) reserva un array de (nordenes - 1) punteros int* de tamaño 2 cada uno y llama a pipe(fds[i]) en cada uno.',
        'Orden 0 (primera): entrada = 0, salida = fds[0][1]. Orden i intermedia: entrada = fds[i-1][0], salida = fds[i][1]. Orden nordenes-1 (última): entrada = fds[nordenes-2][0], salida = 1.',
        'Tras lanzar ejecutar_orden() para la suborden i, el padre debe cerrar los extremos del pipe que ya no necesita (fds[i][1] y fds[i-1][0]) para que no queden descriptores de escritura abiertos en el padre y los lectores reciban EOF.'
      ],
      errores: [
        'Reservar nordenes pipes en lugar de (nordenes - 1) pipes, rompiendo también la convención esperada por free_ordenes_pipes(ordenes, fds, nordenes).',
        'Dejar abierto fds[i][1] en el padre después de crear al hijo i: el hijo i+1 jamás recibiría EOF.',
        'Esperar con waitpid() a todos los hijos dentro del bucle antes de crear los siguientes o antes de cerrar fds[i][1].'
      ],
      diagram: {
        title: 'Conexión generalizada de 3 órdenes mediante 2 tuberías (Fase 7)',
        spec: {
          type: 'pipe-scene',
          showParent: true,
          parentLines: ['Padre: crear_pipes(3) -> 2 pipes', 'Cierra todos los fds[i][0..1]', 'Espera a los 3 hijos y libera'],
          pipes: ['fds[0]', 'fds[1]'],
          stages: [
            { title: 'Orden 1 (i=0)', cmd: 'entrada=0, salida=fds[0][1]', fdNote: 'dup2(fds[0][1], 1)', tone: 'blue' },
            { title: 'Orden 2 (i=1)', cmd: 'ent=fds[0][0], sal=fds[1][1]', fdNote: 'dup2 en 0 y 1', tone: 'teal' },
            { title: 'Orden 3 (i=2)', cmd: 'entrada=fds[1][0], salida=1', fdNote: 'dup2(fds[1][0], 0)', tone: 'purple' }
          ],
          footerNote: 'Para N órdenes se necesitan exactamente N-1 tuberías y N procesos hijo.'
        }
      },
      solucionHtml:
        '<pre data-lang="c"><code>int **crear_pipes(int nordenes)\n{\n    int **fds;\n    int i;\n    fds = (int **)malloc(sizeof(int *) * (nordenes - 1));\n    for (i = 0; i &lt; nordenes - 1; i++) {\n        fds[i] = (int *)malloc(sizeof(int) * 2);\n        if (pipe(fds[i]) == -1) {\n            perror("pipe");\n            exit(EXIT_FAILURE);\n        }\n    }\n    return fds;\n}\n\n/* Esquema de ejecución en ejecutar_linea_ordenes() para nordenes &gt; 1 */\nfor (i = 0; i &lt; nordenes; i++) {\n    int ent = (i == 0) ? STDIN_FILENO : fds[i - 1][0];\n    int sal = (i == nordenes - 1) ? STDOUT_FILENO : fds[i][1];\n    pids[i] = ejecutar_orden(ordenes[i], ent, sal, &backgr);\n    if (i &gt; 0) close(fds[i - 1][0]);\n    if (i &lt; nordenes - 1) close(fds[i][1]);\n}\nif (!backgr) {\n    for (i = 0; i &lt; nordenes; i++) {\n        if (pids[i] &gt; 0) waitpid(pids[i], &status, 0);\n    }\n}\nfree_ordenes_pipes(ordenes, fds, nordenes);</code></pre>'
    }
  ];
})(window);
