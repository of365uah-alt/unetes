(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  SSOO.practica = [
    {
      id: 'prac-1',
      num: '4.1',
      title: 'Respuesta Corta PL2 · Diagnóstico de bloqueo en una tubería de 2 órdenes',
      source: 'Simulacro PL2 · U4 / Fase 7',
      level: 'Intermedio',
      tags: ['Respuesta corta PL2', 'pipe', 'close', 'EOF', 'Bloqueo'],
      enunciado:
        'Un estudiante implementa "cat /etc/passwd | grep root" en C creando el pipe fd[2] en el proceso padre y lanzando dos hijos (Hijo 1 ejecuta cat tras dup2(fd[1], 1); Hijo 2 ejecuta grep tras dup2(fd[0], 0)). El estudiante cerró fd[0] en el Hijo 1 y fd[1] en el Hijo 2, pero olvidó cerrar fd[1] en el proceso padre antes de llamar a waitpid().\n\n' +
        'Responde brevemente (estilo pregunta corta PL2):\n' +
        'a) ¿Qué sucede exactamente cuando cat termina de escribir?\n' +
        'b) ¿Por qué se produce ese comportamiento y qué llamadas exactas faltan?',
      decisiones: [
        'Al heredar la tabla de descriptores tras fork(), el proceso padre mantiene abierto fd[1] (extremo de escritura de la tubería).',
        'El sistema operativo mantiene un contador de referencias de escritura abiertas sobre la tubería: solo envía EOF (read() == 0) al lector cuando ese contador llega a 0.',
        'Como el padre sigue vivo esperando en waitpid() con fd[1] abierto, grep nunca detecta el fin de archivo.'
      ],
      errores: [
        'Responder genéricamente "da error" o "SIGPIPE": SIGPIPE ocurre al revés (escribir sin lectores), aquí ocurre bloqueo infinito en read() por quedar un escritor abierto.',
        'Olvidar que tras dup2(fd[1], STDOUT_FILENO) en el hijo también debe cerrarse el descriptor original fd[1].'
      ],
      diagram: {
        title: 'Causa del bloqueo cuando el padre olvida close(fd[1])',
        spec: {
          type: 'pipe-scene',
          showParent: true,
          parentLines: ['Padre (shell)', '¡Mantiene fd[1] abierto!', 'Bloqueado en waitpid(pid2)'],
          pipes: ['fd[0..1]'],
          stages: [
            { title: 'Hijo 1 (cat)', cmd: 'Termina y cierra su fd[1]', fdNote: 'dup2(fd[1], 1)', tone: 'blue' },
            { title: 'Hijo 2 (grep root)', cmd: 'Bloqueado en read(0)', fdNote: '¡No recibe EOF!', tone: 'red' }
          ],
          footerNote: 'Mientras el padre conserve abierto fd[1], grep espera nuevos bytes indefinidamente.'
        }
      },
      solucionHtml:
        '<p><strong>Respuesta modelo corta PL2:</strong></p>' +
        '<div class="callout callout-ok">' +
          '<strong>a)</strong> Cuando <code>cat</code> termina, <code>grep</code> muestra las líneas coincidentes pero <strong>queda bloqueado indefinidamente</strong> sin terminar, y el padre queda bloqueado en <code>waitpid()</code>.<br>' +
          '<strong>b)</strong> Porque el proceso padre heredó y mantuvo abierto el extremo de escritura <code>fd[1]</code>. Para que <code>read()</code> en <code>grep</code> devuelva <code>0</code> (EOF) deben haberse cerrado <strong>todos</strong> los descriptores de escritura en todos los procesos. Faltan <code>close(fd[0]); close(fd[1]);</code> en el padre tras crear ambos hijos (y cerrar también el descriptor original tras <code>dup2()</code> en cada hijo).' +
        '</div>'
    },
    {
      id: 'prac-2',
      num: '4.2',
      title: 'Traza de parser_orden() y redirecciones combinadas (<, > y &)',
      source: 'Simulacro PL2 · U5 / Fases 2 y 6',
      level: 'Intermedio',
      tags: ['parser_orden', 'redirec_entrada', 'redirec_salida', 'Fase 6'],
      enunciado:
        'La minishell recibe la siguiente línea de entrada (Pág. 28):\n' +
        '    sort < /etc/passwd > ordenado_passwd &\n\n' +
        '1. Indica el contenido exacto del array args[] devuelto por parser_orden() y los valores de *indentrada, *indsalida y *background.\n' +
        '2. Si primero se llama a redirec_entrada(args, indice_ent, &ent) y justo después se llama a redirec_salida(args, indice_sal, &sal) SIN ajustar indice_sal, ¿qué fallo ocurre y cómo se corrige?',
      decisiones: [
        'parser_orden() tokeniza la orden, conserva los operadores "<" y ">" junto a sus nombres de fichero dentro de args[], elimina "&" del array y activa *background = 1.',
        'Al ejecutar redirec_entrada() primero, elimina args[1] ("<") y args[2] ("/etc/passwd"), desplazando 2 posiciones hacia la izquierda los elementos posteriores.',
        'Por ello, ">" pasa del índice 3 al índice 1, dejando indice_sal = 3 apuntando a "ordenado_passwd" (o a NULL tras la segunda posición).'
      ],
      errores: [
        'Incluir "&" al final de args[]: parser_orden() siempre lo elimina de args[] y lo refleja solo en *background = 1.',
        'Procesar indice_ent antes que indice_sal sin actualizar indice_sal -= 2.'
      ],
      diagram: {
        title: 'Estado inicial devuelto por parser_orden("sort < /etc/passwd > ordenado_passwd &")',
        spec: {
          type: 'parser-array',
          orden: 'sort < /etc/passwd > ordenado_passwd &',
          tokens: ['sort', '<', '/etc/passwd', '>', 'ordenado_passwd'],
          indentrada: 1,
          indsalida: 3,
          background: 1
        }
      },
      solucionHtml:
        '<p><strong>1. Resultado de <code>parser_orden()</code>:</strong></p>' +
        '<ul>' +
          '<li><code>args = {"sort", "&lt;", "/etc/passwd", "&gt;", "ordenado_passwd", NULL}</code></li>' +
          '<li><code>*indentrada = 1</code>, <code>*indsalida = 3</code>, <code>*background = 1</code>.</li>' +
        '</ul>' +
        '<p><strong>2. Fallo de desplazamiento y solución:</strong></p>' +
        '<p>Tras eliminar los 2 elementos de la redirección de entrada (<code>"&lt;"</code> y <code>"/etc/passwd"</code>), <code>args</code> queda <code>{"sort", "&gt;", "ordenado_passwd", NULL}</code>. Si se usa el antiguo <code>indice_sal = 3</code>, apunta a <code>NULL</code> (y <code>args[4]</code> queda fuera de rango, provocando <code>SIGSEGV</code> o fallo en <code>open()</code>). <strong>Solución:</strong> procesar primero el índice mayor (primero <code>redirec_salida</code> si <code>indice_sal &gt; indice_ent</code>) o actualizar <code>if (indice_sal &gt; indice_ent) indice_sal -= 2;</code>.</p>'
    },
    {
      id: 'prac-3',
      num: '4.3',
      title: 'Respuesta Corta PL2 · Ejecución de "cd /tmp" en la minishell',
      source: 'Simulacro PL2 · U5 / Fase 1 vs Fase 2',
      level: 'Básico',
      tags: ['Órdenes internas', 'cd', 'fork', 'Fase 1'],
      enunciado:
        'Un alumno olvida llamar a es_ord_interna() en main() y envía la orden "cd /tmp" directamente a ejecutar_linea_ordenes(), que hace fork() y en el hijo invoca chdir("/tmp") (o execvp("cd", args)).\n\n' +
        'Explica qué ocurre en ambos casos y por qué "cd", "pwd", "declare", "umask" y "exit" deben ejecutarse sin crear un proceso hijo.',
      decisiones: [
        'El directorio actual de trabajo (cwd), la máscara umask y las variables de entorno son atributos privados de cada proceso.',
        'Un proceso hijo creado con fork() recibe una copia de esos atributos; cualquier modificación que haga el hijo con chdir() o exit() afecta solo al hijo y desaparece al morir.',
        'Además, cd y exit no existen como binarios externos independientes en /bin para execvp() (aunque algunos sistemas tengan wrappers POSIX, no pueden cambiar el cwd del proceso padre).'
      ],
      errores: [
        'Confundir qué órdenes son internas en la minishell: la lista exacta de la práctica es exit (en main), cd, pwd, declare y umask (en internas.c).'
      ],
      solucionHtml:
        '<div class="callout callout-ok">' +
          '<strong>Respuesta modelo:</strong> Si se invoca <code>execvp("cd", args)</code> en un hijo, <code>execvp()</code> falla (<code>No such file or directory</code>) porque <code>cd</code> no es un programa externo. Incluso si el hijo ejecutara <code>chdir("/tmp")</code>, solo cambiaría el directorio de trabajo del hijo, y al terminar este, la <code>minishell</code> padre seguiría en el directorio anterior. Por eso las órdenes internas que modifican o consultan el estado interno del intérprete (<code>cd</code>, <code>pwd</code>, <code>declare</code>, <code>umask</code> y <code>exit</code>) deben ejecutarse directamente dentro del proceso padre de la <code>minishell</code>.' +
        '</div>'
    },
    {
      id: 'prac-4',
      num: '4.4',
      title: 'Análisis de Makefile defectuoso y actualización de dependencias .h',
      source: 'Simulacro PL2 · U1 / Fase 4 y Fase 6',
      level: 'Intermedio',
      tags: ['Makefile', 'Dependencias', 'libshell.a', 'ar -rs'],
      enunciado:
        'Un grupo entrega este fragmento de Makefile para la Fase 6:\n' +
        '  CC = gcc\n' +
        '  CFLAGS = -g -Wall\n' +
        '  minishell: minishell.o ejecutar.o libshell.a\n' +
        '      $(CC) $(CFLAGS) -L. -lshell minishell.o ejecutar.o entrada_minishell.o libmemoria.o redirecciones.o -o minishell\n' +
        '  ejecutar.o: ejecutar.c\n' +
        '      $(CC) $(CFLAGS) -c ejecutar.c\n' +
        '  libshell.a: parser.o internas.o\n' +
        '      ar -rs libshell.a parser.o internas.o\n\n' +
        'Identifica los 4 fallos técnicos del fragmento anterior según los apuntes oficiales.',
      decisiones: [
        'Verificar si cada línea de orden comienza con <TAB>, si la lista de dependencias de minishell está completa, si el orden de -L. -lshell respecto a los .o es correcto y si ejecutar.o incluye sus cabeceras .h.'
      ],
      errores: [
        'Fijarse solo en un fallo estético e ignorar el orden de enlazado de bibliotecas estáticas en ld o la ausencia de .PHONY: clean.'
      ],
      solucionHtml:
        '<ol>' +
          '<li><strong>Dependencias incompletas en el objetivo <code>minishell</code>:</strong> Faltan <code>entrada_minishell.o</code>, <code>libmemoria.o</code> y <code>redirecciones.o</code> en la línea de dependencias (<code>minishell: ...</code>), aunque sí aparecen en el comando; si cambian esos archivos, Make no re-enlazará <code>minishell</code>.</li>' +
          '<li><strong>Orden erróneo de <code>-L. -lshell</code> antes de los <code>.o</code>:</strong> Las bibliotecas estáticas deben colocarse <em>después</em> de los objetos que las referencian (<code>... $(OBJS) -L. -lshell -o minishell</code>), porque <code>ld</code> resuelve símbolos de izquierda a derecha.</li>' +
          '<li><strong>Dependencias de cabeceras ausentes en <code>ejecutar.o</code>:</strong> Falta incluir <code>ejecutar.h parser.h libmemoria.h redirecciones.h</code> junto a <code>ejecutar.c</code>. Si se cambia el prototipo en <code>ejecutar.h</code>, Make no recompilaría <code>ejecutar.o</code>.</li>' +
          '<li><strong>Falta la regla ficticia <code>.PHONY: clean</code></strong> (y las reglas para los restantes <code>.o</code>, además de comprobar que las indentaciones sean <code>&lt;TAB&gt;</code> reales y no 4 espacios).</li>' +
        '</ol>'
    },
    {
      id: 'prac-5',
      num: '4.5',
      title: 'Traza de procesos y SIGCHLD en segundo plano (Fase 3)',
      source: 'Simulacro PL2 · U2 y U3 / Fase 3',
      level: 'Avanzado',
      tags: ['SIGCHLD', 'sigaction', 'WNOHANG', 'Zombie', 'SA_RESTART'],
      enunciado:
        'En la minishell de Fase 3 el usuario teclea:\n' +
        '  minishell> sleep 12 &\n' +
        '  minishell> sleep 10 &\n' +
        '  minishell> ps -l\n\n' +
        'a) ¿Cuántos procesos existen justo después de introducir las dos primeras órdenes?\n' +
        'b) Si el manejador de SIGCHLD ejecutara waitpid(-1, NULL, 0) en vez de waitpid(-1, NULL, WNOHANG) en bucle, ¿qué ocurriría?\n' +
        'c) Si la señal SIGCHLD interrumpe fgets() dentro de leer_linea_ordenes() cuando SA_RESTART vale 0, ¿qué bandera de sa_flags lo evita?',
      decisiones: [
        'Cada orden externa con & crea 1 hijo mediante fork() que ejecuta sleep sin bloquear al padre.',
        'waitpid(..., 0) es bloqueante: dentro de un manejador en bucle se quedaría colgado esperando si hay otro hijo aún vivo.',
        'SA_RESTART solicita al núcleo reiniciar automáticamente ciertas llamadas al sistema lentas (como read/fgets) interrumpidas por la llegada de una señal.'
      ],
      errores: [
        'Confundir SA_NODEFER (evita bloquear la propia señal durante su manejador) con SA_RESTART (reinicia llamadas al sistema interrumpidas).'
      ],
      solucionHtml:
        '<ul>' +
          '<li><strong>a)</strong> Justo tras lanzar ambas órdenes existen <strong>3 procesos</strong> de la práctica activos simultáneamente: el padre (<code>minishell</code>) y los 2 hijos (<code>sleep 12</code> y <code>sleep 10</code>).</li>' +
          '<li><strong>b)</strong> Con <code>options = 0</code> en bucle, al terminar <code>sleep 10</code> (a los 10 s), el manejador recogería a <code>sleep 10</code> y en la siguiente iteración del <code>while</code> <strong>bloquearía a toda la minishell</strong> durante 2 segundos más esperando a que termine <code>sleep 12</code> (con <code>WNOHANG</code> retorna <code>0</code> al instante).</li>' +
          '<li><strong>c)</strong> La bandera <strong><code>SA_RESTART</code></strong> en <code>act.sa_flags</code> (o tratar <code>errno == EINTR</code>).</li>' +
        '</ul>'
    },
    {
      id: 'prac-6',
      num: '4.6',
      title: 'Pipeline de 3 órdenes en Fase 7: tabla de descriptores y cierres',
      source: 'Simulacro PL2 · U4 / Fase 7',
      level: 'Avanzado',
      tags: ['Fase 7', 'crear_pipes', 'dup2', 'close', 'Tuberías múltiples'],
      enunciado:
        'Se ejecuta la orden compuesta:\n' +
        '  minishell> cat /etc/passwd | grep /bin/bash | wc -l\n\n' +
        'Completa para cada uno de los 3 hijos y para el padre:\n' +
        '1. ¿Cuántas tuberías crea crear_pipes(3)?\n' +
        '2. ¿Qué valores (entrada, salida) recibe ejecutar_orden() en cada iteración i = 0, 1, 2?\n' +
        '3. ¿Qué descriptores quedan conectados tras dup2() en cada hijo y qué descriptores de fds[][] debe cerrar cada hijo antes de execvp()?',
      decisiones: [
        'N = 3 órdenes requiere N - 1 = 2 tuberías: fds[0] (entre cat y grep) y fds[1] (entre grep y wc).',
        'Cada hijo hereda TODOS los descriptores abiertos del padre hasta ese momento: por eso es crítico cerrar los extremos sobrantes tanto en el padre como en cada hijo.'
      ],
      errores: [
        'En el hijo i = 1 (orden intermedia grep), olvidar cerrar fds[0][1] o fds[1][0] (o los pipes anteriores/posteriores si se crearon todos al principio).'
      ],
      solucionHtml:
        '<div class="table-wrap"><table class="data-table">' +
          '<thead><tr><th>Proceso</th><th>Parámetros <code>(entrada, salida)</code></th><th>Redirección <code>dup2()</code> en hijo</th><th>Cierres obligatorios</th></tr></thead>' +
          '<tbody>' +
            '<tr><td><strong>Hijo 0</strong> (<code>cat</code>)</td><td><code>(0, fds[0][1])</code></td><td><code>dup2(fds[0][1], 1)</code></td><td>Cierra todos los <code>fds[k][0..1]</code> que haya heredado (incluido <code>fds[0][0]</code> y <code>fds[0][1]</code> tras duplicar).</td></tr>' +
            '<tr><td><strong>Hijo 1</strong> (<code>grep</code>)</td><td><code>(fds[0][0], fds[1][1])</code></td><td><code>dup2(fds[0][0], 0)</code> y <code>dup2(fds[1][1], 1)</code></td><td>Cierra todos los <code>fds[k][0..1]</code> heredados tras ambos <code>dup2()</code>.</td></tr>' +
            '<tr><td><strong>Hijo 2</strong> (<code>wc -l</code>)</td><td><code>(fds[1][0], 1)</code></td><td><code>dup2(fds[1][0], 0)</code></td><td>Cierra todos los <code>fds[k][0..1]</code> heredados tras <code>dup2()</code>.</td></tr>' +
            '<tr><td><strong>Padre</strong> (<code>minishell</code>)</td><td>—</td><td>No redirige</td><td>Cierra <code>fds[0][0], fds[0][1], fds[1][0], fds[1][1]</code> y espera a los 3 hijos si <code>!backgr</code>.</td></tr>' +
          '</tbody>' +
        '</table></div>'
    },
    {
      id: 'prac-7',
      num: '4.7',
      title: 'Respuesta Corta PL2 · Condición de carrera en alarm() + pause() y SIGPIPE',
      source: 'Simulacro PL2 · U3 y U4',
      level: 'Intermedio',
      tags: ['SIGALRM', 'pause', 'SIGPIPE', 'EPIPE', 'Respuesta corta PL2'],
      enunciado:
        'Responde de forma precisa a dos cuestiones cortas teóricas de los apuntes:\n' +
        '1. En el ejemplo de clase de sigaction() (Pág. 12–13), ¿por qué la secuencia "alarm(5); pause();" presenta una condición de carrera y con qué servicio se corrige?\n' +
        '2. Si un proceso escritor intenta escribir mediante write() en una tubería cuyo extremo de lectura está cerrado en todos los procesos, ¿qué ocurre por defecto y qué pasa si el escritor ignora SIGPIPE?',
      decisiones: [
        'Las dos cuestiones reproducen literalmente dos notas técnicas explícitas de las páginas 13 y 15–16 de practica2_minishell_2026-2027.pdf.'
      ],
      errores: [
        'Confundir el comportamiento por defecto (recibir SIGPIPE y terminar el proceso) con el comportamiento cuando SIGPIPE se ignora o captura (write() falla devolviendo -1 con errno = EPIPE).'
      ],
      solucionHtml:
        '<ol>' +
          '<li><strong>Condición de carrera en <code>alarm(5); pause();</code> (Pág. 13):</strong> Si la señal <code>SIGALRM</code> se entrega antes de que el proceso llegue a ejecutar <code>pause()</code>, el manejador se ejecuta primero y después <code>pause()</code> quedará bloqueado indefinidamente esperando otra señal. Se corrige bloqueando temporalmente la señal y esperando atómicamente con <strong><code>sigsuspend()</code></strong>.</li>' +
          '<li><strong>Escritura en tubería sin lectores (Pág. 15–16):</strong> El núcleo genera la señal <strong><code>SIGPIPE</code></strong>, cuya acción predeterminada es <strong>terminar el proceso</strong>. Si el proceso ignora o captura <code>SIGPIPE</code> y continúa ejecutándose, la llamada <code>write()</code> devuelve <code>-1</code> y establece el error <strong><code>EPIPE</code></strong>.</li>' +
        '</ol>'
    },
    {
      id: 'prac-8',
      num: '4.8',
      title: 'Depuración GDB y lectura de memoria con x/nfu',
      source: 'Simulacro PL2 · U1 (conceptos(5) · Diap. 6–7, 18–20)',
      level: 'Básico',
      tags: ['GDB', 'GCC -Wall', 'x/nfu', 'print'],
      enunciado:
        'Al compilar un módulo de la minishell con "gcc -Wall -c modulo.c" aparecen estos avisos:\n' +
        '  A) implicit declaration of function \'parser_orden\'\n' +
        '  B) control reaches end of non-void function\n' +
        '  C) suggest parentheses around assignment used as truth value\n\n' +
        '1. Explica la causa exacta de cada aviso (A, B, C).\n' +
        '2. En GDB, ¿qué hace exactamente el comando "x/4xb ptr" frente a "print/x *ptr"?',
      decisiones: [
        'Aplicar las definiciones exactas de las diapositivas 6, 7 y 18 de conceptos(5).pdf.'
      ],
      errores: [
        'Confundir "x/4xb ptr" (volcado de 4 bytes individuales en hexadecimal desde la dirección ptr) con "print/x *ptr" (imprime solo el único dato dereferenciado según el tipo de ptr).'
      ],
      solucionHtml:
        '<p><strong>1. Avisos de <code>gcc -Wall</code>:</strong></p>' +
        '<ul>' +
          '<li><strong>A:</strong> Falta declarar el prototipo de <code>parser_orden</code> antes de llamarla (normalmente falta <code>#include "parser.h"</code>).</li>' +
          '<li><strong>B:</strong> Una función que no es <code>void</code> (por ejemplo <code>pid_t ejecutar_orden(...)</code>) alcanza su llave de cierre <code>}</code> sin ejecutar un <code>return</code> con valor.</li>' +
          '<li><strong>C:</strong> Se ha escrito una asignación <code>=</code> dentro de una condición (ej. <code>if (pid = fork())</code> en lugar de <code>==</code> o sin paréntesis dobles <code>if ((pid = fork()) == 0)</code>).</li>' +
        '</ul>' +
        '<p><strong>2. Comandos GDB:</strong> <code>x/4xb ptr</code> realiza un volcado de memoria de <strong>4</strong> unidades de tipo <strong>byte (<code>b</code>)</strong> en formato <strong>hexadecimal (<code>x</code>)</strong> a partir de la dirección almacenada en <code>ptr</code>. En cambio, <code>print/x *ptr</code> evalúa la expresión <code>*ptr</code> (un único <code>char</code>/<code>int</code> según su tipo) y la muestra en hexadecimal.</p>'
    },
    {
      id: 'prac-9',
      num: '4.9',
      title: 'Gestión de memoria dinámica y secuencias con ";"',
      source: 'Simulacro PL2 · U5 / Fase 5 y Anexo A',
      level: 'Intermedio',
      tags: ['Fase 5', 'strsep', 'free_argumentos', 'free_ordenes_pipes', 'Memoria'],
      enunciado:
        'Un alumno implementa la Fase 5 (secuencias con ";") en ejecutar_linea_ordenes(const char *orden) y la Fase 7 (tuberías) en un proyecto de 3 integrantes (donde este alumno fue Evaluador en F5 y Programador en F7).\n\n' +
        '1. ¿Puede la prueba PL2 preguntarle sobre la Fase 1 o la Fase 4 aunque no fuera su rol de Programador?\n' +
        '2. ¿Qué función de libmemoria.c libera la memoria de parser_orden() y cuál libera la de parser_pipes() + crear_pipes()?\n' +
        '3. Si el usuario escribe "ls -l ; echo hola ; pwd", ¿en qué orden se ejecutan y qué ocurre si un alumno pasa directamente "orden" (const char *) a strsep()?',
      decisiones: [
        'Las Instrucciones de la práctica (Págs. 4–6) remarcan explícitamente que el reparto de roles por fase NO limita el contenido evaluable en la prueba individual PL2.',
        'El Anexo A (Pág. 31) especifica exactamente las dos funciones de liberación de libmemoria.c.'
      ],
      errores: [
        'Suponer que strsep() funciona sin modificar la cadena o que solo se evalúa en PL2 la fase donde se tuvo rol de Programador (P).'
      ],
      solucionHtml:
        '<ol>' +
          '<li><strong>Sí, puede preguntarle sobre cualquier fase (F1–F7):</strong> Tanto las Instrucciones (Págs. 4–6) como la guía de la práctica (Pág. 30) indican que todos los integrantes deben comprender el funcionamiento global y las decisiones de implementación de todas las fases.</li>' +
          '<li><strong>Funciones de <code>libmemoria.c</code> (Anexo A, Pág. 31):</strong> <code>free_argumentos()</code> libera el array de argumentos y sus cadenas generado por <code>parser_orden()</code>; <code>free_ordenes_pipes()</code> libera el array de órdenes simples de <code>parser_pipes()</code> y la estructura dinámica de descriptores de <code>crear_pipes()</code>.</li>' +
          '<li><strong>Secuencia con <code>;</code> (Fase 5):</strong> Se ejecutan estrictamente <strong>de izquierda a derecha</strong> (<code>ls -l</code> &rarr; <code>echo hola</code> &rarr; <code>pwd</code>), advirtiendo que <code>pwd</code> es interna (si solo se implementaron externas en secuencias, no funcionaría como tal salvo que se haya hecho la ampliación opcional). Pasar <code>const char *orden</code> directamente a <code>strsep()</code> o <code>strtok()</code> es un error de tipos/constancia y provoca violación de segmento si la cadena estuviera en memoria de solo lectura; debe copiarse antes con <code>strdup()</code> y liberarse al finalizar.</li>' +
        '</ol>'
    }
  ];
})(window);
