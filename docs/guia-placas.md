# Guía para preparar las placas

## Antes de empezar

Cada placa necesita un programa que diga a la página qué tiene conectado. Se carga una vez y después todo se maneja desde el panel.

| Placa | Dónde se programa | Archivo | Conexión con la página |
| --- | --- | --- | --- |
| Arduino UNO R4 WiFi | IDE de Arduino | [PanelIoT.zip](../arduino/PanelIoT.zip) | USB, WiFi o Bluetooth |
| micro:bit v2 | MakeCode | [0-proyecto-vacio.hex](../microbit/0-proyecto-vacio.hex) | USB o Bluetooth |
| CyberPi con mBot2 | mBlock, Python, modo Subir | [cyberpi_mbot2.py](../cyberpi/cyberpi_mbot2.py) | USB, WiFi o Bluetooth |
| CyberPi con mBuild | mBlock, Python, modo Subir | [cyberpi_mbuild.py](../cyberpi/cyberpi_mbuild.py) | USB, WiFi o Bluetooth |
| CyberPi con bloques | mBlock, modo Subir | [Extensión de mBlock](extension-mblock.md) | USB, WiFi o Bluetooth |

Cada elemento tiene un código de seis caracteres, como ALEDM1: la placa (A), el módulo (LEDM) y el número (1). Están todos en la [lista de códigos](codigos.md). El programa solo tiene que nombrar los códigos de lo que hay conectado.

Por USB la página necesita Chrome o Edge en un ordenador. En tabletas y móviles solo puede funcionar con Android 17 o posterior, y si el fabricante lo permite: allí usa la WiFi. Un programa a la vez puede usar el cable: cierra el IDE, o su monitor serie, antes de conectar la página.

Si ya tienes las placas con los programas de la 1.1, siguen funcionando. Cárgalos de nuevo solo si vas a usar «Solo mirar», para que quien mira no cuente como el equipo que maneja la placa.

## Conectar por Bluetooth

| Placa | Qué programa necesita | Clave | Nombre en la lista del navegador |
| --- | --- | --- | --- |
| Arduino UNO R4 WiFi | El ejemplo 06_Bluetooth, o uno tuyo con las líneas que se explican más abajo | Sí | El de NOMBRE |
| micro:bit v2 | [5-bluetooth.hex](../microbit/5-bluetooth.hex), o uno tuyo hecho con [0-proyecto-vacio-bluetooth.hex](../microbit/0-proyecto-vacio-bluetooth.hex) | No | BBC micro:bit y unas letras |
| CyberPi | El de siempre, en Python o con bloques | No | Makeblock_LE y unos números |

Necesita Chrome o Edge en Windows o en Android. En Ubuntu, Chrome pide activar antes `chrome://flags/#enable-experimental-web-platform-features`. No hay que emparejar la placa en los ajustes del equipo: se elige en la lista que abre la página.

Cada placa admite una sola página. Como la micro:bit y el CyberPi no piden clave, cualquiera que esté cerca puede conectarse mientras estén libres.

## Arduino UNO R4 WiFi

### Instalar la biblioteca

1. En el IDE de Arduino, abre Programa, Incluir biblioteca, Añadir biblioteca .ZIP.
2. Elige PanelIoT.zip.
3. Abre Archivo, Ejemplos, PanelIoT.

Para actualizar la biblioteca, cierra el IDE y borra antes la carpeta PanelIoT. Suele estar en `Documentos\Arduino\libraries` en Windows y en `~/Arduino/libraries` en Ubuntu. Si no la borras, el IDE avisa de que ya hay otra versión instalada.

### Placa y bibliotecas que hay que instalar

Primero instala la placa: abre el Gestor de placas, busca «Arduino UNO R4 Boards» e instálala. Incluye WiFiS3, Wire y Arduino_LED_Matrix.

Las demás bibliotecas están en el Gestor de bibliotecas. Instala solo las de los módulos que uses y acepta sus dependencias.

| Módulo | Biblioteca | Dependencias |
| --- | --- | --- |
| Todos los programas | PanelIoT (archivo .ZIP) | Ninguna |
| Temperatura y humedad DHT11 | DHT sensor library | Adafruit Unified Sensor |
| Acelerómetro LIS3DH | Adafruit LIS3DH | Adafruit Unified Sensor, Adafruit BusIO |
| Presión BMP180 | Adafruit BMP085 Library | Adafruit Unified Sensor, Adafruit BusIO |
| Pantalla OLED | Adafruit SSD1306 | Adafruit GFX Library, Adafruit BusIO |
| Matriz LED de la propia placa | ArduinoGraphics | Ninguna |
| Conexión por Bluetooth | ArduinoBLE | Ninguna |

La OLED y la matriz usan bibliotecas distintas: ArduinoGraphics es para la matriz. El pulsador, el LED, el zumbador, la luz, el sonido y el potenciómetro no necesitan ninguna.

04_KitCompleto trae desactivados los módulos que necesitan otra biblioteca. 03_EstacionMeteorologica necesita las de DHT11, BMP180 y OLED.

### Cargar un ejemplo

1. Elige el ejemplo. 01_SinModulos funciona con la placa sola.
2. En 04_KitCompleto, pon un 1 en los módulos conectados y un 0 en los demás. El programa indica el puerto de cada uno.
3. Si usas WiFi, escribe el nombre de la red, la contraseña y la clave. Con el nombre vacío solo funciona el USB.
4. Selecciona la placa Arduino UNO R4 WiFi y pulsa Subir.

En NOMBRE, escribe uno distinto para cada placa, como «Grupo 3». La página lo muestra al conectar y al buscar placas. Pon también una clave distinta por grupo: con la misma, un grupo puede manejar por error la placa de otro.

### Elegir la conexión

Se decide en las primeras líneas del programa, antes de subirlo:

| Conexión | RED_PROPIA | RED | CONTRASENA |
| --- | --- | --- | --- |
| Solo USB | 0 | Vacío | Vacío |
| WiFi de clase | 0 | El nombre de esa WiFi | Su contraseña |
| Red propia | 1 | El nombre que quieras, distinto en cada placa | La que quieras, de 8 caracteres o más |

Con la red propia, conecta el ordenador o la tableta a la WiFi de la placa. En la página, escribe la dirección 192.168.4.1. El USB sigue funcionando en los tres casos.

Si dejas RED vacío, la red se llama Arduino-IoT. Si la contraseña tiene menos de 8 caracteres, se usa 12345678. Escribe el nombre y la contraseña solo con letras, números y guiones.

Para comprobar la red propia, abre el monitor serie a 115200 baudios. Cada pocos segundos muestra el nombre, la contraseña y si la red se ha creado, hasta que la página se conecta.

### Escribir tu programa

```cpp
#include <PanelIoT.h>

PanelIoT panel;

void setup() {
  panel.sensorDigital("APULS1", 2);
  panel.actuadorDigital("ALEDM1", 3);
  panel.empieza("", "", "1234");   // red, contraseña y clave
}

void loop() {
  panel.atiende();
}
```

### Añadir Bluetooth a tu programa

El Arduino usa la radio para la WiFi o para el Bluetooth, no para las dos a la vez. El USB sigue funcionando. Instala la biblioteca ArduinoBLE desde el Gestor de bibliotecas y cambia esto:

```cpp
#include <PanelIoT.h>
#include <PanelIoTBluetooth.h>

PanelIoT panel;
PanelIoTBluetooth bluetooth;

void setup() {
  panel.sensorDigital("APULS1", 2);
  panel.nombre("Grupo 3");
  panel.empieza("", "", "1234");      // sin WiFi
  bluetooth.empieza(panel, "Grupo 3");
}

void loop() {
  panel.atiende();
  bluetooth.atiende();
}
```

Necesita la versión 0.2.0 o posterior del firmware de la radio. Si no aparece en la lista, actualízalo en el IDE, en Herramientas, Actualizador de firmware.

### Otros detalles del programa

No uses delay() largos en loop(), porque la placa deja de contestar mientras espera. Algunos módulos necesitan otra biblioteca: el ejemplo 4 indica cuál.

### Añadir elementos que no están en el kit

| Código | Elemento | Función |
| --- | --- | --- |
| ASDIG1 | Sensor digital | `sensorDigital("ASDIG1", 2)` |
| ASANA1 | Sensor analógico, de 0 a 1023 | `sensorAnalogico("ASANA1", A0)` |
| ASANA2 | Sensor con un cálculo tuyo | `sensor("ASANA2", tuFuncion)` |
| AADIG1 | Actuador digital | `actuadorDigital("AADIG1", 4)` |
| AAANA1 | Actuador analógico, de 0 a 100 % | `actuadorPWM("AAANA1", 5)`, en los pines 3, 5, 6 o 9 |

**Cuidado con la corriente.** Cada pin del Arduino UNO R4 da 8 mA como máximo. Con un LED suelto, pon en serie una resistencia de 470 Ω o más. No conectes nunca un motor, una bomba o un relé sin módulo directamente a un pin: usa un módulo controlador con su propia alimentación, y une los GND.

Si la página deja de comunicarse durante 15 segundos, se paran solos los zumbadores y los actuadores genéricos. Para que uno siga como está, escribe `panel.mantiene("AADIG1");` antes de `panel.empieza(…)`. Los LED y las pantallas no cambian.

Puedes usar hasta nueve de cada tipo, cambiando el número final, con un máximo de 24 elementos en total. En la página, pulsa el nombre de la tarjeta para escribir el del elemento. El ejemplo 05_ElementosGenericos los usa todos.

## micro:bit v2

### Extensiones que hay que instalar

Ninguna, para todos los módulos del kit. Los bloques Panel IoT ya incluyen lo necesario para los servos, los motores, la pantalla LCD, el display de 4 dígitos, la tira de LED y los ultrasonidos.

Solo usan la extensión «microphone», que MakeCode añade a todos los proyectos nuevos. Si pegas los bloques en un proyecto antiguo y aparece un error en «soundLevel», añádela en Extensiones.

### Preparar el programa con bloques

1. Abre MakeCode y arrastra 0-proyecto-vacio.hex sobre la página de inicio, o usa Importar.
2. En la lista de bloques aparece el grupo Panel IoT.
3. Dentro de «al iniciar», pon un bloque «añadir» por cada módulo. Elige el módulo y el pin en los desplegables.
4. Con «llamar a esta placa», pon un nombre distinto a cada placa.
5. Deja «empezar el panel por USB» como último bloque.
6. Descarga el programa en la micro:bit.

Hay tres ejemplos hechos: 1-sin-modulos, 2-huerto y 3-alarma. Los .hex también se pueden copiar directamente en la unidad MICROBIT.

### Usar Bluetooth

Empieza con 0-proyecto-vacio-bluetooth.hex en lugar de 0-proyecto-vacio.hex. El último bloque es «empezar el panel por Bluetooth y USB», y los demás son los mismos.

- Un proyecto con Bluetooth no puede usar los bloques de radio: MakeCode no permite los dos a la vez.
- Usa la tira de 30 LED con un programa sin Bluetooth, porque puede reiniciar la placa.
- Si al usar el altavoz aparece el error 070 y una cara triste, el programa es de la 1.1.0. Carga el de esta versión.

### Añadir los bloques a un proyecto que ya existe

1. En MakeCode, pasa a JavaScript.
2. Abre el Explorador, debajo del simulador, y pulsa el signo +. Acepta crear custom.ts.
3. Borra su contenido y pega el de [panel-iot.ts](../microbit/extension/panel-iot.ts).
4. Vuelve a Bloques.

### Módulos y pines

Los servos y los motores van en sus conectores de la placa de expansión (S1 a S8 y M1 a M4) y no gastan pines. No repitas un pin en dos módulos. Si un módulo no está en la lista, usa los dos primeros bloques de «A tu manera».

Los motores, las bombas, el relé, los zumbadores, los tonos y los actuadores genéricos se paran solos si la página deja de comunicarse durante 15 segundos. Para que uno siga como está, usa el bloque «no parar… si se corta la conexión».

### Añadir elementos que no están en el kit

En los desplegables de los bloques, elige la última opción:

| Opción | Código | Valores |
| --- | --- | --- |
| otro sensor digital | MSDIG1 | 0 o 1 |
| otro sensor analógico | MSANA1 | De 0 a 1023 |
| otro actuador digital | MADIG1 | 0 o 1 |
| otro actuador analógico | MAANA1 | De 0 a 100 % |

Si necesitas un segundo elemento del mismo tipo, despliega el bloque y cambia el número. Para un sensor que da un valor calculado, usa el bloque «el sensor con código… vale…». Si el elemento necesita su propia extensión de MakeCode, añádela y usa los dos bloques de «A tu manera».

## CyberPi con mBot2 o mBuild

Para programar con bloques en lugar de Python, sigue la guía de la [extensión de mBlock](extension-mblock.md).

### Extensiones y bibliotecas que hay que instalar

Ninguna en Python. El programa llama a funciones que ya trae el firmware de la placa para el mBot2 y los módulos mBuild. Las extensiones de mBlock solo hacen falta para programar con bloques.

Si Windows no muestra el puerto USB, falta el controlador CH340. El programa se ha probado con el firmware 44.01.016.

### Cargar el programa

1. En mBlock, añade el dispositivo CyberPi, elige el modo Subir y abre la pestaña Python.
2. Borra lo que haya y pega cyberpi_mbot2.py o cyberpi_mbuild.py, según el kit.
3. En ELEMENTOS, quita la primera almohadilla # de las líneas que uses y pónsela a las que no. La explicación del final lleva su propia almohadilla: déjala.
4. Pulsa el botón Home de la placa y sube el programa.

El número final del código tiene un significado distinto en cada kit:

| Kit | Qué indica el número | Ejemplo |
| --- | --- | --- |
| mBot2 | El conector del escudo | CSERV3 es el servo de S3 |
| mBuild | El puesto entre los módulos iguales de la cadena | CTSEI1 es la tira del primer controlador de LED |

En mBuild, la tira de 6 LED y el anillo de 12 usan el mismo tipo de controlador. Si conectas los dos, uno es el 1 y el otro el 2.

### Elegir la conexión

- USB: deja RED vacío.
- WiFi de clase: escribe RED y CONTRASENA. La pantalla muestra la dirección IP.
- Bluetooth: funciona siempre, sin escribir nada.
- Red propia: mantén pulsado B al encender. La placa crea su WiFi, con la contraseña de CONTRASENA_PROPIA y la dirección 192.168.4.1. Pon un RED_PROPIA distinto en cada placa: CyberPi-01, CyberPi-02 y así.

En NOMBRE, escribe uno distinto para cada placa, y pon una CLAVE distinta por grupo.

Los motores, las bombas y los tonos se paran solos si la página deja de comunicarse durante 15 segundos. Para que uno siga como está, escribe su código en SIGUEN.

### Sonidos grabados

La página pide el nombre en inglés. Por ejemplo: hello, bye, wow, laugh, sad, meow, start, score, ring, right, wrong, laser.

## Usar la página

1. Abre panel-iot.html, que está guardado en el equipo.
2. Elige la placa y el tipo de conexión. Por WiFi, escribe la IP y la clave. Por Bluetooth, elige la placa en la lista que se abre.
3. Pulsa Conectar. El CyberPi por USB tarda unos 15 segundos, porque se reinicia.
4. En el inventario, marca lo que quieras ver. Las reglas solo actúan sobre actuadores marcados.
5. Prueba primero cada actuador a mano. Después crea las reglas.
6. Guarda tu trabajo con Descargar control y tus medidas con Descargar datos. La [guía visual](guia-visual.md) explica los tres formatos y cómo abrirlos.

Un botón u otro sensor digital vale 1 si está activo ahora o lo ha estado desde la última lectura. Así no se pierden las pulsaciones cortas. En el CyberPi ocurre con los botones y el joystick de la placa.

## Problemas frecuentes

| Qué ocurre | Qué hacer |
| --- | --- |
| No se puede abrir el puerto USB o la placa no contesta | Cierra el IDE o su monitor serie y desconecta y conecta el cable |
| En Ubuntu no se abre el puerto USB aunque todo lo demás esté cerrado | El usuario no tiene permiso. Escribe en un terminal `sudo usermod -aG dialout $USER`, cierra la sesión del equipo y vuelve a entrar |
| La página no encuentra la placa por WiFi | Comprueba que el equipo está en la misma red que la placa |
| La placa no sale en la lista de Bluetooth | Comprueba que su programa lleva Bluetooth, que está cerca y que no la usa otra página. En Android, activa también la ubicación si el navegador la pide |
| Clave incorrecta | Escribe en la página la misma CLAVE del programa |
| Un sensor aparece sin dato | Revisa el cable, el pin y el número del código |
| Un elemento no aparece | Falta su bloque o su código en el programa. En Arduino, abre el monitor serie a 115200 baudios: avisa de los códigos no válidos o repetidos |
| La micro:bit no contesta al usar la brújula | Puede estar pidiendo la calibración: inclínala hasta encender todos los LED y vuelve a conectar |
| El CyberPi muestra «Mal:» y un código | Ese código está repetido o mal escrito |
| El CyberPi no acepta el programa | Pulsa Home y vuelve a subirlo |
