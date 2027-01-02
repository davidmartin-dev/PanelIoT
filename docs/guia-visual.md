# Guía visual del panel

Todas las pantallas de PanelIoT 1.2.0, explicadas con capturas. Los círculos rojos con número señalan cada parte: su explicación está en la lista que sigue a la imagen.

Las capturas se han hecho con el simulador y con placas inventadas, así que tus valores serán distintos. Puedes repetir casi todos los pasos sin placa: elige **Simulador, sin placa** y pulsa **Conectar**.

## La página de un vistazo

Al abrir `panel-iot.html` solo se ve la primera sección. Las otras dos aparecen al conectar una placa.

![La página recién abierta](imagenes/guia-visual/01-inicio.png)

1. **Nombre y versión** del programa.
2. **Estado de la conexión.** El punto cambia de color: gris, desconectado; amarillo, conectando; verde, conectado; rojo, hay un problema.
3. **Sección 1, Conexión.** Aquí se elige la placa y cómo se comunica.
4. **Pie de página**, con la ayuda rápida, los términos de uso, la licencia y el contacto.

Con la placa conectada, la página completa tiene este aspecto:

<p align="center"><img src="imagenes/panel.png" width="480" alt="La página con las tres secciones: conexión, inventario plegado y tarjetas"></p>

| Sección | Para qué sirve |
| --- | --- |
| 1. Conexión | Elegir la placa, conectarla y guardar o recuperar el trabajo |
| 2. Inventario | Ver qué tiene conectado la placa y elegir qué se muestra |
| 3. Tarjetas | Ver los sensores y manejar los actuadores |

### Plegar y desplegar las secciones

El botón **Ocultar** pliega una sección y **Mostrar** la vuelve a abrir. En la imagen, el inventario está plegado y las tarjetas, abiertas.

![El inventario plegado y las tarjetas abiertas](imagenes/guia-visual/14-plegado.png)

## Sección 1. Conexión

### Todos los campos y botones

Con la conexión por red se ven todas las opciones:

![La sección Conexión con la conexión por red](imagenes/guia-visual/02-conexion-red.png)

1. **Microcontrolador.** Arduino UNO R4 WiFi, CyberPi o micro:bit v2.
2. **Tipo de conexión.** Red (WiFi), USB o Simulador, sin placa.
3. **Dirección IP** de la placa. Solo aparece con la conexión por red.
4. **Clave de seguridad**, de 0 a 20 caracteres. Es la que está escrita en el programa de la placa.
5. **Tiempo de muestreo.** Cada cuánto se piden los datos: 0,5 segundos o de 1 a 10 segundos.
6. **Registros que se guardan.** Cuántas de las últimas lecturas se conservan, de 10 a 5000. Debajo pone cuánto tiempo caben.
7. **Nivel.** El básico enseña lo necesario para empezar. El avanzado añade calibración, tiempos y cambios.
8. **No sé la dirección IP de la placa.** Abre el buscador de placas.
9. **Solo mirar.** Conecta este equipo sin mandos ni reglas, para seguir la placa que maneja otro.
10. **Conectar.** Empieza la comunicación.
11. **Desconectar.** Para los motores y las bombas, y termina la comunicación.
12. **Cargar control.** Recupera las tarjetas y las reglas de un archivo.
13. **Descargar control.** Guarda las tarjetas y las reglas en un archivo.
14. **Descargar datos.** Guarda las medidas en un archivo CSV.
15. **Hoja con QR.** Prepara una hoja para imprimir con los datos de la placa.
16. **Empezar de cero.** Borra las medidas o todo lo guardado en este equipo.
17. **Mensajes.** Aquí la página dice qué está pasando y qué hacer si algo falla.

Los botones en gris no se pueden usar todavía. Con la placa conectada se puede cambiar el tiempo de muestreo y el número de registros, pero no la placa ni el tipo de conexión.

### Tipos de conexión según la placa

| Placa | Red (WiFi) | USB | Bluetooth | Simulador |
| --- | --- | --- | --- | --- |
| Arduino UNO R4 WiFi | Sí | Sí | Sí, en lugar de la WiFi | Sí |
| CyberPi | Sí | Sí | Sí | Sí, con mBot2 o mBuild |
| micro:bit v2 | No tiene WiFi | Sí | Sí | Sí |

Hay otra opción, **Reproducir un archivo de datos**, que no necesita placa. Se explica en [Simulador](#simulador).

### Conexión por USB

No pide dirección ni clave. Necesita Chrome o Edge en un ordenador.

![La sección Conexión con la conexión por USB](imagenes/guia-visual/03-conexion-usb.png)

Al pulsar **Conectar**, el navegador abre una ventana con los puertos disponibles. Elige el de tu placa y acéptalo. Si cierras esa ventana sin elegir, aparece este aviso:

![Aviso de que no se ha elegido ningún puerto](imagenes/guia-visual/04-usb-sin-puerto.png)

**Ver todos los puertos USB** muestra la lista completa. Es útil si la placa no sale en la primera ventana.

Si el cable se suelta, vuelve a enchufarlo: la página se conecta sola cuando el navegador recuerda el permiso. Si no lo hace, pulsa **Conectar**.

### Conexión por Bluetooth

No pide dirección IP. Solo el Arduino pide la clave. Necesita Chrome o Edge en un ordenador con Windows o en un móvil o una tableta Android.

![La sección Conexión con la conexión por Bluetooth](imagenes/guia-visual/70-conexion-bluetooth.png)

1. Comprueba que el programa de la placa lleva Bluetooth. La [guía de las placas](guia-placas.md#conectar-por-bluetooth) dice cuál es el de cada una.
2. Pulsa **Conectar**. El navegador abre una lista con las placas cercanas.
3. Elige la tuya y acéptala.

Cada placa admite una sola página a la vez. Si la conexión se corta, la página intenta recuperarla sola y conserva las medidas.

En Ubuntu, Chrome no ofrece el Bluetooth hasta que se activa `chrome://flags/#enable-experimental-web-platform-features`. Allí es más cómodo el USB.

### Solo mirar

Sirve para que el profesor, o un segundo equipo, vea los datos de una placa que ya maneja un grupo. Usa la conexión por WiFi, porque el cable y el Bluetooth solo admiten una página. Marca **Solo mirar** antes de pulsar **Conectar**.

![La página conectada con Solo mirar](imagenes/guia-visual/71-solo-mirar.png)

Los mandos y las reglas quedan desactivados. Lo demás funciona igual: puedes cambiar las tarjetas, ver las gráficas y descargar los datos.

La placa necesita un programa de la versión 1.2. Con uno anterior también se puede mirar, pero mientras alguien mira, la placa no nota si el equipo que la maneja se desconecta, y la parada de los 15 segundos no llega. Además, las pulsaciones cortas pueden perderse. La página lo avisa.

### Simulador

Crea una placa inventada con todos los elementos del kit. Con CyberPi aparece otro campo, **Kit simulado**, para elegir entre mBot2 y mBuild.

![La sección Conexión con el simulador de CyberPi](imagenes/guia-visual/05-conexion-simulador.png)

En las tarjetas de los sensores aparecen unos mandos que no salen con una placa real. Mueve el deslizador para fijar un valor, o pulsa **Sin dato** para ver qué pasa si falla el sensor. **Automático** lo devuelve a su valor inventado.

<p align="center"><img src="imagenes/guia-visual/73-mover-sensor.png" width="290" alt="Un sensor simulado movido a mano"></p>

Encima de las tarjetas hay tres mandos más:

![Mandos del simulador](imagenes/guia-visual/74-averias.png)

1. **La placa no contesta.** Imita un corte de la conexión.
2. **Lecturas con ruido.** Los valores saltan, como en un sensor real con malas conexiones.
3. **Todo en automático.** Quita las averías y los valores puestos a mano.

### Escenarios

En el campo **Escenario**, el simulador ofrece cuatro montajes en los que el actuador cambia lo que mide el sensor. Sirven para ver el efecto de una regla sin montar nada.

| Escenario | Qué ocurre |
| --- | --- |
| Huerto | La tierra se seca poco a poco y la bomba la riega |
| Aula | La luz cambia durante un día de dos minutos y sube con la lámpara |
| Invernadero | El sol lo calienta hasta 38 °C y el ventilador lo enfría |
| Robot | Al avanzar se acerca a un obstáculo |

En este huerto, la regla enciende la bomba cuando la humedad baja de 540:

![El escenario del huerto con una regla de riego](imagenes/guia-visual/75-escenario.png)

### Reproducir un archivo de datos

Repite las medidas de un CSV descargado antes, en cualquiera de sus tres formatos. Así se pueden comparar varias reglas con los mismos datos. Elige el tipo de conexión **Reproducir un archivo de datos**, pulsa **Conectar** y busca el archivo.

![Mandos para reproducir un archivo](imagenes/guia-visual/76-reproducir.png)

1. **Reproducir** o poner en pausa.
2. **Avanzar una medida.**
3. **Desde el principio.**
4. **Velocidad**, hasta 10 veces más rápido.
5. **Medida** por la que va.

### Buscar la dirección IP

![El buscador de placas](imagenes/guia-visual/06-buscar-ip.png)

1. **Comienzo de la dirección.** Los tres primeros números de la dirección de tu equipo, por ejemplo 192.168.4.
2. **Buscar placas.** Prueba todas las direcciones de esa red.
3. **Avance de la búsqueda.**
4. **Placas encontradas.** Aparecen con el nombre que se escribió en su programa, como «Grupo 1». Pulsa la tuya para copiar su dirección. «Tiene otra clave» indica que la clave que has escrito no es la de esa placa.

### Mientras conecta

El estado pasa a **Conectando…** y la página pide a la placa la lista de lo que tiene. El CyberPi por USB tarda unos 15 segundos, porque se reinicia.

![La página durante la conexión](imagenes/guia-visual/09-conectando.png)

### Conectado

El punto se pone verde y el mensaje dice cuántos sensores y actuadores ha encontrado. Si la placa tiene nombre, también lo muestra.

![La página conectada](imagenes/guia-visual/10-conectado.png)

Con la placa conectada, la pantalla no se apaga sola y la página sigue midiendo aunque abras otra pestaña o minimices la ventana. Si el equipo entra en suspensión, deja de medir.

### Conectar con reglas guardadas

La página recuerda las tarjetas y las reglas de la última vez. Las reglas no arrancan solas: esperan en pausa para que puedas revisarlas.

![Mensaje de que hay reglas guardadas](imagenes/guia-visual/48-reglas-en-espera.png)

Cuando estés listo, pulsa **Activar las reglas** en la sección Tarjetas:

![Botón Activar las reglas](imagenes/guia-visual/49-activar-reglas.png)

### Si la conexión falla

El mensaje se pone rojo y explica qué revisar. **Clave incorrecta:**

![Mensaje de clave incorrecta](imagenes/guia-visual/07-clave-incorrecta.png)

**No se llega a la placa por WiFi:**

![Mensaje de que no se llega a la placa](imagenes/guia-visual/08-no-se-llega.png)

**La placa deja de contestar** cuando ya estaba conectada. La página lo sigue intentando y avisa cuando la recupera:

![Aviso de que la placa ha dejado de contestar](imagenes/guia-visual/43-no-contesta.png)

Mientras tanto, las tarjetas pierden el color, su borde se vuelve discontinuo y dicen de cuándo es el dato:

<p align="center"><img src="imagenes/guia-visual/47-dato-antiguo.png" width="300" alt="Tarjeta con un dato de hace 5 segundos"></p>

El corte queda anotado en la gráfica y en la lista de últimos valores. Si la página calla 15 segundos, la placa para sola los motores, las bombas y los zumbadores.

## Sección 2. Inventario

Es la lista de todo lo que la placa dice tener conectado.

![El inventario de un Arduino](imagenes/guia-visual/11-inventario.png)

1. **Filtro.** Muestra todos los elementos, solo los sensores o solo los actuadores.
2. **Mostrar todos.** Crea una tarjeta para cada elemento.
3. **No mostrar ninguno.** Quita todas las tarjetas.
4. **Cabeceras.** Pulsa una para ordenar por esa columna. Otra pulsación invierte el orden y la tercera recupera el original.
5. **Mostrar.** Marca los elementos que quieres ver como tarjeta.
6. **Resumen.** Elementos elegidos, registros guardados y hora de la última lectura.
7. **Ocultar.** Pliega la sección.

Cada elemento tiene un código de seis caracteres. Su significado está en la [lista de códigos](codigos.md).

Aquí la tabla muestra solo los actuadores, ordenados por nombre:

![El inventario filtrado y ordenado](imagenes/guia-visual/12-inventario-filtrado.png)

Lo que no está marcado tampoco se usa: las reglas de un actuador oculto no actúan, y al ocultar un actuador en marcha, se para. Los servos, los volúmenes y las pantallas se quedan como están.

## Sección 3. Tarjetas

![Las tarjetas de tres sensores y tres actuadores](imagenes/guia-visual/15-tarjetas.png)

1. **Parar todo.** Está siempre a la vista si la placa tiene actuadores. Cuando hay reglas, a su lado aparece **Pausar las reglas**.
2. **Tarjeta de un sensor.** Muestra un dato.
3. **Tarjeta de un actuador.** Tiene además los mandos para manejarlo.

La fila **Simulador** solo aparece sin placa. La fila **Gráficas** se explica en [Gráficas y registro](#gráficas-y-registro).

Si no hay ningún elemento marcado en el inventario, la sección lo avisa:

![La sección Tarjetas sin ninguna tarjeta](imagenes/guia-visual/13-sin-tarjetas.png)

## Tarjetas de sensores

### Partes de la tarjeta

<p align="center"><img src="imagenes/guia-visual/16-tarjeta-sensor.png" width="330" alt="Partes de la tarjeta de un sensor"></p>

1. **Nombre.** Púlsalo para cambiarlo.
2. **Código** del elemento.
3. **Ampliar para el proyector.**
4. **Color de fondo.**
5. **Representación.** Icono, medidor, gráfica o últimos valores.
6. **Alertas.** Crea avisos según el valor.
7. **Dibujo** del dato.
8. **Mandos del simulador.** Con una placa real no aparecen.
9. **Valor actual**, con su unidad.

### Cambiar el nombre

Pulsa el nombre, escribe el nuevo y pulsa Intro o fuera del recuadro. El nombre original queda debajo, junto al código.

<p align="center"><img src="imagenes/guia-visual/17-cambiar-nombre.png" width="300" alt="Escribir el nombre nuevo"> <img src="imagenes/guia-visual/18-nombre-cambiado.png" width="300" alt="La tarjeta con el nombre cambiado"></p>

### Cambiar el color

La paleta abre una ventana con diez colores. **Otro color** permite elegir cualquiera. El cambio se ve al momento y **Listo** cierra la ventana.

<p align="center"><img src="imagenes/guia-visual/19-color.png" width="370" alt="Ventana de colores"> <img src="imagenes/guia-visual/20-color-cambiado.png" width="240" alt="La tarjeta con fondo azul"></p>

### Las cuatro representaciones

El mismo sensor de temperatura, visto de cuatro maneras: icono, medidor, gráfica y últimos valores.

<p align="center"><img src="imagenes/guia-visual/40-vista-icono.png" width="290" alt="Icono"> <img src="imagenes/guia-visual/40-vista-medidor.png" width="290" alt="Medidor"></p>
<p align="center"><img src="imagenes/guia-visual/40-vista-grafica.png" width="290" alt="Gráfica"> <img src="imagenes/guia-visual/40-vista-historial.png" width="290" alt="Últimos valores"></p>

En la gráfica, pasa el ratón o el dedo por encima para leer un valor y su hora. Los sensores de sí o no dibujan escalones y no tienen medidor.

<p align="center"><img src="imagenes/guia-visual/41-lupa.png" width="290" alt="Leer un punto de la gráfica"> <img src="imagenes/guia-visual/42-grafica-digital.png" width="290" alt="Gráfica de un pulsador"></p>

### Crear alertas

El botón **Alertas** abre esta ventana. Cada sensor puede tener hasta tres.

<p align="center"><img src="imagenes/guia-visual/21-alertas.png" width="440" alt="Ventana de alertas"></p>

1. **Si el valor es.** La comparación: menor, mayor, igual, entre dos valores, fuera de ellos…
2. **Valor** con el que se compara.
3. **Icono** que se muestra.
4. **Mensaje**, de hasta 60 letras.
5. **Quitar alerta.**
6. **Añadir alerta.**
7. **Escala.** El mínimo y el máximo que usan el icono y el medidor.
8. **Guardar.** Con **Cancelar** no cambia nada.

Si falta algo, la ventana lo dice y no se cierra. Cuando se cumple la condición, la alerta aparece en la tarjeta. El botón indica cuántas hay creadas.

<p align="center"><img src="imagenes/guia-visual/22-alerta-error.png" width="330" alt="Error: falta el valor de la alerta"> <img src="imagenes/guia-visual/23-alerta-activa.png" width="270" alt="Tarjeta con una alerta activa"></p>

### Calibrar un sensor

Es del nivel avanzado. Convierte lo que da la placa en una unidad que se entienda, a partir de dos lecturas conocidas. Por ejemplo: la tierra seca da 200 y la tierra mojada, 800.

<p align="center"><img src="imagenes/guia-visual/77-calibrar.png" width="380" alt="Ventana Calibrar"> <img src="imagenes/guia-visual/78-calibrada.png" width="230" alt="Tarjeta de un sensor calibrado, en tanto por ciento"></p>

1. **Cuando la placa da.** El número que envía la placa.
2. **El valor es.** Lo que significa ese número.
3. **Usar la lectura de ahora.** Copia lo que mide el sensor en ese momento.
4. **Unidad.**

La página calcula los demás valores en línea recta. El cambio afecta a la tarjeta, las alertas, las reglas y los datos descargados. El formato técnico guarda también lo que midió la placa. Si el sensor ya tenía reglas, quedan en pausa para que revises sus números.

## Tarjetas de actuadores

### Partes de la tarjeta

<p align="center"><img src="imagenes/guia-visual/24-tarjeta-actuador.png" width="330" alt="Partes de la tarjeta de un actuador"></p>

1. **Editar reglas.**
2. **Dibujo**, que cambia con el estado del actuador.
3. **Manual.** Lo manejas tú.
4. **Reglas.** Lo manejan las reglas que has creado.
5. **Mando.** Depende del tipo de actuador.
6. **Valor actual**, confirmado por la placa.

El nombre, el color y la representación funcionan igual que en los sensores.

### Tipos de mando

| Mando | Actuadores | Cómo se usa |
| --- | --- | --- |
| Interruptor | LED, zumbador activo, relé, semáforo | Encendido o apagado |
| Deslizador | Brillo, servos, bombas, volumen, tono | Arrastra o escribe el número |
| Deslizador con **Cero** | Motores | Los números negativos giran al revés; **Cero** los para |
| Color | LED RGB, tiras y anillos | Elige el color y pulsa **Encender** o **Apagar** |
| Texto | Pantallas y matrices | Escribe y pulsa **Enviar**. En las pantallas, el signo \| separa las líneas |
| Nombre | Iconos de las matrices y sonidos grabados | Elige o escribe el nombre y pulsa **Enviar** |

<p align="center"><img src="imagenes/guia-visual/5-MRELE1.png" width="200" alt="Interruptor"> <img src="imagenes/guia-visual/5-CBOMB1.png" width="200" alt="Deslizador"> <img src="imagenes/guia-visual/5-CMENC1.png" width="200" alt="Deslizador con Cero"></p>
<p align="center"><img src="imagenes/guia-visual/5-CLEDT1.png" width="200" alt="Color"> <img src="imagenes/guia-visual/5-AOLED1.png" width="200" alt="Texto"> <img src="imagenes/guia-visual/5-MMICO1.png" width="200" alt="Nombre de un icono"></p>

### Crear una regla

**Editar reglas** abre esta ventana. El ejemplo dice: «si la luz es menor que 200, enciende el LED; si no, apágalo».

<p align="center"><img src="imagenes/guia-visual/25-reglas.png" width="420" alt="Ventana de reglas"></p>

1. **Sensor** que se vigila.
2. **Comparación.** Además de mayor y menor, hay «entre» y «fuera de», con dos valores.
3. **Valor** con el que se compara.
4. **Añadir regla.** Puede haber hasta tres.
5. **Si se cumple.** Lo que se envía al actuador.
6. **Si no se cumple.** Lo que se envía en el otro caso, o **No enviar nada**.
7. **Guardar.** La tarjeta pasa al modo Reglas.

La tarjeta muestra la regla con palabras, lo que mide el sensor y la hora del último cambio. Un círculo relleno indica que la condición se cumple, y la línea en negrita es lo que se está enviando.

<p align="center"><img src="imagenes/guia-visual/26-regla-activa.png" width="300" alt="Tarjeta con una regla activa"></p>

### Combinar varias reglas

Entre una regla y la siguiente se elige **Y además** (tienen que cumplirse las dos) u **O bien** (basta con una). Se leen en orden: primero la 1 con la 2, y el resultado con la 3.

<p align="center"><img src="imagenes/guia-visual/27-tres-reglas.png" width="330" alt="Ventana con tres reglas"> <img src="imagenes/guia-visual/28-tres-reglas-tarjeta.png" width="260" alt="Tarjeta con tres reglas"></p>

En esta tarjeta solo se cumple la primera condición. Como la segunda y la tercera fallan, no se envía nada.

### Seguir el valor de un sensor

Sin ninguna regla, el valor se envía siempre. Si en **Enviar** eliges **El valor de un sensor**, el actuador lo copia. **Ajustar la escala** convierte el valor: la luz va de 0 a 1023 y el brillo del LED, de 0 a 100.

<p align="center"><img src="imagenes/guia-visual/29-seguir-sensor.png" width="350" alt="Ventana para seguir un sensor"> <img src="imagenes/guia-visual/30-seguir-sensor-tarjeta.png" width="250" alt="Tarjeta que sigue a un sensor"></p>

### Reglas del nivel avanzado

Con el **Nivel** avanzado, la ventana de reglas tiene tres campos más:

<p align="center"><img src="imagenes/guia-visual/79-regla-avanzada.png" width="330" alt="Ventana de reglas del nivel avanzado"></p>

1. **Deja de cumplirse cuando baje a.** Evita que el actuador se encienda y se apague sin parar. En el ejemplo, el ventilador arranca con más de 27 °C y no se para hasta 24 °C.
2. **Esperar antes de actuar.** La regla tiene que cumplirse todo ese tiempo, en segundos.
3. **Duración del envío.** El valor se envía solo durante ese tiempo.

Los tiempos los cuenta la página, así que dependen de que siga abierta.

También hay comparaciones que reaccionan a un cambio: «pasa a pulsado», «pasa a sin pulsar», o que un número suba o baje más de lo que escribas. Con **Cambiar de encendido a apagado, y al revés**, un pulsador funciona como un interruptor: una pulsación enciende el LED y la siguiente lo apaga.

<p align="center"><img src="imagenes/guia-visual/80-interruptor.png" width="380" alt="Regla que convierte un pulsador en interruptor"></p>

### Si falla el sensor de una regla

Cuando el sensor deja de dar datos durante tres lecturas y al menos 5 segundos, la página para los motores, las bombas, los relés, los zumbadores y los actuadores genéricos que dependen de él. La regla sigue sola cuando vuelve el dato.

### Parar todo y pausar las reglas

![Botones Parar todo y Pausar las reglas](imagenes/guia-visual/44-botones-de-parada.png)

1. **Parar todo.** Apaga los actuadores y pone las reglas en pausa. Los servos, los volúmenes y las pantallas se quedan como están.
2. **Pausar las reglas.** Las detiene y deja los actuadores como están. El botón cambia a **Activar las reglas**, que las pone de nuevo en marcha.

Así quedan las tarjetas después de pulsar **Parar todo**:

<p align="center"><img src="imagenes/guia-visual/31-parada.png" width="560" alt="Las tarjetas con las reglas en pausa"></p>

## Gráficas y registro

![Mandos de las gráficas](imagenes/guia-visual/82-barra-graficas.png)

1. **Gráficas.** Muestran todas las medidas, los últimos 5 minutos o el último minuto.
2. **Pausar gráficas.** Las congela para verlas con calma. La página sigue midiendo.
3. **Marcar ahora.** Señala un momento con un texto.
4. **Comparar.** Junta varios elementos.
5. **Eventos.** Lista lo que ha pasado.
6. **Ordenar tarjetas.** Se explica en [Para la clase](#para-la-clase).

### Estadística e imagen

Con la vista **Gráfica**, la tarjeta añade dos cosas:

<p align="center"><img src="imagenes/guia-visual/83-grafica.png" width="300" alt="Tarjeta con gráfica, estadística y una marca"></p>

1. **Mínimo, máximo, media y número de medidas** de lo que se ve en la gráfica. El nivel avanzado añade la mediana, la desviación típica y el tiempo activo de los sensores digitales.
2. **Guardar imagen.** Descarga la gráfica en PNG, con el nombre, la unidad, la fecha y las marcas. Sirve para un informe.

### Marcar un momento

Escribe qué acaba de pasar. La marca sale como una línea de puntos en las gráficas y se guarda en la columna de notas de los formatos «con nombres» y «técnico».

<p align="center"><img src="imagenes/guia-visual/81-marcar.png" width="400" alt="Ventana Marcar ahora"></p>

### Comparar

Elige hasta cuatro sensores o actuadores. Los que tienen la misma unidad comparten gráfica; los demás van debajo, con el mismo tiempo.

<p align="center"><img src="imagenes/guia-visual/84-elegir-comparar.png" width="400" alt="Elegir qué se compara"></p>

![Comparación de dos temperaturas y un LED](imagenes/guia-visual/85-comparacion.png)

Pasa el ratón o el dedo por encima para leer los valores de un mismo momento.

### Eventos

Guarda los últimos 500: cambios de las reglas y su motivo, alertas, cambios a mano, paradas, marcas y cortes. Ayuda a entender por qué se ha encendido algo. Se descargan en un CSV aparte.

<p align="center"><img src="imagenes/guia-visual/86-eventos.png" width="420" alt="Ventana Eventos"></p>

## Para la clase

### Ordenar las tarjetas

Pulsa **Ordenar tarjetas** y cada una muestra estos mandos. Al acabar, pulsa otra vez el mismo botón.

<p align="center"><img src="imagenes/guia-visual/87-ordenar.png" width="480" alt="Dos tarjetas con los mandos para ordenarlas"></p>

1. **Arrastrar**, con el ratón o con el dedo.
2. **Antes.** La adelanta un puesto.
3. **Después.** La atrasa un puesto.
4. **Fijar.** La deja siempre al principio.

El orden se guarda en el equipo y en el archivo de control.

### Ver una tarjeta en el proyector

El botón de las cuatro esquinas amplía la tarjeta a pantalla completa, con el valor y la gráfica en grande. Se sale con Escape o con **Cerrar**.

![Una tarjeta ampliada para el proyector](imagenes/guia-visual/88-proyector.png)

### Hoja con QR

Prepara una hoja para cada placa. Con la cámara, una tableta o un móvil se une a la WiFi sin escribir nada. Después hay que abrir la página, que debe estar guardada en ese equipo, y conectar con los datos de la hoja.

<p align="center"><img src="imagenes/guia-visual/89-hoja-datos.png" width="330" alt="Ventana para rellenar la hoja"> <img src="imagenes/guia-visual/90-hoja-impresa.png" width="290" alt="La hoja impresa"></p>

Escribe el nombre y la contraseña de la red a la que se une la placa, o de la que crea ella. La contraseña y la clave quedan a la vista en el papel, y la página no las guarda. La micro:bit no tiene WiFi, así que no usa esta hoja.

## Guardar y recuperar el trabajo

### Descargar datos

Crea un archivo CSV con las lecturas guardadas. Hay una fila por lectura y una columna por cada elemento marcado en el inventario. El botón abre una ventana para elegir el formato:

<p align="center"><img src="imagenes/guia-visual/45-formatos.png" width="430" alt="Ventana para elegir el formato de los datos"></p>

| Formato | Separador | Decimales | Para qué |
| --- | --- | --- | --- |
| Hoja de cálculo, con códigos | Punto y coma | Coma: 27,4 | Excel o LibreOffice en español, y el visualizador de la situación de aprendizaje 5 |
| Hoja de cálculo, con nombres | Punto y coma | Coma: 27,4 | Lo mismo, con el nombre de cada tarjeta, su unidad, los cortes de comunicación y las marcas en la columna Notas |
| Técnico, para programas | Coma | Punto: 27.4 | Python, Processing y otros programas |

El primer formato queda así:

| Fecha y hora | ATEMP1 | AHUME1 | ALUZA1 | ALEDM1 |
| --- | --- | --- | --- | --- |
| 31/12/2026 20:47:07 | 27,4 | 49,5 | 180 | 1 |
| 31/12/2026 20:47:08 | 27,4 | 50,4 | 180 | 1 |

Para abrirlo:

- **Excel en español:** haz doble clic en el archivo. Si sale todo en una sola columna, usa Datos, Desde texto o CSV, y elige el punto y coma.
- **LibreOffice:** en la ventana que aparece, marca solo **Punto y coma** como separador y elige el idioma español, para que entienda la coma decimal.

Al reconectar la misma placa se conservan las medidas. Si conectas otra y hay medidas sin descargar, la página pregunta antes de borrarlas. También avisa antes de que el registro se llene: a partir de ahí, cada medida nueva borra la más antigua.

### Descargar y cargar el control

**Descargar control** guarda qué elementos se muestran y en qué orden, sus nombres, colores, representaciones, alertas, reglas y calibraciones. También el tiempo de muestreo y el número de registros. **Cargar control** lo recupera, con la placa conectada o sin ella. Si trae reglas, esperan en pausa hasta que pulses **Activar las reglas**.

![Mensaje de control cargado](imagenes/guia-visual/32-control-cargado.png)

Los controles de la 1.0 y la 1.1 se abren en la 1.2. Al revés no: la 1.1 avisa de que el archivo es más nuevo.

El control solo sirve para la misma clase de placa:

![Mensaje de control de otra placa](imagenes/guia-visual/34-control-de-otra-placa.png)

### Empezar de cero

En un equipo compartido, borra lo que dejó otro grupo. Antes permite guardar los datos y el control.

<p align="center"><img src="imagenes/guia-visual/46-empezar-de-cero.png" width="430" alt="Ventana Empezar de cero"></p>

**Borrar solo las medidas** empieza un registro nuevo y conserva las tarjetas y las reglas. **Borrar todo** quita también los nombres, los colores, las alertas y las reglas, y desconecta la placa.

### Desconectar

Al desconectar, las tarjetas siguen a la vista y todavía se pueden descargar los datos y el control.

![La página después de desconectar](imagenes/guia-visual/33-desconectado.png)

## Pie de página y ventanas de ayuda

![El pie de página](imagenes/guia-visual/35-pie.png)

**Acerca de PanelIoT** contiene una ayuda rápida que funciona sin internet:

<p align="center"><img src="imagenes/guia-visual/36-acerca.png" width="430" alt="Ventana Acerca de PanelIoT"></p>

**Términos de uso** explica la finalidad, la seguridad y qué ocurre con los datos. **Licencia MIT** muestra el texto legal.

<p align="center"><img src="imagenes/guia-visual/37-terminos.png" width="310" alt="Ventana Términos de uso"> <img src="imagenes/guia-visual/38-licencia.png" width="310" alt="Ventana Licencia MIT"></p>

El enlace **GitHub** abre la página del proyecto y necesita internet.

## En el móvil o la tableta

La página se adapta a la pantalla. Las tarjetas se colocan una debajo de otra y la tabla del inventario se desliza hacia los lados.

<p align="center"><img src="imagenes/guia-visual/60-movil-conexion.png" width="200" alt="Conexión en el móvil"> <img src="imagenes/guia-visual/61-movil-inventario.png" width="200" alt="Inventario en el móvil"> <img src="imagenes/guia-visual/62-movil-tarjetas.png" width="200" alt="Tarjetas en el móvil"></p>

Desde el móvil o la tableta se conecta por WiFi o, en Android, también por Bluetooth. El USB solo puede funcionar con Android 17 o posterior, y si el fabricante lo permite.

## Galería de dibujos

Cada elemento tiene su dibujo. Estos son algunos ejemplos.

### Sensores

<p align="center"><img src="imagenes/guia-visual/5-MTNTC1.png" width="200" alt="Temperatura"> <img src="imagenes/guia-visual/5-CHSUE1.png" width="200" alt="Humedad del suelo"> <img src="imagenes/guia-visual/5-CDIST1.png" width="200" alt="Distancia"></p>
<p align="center"><img src="imagenes/guia-visual/5-CSONI1.png" width="200" alt="Sonido"> <img src="imagenes/guia-visual/5-CCOLN1.png" width="200" alt="Color"> <img src="imagenes/guia-visual/5-CLINE1.png" width="200" alt="Línea"></p>
<p align="center"><img src="imagenes/guia-visual/5-CBOTA1.png" width="200" alt="Botón"> <img src="imagenes/guia-visual/5-CJOYX1.png" width="200" alt="Joystick"> <img src="imagenes/guia-visual/5-CCABE1.png" width="200" alt="Inclinación"></p>
<p align="center"><img src="imagenes/guia-visual/5-CLLAM1.png" width="200" alt="Llama"> <img src="imagenes/guia-visual/5-CIMAN1.png" width="200" alt="Imán"> <img src="imagenes/guia-visual/5-MMOVI1.png" width="200" alt="Movimiento"></p>

### Actuadores

<p align="center"><img src="imagenes/guia-visual/5-CTSEI1.png" width="200" alt="Color de una tira de LED"> <img src="imagenes/guia-visual/5-CNSEI1.png" width="200" alt="LED encendidos de una tira"> <img src="imagenes/guia-visual/5-CNANI1.png" width="200" alt="Anillo de LED"></p>
<p align="center"><img src="imagenes/guia-visual/5-CSERV1.png" width="200" alt="Servo"> <img src="imagenes/guia-visual/5-MMOTO1.png" width="200" alt="Motor"> <img src="imagenes/guia-visual/5-CATON1.png" width="200" alt="Altavoz"></p>
<p align="center"><img src="imagenes/guia-visual/5-MDISP1.png" width="200" alt="Display de cuatro dígitos"> <img src="imagenes/guia-visual/5-MLCDT1.png" width="200" alt="Pantalla LCD"> <img src="imagenes/guia-visual/5-MSEMV1.png" width="200" alt="Semáforo"></p>

La [lista de códigos](codigos.md) contiene todos los sensores y actuadores de cada placa.
