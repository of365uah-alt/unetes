(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  SSOO.teoria = [
    {
      id: 'u1',
      code: 'U1',
      title: '1.1 Unidad 1 — Herramientas de desarrollo en Unix: GCC, Make y GDB',
      meta: 'Fuentes: practica2_minishell_2026-2027.pdf (Págs. 3–6, Fig. 1) · conceptos(5).pdf (Diap. 1–22)',
      sections: [
        {
          id: 'u1-ciclo',
          title: 'Ciclo de creación de un programa y cadena GCC',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 3–6 | conceptos(5).pdf · Diap. 2–5',
          html:
            '<p>Crear un programa en C bajo UNIX sigue cuatro etapas cíclicas: <strong>1) Edición</strong> del archivo fuente (<code>.c</code>/<code>.h</code>, usando por ejemplo <code>vi</code> o <code>gvim</code>; salir sin guardar con <code>:q!</code> o guardar y salir con <code>:wq</code>), <strong>2) Compilación y generación de código objeto</strong> (<code>.o</code>), <strong>3) Enlazado</strong> con otros objetos y bibliotecas para producir el ejecutable, y <strong>4) Ejecución o depuración</strong>.</p>' +
            '<p>Al ejecutar <code>gcc programa.c</code>, el controlador <code>gcc</code> invoca internamente cuatro herramientas:</p>' +
            '<ul>' +
              '<li><strong>Preprocesador (<code>cpp</code>):</strong> procesa directivas (<code>#include</code>, <code>#define</code>) y genera código fuente expandido <code>programa.i</code> (opción <code>-E</code>).</li>' +
              '<li><strong>Compilador y optimizador (<code>comp</code>):</strong> traduce <code>.i</code> a ensamblador <code>programa.s</code> (opción <code>-S</code>).</li>' +
              '<li><strong>Ensamblador (<code>as</code>):</strong> genera el código objeto reubicable <code>programa.o</code> sin enlazar (opción <code>-c</code>).</li>' +
              '<li><strong>Enlazador (<code>ld</code>):</strong> une los <code>.o</code> con bibliotecas (<code>libc.a</code>, <code>libm.a</code>, <code>libshell.a</code>) para crear el ejecutable (por defecto <code>a.out</code> si no se usa <code>-o</code>).</li>' +
            '</ul>' +
            '<div class="callout"><strong>Ejecución y variable <code>$PATH</code>:</strong> Para ejecutar un binario del directorio actual hay que anteponer <code>./programa</code>; sin <code>./</code>, el shell solo busca en los directorios listados en <code>$PATH</code>.</div>',
          diagram: {
            title: 'Cadena de herramientas GCC (conceptos(5).pdf · Diap. 4 / Fig. 1)',
            spec: {
              type: 'flow',
              groups: [
                { x: 115, y: 20, w: 660, h: 120, label: 'Controlador gcc', tone: 'gray', dashed: true }
              ],
              nodes: [
                { id: 'src', x: 18, y: 58, w: 78, h: 44, label: 'programa.c\n(+ .h)', tone: 'amber', mono: true },
                { id: 'cpp', x: 135, y: 54, w: 110, h: 52, label: 'cpp\nPreproceso (-E)', tone: 'teal' },
                { id: 'comp', x: 285, y: 54, w: 120, h: 52, label: 'comp\nCompilación (-S)', tone: 'blue' },
                { id: 'as', x: 445, y: 54, w: 120, h: 52, label: 'as\nEnsamblado (-c)', tone: 'red' },
                { id: 'ld', x: 605, y: 54, w: 130, h: 52, label: 'ld\nEnlazado (+libs)', tone: 'purple' },
                { id: 'exe', x: 800, y: 58, w: 92, h: 44, label: 'a.out / -o', tone: 'green', mono: true }
              ],
              edges: [
                { from: 'src', to: 'cpp' },
                { from: 'cpp', to: 'comp', label: '.i', mono: true },
                { from: 'comp', to: 'as', label: '.s', mono: true },
                { from: 'as', to: 'ld', label: '.o', mono: true },
                { from: 'ld', to: 'exe' }
              ]
            }
          }
        },
        {
          id: 'u1-gcc-flags',
          title: 'Opciones frecuentes de GCC y avisos de -Wall',
          source: 'practica2_minishell_2026-2027.pdf · Pág. 5 | conceptos(5).pdf · Diap. 6–7',
          html:
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Opción GCC</th><th>Descripción oficial</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><code>-E</code></td><td>Parar tras el preprocesado (salida <code>.i</code> o stdout).</td></tr>' +
                '<tr><td><code>-S</code></td><td>Parar tras el compilado a ensamblador (no ensamblar, genera <code>.s</code>).</td></tr>' +
                '<tr><td><code>-c</code></td><td>Parar antes de enlazar (genera archivo objeto <code>.o</code>).</td></tr>' +
                '<tr><td><code>-o nombre</code></td><td>Especificar el nombre del archivo ejecutable o de salida.</td></tr>' +
                '<tr><td><code>-g</code></td><td>Incluir información de depuración simbólica para <code>gdb</code>.</td></tr>' +
                '<tr><td><code>-Wall</code></td><td>Mostrar todos los avisos de compilación recomendados.</td></tr>' +
                '<tr><td><code>-pedantic</code></td><td>Comprobar conformidad estricta con el estándar C.</td></tr>' +
                '<tr><td><code>-On</code></td><td>Grado de optimización de código, de <code>n=0</code> (ninguna) a <code>n=3</code> (máxima).</td></tr>' +
                '<tr><td><code>-D macro[=valor]</code></td><td>Definir una macro (<code>#define</code>) desde la línea de órdenes (valor <code>1</code> si se omite).</td></tr>' +
                '<tr><td><code>-I directorio</code></td><td>Añade directorio donde buscar archivos de cabecera (<code>.h</code>).</td></tr>' +
                '<tr><td><code>-L directorio</code></td><td>Añade directorio donde buscar bibliotecas (ej. <code>-L.</code> en minishell).</td></tr>' +
                '<tr><td><code>-lbiblioteca</code></td><td>Enlazar <code>libbiblioteca.a</code> o <code>libbiblioteca.so</code> (ej. <code>-lshell</code> busca <code>libshell.a</code>).</td></tr>' +
                '<tr><td><code>-static</code></td><td>Enlazar bibliotecas estáticamente.</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<h3>Avisos típicos de <code>gcc -Wall</code> (conceptos(5) · Diap. 6–7)</h3>' +
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Mensaje exacto de GCC</th><th>Significado</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><code>unused variable \'variable\'</code></td><td>Se declara/reserva <code>variable</code> y no se utiliza en todo el programa.</td></tr>' +
                '<tr><td><code>implicit declaration of function \'funcion\'</code></td><td>No hay declaración previa antes de llamar a <code>funcion</code> (habitualmente falta el <code>#include</code> de su <code>.h</code>).</td></tr>' +
                '<tr><td><code>return type defaults to \'int\'</code></td><td>La función no declara explícitamente tipo de retorno y C asume <code>int</code> por defecto.</td></tr>' +
                '<tr><td><code>suggest parentheses around assignment used as truth value</code></td><td>Se usa <code>=</code> dentro de una condición (posible error por <code>==</code> o falta de paréntesis).</td></tr>' +
                '<tr><td><code>return type of \'main\' is not \'int\'</code></td><td>El tipo de retorno de <code>main</code> no es <code>int</code>.</td></tr>' +
                '<tr><td><code>\'return\' with a value, in function returning void</code></td><td>Se intenta devolver un valor en una función declarada como <code>void</code>.</td></tr>' +
                '<tr><td><code>control reaches end of non-void function</code></td><td>Una función que no es <code>void</code> termina sin ejecutar un <code>return</code> con valor.</td></tr>' +
                '<tr><td><code>assignment makes integer from pointer without a cast</code></td><td>Se asigna un puntero a un entero (o tipos incompatibles) sin conversión <code>cast</code>.</td></tr>' +
              '</tbody>' +
            '</table></div>'
        },
        {
          id: 'u1-make',
          title: 'Automatización con Make, reglas, variables y bibliotecas estáticas',
          source: 'conceptos(5).pdf · Diap. 8–16 | practica2_minishell_2026-2027.pdf · Págs. 6, 27',
          html:
            '<p><strong>Make</strong> automatiza la compilación definiendo las opciones una sola vez y reconstruyendo únicamente los módulos modificados según las marcas temporales de archivos y dependencias.</p>' +
            '<ul>' +
              '<li>Por defecto busca <code>makefile</code> o <code>Makefile</code>; para usar otro nombre se invoca <code>make -f nombre_archivo</code>.</li>' +
              '<li><strong>Evaluación por backtracking:</strong> recorre el árbol de reglas de arriba hacia abajo desde el objetivo principal y resuelve/ejecuta de abajo hacia arriba.</li>' +
              '<li><strong>Sintaxis estricta:</strong> toda orden debajo de <code>objetivo: dep_1 ... dep_n</code> debe comenzar obligatoriamente por un carácter tabulador <code>&lt;TAB&gt;</code> (no espacios).</li>' +
              '<li><strong>Reglas ficticias (<code>.PHONY</code>):</strong> objetivos como <code>clean</code> no producen un archivo físico. Declarar <code>.PHONY: clean</code> evita conflictos si existiera un archivo llamado <code>clean</code> en el directorio.</li>' +
              '<li><strong>Variables:</strong> en mayúsculas (<code>CC = gcc</code>, <code>CFLAGS = -g -Wall</code>) y se expanden con <code>$(CC)</code> o <code>${CC}</code>.</li>' +
              '<li><strong>Biblioteca estática (Fase 4):</strong> <code>ar -rs libshell.a parser.o internas.o</code> crea o actualiza el archivo <code>libshell.a</code>, que luego se enlaza con <code>-L. -lshell</code>.</li>' +
            '</ul>' +
            '<div class="callout callout-danger"><strong>Errores típicos de Makefile (Diap. 16):</strong> (1) Escribir una única regla para todo el proyecto; (2) No emplear los archivos objeto (<code>.o</code>) como dependencias en la orden de enlazado (compilar los <code>.c</code> directamente dentro de la regla del ejecutable); (3) Olvidar los archivos de cabecera <code>.h</code> en las dependencias de cada <code>.o</code> o no incluir la regla <code>clean</code>.</div>'
        },
        {
          id: 'u1-gdb',
          title: 'Depuración simbólica con GDB',
          source: 'conceptos(5).pdf · Diap. 17–22 | practica2_minishell_2026-2027.pdf · Págs. 5–6',
          html:
            '<p>Para depurar con <code>gdb</code> (o su front-end gráfico <code>ddd</code>) es imprescindible compilar con <code>-g</code>. Permite fijar puntos de ruptura, inspeccionar/alterar variables y volcar memoria.</p>' +
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Categoría</th><th>Comando GDB</th><th>Función exacta (Diap. 18)</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Ejecución</td><td><code>run</code></td><td>Comenzar la ejecución del programa.</td></tr>' +
                '<tr><td>Ejecución</td><td><code>set args &lt;argumentos&gt;</code></td><td>Establecer los argumentos de línea de órdenes del programa.</td></tr>' +
                '<tr><td>Ejecución</td><td><code>quit</code></td><td>Salir del depurador.</td></tr>' +
                '<tr><td>Ruptura</td><td><code>break &lt;position&gt;</code></td><td>Establecer punto de ruptura en línea o función (ej. <code>break main</code>, <code>break 17</code>).</td></tr>' +
                '<tr><td>Ruptura</td><td><code>delete &lt;# breakpoint&gt;</code></td><td>Borrar el punto de ruptura número <code>#</code>.</td></tr>' +
                '<tr><td>Ruptura</td><td><code>clear</code></td><td>Eliminar punto de ruptura en posición / ir a la siguiente ocurrencia según contexto.</td></tr>' +
                '<tr><td>Paso a paso</td><td><code>step</code></td><td>Ejecutar la siguiente línea de código <strong>entrando</strong> en las funciones.</td></tr>' +
                '<tr><td>Paso a paso</td><td><code>next</code></td><td>Ejecutar la siguiente línea de código <strong>sin entrar</strong> en las funciones.</td></tr>' +
                '<tr><td>Paso a paso</td><td><code>finish</code></td><td>Continuar hasta salir de la función actual.</td></tr>' +
                '<tr><td>Paso a paso</td><td><code>continue</code></td><td>Continuar la ejecución del programa hasta el siguiente breakpoint o fin.</td></tr>' +
                '<tr><td>Variables</td><td><code>print/format &lt;item&gt;</code></td><td>Imprimir variable, dirección o <code>$registro</code> con formato (<code>a</code> puntero, <code>d</code> decimal con signo, <code>u</code> sin signo, <code>f</code> float, <code>x</code> hex).</td></tr>' +
                '<tr><td>Memoria</td><td><code>x/nfu &lt;address&gt;</code></td><td>Volcado de <code>n</code> unidades <code>u</code> (<code>b</code> byte, <code>h</code> 2B, <code>w</code> 4B, <code>g</code> 8B) en formato <code>f</code> (<code>a,d,u,f,x</code>).</td></tr>' +
              '</tbody>' +
            '</table></div>'
        }
      ]
    },
    {
      id: 'u2',
      code: 'U2',
      title: '1.2 Unidad 2 — Procesos en UNIX y Servicios POSIX de Gestión',
      meta: 'Fuente: practica2_minishell_2026-2027.pdf (Págs. 6–10, Fig. 2)',
      sections: [
        {
          id: 'u2-modelo',
          title: 'Modelo jerárquico de procesos, PID/PPID e init',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 6–7, Fig. 2',
          html:
            '<p>En UNIX todo proceso es creado por el núcleo a petición de otro proceso, formando un árbol jerárquico estricto: un <strong>proceso padre</strong> puede tener varios <strong>procesos hijos</strong>, pero todo hijo tiene exactamente un único padre. El proceso raíz lanzado en el arranque es <strong><code>init</code> (<code>PID = 1</code>)</strong>.</p>' +
            '<ul>' +
              '<li><strong>PID:</strong> identificador único del proceso. <strong>PPID:</strong> PID de su proceso padre. Se consultan con <code>ps</code>, <code>top</code> o el árbol con <code>pstree</code>.</li>' +
              '<li><strong>Nodo-i (inodo):</strong> identificador numérico de cada archivo en el sistema de archivos (análogo al PID para procesos).</li>' +
              '<li><strong>Prioridad:</strong> gestionada por el SO para repartir CPU (los procesos interactivos suelen tener prioridad frente a los de <em>background</em>); modificable por el usuario con <code>nice</code>.</li>' +
              '<li><strong>Llamada al sistema vs POSIX:</strong> las aplicaciones en C invocan interfaces de biblioteca estandarizadas por <strong>POSIX</strong> para solicitar servicios al núcleo de forma controlada.</li>' +
            '</ul>',
          diagram: {
            title: 'Jerarquía de procesos en UNIX (Fig. 2)',
            spec: {
              type: 'flow',
              nodes: [
                { id: 'p1', x: 260, y: 20, w: 190, h: 58, shape: 'ellipse', label: 'Proceso P1\n(padre de P2 y P3)', tone: 'blue' },
                { id: 'p2', x: 110, y: 120, w: 170, h: 54, shape: 'ellipse', label: 'Proceso P2\n(hijo de P1)', tone: 'green' },
                { id: 'p3', x: 420, y: 120, w: 190, h: 58, shape: 'ellipse', label: 'Proceso P3\n(hijo de P1, padre P4/P5)', tone: 'gray' },
                { id: 'p4', x: 300, y: 222, w: 170, h: 52, shape: 'ellipse', label: 'Proceso P4\n(hijo de P3)', tone: 'amber' },
                { id: 'p5', x: 525, y: 222, w: 170, h: 52, shape: 'ellipse', label: 'Proceso P5\n(hijo de P3)', tone: 'purple' }
              ],
              edges: [
                { from: 'p1', to: 'p2' },
                { from: 'p1', to: 'p3' },
                { from: 'p3', to: 'p4' },
                { from: 'p3', to: 'p5' }
              ]
            }
          }
        },
        {
          id: 'u2-fork-exec',
          title: 'fork(), familia exec(), exit() y wait()/waitpid()',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 8–10',
          html:
            '<h3>1. <code>pid_t fork(void);</code></h3>' +
            '<p>Clona el contexto de usuario (código, datos y pila) y el contexto de núcleo (entrada del BCP, tabla de descriptores abiertos) del proceso invocador. Ambos continúan tras el retorno de <code>fork()</code> con distinto PID:</p>' +
            '<ul>' +
              '<li>Al <strong>padre</strong> le devuelve el <strong>PID del hijo (&gt; 0)</strong>.</li>' +
              '<li>Al <strong>hijo</strong> le devuelve <strong><code>0</code></strong>.</li>' +
              '<li>Si falla, devuelve <strong><code>-1</code></strong> al padre y no se crea hijo.</li>' +
            '</ul>' +
            '<h3>2. Familia <code>exec()</code></h3>' +
            '<p>Reemplaza la imagen del proceso (código, datos, pila) por la de un nuevo archivo ejecutable. <strong>Si tiene éxito, nunca retorna</strong>; si falla, devuelve <code>-1</code> y mantiene la imagen anterior. En la minishell se utiliza <code>execvp(args[0], args)</code> porque recibe un array terminado en <code>NULL</code> y busca el binario en <code>PATH</code>.</p>' +
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Función</th><th>Paso de argumentos</th><th>Usa <code>$PATH</code></th><th>Entorno <code>envp[]</code></th></tr></thead>' +
              '<tbody>' +
                '<tr><td><code>execl(camino, arg0, ..., NULL)</code></td><td>Lista (<code>l</code>)</td><td>No (ruta)</td><td>Hereda</td></tr>' +
                '<tr><td><code>execlp(archivo, arg0, ..., NULL)</code></td><td>Lista (<code>l</code>)</td><td><strong>Sí (<code>p</code>)</strong></td><td>Hereda</td></tr>' +
                '<tr><td><code>execle(camino, arg0, ..., NULL, envp)</code></td><td>Lista (<code>l</code>)</td><td>No (ruta)</td><td><strong>Sí (<code>e</code>)</strong></td></tr>' +
                '<tr><td><code>execv(camino, argv)</code></td><td>Vector (<code>v</code>)</td><td>No (ruta)</td><td>Hereda</td></tr>' +
                '<tr><td><code>execvp(archivo, argv)</code></td><td>Vector (<code>v</code>)</td><td><strong>Sí (<code>p</code>)</strong></td><td>Hereda</td></tr>' +
                '<tr><td><code>execve(archivo, argv, envp)</code></td><td>Vector (<code>v</code>)</td><td>No (ruta)</td><td><strong>Sí (<code>e</code>)</strong></td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<h3>3. <code>void exit(int status);</code> y Tabla de Descriptores (TDA)</h3>' +
            '<p>Termina el proceso y cierra todos los descriptores abiertos en su TDA. Por defecto, todo proceso abre: <code>0</code> (<code>STDIN_FILENO</code>, entrada estándar/teclado), <code>1</code> (<code>STDOUT_FILENO</code>, salida estándar/pantalla) y <code>2</code> (<code>STDERR_FILENO</code>, salida de errores/pantalla). <code>open()</code> devuelve siempre el índice libre más bajo de la TDA.</p>' +
            '<p><em>Nota práctica (Pág. 18):</em> en un proceso hijo tras un fallo en <code>dup2()</code> o <code>exec*()</code> se emplea <code>_exit(EXIT_FAILURE)</code> para terminar sin vaciar búferes compartidos de <code>stdio</code> del padre.</p>' +
            '<h3>4. <code>wait()</code>, <code>waitpid()</code> y estado <em>zombie</em></h3>' +
            '<p>Si un proceso hijo termina antes de que el padre lo recoja, pasa a <strong>estado zombie</strong>: libera memoria y recursos, pero conserva su entrada en la tabla de procesos para que el padre pueda consultar su código de salida.</p>' +
            '<ul>' +
              '<li><code>pid_t wait(int *status)</code>: bloquea hasta que termina cualquier hijo; devuelve su PID o <code>-1</code> si no hay hijos. Para decodificar <code>status</code> se usan macros de <code>&lt;sys/wait.h&gt;</code>: <code>WIFEXITED(status)</code> y <code>WEXITSTATUS(status)</code>.</li>' +
              '<li><code>pid_t waitpid(pid_t pid, int *status, int options)</code>:<ul>' +
                '<li><code>pid == -1</code>: cualquier hijo (equivale a <code>wait()</code> con <code>options = 0</code>).</li>' +
                '<li><code>pid &gt; 0</code>: el hijo concreto con identificador <code>pid</code>.</li>' +
                '<li><code>pid == 0</code>: cualquier hijo del mismo grupo de procesos que el padre.</li>' +
                '<li><code>pid &lt; -1</code>: cualquier hijo cuyo grupo de proceso sea <code>|pid|</code>.</li>' +
                '<li><code>options = WNOHANG</code>: <strong>llamada no bloqueante</strong>; retorna inmediatamente <code>0</code> si ningún hijo ha terminado aún.</li>' +
              '</ul></li>' +
            '</ul>'
        }
      ]
    },
    {
      id: 'u3',
      code: 'U3',
      title: '1.3 Unidad 3 — Señales y Comunicación Asíncrona POSIX',
      meta: 'Fuente: practica2_minishell_2026-2027.pdf (Págs. 10–13, 25–26)',
      sections: [
        {
          id: 'u3-senales',
          title: 'Naturaleza de las señales y disposiciones posibles',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 10–11',
          html:
            '<p>Las <strong>señales</strong> son un mecanismo de notificación asíncrono gestionado por el SO (análogo a las interrupciones hardware, pero generado por software/kernel o por otros procesos mediante <code>kill()</code>). Interrumpen el flujo secuencial para ejecutar la disposición asociada y tienen nombres simbólicos con prefijo <code>SIG</code> definidos en <code>&lt;signal.h&gt;</code> (ej. <code>SIGCHLD</code> al terminar un hijo, <code>SIGALRM</code> al vencer un temporizador, <code>SIGINT</code> con Ctrl+C, <code>SIGPIPE</code> al escribir sin lectores).</p>' +
            '<p>Disposiciones posibles:</p>' +
            '<ol>' +
              '<li><strong>Ignorar la señal</strong> (<code>SIG_IGN</code>).</li>' +
              '<li><strong>Aplicar la acción predeterminada</strong> (<code>SIG_DFL</code>).</li>' +
              '<li><strong>Ejecutar un manejador</strong> definido por el programador: <code>void manejador(int sennal)</code>.</li>' +
            '</ol>' +
            '<div class="callout callout-danger"><strong>Excepción estricta POSIX:</strong> Las señales <code>SIGKILL</code> y <code>SIGSTOP</code> <strong>no pueden ignorarse ni capturarse</strong> mediante un manejador.</div>'
        },
        {
          id: 'u3-sigaction',
          title: 'sigaction(), kill() y manejo de SIGCHLD en segundo plano (Fase 3)',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 11–13, 25–26',
          html:
            '<p>En la práctica es obligatorio usar <code>int sigaction(int sig, const struct sigaction *act, struct sigaction *oldact)</code> (<strong>nunca <code>signal()</code></strong>). Si <code>act</code> es <code>NULL</code>, solo consulta la disposición actual; si <code>oldact</code> es <code>NULL</code>, no guarda la anterior. Devuelve <code>0</code> en éxito y <code>-1</code> en error.</p>' +
            '<ul>' +
              '<li><code>act.sa_handler</code>: puntero a función <code>void fn(int)</code>, <code>SIG_DFL</code> o <code>SIG_IGN</code>.</li>' +
              '<li><code>act.sa_mask</code>: máscara de señales bloqueadas durante el manejador (la propia señal también se bloquea automáticamente salvo que se active <code>SA_NODEFER</code>). Se inicializa vacía con <code>sigemptyset(&amp;act.sa_mask)</code>.</li>' +
              '<li><code>act.sa_flags</code>: opciones como <code>SA_RESTART</code> (reinicia ciertas llamadas al sistema interrumpidas, útil para evitar que <code>read</code>/<code>fgets</code>/<code>waitpid</code> fallen con <code>EINTR</code>) o <code>SA_NODEFER</code>.</li>' +
            '</ul>' +
            '<p><strong>Servicio <code>int kill(pid_t pid, int sig)</code>:</strong> envía la señal <code>sig</code> al proceso o grupo indicado por <code>pid</code>. Caso especial: si <code>sig == 0</code>, no envía señal alguna, pero comprueba si el proceso destino existe y si se tienen permisos para enviarle señales (devuelve <code>0</code> o <code>-1</code>).</p>' +
            '<div class="callout callout-warn"><strong>Limitación conocida de <code>SIGCHLD</code> en Fase 3 (Pág. 26):</strong> Un manejador básico de <code>SIGCHLD</code> con <code>waitpid(-1, &amp;status, WNOHANG)</code> evita que los procesos en segundo plano queden zombies, pero tiene una limitación: si un proceso en primer plano termina, el manejador también podría recoger su estado antes de que el flujo principal llame a <code>waitpid(pid, ...)</code>, haciendo que este último devuelva <code>-1</code> con <code>ECHILD</code> (o requiera controlar qué PID es de primer plano).</div>'
        }
      ]
    },
    {
      id: 'u4',
      code: 'U4',
      title: '1.4 Unidad 4 — Descriptores, Redirecciones y Tuberías (Pipes)',
      meta: 'Fuentes: practica2_minishell_2026-2027.pdf (Págs. 13–20, Fig. 3–6) · Tuberias.pdf (Diap. 1–11)',
      sections: [
        {
          id: 'u4-concepto',
          title: 'Concepto de tubería, flujo FIFO y semántica atómica de lectura/escritura',
          source: 'Tuberias.pdf · Diap. 2–5 | practica2_minishell_2026-2027.pdf · Págs. 13–16',
          html:
            '<p>Las tuberías (<em>pipes</em>) son un mecanismo de <strong>comunicación y sincronización</strong> UNIX con flujo <strong>unidireccional</strong> y orden <strong>FIFO</strong> (<em>byte stream</em> sin fronteras de mensaje, implementado habitualmente como búfer circular en memoria de ~4 KB). Para comunicación bidireccional se necesitan <strong>dos tuberías</strong> (<code>Tuberias.pdf · Diap. 3</code>).</p>' +
            '<p>En POSIX existen dos tipos: <strong>tuberías sin nombre</strong> (<code>pipe()</code>, solo comunicables entre el proceso creador y sus descendientes vía <code>fork()</code>) y <strong>tuberías con nombre o FIFO</strong> (para procesos independientes, fuera del alcance de esta asignatura).</p>' +
            '<div class="grid-2 mt-md">' +
              '<div class="callout"><strong>Reglas de escritura (<code>write</code> atómico):</strong><ul><li>Si la tubería está llena o se llena durante la escritura, el escritor <strong>se bloquea</strong> hasta que haya espacio.</li><li>Si <strong>no hay ningún proceso lector</strong> abierto, se genera <code>SIGPIPE</code> (terminación por defecto) y, si se ignora/captura, <code>write()</code> falla con <code>EPIPE</code>.</li><li>Si dos procesos escriben simultáneamente, las operaciones son atómicas (el segundo espera al primero).</li></ul></div>' +
              '<div class="callout"><strong>Reglas de lectura (<code>read</code> atómico):</strong><ul><li>Si está vacía y queda algún escritor abierto, el lector <strong>se bloquea</strong>.</li><li>Si está vacía y <strong>no quedan escritores abiertos</strong> en ningún proceso, devuelve <strong><code>0</code> (EOF)</strong> sin bloquearse.</li><li>Si almacena <code>M</code> bytes y se piden <code>n</code>: devuelve <code>n</code> si <code>M &ge; n</code>, o <code>M</code> si <code>M &lt; n</code>; los bytes leídos se eliminan de la tubería.</li></ul></div>' +
            '</div>'
        },
        {
          id: 'u4-servicios',
          title: 'pipe(), close(), dup() y dup2() — Regla crítica de cierre',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 14–18 | Tuberias.pdf · Diap. 7–11',
          html:
            '<ul>' +
              '<li><code>int pipe(int filedes[2])</code>: devuelve <code>0</code> (éxito) o <code>-1</code> (error). Asigna <code>filedes[0]</code> para <strong>lectura</strong> y <code>filedes[1]</code> para <strong>escritura</strong>.</li>' +
              '<li><code>int close(int fd)</code>: libera el descriptor; la tubería y sus recursos se liberan cuando todos los procesos cierran todos sus descriptores asociados (perdiéndose los datos no leídos).</li>' +
              '<li><code>int dup(int fd)</code>: duplica <code>fd</code> usando el <strong>descriptor libre de menor valor</strong>. Por eso, para redirigir <code>stdout</code> hay que hacer <code>close(STDOUT_FILENO); dup(fd[1]);</code> (arriesgado si hubiera un descriptor menor libre, como <code>0</code> cerrado).</li>' +
              '<li><code>int dup2(int fd, int new_fd)</code>: duplica <code>fd</code> exactamente sobre <code>new_fd</code>. Si <code>new_fd != fd</code> y está abierto, lo cierra atómicamente antes de duplicar. Si <code>fd == new_fd</code>, no hace nada y devuelve <code>new_fd</code>.</li>' +
            '</ul>',
          diagram: {
            title: 'Esquema completo de ls | wc -l con pipe(), fork(), dup2() y close() (Fig. 6)',
            spec: {
              type: 'pipe-scene',
              showParent: true,
              parentLines: ['Proceso padre (shell)', 'close(pipefd[0]); close(pipefd[1]);', 'waitpid(pid1) + waitpid(pid2)'],
              pipes: ['pipefd'],
              stages: [
                { title: 'Proceso hijo 1', cmd: 'execlp("ls", ...)', fdNote: 'dup2(pipefd[1], STDOUT_FILENO)', tone: 'blue' },
                { title: 'Proceso hijo 2', cmd: 'execlp("wc", "wc", "-l")', fdNote: 'dup2(pipefd[0], STDIN_FILENO)', tone: 'purple' }
              ],
              footerNote: 'Regla de oro: el padre cierra ambos extremos; cada hijo cierra el extremo no usado y también el duplicado tras dup2().'
            }
          },
          widget: 'pipe-analyzer'
        }
      ]
    },
    {
      id: 'u5',
      code: 'U5',
      title: '1.5 Unidad 5 — Arquitectura Modular y las 7 Fases de la Minishell',
      meta: 'Fuente: practica2_minishell_2026-2027.pdf (Págs. 19–32, Código 1–3, Fig. 7–10)',
      sections: [
        {
          id: 'u5-ciclo',
          title: 'Ciclo de ejecución de la minishell y arquitectura modular (Anexo A)',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 19–22, 31–32 (Fig. 7, 8 y 10)',
          html:
            '<p>Un intérprete de órdenes repite cuatro pasos: <strong>1) Imprimir prompt</strong>, <strong>2) Procesar la orden (parser)</strong> transformando la cadena en un array de punteros terminado en <code>NULL</code>, <strong>3) Interpretar</strong> (metacaracteres como <code>*</code>, variables, redirecciones y tuberías — en <code>minishell</code> solo las especificadas en las 7 fases, sin globbing ni expansión completa de bash) y <strong>4) Ejecutar</strong> (interna en el propio proceso vs externa con <code>fork()</code> + <code>execvp()</code>).</p>' +
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Módulo</th><th>Cabeceras incluidas</th><th>Funciones y rol</th></tr></thead>' +
              '<tbody>' +
                '<tr><td><code>entrada_minishell.c</code></td><td><code>entrada_minishell.h</code></td><td><code>imprimir_prompt()</code>, <code>leer_linea_ordenes()</code>, <code>eliminar_salto_linea()</code>.</td></tr>' +
                '<tr><td><code>minishell.c</code></td><td><code>internas.h</code>, <code>entrada_minishell.h</code>, <code>ejecutar.h</code></td><td><code>main()</code>, bucle principal, detección de <code>"exit"</code>, manejador <code>SIGCHLD</code>.</td></tr>' +
                '<tr><td><code>internas.c</code></td><td><code>internas.h</code>, <code>libmemoria.h</code>, <code>parser.h</code></td><td><code>es_ord_interna()</code> / <code>ejecutar_ord_interna()</code> para <code>cd</code>, <code>pwd</code>, <code>declare</code>, <code>umask</code> (va dentro de <code>libshell.a</code>).</td></tr>' +
                '<tr><td><code>ejecutar.c</code> + <code>ejecutar.h</code> (creado por alumno)</td><td><code>ejecutar.h</code>, <code>parser.h</code>, <code>libmemoria.h</code>, <code>redirecciones.h</code></td><td><code>ejecutar_linea_ordenes()</code>, <code>ejecutar_orden()</code> y <code>crear_pipes()</code>.</td></tr>' +
                '<tr><td><code>parser.c</code></td><td><code>parser.h</code></td><td><code>parser_orden()</code>, <code>parser_pipes()</code> (va dentro de <code>libshell.a</code>).</td></tr>' +
                '<tr><td><code>redirecciones.c</code></td><td><code>redirecciones.h</code></td><td><code>redirec_entrada()</code>, <code>redirec_salida()</code>.</td></tr>' +
                '<tr><td><code>libmemoria.c</code></td><td><code>libmemoria.h</code></td><td><code>free_argumentos()</code>, <code>free_ordenes_pipes()</code>.</td></tr>' +
              '</tbody>' +
            '</table></div>',
          diagram: {
            title: 'Diagrama de flujo de main() en minishell.c (Fig. 8) y compilación modular (Fig. 10)',
            spec: {
              type: 'flow',
              nodes: [
                { id: 'ini', x: 30, y: 24, w: 96, h: 40, shape: 'ellipse', label: 'Inicio', tone: 'green' },
                { id: 'prm', x: 165, y: 20, w: 160, h: 48, label: 'imprimir_prompt()', tone: 'blue', mono: true },
                { id: 'lee', x: 365, y: 20, w: 175, h: 48, label: 'leer_linea_ordenes(buf)', tone: 'blue', mono: true },
                { id: 'd1', x: 580, y: 12, w: 140, h: 64, shape: 'diamond', label: 'orden == "exit"?', tone: 'amber' },
                { id: 'fin', x: 765, y: 24, w: 92, h: 40, shape: 'ellipse', label: 'Fin (return 0)', tone: 'red' },
                { id: 'd2', x: 565, y: 122, w: 170, h: 68, shape: 'diamond', label: 'es_ord_interna()?', tone: 'amber' },
                { id: 'int', x: 325, y: 132, w: 185, h: 48, label: 'ejecutar_ord_interna(buf)', tone: 'teal', mono: true },
                { id: 'ext', x: 325, y: 214, w: 195, h: 48, label: 'ejecutar_linea_ordenes(buf)', tone: 'purple', mono: true }
              ],
              edges: [
                { from: 'ini', to: 'prm' },
                { from: 'prm', to: 'lee' },
                { from: 'lee', to: 'd1' },
                { from: 'd1', to: 'fin', label: 'Sí' },
                { from: 'd1', to: 'd2', label: 'No' },
                { from: 'd2', to: 'int', label: 'Sí' },
                { from: 'd2', to: 'ext', label: 'No', points: [[650, 238]] },
                { from: 'int', to: 'prm', points: [[245, 156]] },
                { from: 'ext', to: 'prm', points: [[245, 238]] }
              ]
            }
          }
        },
        {
          id: 'u5-fases',
          title: 'Detalle técnico de las 7 Fases y gestión de memoria',
          source: 'practica2_minishell_2026-2027.pdf · Págs. 21–32',
          html:
            '<ul>' +
              '<li><strong>Fase 1 (Ciclo e internas):</strong> implementar <code>while(1)</code> en <code>minishell.c</code> y crear <code>ejecutar.h</code>. <code>exit</code> se trata en <code>main()</code>; <code>cd</code>, <code>pwd</code>, <code>declare</code> y <code>umask</code> con <code>internas</code>. Todavía no hace falta <code>libshell.a</code>.</li>' +
              '<li><strong>Fase 2 (Externas en 1er plano):</strong> completar <code>ejecutar_orden()</code> y <code>ejecutar_linea_ordenes()</code> en <code>ejecutar.c</code>. Llamar a <code>parser_orden()</code>, hacer <code>fork()</code> + <code>execvp()</code> en hijo, esperar en padre y liberar con <code>free_argumentos(args)</code>.</li>' +
              '<li><strong>Fase 3 (Segundo plano <code>&amp;</code>):</strong> <code>parser_orden()</code> elimina <code>&amp;</code> de <code>args[]</code> y pone <code>*pbackgr = 1</code>. Si <code>backgr == 0</code> el padre espera; si <code>backgr == 1</code> no espera y el manejador <code>SIGCHLD</code> (instalado con <code>sigaction()</code>) recoge hijos con <code>waitpid(-1, &amp;status, WNOHANG)</code>.</li>' +
              '<li><strong>Fase 4 (Makefile):</strong> compilar objetos con <code>gcc -c</code>, empaquetar <code>ar -rs libshell.a parser.o internas.o</code>, enlazar <code>minishell</code> con <code>libmemoria.o</code> y <code>-L. -lshell</code>, e incluir <code>clean</code>.</li>' +
              '<li><strong>Fase 5 (Secuencias <code>;</code>):</strong> dividir la línea por <code>;</code> con <code>strsep()</code> o <code>strtok()</code> (cuidado: modifican la cadena de entrada) y ejecutar cada suborden de izquierda a derecha. Externas obligatorias; internas dentro de secuencias es ampliación opcional.</li>' +
              '<li><strong>Fase 6 (Redirecciones <code>&lt;</code> y <code>&gt;</code>):</strong> implementar <code>redirec_entrada()</code> y <code>redirec_salida()</code> en <code>redirecciones.c</code> (abrir fichero en <code>args[ind+1]</code> y eliminar operador + fichero de <code>args[]</code>), integrar <code>dup2()</code> y actualizar el <code>Makefile</code> con <code>redirecciones.o</code>. Opcional: <code>&gt;&gt;</code> y <code>2&gt;</code>.</li>' +
              '<li><strong>Fase 7 (Tuberías múltiples):</strong> cambiar firma de <code>ejecutar_orden()</code> para recibir <code>entrada</code> y <code>salida</code> (<code>0</code> y <code>1</code> en orden simple). Dividir con <code>parser_pipes(orden, &amp;total)</code>, crear <code>total - 1</code> tuberías con <code>crear_pipes(nordenes)</code>, conectar primera/intermedias/última orden, cerrar descriptores en padre e hijos y liberar con <code>free_ordenes_pipes(ordenes, fds, nordenes)</code>.</li>' +
            '</ul>',
          widget: 'parser-sim'
        }
      ]
    },
    {
      id: 'u6',
      code: 'U6',
      title: '1.6 Unidad 6 — Organización, Evaluación y Formato del Examen PL2',
      meta: 'Fuentes: Instrucciones-practica2-gii-ssoo-2026-2027.pdf (Págs. 1–7) · información_prueba2.md',
      sections: [
        {
          id: 'u6-roles',
          title: 'Roles por fase, GitHub obligatorio y reparto oficial',
          source: 'Instrucciones-practica2-gii-ssoo-2026-2027.pdf · Págs. 2–5 (Cuadros 1–3)',
          html:
            '<p>La práctica se desarrolla en grupos de hasta 4 estudiantes usando obligatoriamente un repositorio de <strong>GitHub Classroom</strong> (cuya trazabilidad se evalúa individualmente dentro de la entrega grupal). Cada fase asigna cuatro responsabilidades rotatorias: <strong>Líder (L)</strong>, <strong>Programador (P)</strong>, <strong>Evaluador (E)</strong> y <strong>Documentalista (D)</strong>.</p>' +
            '<div class="table-wrap"><table class="data-table">' +
              '<thead><tr><th>Integrante (4 alumnos)</th><th>F1</th><th>F2</th><th>F3</th><th>F4</th><th>F5</th><th>F6</th><th>F7</th></tr></thead>' +
              '<tbody>' +
                '<tr><td>Alumno 1</td><td>P</td><td>E</td><td>D</td><td>L</td><td>D</td><td>P</td><td>E</td></tr>' +
                '<tr><td>Alumno 2</td><td>L</td><td>P</td><td>P</td><td>E</td><td>E</td><td>L</td><td>D</td></tr>' +
                '<tr><td>Alumno 3</td><td>D</td><td>L</td><td>E</td><td>P</td><td>P</td><td>D</td><td>L</td></tr>' +
                '<tr><td>Alumno 4</td><td>E</td><td>D</td><td>L</td><td>D</td><td>L</td><td>E</td><td>P</td></tr>' +
              '</tbody>' +
            '</table></div>' +
            '<div class="callout"><strong>Comprensión individual obligatoria:</strong> Aunque las fases se repartan según las tablas (grupos de 4, 3 o 2 alumnos), la prueba individual <strong>PL2 puede preguntar sobre cualquiera de las 7 fases</strong>, decisiones de diseño, funciones o archivos de la práctica.</div>'
        },
        {
          id: 'u6-evaluacion',
          title: 'Calificación de la Práctica 2 y reglas de la Prueba Individual PL2',
          source: 'Instrucciones-practica2 · Págs. 5–7 | información_prueba2.md',
          html:
            '<ul>' +
              '<li><strong>Peso total en la asignatura:</strong> <strong>1,5 puntos / 10</strong> (15% de la nota final).</li>' +
              '<li><strong>Entrega grupal (E2):</strong> <strong>0,8 puntos</strong> (8%), evaluada mediante <em>RúbricaPE2-práctica2</em> (código en GitHub Classroom + memoria PDF en Classroom 50 y Blackboard).</li>' +
              '<li><strong>Prueba individual (PL2):</strong> <strong>0,7 puntos</strong> (7%). Duración aproximada: <strong>30 minutos</strong>.</li>' +
              '<li><strong>Estructura exacta del examen PL2:</strong> <strong>9 preguntas en total</strong>:<ul>' +
                '<li><strong>8 preguntas tipo test</strong> con 4 alternativas y 1 única correcta. Cada fallo <strong>descuenta un 20%</strong> del valor de la pregunta (<code>-0,20</code>); en blanco ni suma ni resta (<code>0</code>).</li>' +
                '<li><strong>1 pregunta de respuesta corta</strong> sobre implementación, código o funcionamiento de la minishell.</li>' +
              '</ul></li>' +
            '</ul>',
          widget: 'pl2-score-calc'
        }
      ]
    }
  ];
})(window);
