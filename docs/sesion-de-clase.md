# Sesión de clase

Una sesión de unos 55 minutos. Cada equipo conecta su placa siguiendo la guía y hace que un sensor accione un actuador.

## Preparar antes

Propuesta: tres equipos de tres o cuatro alumnos, uno por placa.

| Equipo | Placa | Programa | Conexión | Reto |
| --- | --- | --- | --- | --- |
| 1 | Arduino UNO R4 WiFi | 02_LuzYPulsador | Red propia | Con poca luz se enciende el LED |
| 2 | micro:bit v2 | 3-alarma.hex | USB | Al detectar movimiento suena el zumbador |
| 3 | CyberPi con mBot2 | cyberpi_mbot2.py | WiFi de clase o red propia | Un obstáculo cercano pone los LED en rojo |

- [ ] Copiar panel-iot.html y los archivos de cada placa en los ordenadores
- [ ] Comprobar que Chrome o Edge abre la página y que el simulador funciona
- [ ] Instalar en el IDE de Arduino la placa y la biblioteca PanelIoT
- [ ] Dar a cada placa un nombre y una clave distintos, y otro nombre de red a las que crean su WiFi
- [ ] Pulsar «Empezar de cero» en los ordenadores que haya usado otro grupo
- [ ] Si hay tabletas, imprimir la «Hoja con QR» de cada placa con WiFi
- [ ] Dejar una placa de reserva con el programa ya cargado

Las instrucciones de cada placa están en la [guía de las placas](guia-placas.md).

## Guion de la sesión

1. **Presentación (5 minutos).** Enseña la página con el simulador: un sensor, un actuador y una regla.
2. **Montar y cargar (15 minutos).** Cada equipo conecta los módulos y sube el programa siguiendo la guía, sin ayuda.
3. **Conectar (5 minutos).** La página muestra el inventario. Cada equipo comprueba que están todos sus elementos.
4. **Sensores (10 minutos).** Ponen nombre a las tarjetas, cambian la vista y crean una alerta.
5. **Actuadores (10 minutos).** Prueban el actuador a mano y crean la regla de su reto.
6. **Guardar (5 minutos).** Descargan el control y los datos. Vuelven a abrir la página, cargan el control y pulsan «Activar las reglas».
7. **Puesta en común (5 minutos).** Amplía una tarjeta de cada equipo en el proyector; por WiFi puedes verla desde tu equipo con «Solo mirar». Cada equipo dice qué le costó más.

Si un equipo se atasca más de cinco minutos, dale la placa de reserva y anota en qué paso ocurrió.

## Hoja de comprobación

Escribe sí, no o con ayuda.

| Comprobación | Arduino | micro:bit | CyberPi |
| --- | --- | --- | --- |
| Cargan el programa siguiendo solo la guía |  |  |  |
| La página conecta al primer intento |  |  |  |
| El inventario está completo |  |  |  |
| Los valores cambian al actuar sobre el sensor |  |  |  |
| La alerta aparece cuando debe |  |  |  |
| El actuador responde a mano |  |  |  |
| La regla funciona sola |  |  |  |
| El control se recupera al cargarlo |  |  |  |
| El CSV se abre bien en la hoja de cálculo |  |  |  |
| Sigue conectado después de 15 minutos |  |  |  |
| Funciona desde la tableta Android, por WiFi o Bluetooth |  |  |  |

### Módulos que conviene mirar

| Módulo | Qué comprobar |
| --- | --- |
| Interruptor Reed (micro:bit) | Marca 1 al acercar el imán |
| Temperatura LM35 (micro:bit) | Coincide con un termómetro |
| Matriz LED 8×16 (mBuild) | Los iconos no salen girados |
| Sensor de color (mBot2) | El color y el canal L2, L1, R1 o R2 son correctos |

### Incidencias

| Equipo | Paso | Qué ocurrió | Texto del aviso |
| --- | --- | --- | --- |
|  |  |  |  |
|  |  |  |  |
|  |  |  |  |
