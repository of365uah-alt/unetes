(function (global) {
  'use strict';

  var SSOO = (global.SSOO = global.SSOO || {});

  SSOO.catalogo = [
    {
      id: 'cat-fork-exec',
      category: 'Procesos (fork/exec/wait)',
      title: 'Creación de hijo y reemplazo de imagen con fork() + execvp()',
      context: 'practica2_minishell · Págs. 8–9, 23–25 · Patrón estándar de Fase 2 para órdenes externas.',
      leftLabel: 'Prototipos y valores de retorno',
      leftLang: 'c',
      leftCode:
        'pid_t fork(void);\n' +
        '/* Padre: >0 (PID hijo) | Hijo: 0 | Error: -1 */\n\n' +
        'int execvp(const char *archivo, char *const argv[]);\n' +
        '/* Busca archivo en $PATH; argv[] termina en NULL.\n' +
        '   Solo retorna (-1) si falla la ejecución. */',
      rightLabel: 'Implementación segura en C',
      rightLang: 'c',
      rightCode:
        'pid = fork();\n' +
        'if (pid == -1) {\n' +
        '    perror("fork");\n' +
        '    free_argumentos(args);\n' +
        '    return -1;\n' +
        '}\n' +
        'if (pid == 0) {\n' +
        '    execvp(args[0], args);\n' +
        '    perror("execvp");\n' +
        '    free_argumentos(args);\n' +
        '    _exit(EXIT_FAILURE);\n' +
        '}\n' +
        'free_argumentos(args);',
      note: 'Si execvp() tiene éxito, la imagen del proceso hijo se sustituye por completo y nunca retorna. Si falla, usar _exit(EXIT_FAILURE) evita vaciar búferes stdio heredados del padre.'
    },
    {
      id: 'cat-exec-variants',
      category: 'Procesos (fork/exec/wait)',
      title: 'Familia exec(): l vs v, sufijo p y sufijo e',
      context: 'practica2_minishell · Pág. 8 · Pregunta frecuente de test sobre cuándo se usa $PATH o array argv[].',
      leftLabel: 'Regla mnemotécnica de prototipos',
      leftLang: 'c',
      leftCode:
        'execl (camino, arg0, ..., NULL)        /* lista + ruta */\n' +
        'execlp(archivo, arg0, ..., NULL)       /* lista + $PATH */\n' +
        'execle(camino, arg0, ..., NULL, envp)  /* lista + ruta + env */\n' +
        'execv (camino, argv)                   /* vector + ruta */\n' +
        'execvp(archivo, argv)                  /* vector + $PATH */\n' +
        'execve(archivo, argv, envp)            /* vector + env */',
      rightLabel: 'Ejemplo en clase (ls | wc -l) vs minishell',
      rightLang: 'c',
      rightCode:
        '/* En ejemplo ls | wc -l (Pág. 18–19): argumentos fijos */\n' +
        'execlp("ls", "ls", (char *)NULL);\n' +
        'execlp("wc", "wc", "-l", (char *)NULL);\n\n' +
        '/* En minishell (Fase 2): argumentos dinámicos de parser_orden */\n' +
        'execvp(args[0], args);',
      note: 'En las variantes "l" (execl/execlp/execle) el último argumento variádico debe ser (char *)NULL. En las variantes "v" (execv/execvp/execve), el último elemento de argv[] debe ser NULL.'
    },
    {
      id: 'cat-waitpid',
      category: 'Procesos (fork/exec/wait)',
      title: 'Espera bloqueante, no bloqueante (WNOHANG) y macros de status',
      context: 'practica2_minishell · Págs. 9–10, 18 · Diferencia entre wait(), waitpid(..., 0) y waitpid(..., WNOHANG).',
      leftLabel: 'Firma y valores de pid',
      leftLang: 'c',
      leftCode:
        'pid_t wait(int *status);\n' +
        'pid_t waitpid(pid_t pid, int *status, int options);\n\n' +
        '/* pid == -1 : cualquier hijo (equivale a wait) */\n' +
        '/* pid >  0  : hijo concreto con ese PID */\n' +
        '/* pid == 0  : mismo grupo de proceso que el padre */\n' +
        '/* pid < -1  : grupo de proceso |pid| */',
      rightLabel: 'Patrón robusto ante EINTR y lectura de status',
      rightLang: 'c',
      rightCode:
        'do {\n' +
        '    res = waitpid(pid, &estado, 0);\n' +
        '} while (res == -1 && errno == EINTR);\n\n' +
        'if (WIFEXITED(estado) && WEXITSTATUS(estado) == 0) {\n' +
        '    /* El hijo terminó normalmente con código 0 */\n' +
        '}',
      note: 'WNOHANG hace que waitpid() no bloquee y devuelva 0 si ningún hijo ha terminado aún. Si un hijo termina y el padre no lo espera ni lo recoge, queda en estado zombie.'
    },
    {
      id: 'cat-sigaction',
      category: 'Señales (sigaction/kill)',
      title: 'Instalación de manejador con sigaction() y manejador de SIGCHLD',
      context: 'practica2_minishell · Págs. 11–13, 25–26 · Obligatorio usar sigaction() en Fase 3 (prohibido signal()).',
      leftLabel: 'Estructura y disposiciones',
      leftLang: 'c',
      leftCode:
        'int sigaction(int sig, const struct sigaction *act,\n' +
        '              struct sigaction *oldact);\n\n' +
        '/* sa_handler: función void f(int), SIG_DFL o SIG_IGN */\n' +
        '/* sa_mask   : inicializar con sigemptyset(&act.sa_mask) */\n' +
        '/* sa_flags  : SA_RESTART, SA_NODEFER (0 por defecto) */\n' +
        '/* SIGKILL y SIGSTOP NO pueden ignorarse ni capturarse */',
      rightLabel: 'Manejador SIGCHLD no bloqueante (Fase 3)',
      rightLang: 'c',
      rightCode:
        'void tratar_sigchld(int sennal)\n' +
        '{\n' +
        '    int saved = errno;\n' +
        '    (void)sennal;\n' +
        '    while (waitpid(-1, NULL, WNOHANG) > 0)\n' +
        '        ;\n' +
        '    errno = saved;\n' +
        '}\n' +
        '/* Registro en main(): */\n' +
        'sigemptyset(&act.sa_mask);\n' +
        'act.sa_handler = tratar_sigchld;\n' +
        'act.sa_flags = SA_RESTART;\n' +
        'sigaction(SIGCHLD, &act, NULL);',
      note: 'Dentro de un manejador de señales solo deben llamarse funciones seguras frente a señales asíncronas (como write() o waitpid(), nunca printf()).'
    },
    {
      id: 'cat-kill',
      category: 'Señales (sigaction/kill)',
      title: 'Envío y comprobación de existencia de procesos con kill()',
      context: 'practica2_minishell · Pág. 13 · Servicio POSIX kill().',
      leftLabel: 'Prototipo y significado de sig == 0',
      leftLang: 'c',
      leftCode:
        'int kill(pid_t pid, int sig);\n\n' +
        '/* sig > 0 : envía la señal sig al proceso/grupo pid */\n' +
        '/* sig == 0: no envía señal; comprueba si existe pid\n' +
        '             y si hay permisos para enviarle señales */',
      rightLabel: 'Uso en comprobación de proceso vivo',
      rightLang: 'c',
      rightCode:
        'if (kill(pid_hijo, 0) == 0) {\n' +
        '    /* El proceso existe y tenemos permisos */\n' +
        '} else {\n' +
        '    perror("kill");\n' +
        '}\n' +
        '/* Terminar explícitamente con SIGTERM */\n' +
        'kill(pid_hijo, SIGTERM);',
      note: 'kill() devuelve 0 si tiene éxito y -1 en caso de error (ej. ESRCH si el proceso no existe o EPERM sin permisos).'
    },
    {
      id: 'cat-pipe-dup2',
      category: 'Tuberías y Redirecciones',
      title: 'Creación de pipe() y redirección con dup2() vs dup()',
      context: 'practica2_minishell · Págs. 14–18 | Tuberias.pdf · Diap. 7–11.',
      leftLabel: 'Forma con dup() vs dup2()',
      leftLang: 'c',
      leftCode:
        'int pipe(int filedes[2]);\n' +
        '/* filedes[0]: lectura | filedes[1]: escritura */\n\n' +
        '/* Con dup() (peligroso si otro fd < 1 está libre): */\n' +
        'close(STDOUT_FILENO);\n' +
        'dup(fd[1]);',
      rightLabel: 'Forma recomendada con dup2() y cierre limpio',
      rightLang: 'c',
      rightCode:
        '/* En escritor (ej. primer hijo ls): */\n' +
        'close(pipefd[0]);\n' +
        'if (dup2(pipefd[1], STDOUT_FILENO) == -1) {\n' +
        '    perror("dup2"); _exit(EXIT_FAILURE);\n' +
        '}\n' +
        'close(pipefd[1]);\n\n' +
        '/* En lector (ej. segundo hijo wc -l): */\n' +
        'close(pipefd[1]);\n' +
        'dup2(pipefd[0], STDIN_FILENO);\n' +
        'close(pipefd[0]);',
      note: 'Si dup2(fd, new_fd) recibe fd == new_fd, no cierra ni modifica nada y devuelve new_fd. Si el padre no cierra pipefd[1], el lector no recibirá EOF (0) al terminar el escritor.'
    },
    {
      id: 'cat-redirec',
      category: 'Tuberías y Redirecciones',
      title: 'Redirecciones de entrada (<) y salida (>) con compactación de args[]',
      context: 'practica2_minishell · Págs. 28–29 (Código 3, Fase 6).',
      leftLabel: 'Prototipos en redirecciones.h',
      leftLang: 'c',
      leftCode:
        'void redirec_entrada(char **args, int indice_entrada,\n' +
        '                     int *entrada);\n' +
        'void redirec_salida(char **args, int indice_salida,\n' +
        '                    int *salida);\n' +
        '/* parser_orden() deja "<" en args[indentrada]\n' +
        '   y el nombre de fichero en args[indentrada + 1] */',
      rightLabel: 'Apertura de archivo y eliminación del operador',
      rightLang: 'c',
      rightCode:
        'void redirec_salida(char **args, int idx, int *salida)\n' +
        '{\n' +
        '    int fd = open(args[idx + 1],\n' +
        '                  O_WRONLY | O_CREAT | O_TRUNC, 0644);\n' +
        '    if (fd == -1) { perror("open"); return; }\n' +
        '    *salida = fd;\n' +
        '    free(args[idx]);\n' +
        '    free(args[idx + 1]);\n' +
        '    for (int i = idx; args[i + 2] != NULL; i++)\n' +
        '        args[i] = args[i + 2];\n' +
        '    /* Terminar array en NULL correctamente */\n' +
        '}',
      note: 'Si una misma orden combina "<" y ">" (sort < in > out), compactar el índice menor desplaza 2 posiciones el índice mayor. Trata siempre primero el índice mayor (o resta 2 al mayor).'
    },
    {
      id: 'cat-secuencias',
      category: 'Minishell (Fases 1–7)',
      title: 'Secuencias de órdenes separadas por ";" (Fase 5)',
      context: 'practica2_minishell · Pág. 27 · strsep() / strtok() modifican la cadena de entrada.',
      leftLabel: 'Error común con const char *orden',
      leftLang: 'c',
      leftCode:
        'void ejecutar_linea_ordenes(const char *orden)\n' +
        '{\n' +
        '    /* ERROR: strtok/strsep escriben \'\\0\' sobre orden,\n' +
        '       que es const char * (riesgo de UB / segfault) */\n' +
        '    char *tok = strtok((char *)orden, ";");\n' +
        '}',
      rightLabel: 'Copia mutable con strdup() + strsep()',
      rightLang: 'c',
      rightCode:
        'char *copia = strdup(orden);\n' +
        'char *cursor = copia;\n' +
        'char *suborden;\n' +
        'while ((suborden = strsep(&cursor, ";")) != NULL) {\n' +
        '    if (*suborden != \'\\0\') {\n' +
        '        /* Ejecutar suborden de izquierda a derecha */\n' +
        '        ejecutar_tuberia_o_simple(suborden);\n' +
        '    }\n' +
        '}\n' +
        'free(copia);',
      note: 'La Fase 5 exige ejecutar las órdenes de izquierda a derecha. La ampliación para admitir órdenes internas dentro de secuencias con ";" es opcional.'
    },
    {
      id: 'cat-pipes-n',
      category: 'Minishell (Fases 1–7)',
      title: 'Tuberías múltiples y memoria dinámica en Fase 7',
      context: 'practica2_minishell · Págs. 29–31 · Funciones parser_pipes(), crear_pipes() y free_ordenes_pipes().',
      leftLabel: 'Asignación de descriptores por posición',
      leftLang: 'c',
      leftCode:
        '/* Para nordenes órdenes: (nordenes - 1) tuberías */\n' +
        '/* Primera (i = 0):       ent = 0,          sal = fds[0][1] */\n' +
        '/* Intermedia (0<i<n-1):  ent = fds[i-1][0], sal = fds[i][1] */\n' +
        '/* Última (i = n-1):      ent = fds[n-2][0], sal = 1         */',
      rightLabel: 'Redirección dentro de ejecutar_orden() en hijo',
      rightLang: 'c',
      rightCode:
        'if (pid == 0) {\n' +
        '    if (entrada != STDIN_FILENO) {\n' +
        '        dup2(entrada, STDIN_FILENO);\n' +
        '        close(entrada);\n' +
        '    }\n' +
        '    if (salida != STDOUT_FILENO) {\n' +
        '        dup2(salida, STDOUT_FILENO);\n' +
        '        close(salida);\n' +
        '    }\n' +
        '    execvp(args[0], args);\n' +
        '    perror("execvp");\n' +
        '    _exit(EXIT_FAILURE);\n' +
        '}',
      note: 'Antes de llamar a execvp() en el hijo hay que cerrar todos los demás descriptores de pipes heredados para no dejar escritores fantasmas abiertos.'
    },
    {
      id: 'cat-makefile',
      category: 'GCC, Make y GDB',
      title: 'Makefile con biblioteca estática libshell.a y .PHONY',
      context: 'conceptos(5) · Diap. 10–16 | practica2_minishell · Págs. 27, 29, 31.',
      leftLabel: 'Makefile INCORRECTO (Diap. 16)',
      leftLang: 'makefile',
      leftCode:
        'CC = gcc\n' +
        'CFLAGS = -g -Wall\n\n' +
        '# ERROR: no hay reglas .o y compila los .c directamente\n' +
        'saludos: saludos.o bienvenida.o despedida.o\n' +
        '\t$(CC) $(CFLAGS) saludos.c bienvenida.c despedida.c -o saludos',
      rightLabel: 'Reglas clave del Makefile correcto (Fase 4)',
      rightLang: 'makefile',
      rightCode:
        'libshell.a: parser.o internas.o\n' +
        '\tar -rs libshell.a parser.o internas.o\n\n' +
        'minishell: $(OBJS) libshell.a\n' +
        '\t$(CC) $(CFLAGS) $(OBJS) -L. -lshell -o minishell\n\n' +
        '.PHONY: clean\n' +
        'clean:\n' +
        '\trm -f minishell libshell.a *.o',
      note: 'Cada archivo .o debe listar su .c y los .h que incluye para que Make recompile al modificar un archivo de cabecera.'
    },
    {
      id: 'cat-gdb-cmds',
      category: 'GCC, Make y GDB',
      title: 'Comandos esenciales de depuración con GDB',
      context: 'conceptos(5) · Diap. 18–22 · Depuración de ejemplo_gdb.c.',
      leftLabel: 'Ejecución, ruptura y paso a paso',
      leftLang: 'bash',
      leftCode:
        'gcc -g -Wall programa.c -o programa\n' +
        'gdb ./programa\n' +
        '(gdb) set args -l        # Pasar argumentos\n' +
        '(gdb) break 17           # Breakpoint en línea 17\n' +
        '(gdb) run                # Iniciar ejecución\n' +
        '(gdb) next               # Siguiente línea SIN entrar en fn\n' +
        '(gdb) step               # Siguiente línea ENTRANDO en fn\n' +
        '(gdb) finish             # Salir de la función actual\n' +
        '(gdb) continue           # Seguir hasta próximo breakpoint',
      rightLabel: 'Inspección de variables y volcado de memoria',
      rightLang: 'bash',
      rightCode:
        '(gdb) print i            # Imprime valor de i\n' +
        '(gdb) print/x ptr        # Imprime ptr en hexadecimal\n' +
        '(gdb) print/a argv[2]    # Imprime dirección puntero\n' +
        '(gdb) x/4xb ptr          # 4 bytes en hex desde ptr\n' +
        '(gdb) info functions     # Lista funciones del binario\n' +
        '(gdb) delete 1           # Borra el breakpoint #1\n' +
        '(gdb) quit               # Salir de GDB',
      note: 'En x/nfu: n = cantidad, f = formato (a puntero, d decimal con signo, u sin signo, f float, x hex), u = unidad (b byte, h 2B, w 4B, g 8B).'
    }
  ];
})(window);
