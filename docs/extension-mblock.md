# Extensión de bloques para mBlock

La extensión añade a la CyberPi nueve bloques para preparar el panel sin escribir Python. Tiene su propio número de versión. Esta guía describe la 0.3.0.

## Instalar

En mBlock 5 para ordenador:

1. Descarga [panel_iot_escolar.mext](../cyberpi/extension-mblock/panel_iot_escolar.mext).
2. Abre mBlock y añade el dispositivo CyberPi.
3. Arrastra el archivo a la ventana de mBlock y reinicia el programa.
4. Si no aparece el grupo Panel IoT, pulsa el botón de extensiones y añádelo.
5. Pon la CyberPi en modo Subir. En vivo, los bloques no hacen nada.

En mBlock web (ide.mblock.cc) no se puede arrastrar el archivo. La extensión aparecerá en su lista de extensiones cuando Makeblock la apruebe. Puede que la lista muestre antes la 0.1.0: funciona con la misma página, sin los dos bloques nuevos.

## Los bloques

| Bloque | Qué hace |
| --- | --- |
| añadir de la placa [elemento] | Botones, joystick, luz, micrófono, movimiento, LED, pantalla y altavoz |
| añadir de mBot2 [elemento] conector [1 a 4] | Ultrasonidos, siguelíneas, ruedas, servos, motor, bomba y batería |
| añadir de mBuild [elemento] número [1 a 8] | Los módulos de la cadena; el número es su puesto entre los iguales |
| clave del panel [1234] | La clave que pide la página por WiFi, de hasta 20 letras o números, sin tildes ni ñ |
| llamar a esta placa [Grupo 1] | El nombre que muestra la página al conectar y al buscar placas |
| no parar [elemento] número [1 a 8] si se corta la conexión | Ese motor, bomba o tono sigue como está si la página calla |
| usar la WiFi [red] contraseña [contraseña] | Conecta la placa a la WiFi de clase |
| crear la WiFi [red] contraseña [contraseña] | La placa crea su propia red. La contraseña necesita 8 letras o más |
| empezar el panel (último bloque) | Pone en marcha el panel y muestra la IP |

Un elemento con varios valores los añade todos. Por ejemplo, «temperatura y humedad del aire» crea CTEMP1 y CHUME1.

Si la página deja de comunicarse durante 15 segundos, la placa para sola los motores, las bombas y los tonos. Las pulsaciones cortas de los botones y del joystick no se pierden entre dos lecturas.

El USB y el Bluetooth funcionan siempre. El bloque de WiFi solo hace falta para conectar por red. A diferencia del programa en Python, no hay que pulsar B al encender: la red se elige con el bloque.

## Primer programa

Coloca estos bloques, en este orden:

1. cuando CyberPi se enciende
2. añadir de la placa [luz ambiente]
3. añadir de la placa [los 5 LED a la vez]
4. crear la WiFi [CyberPi-01] contraseña [12345678]
5. empezar el panel (último bloque)

Pulsa Home en la placa y sube el programa. Conecta el ordenador a la red CyberPi-01, abre la página, escribe la IP que sale en la pantalla (192.168.4.1) y conéctate. Como el programa no lleva bloque de clave, deja la clave de la página vacía.

Lo que se ponga debajo de «empezar el panel» no se ejecuta. Otros programas de la placa van en su propio bloque de evento.

## Modificar la extensión

La carpeta [fuente](../cyberpi/extension-mblock/fuente) contiene el programa que la genera a partir de `cyberpi_mbot2.py`:

```
python3 generar.py ../../cyberpi_mbot2.py salida
```

## Cambios

- **0.3.0:** quien conecta con «Solo mirar» no cuenta para la parada automática ni gasta las pulsaciones cortas. Los bloques no cambian.
- **0.2.0:** bloques para poner nombre a la placa y para elegir qué no se para. Parada automática a los 15 segundos, pulsaciones cortas y claves de hasta 20 caracteres.
- **0.1.0:** primera versión.
