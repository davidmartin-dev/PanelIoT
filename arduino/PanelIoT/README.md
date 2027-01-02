# PanelIoT

Biblioteca para conectar la Arduino UNO R4 WiFi con el Panel IoT escolar, por USB, WiFi o Bluetooth. Licencia MIT.

1. En el IDE de Arduino: Programa > Incluir biblioteca > Añadir biblioteca .ZIP.
2. Archivo > Ejemplos > PanelIoT. Empieza por `01_SinModulos`.
3. Escribe el nombre y la contraseña de la WiFi, o deja el nombre vacío para usar solo el USB.

Funciones:

- `sensorDigital(codigo, pin)` y `sensorAnalogico(codigo, pin)`: leen un pin.
- `sensor(codigo, funcion)`: envía el número que devuelve tu función.
- `actuadorDigital(codigo, pin)` y `actuadorPWM(codigo, pin)`: encienden o regulan un pin (0 a 100 %).
- `actuador(codigo, funcion, inicial)`: llama a tu función con el texto que envía la página.
- `empieza(red, contrasena, clave, redPropia)` en `setup()` y `atiende()` en `loop()`. No uses `delay()` largos.

- `nombre(texto)`: distingue la placa de las demás, por ejemplo «Grupo 3».
- `mantiene(codigo)`: ese actuador no se para si la página deja de preguntar.

Si la página calla 15 segundos, se paran los motores, las bombas, los relés, los zumbadores, los tonos y los genéricos. Los LED, los servos y las pantallas se quedan como están.

Un sensor digital vale 1 si está activo ahora o lo ha estado desde la última lectura. Así no se pierden las pulsaciones cortas.

Con `redPropia` a 1, la placa crea su propia WiFi y su dirección es 192.168.4.1.

Códigos genéricos para elementos que no están en el kit: `ASDIG1`, `ASANA1`, `AADIG1` y `AAANA1` (ejemplo 5).

Placa: «Arduino UNO R4 Boards» en el Gestor de placas. WiFiS3 y Arduino_LED_Matrix ya vienen con ella.

Bibliotecas, solo si usas el módulo (Gestor de bibliotecas; acepta instalar las dependencias):

- DHT11: DHT sensor library.
- Acelerómetro: Adafruit LIS3DH.
- BMP180: Adafruit BMP085 Library.
- Pantalla OLED: Adafruit SSD1306 (y Adafruit GFX Library).
- Matriz LED de la placa: ArduinoGraphics.
- Bluetooth (ejemplo 6): ArduinoBLE. Sustituye a la WiFi: la placa no puede usar las dos a la vez.
