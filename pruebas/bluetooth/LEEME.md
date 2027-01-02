# Prueba de Bluetooth

Sirve para saber si las tres placas funcionan bien por Bluetooth. La página de PanelIoT lo tiene desde la versión 1.2. Usa Chrome o Edge en Windows 11 o en una tableta Android, con el Bluetooth encendido. No hace falta emparejar la placa en los ajustes del equipo.

## Preparar cada placa

**Arduino UNO R4 WiFi**

1. En el IDE, instala la biblioteca **ArduinoBLE** y la biblioteca PanelIoT 1.1.0.
2. Carga el ejemplo **06_Bluetooth**.
3. Abre el monitor serie a 115200. Debe decir «# Bluetooth: PanelIoT-01». Si dice que el Bluetooth no arranca, actualiza el firmware en Herramientas > Firmware Updater.

**micro:bit v2**

Conecta la placa por USB y copia [5-bluetooth.hex](../../microbit/5-bluetooth.hex) en la unidad MICROBIT.

**CyberPi**

Usa el programa de PanelIoT que ya tienes, en modo Subir, con la WiFi en marcha. Cierra mBlock antes de empezar: la placa solo admite una conexión.

## Hacer la prueba

1. Abre `prueba-bluetooth.html` y elige la placa.
2. Pulsa **Conectar** y elige la placa en la lista. El Arduino se llama «PanelIoT-01». En el CyberPi salen todos los aparatos cercanos; apunta con qué nombre aparece el tuyo.
3. Pulsa **Encender** y **Apagar**, y mira si cambia la placa.
4. Pulsa **Medir 200 lecturas** y espera a que termine.
5. Apaga la placa o quítale el cable. Debe aparecer «Corte detectado».
6. Repite con las otras placas y pulsa **Copiar resultados**.

Con el CyberPi, pulsa también **Comparar formas de enviar**: busca la más rápida y tarda de dos a cinco minutos.

Con el CyberPi, comprueba además si la página normal de PanelIoT sigue leyendo la placa por WiFi mientras está conectada por Bluetooth.
