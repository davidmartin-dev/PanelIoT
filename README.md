# PanelIoT

Una página para aprender Internet de las cosas en clase, desde 5.º de primaria hasta 4.º de ESO. Muestra los datos de los sensores de una placa y permite manejar sus actuadores, a mano o con reglas.

Es un único archivo HTML. No necesita instalación, registro ni conexión a internet.

![El panel con tarjetas de sensores y actuadores](docs/imagenes/panel.png)

## Placas compatibles

| Placa | Se programa con | Conexión con la página |
| --- | --- | --- |
| Arduino UNO R4 WiFi | IDE de Arduino | USB, WiFi o Bluetooth |
| CyberPi, con mBot2 o módulos mBuild | mBlock, en Python o con bloques | USB, WiFi o Bluetooth |
| micro:bit v2 | MakeCode | USB o Bluetooth |

## Empezar

1. Descarga el proyecto con el botón **Code**, opción **Download ZIP**, y descomprímelo.
2. Abre `panel-iot.html` en el ordenador con Chrome o Edge.
3. En **Conexión**, elige **Simulador, sin placa** para conocer la página. La [guía visual](docs/guia-visual.md) enseña cada pantalla.
4. Carga en tu placa uno de los programas de ejemplo. La [guía de las placas](docs/guia-placas.md) explica cada paso.
5. Elige tu placa y la conexión, y pulsa **Conectar**.

La conexión por USB está pensada para un ordenador. Las tabletas y los móviles se conectan por WiFi, en la misma red que la placa, y en Android también por Bluetooth. Abre la página desde el archivo descargado: publicada en una web con HTTPS, el navegador puede bloquear la conexión WiFi con la placa.

## Qué se puede hacer

- Ver cada sensor como icono, medidor, gráfica o lista de últimos valores, con nombre, color y alertas propias.
- Manejar cada actuador a mano o con reglas, como «si la luz es menor que 200, enciende el LED».
- Calibrar sensores y crear reglas con tiempos, en el nivel avanzado.
- Comparar gráficas, marcar un momento y saber por qué ha actuado cada regla.
- Practicar sin placa, con escenarios como un huerto o un robot, o repitiendo un archivo de datos.
- Ampliar una tarjeta para el proyector, imprimir una hoja con QR para cada placa y mirar desde otro equipo la de un grupo.
- Guardar las medidas en un archivo CSV, para la hoja de cálculo o para tus programas.
- Parar todo con un botón. Si se corta la conexión, la placa para sola los motores y las bombas.
- Guardar las tarjetas y las reglas en un archivo, y recuperarlas otro día.
- Añadir sensores y actuadores que no vienen en los kits.

## Ejemplos para clase

### Arduino UNO R4 WiFi

Vienen dentro de la biblioteca [PanelIoT.zip](arduino/PanelIoT.zip), en Archivo > Ejemplos > PanelIoT.

| Ejemplo | Qué necesita |
| --- | --- |
| [01_SinModulos](arduino/PanelIoT/examples/01_SinModulos/01_SinModulos.ino) | Solo la placa |
| [02_LuzYPulsador](arduino/PanelIoT/examples/02_LuzYPulsador/02_LuzYPulsador.ino) | Pulsador, LED, zumbador, sensor de luz y potenciómetro |
| [03_EstacionMeteorologica](arduino/PanelIoT/examples/03_EstacionMeteorologica/03_EstacionMeteorologica.ino) | DHT11, BMP180 y pantalla OLED |
| [04_KitCompleto](arduino/PanelIoT/examples/04_KitCompleto/04_KitCompleto.ino) | Los módulos que elijas |
| [05_ElementosGenericos](arduino/PanelIoT/examples/05_ElementosGenericos/05_ElementosGenericos.ino) | Elementos que no vienen en el kit |
| [06_Bluetooth](arduino/PanelIoT/examples/06_Bluetooth/06_Bluetooth.ino) | Solo la placa. Contesta por USB y por Bluetooth |

### micro:bit v2

Arrastra el archivo a la página de inicio de MakeCode para ver y cambiar sus bloques.

| Ejemplo | Qué necesita |
| --- | --- |
| [0-proyecto-vacio](microbit/0-proyecto-vacio.hex) | Es el punto de partida, con los bloques Panel IoT |
| [1-sin-modulos](microbit/1-sin-modulos.hex) | Solo la placa |
| [2-huerto](microbit/2-huerto.hex) | Humedad de la tierra, temperatura NTC, luz LDR, bomba y servo |
| [3-alarma](microbit/3-alarma.hex) | Movimiento, ultrasonidos, LED, zumbador y display |
| [4-elementos-genericos](microbit/4-elementos-genericos.hex) | Elementos que no vienen en el kit |
| [0-proyecto-vacio-bluetooth](microbit/0-proyecto-vacio-bluetooth.hex) y [5-bluetooth](microbit/5-bluetooth.hex) | Contestan por USB y por Bluetooth. Sin módulos |

### CyberPi

| Archivo | Para qué |
| --- | --- |
| [cyberpi_mbot2.py](cyberpi/cyberpi_mbot2.py) | Programa en Python para el mBot2 |
| [cyberpi_mbuild.py](cyberpi/cyberpi_mbuild.py) | Programa en Python para los módulos mBuild |
| [panel_iot_escolar.mext](cyberpi/extension-mblock/panel_iot_escolar.mext) | [Extensión de mBlock](docs/extension-mblock.md) para programar con bloques |

## Guías y manuales

Todo se puede leer aquí o descargar en PDF para imprimirlo o usarlo sin internet. Para tenerlo junto, descarga el [manual completo en PDF](docs/pdf/PanelIoT-manual-completo.pdf).

| Guía | Leer | Descargar |
| --- | --- | --- |
| Presentación y primeros pasos | Esta página | [PDF](docs/pdf/PanelIoT-presentacion.pdf) |
| Guía visual, con capturas de todas las pantallas | [Abrir](docs/guia-visual.md) | [PDF](docs/pdf/PanelIoT-guia-visual.pdf) |
| Preparar las placas | [Abrir](docs/guia-placas.md) | [PDF](docs/pdf/PanelIoT-guia-placas.pdf) |
| Extensión de bloques para mBlock | [Abrir](docs/extension-mblock.md) | [PDF](docs/pdf/PanelIoT-extension-mblock.pdf) |
| Biblioteca de Arduino y extensión de MakeCode | [Arduino](arduino/PanelIoT/README.md) y [MakeCode](microbit/extension/README.md) | [PDF](docs/pdf/PanelIoT-bibliotecas.pdf) |
| Códigos de los elementos y comunicación con la placa | [Abrir](docs/codigos.md) | [PDF](docs/pdf/PanelIoT-codigos.pdf) |
| Sesión de clase de 55 minutos, con hoja de comprobación | [Abrir](docs/sesion-de-clase.md) | [PDF](docs/pdf/PanelIoT-sesion-de-clase.pdf) |
| Situaciones de aprendizaje para ESO, con rúbricas y fichas | [Abrir](docs/situaciones-de-aprendizaje/README.md) | [PDF y Word](docs/situaciones-de-aprendizaje) |

## Privacidad y seguridad

La página no envía datos a internet. Se comunica solo con la placa, y guarda los ajustes en el propio navegador. La conexión WiFi con la placa no va cifrada, así que conviene usar una red de clase. PanelIoT es una herramienta educativa: no sirve para controlar instalaciones reales ni sistemas de seguridad.

## Autor y licencia

Autor: David Martín Pascual. Contacto: [davidmartin@colegiopablovi.es](mailto:davidmartin@colegiopablovi.es)

PanelIoT es software libre con [licencia MIT](LICENSE). Las marcas Arduino, micro:bit, MakeCode, Makeblock, mBlock, CyberPi, mBot2 y mBuild pertenecen a sus propietarios. Este proyecto no tiene relación con ellos.
