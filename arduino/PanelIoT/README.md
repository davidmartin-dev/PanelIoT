# PanelIoT

Biblioteca para conectar la Arduino UNO R4 WiFi con el Panel IoT escolar, por USB o por WiFi. Licencia MIT.

1. En el IDE de Arduino: Programa > Incluir biblioteca > Añadir biblioteca .ZIP.
2. Archivo > Ejemplos > PanelIoT. Empieza por `01_SinModulos`.
3. Escribe el nombre y la contraseña de la WiFi, o deja el nombre vacío para usar solo el USB.

Funciones:

- `sensorDigital(codigo, pin)` y `sensorAnalogico(codigo, pin)`: leen un pin.
- `sensor(codigo, funcion)`: envía el número que devuelve tu función.
- `actuadorDigital(codigo, pin)` y `actuadorPWM(codigo, pin)`: encienden o regulan un pin (0 a 100 %).
- `actuador(codigo, funcion, inicial)`: llama a tu función con el texto que envía la página.
- `empieza(red, contrasena, clave, redPropia)` en `setup()` y `atiende()` en `loop()`. No uses `delay()` largos.

Con `redPropia` a 1, la placa crea su propia WiFi y su dirección es 192.168.4.1.

Códigos genéricos para elementos que no están en el kit: `ASDIG1`, `ASANA1`, `AADIG1` y `AAANA1` (ejemplo 5).

Placa: «Arduino UNO R4 Boards» en el Gestor de placas. WiFiS3 y Arduino_LED_Matrix ya vienen con ella.

Bibliotecas, solo si usas el módulo (Gestor de bibliotecas; acepta instalar las dependencias):

- DHT11: DHT sensor library.
- Acelerómetro: Adafruit LIS3DH.
- BMP180: Adafruit BMP085 Library.
- Pantalla OLED: Adafruit SSD1306 (y Adafruit GFX Library).
- Matriz LED de la placa: ArduinoGraphics.
