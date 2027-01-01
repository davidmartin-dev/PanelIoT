# Prueba de Bluetooth

Sirve para saber si las tres placas funcionan bien por Bluetooth antes de añadirlo a PanelIoT. Usa Chrome o Edge en Windows 11 o en una tableta Android, con el Bluetooth encendido. No hace falta emparejar la placa en los ajustes del equipo.

## Preparar cada placa

**Arduino UNO R4 WiFi**

1. En el IDE, instala la biblioteca **ArduinoBLE**.
2. Abre `arduino_bluetooth/arduino_bluetooth.ino` y cárgalo en la placa.
3. Abre el monitor serie a 115200. Debe decir «Listo». Si dice que el Bluetooth no arranca, actualiza el firmware en Herramientas > Firmware Updater.

**micro:bit v2**

1. En MakeCode, crea un proyecto nuevo. En Extensiones, añade **bluetooth** y acepta que quite la radio.
2. En la rueda dentada, Configuración del proyecto, activa **No Pairing Required** (sin emparejamiento) y guarda.
3. Cambia a JavaScript, borra lo que haya, pega el contenido de `microbit_bluetooth.ts` y descarga el programa a la placa. Aparece un rombo pequeño.

**CyberPi**

Usa el programa de PanelIoT que ya tienes, en modo Subir, con la WiFi en marcha. Cierra mBlock antes de empezar: la placa solo admite una conexión.

## Hacer la prueba

1. Abre `prueba-bluetooth.html` y elige la placa.
2. Pulsa **Conectar** y elige la placa en la lista. El Arduino se llama «PanelIoT-01». En el CyberPi salen todos los aparatos cercanos; apunta con qué nombre aparece el tuyo.
3. Pulsa **Encender** y **Apagar**, y mira si cambia la placa.
4. Pulsa **Medir 200 lecturas** y espera a que termine.
5. Apaga la placa o quítale el cable. Debe aparecer «Corte detectado».
6. Repite con las otras placas y pulsa **Copiar resultados**.

Con el CyberPi, comprueba además si la página normal de PanelIoT sigue leyendo la placa por WiFi mientras está conectada por Bluetooth.
