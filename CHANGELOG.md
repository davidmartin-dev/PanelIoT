# Cambios

## 1.2.0 (enero de 2027)

Para actualizar, sustituye `panel-iot.html`. Los programas 1.1 de las placas siguen funcionando: cárgalos de nuevo si quieres usar «Solo mirar». Lo guardado en el equipo y los archivos de control se conservan.

- Conexión por Bluetooth con las tres placas, desde Chrome o Edge. Arduino y micro:bit necesitan un programa 1.1 con Bluetooth; CyberPi, el suyo de siempre. Solo el Arduino pide la clave.
- Si el Bluetooth se corta, la página intenta volver a conectar sola y conserva las medidas.
- Dos niveles. El básico funciona como la 1.1; el avanzado añade lo marcado aquí con (A). Lo avanzado que ya se esté usando se ve en los dos.
- Las reglas y las alertas comparan con un intervalo: «entre» y «fuera de». La página avisa si se usa «igual a» con un sensor que da decimales.
- Cada regla muestra el valor medido, y la tarjeta, la hora del último cambio.
- Las reglas envían sus cambios sin esperar a la siguiente lectura.
- (A) Una regla puede dejar de cumplirse con otro valor: se enciende con 27 °C y no se apaga hasta 24 °C.
- (A) Tiempos: esperar antes de actuar y enviar un valor solo durante unos segundos.
- (A) Reglas que reaccionan a un cambio (pulsar, soltar, subir o bajar más de un valor) y la acción de pasar de encendido a apagado: un botón hace de interruptor.
- (A) Calibración de un sensor con dos lecturas conocidas y su unidad. Afecta a la tarjeta, las alertas, las reglas y los datos descargados; la página guarda también lo que midió la placa.
- Simulador: los sensores se mueven a mano, se pueden dejar sin dato, y hay lecturas con ruido y una placa que no contesta.
- Simulador: cuatro escenarios (huerto, aula, invernadero y robot) en los que el actuador cambia lo que mide el sensor.
- «Reproducir un archivo de datos» repite un CSV, con pausa, paso a paso y hasta 10 veces más rápido, para comparar reglas con las mismas medidas. Lee los tres formatos.
- Las gráficas pueden mostrar el último minuto, los últimos 5 minutos o todas las medidas, y ponerse en pausa sin dejar de medir.
- Bajo cada gráfica aparecen el mínimo, el máximo, la media y el número de medidas de lo que se ve. (A) También la mediana, la desviación típica y el tiempo activo de los sensores digitales.
- «Comparar» junta hasta cuatro sensores o actuadores con el mismo tiempo. Los que tienen la misma unidad comparten gráfica.
- «Marcar ahora» señala un momento con un texto corto. Se ve en las gráficas y en la columna de notas de dos de los tres CSV. El formato «Hoja de cálculo, con códigos» no cambia.
- «Guardar imagen» descarga una gráfica en PNG, con el nombre, la unidad, la fecha, la estadística y las marcas.
- «Eventos» guarda los últimos 500: cambios de las reglas y por qué, alertas, cambios a mano, paradas y cortes. Se descargan aparte.
- «Ordenar tarjetas» las mueve con botones o arrastrando, y fija las que quieras al principio. El orden se guarda en el control.
- Cada tarjeta se puede ampliar a pantalla completa para el proyector, con el valor y la gráfica grandes.
- «Hoja con QR» prepara una hoja para imprimir con la WiFi, la dirección IP y la clave de la placa. El QR une la tableta a la WiFi. La página no guarda la contraseña.
- «Solo mirar» conecta un segundo equipo sin mandos ni reglas. Con los programas 1.2, ese equipo no cuenta para la parada a los 15 segundos ni gasta las pulsaciones cortas.
- Programas de Arduino, micro:bit y CyberPi 1.2.0 y extensión de mBlock 0.3.0. Solo cambia lo necesario para «Solo mirar»: los de la 1.1 siguen funcionando con la página.
- Los archivos de control pasan a la versión 2. Se abren los de la 1.0 y la 1.1, pero la 1.1 no abre los de la 1.2 y lo avisa.

## 1.1.1 (enero de 2027)

Solo cambian los programas de micro:bit. Para actualizar, vuelve a cargar el `.hex` en la placa, o sustituye `panel-iot.ts` en tu proyecto de MakeCode. La página, Arduino y CyberPi siguen en la 1.1.0.

- El altavoz ya no reinicia la placa (error 070) cuando el programa usa Bluetooth.
- La tira de 30 LED debe usarse con un programa sin Bluetooth, porque puede causar el mismo reinicio.

## 1.1.0 (enero de 2027)

Para actualizar, sustituye `panel-iot.html`, la biblioteca de Arduino, los proyectos de micro:bit y los programas de CyberPi. Los archivos de control guardados siguen sirviendo.

Conexión y seguridad:

- Las reglas guardadas esperan en pausa al conectar y al cargar un control, hasta que se pulsa «Activar las reglas».
- Si el sensor de una regla deja de dar datos durante tres lecturas y 5 segundos, se paran los motores, las bombas, los relés, los zumbadores y los genéricos. La regla sigue cuando vuelve el dato.
- «Parar todo» y «Pausar las reglas» son ahora dos botones.
- Los cambios a mano se envían al momento, sin esperar al muestreo.
- «Empezar de cero» borra las medidas o todo lo guardado en el equipo.
- Si se suelta el cable USB, la placa se vuelve a conectar sola al enchufarla, cuando el navegador recuerda el permiso.
- En Linux, el error del puerto USB explica cómo conseguir el permiso.
- Accesibilidad: el foco del teclado no se pierde al conectar, los lectores de pantalla dicen de qué tarjeta es cada botón y los textos atenuados mantienen el contraste.
- Al cambiar el nombre de una tarjeta, Intro ya no vuelve a abrir el recuadro.

Medidas:

- Las tarjetas pierden el color y dicen de cuándo es el dato si la placa deja de contestar.
- Los cortes de comunicación quedan anotados y se ven en la gráfica, el historial y el CSV.
- Al reconectar la misma placa se conservan las medidas. Antes de borrar medidas sin descargar, la página pregunta.
- Se guardan 1000 registros en lugar de 100. La página dice cuánto tiempo caben y avisa antes de llenarse.
- «Descargar datos» ofrece tres formatos. El de siempre no cambia.
- La página sigue midiendo cuando está oculta, y la pantalla no se apaga con una placa conectada.

Placas:

- Si la página calla 15 segundos, las tres placas paran motores, bombas, relés, zumbadores, tonos y genéricos. Antes, Arduino no paraba nada. Se puede excluir un actuador.
- Una pulsación corta entre dos lecturas ya no se pierde.
- Cada placa puede tener un nombre, que se ve al conectar y al buscar placas.
- La clave admite hasta 20 caracteres, y la contraseña de la red propia del CyberPi se puede cambiar.
- Arduino y micro:bit tienen programas que contestan también por Bluetooth, preparados para la versión 1.2 de la página.
- Extensión de mBlock 0.2.0, con las mejoras del programa de CyberPi y dos bloques nuevos: «llamar a esta placa» y «no parar… si se corta la conexión».
- La página sigue funcionando con los programas 1.0.1 y con la extensión de mBlock 0.1.0.

Guías:

- Capturas y PDF al día. La guía visual explica los formatos de los datos, las reglas en espera y «Empezar de cero».
- Aviso sobre la corriente máxima de los pines del Arduino.

Por dentro:

- El código de la página está dividido en archivos, en `src/`. `panel-iot.html` sigue siendo un único archivo.
- Pruebas automáticas de las reglas, las respuestas de las placas, los archivos y la página completa.
- Pruebas de los programas de las placas, ejecutados en el ordenador.
- Prueba de Bluetooth para las tres placas, aparte de la página.

## Documentación (31 de diciembre de 2026)

- Guía visual con capturas de todas las secciones y ventanas de la página.
- Todas las guías en PDF, por separado y en un manual completo.

La página y los programas no cambian: siguen en la versión 1.0.1.

## 1.0.1 (30 de diciembre de 2026)

Correcciones. Para actualizar, sustituye `panel-iot.html`, la biblioteca de Arduino y los programas de CyberPi. Los archivos de control guardados siguen sirviendo.

- Página: los colores del sensor del mBot2 se muestran y se comparan en español, aunque la placa los envíe en inglés.
- Página: al ocultar un actuador en el inventario, se para. Los servos, los volúmenes y las pantallas se quedan como están.
- Página: el botón «Parar todos los actuadores» está siempre a la vista si hay actuadores conectados.
- Página: un sonido grabado con regla vuelve a sonar cada vez que se cumple la condición.
- Página: el simulador de micro:bit incluye los motores y las bombas.
- Programas de CyberPi: al quitar la primera almohadilla de una línea, su explicación ya no produce avisos «Mal:».
- Biblioteca de Arduino 1.0.1: el monitor serie avisa de los códigos no válidos o repetidos.
- Guía: calibración de la brújula de la micro:bit y parada de los elementos genéricos.

La extensión de MakeCode, sus proyectos y la extensión de mBlock no cambian.

## 1.0.0 (29 de diciembre de 2026)

Primera versión pública.

- Página `panel-iot.html` con conexión por USB y WiFi, simulador, tarjetas de sensores y actuadores, alertas, reglas, archivo CSV y archivo de control.
- Biblioteca de Arduino PanelIoT 1.0.0, con cinco ejemplos.
- Extensión de MakeCode para micro:bit v2 1.0.0, con cinco proyectos.
- Programas de Python para CyberPi con mBot2 y con mBuild.
- Extensión de bloques para mBlock 0.1.0, pendiente de la revisión de Makeblock.
- Guías para preparar las placas y una sesión de clase.
- Cinco situaciones de aprendizaje para ESO y una plantilla en blanco, con rúbricas y fichas del profesor y del alumno.

Probada con placas reales y en una sesión con alumnado.
