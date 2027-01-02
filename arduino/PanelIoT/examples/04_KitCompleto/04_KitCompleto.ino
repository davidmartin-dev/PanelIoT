// Panel IoT escolar - Ejemplo 4: todos los modulos del kit
// Pon 1 en los modulos que tengas conectados y 0 en los demas.
// Si cambias un modulo de puerto, cambia tambien su numero.

// ---------- MODULOS CONECTADOS ----------
#define USA_PULSADOR       1   // puerto D2
#define USA_LED            1   // puerto D3
#define USA_ZUMBADOR       1   // puerto D4
#define USA_DHT11          0   // puerto D5. Biblioteca "DHT sensor library"
#define USA_LUZ            1   // puerto A0
#define USA_POTENCIOMETRO  1   // puerto A1
#define USA_SONIDO         1   // puerto A2
#define USA_ACELEROMETRO   0   // puerto I2C. Biblioteca "Adafruit LIS3DH"
#define USA_PRESION        0   // puerto I2C. Biblioteca "Adafruit BMP085 Library"
#define USA_OLED           0   // puerto I2C. Biblioteca "Adafruit SSD1306"
#define USA_MATRIZ         0   // en la propia placa. Biblioteca "ArduinoGraphics"
#define USA_BLUETOOTH      0   // en lugar de la WiFi. Biblioteca "ArduinoBLE"
// ---------- CAMBIA ESTOS DATOS ----------
#define RED_PROPIA 0               // 0 = se une a la WiFi RED. 1 = la placa crea la WiFi RED (IP 192.168.4.1)
const char RED[]        = "";      // nombre de la WiFi (2,4 GHz). Vacio = solo USB. Red propia: uno distinto por placa (vacio = Arduino-IoT)
const char CONTRASENA[] = "";      // contrasena de la WiFi. En la red propia, 8 caracteres o mas (si no, 12345678)
const char CLAVE[]      = "1234";  // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
const char NOMBRE[]     = "";      // nombre de esta placa, hasta 20 caracteres. Por ejemplo: Grupo 3
// ----------------------------------------

#include <PanelIoT.h>
#include <Wire.h>
#if USA_DHT11
#include <DHT.h>
DHT dht(5, DHT11);
float leerTemperatura() { return dht.readTemperature(); }
float leerHumedad()     { return dht.readHumidity(); }
#endif
#if USA_ACELEROMETRO
#include <Adafruit_LIS3DH.h>
Adafruit_LIS3DH acelerometro;
bool hayAcelerometro = false;
float leerEje(int eje) {
  if (!hayAcelerometro) return NAN;
  acelerometro.read();
  float g = eje == 0 ? acelerometro.x_g : eje == 1 ? acelerometro.y_g : acelerometro.z_g;
  return g * 9.81;                       // de g a m/s2
}
float leerX() { return leerEje(0); }
float leerY() { return leerEje(1); }
float leerZ() { return leerEje(2); }
#endif
#if USA_PRESION
#include <Adafruit_BMP085.h>
Adafruit_BMP085 bmp;
bool hayPresion = false;
float leerPresion() { return hayPresion ? bmp.readPressure() / 100.0 : NAN; }
float leerTempBMP() { return hayPresion ? bmp.readTemperature() : NAN; }
#endif
#if USA_OLED
#include <Adafruit_SSD1306.h>
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
// La pagina separa las lineas con el signo |
void escribirOLED(const char *valor) {
  char texto[101];
  PanelIoT::sinTildes(valor, texto, sizeof(texto));
  oled.clearDisplay();
  oled.setCursor(0, 0);
  for (char *p = texto; *p; p++) {
    if (*p == '|') oled.println();
    else oled.print(*p);
  }
  oled.display();
}
#endif
#if USA_MATRIZ
#include <PanelIoTMatriz.h>
PanelIoTMatriz matriz;
void ponerTexto(const char *valor) { matriz.texto(valor); }
void ponerIcono(const char *valor) { matriz.icono(valor); }
#endif
#if USA_BLUETOOTH
#include <PanelIoTBluetooth.h>
PanelIoTBluetooth bluetooth;
#endif

PanelIoT panel;

float leerSenal() { return panel.conectadoWiFi() ? WiFi.RSSI() : NAN; }

void setup() {
  Wire.begin();
  Wire.setTimeout(100);                  // evita bloqueos si falta un modulo I2C
  panel.sensor("ARSSI1", leerSenal);
  panel.actuadorDigital("ALEDI1", LED_BUILTIN);
#if USA_PULSADOR
  panel.sensorDigital("APULS1", 2);
#endif
#if USA_LED
  panel.actuadorPWM("ALEDV1", 3);
#endif
#if USA_ZUMBADOR
  panel.actuadorDigital("AZACT1", 4);
#endif
#if USA_DHT11
  dht.begin();
  panel.sensor("ATEMP1", leerTemperatura);
  panel.sensor("AHUME1", leerHumedad);
#endif
#if USA_LUZ
  panel.sensorAnalogico("ALUZA1", A0);
#endif
#if USA_POTENCIOMETRO
  panel.sensorAnalogico("APOTE1", A1);
#endif
#if USA_SONIDO
  panel.sensorAnalogico("ASONE1", A2);
#endif
#if USA_ACELEROMETRO
  hayAcelerometro = acelerometro.begin(0x19);
  panel.sensor("AACEX1", leerX);
  panel.sensor("AACEY1", leerY);
  panel.sensor("AACEZ1", leerZ);
#endif
#if USA_PRESION
  hayPresion = bmp.begin();
  panel.sensor("APRES1", leerPresion);
  panel.sensor("ATBMP1", leerTempBMP);
#endif
#if USA_OLED
  if (oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    oled.setTextSize(1);
    oled.setTextColor(SSD1306_WHITE);
    oled.clearDisplay();
    oled.display();
    panel.actuador("AOLED1", escribirOLED, "");
  }
#endif
#if USA_MATRIZ
  matriz.empieza();
  panel.actuador("AMTEX1", ponerTexto, "");
  panel.actuador("AMICO1", ponerIcono, "nada");
#endif
  panel.nombre(NOMBRE);
#if USA_BLUETOOTH
  panel.empieza("", "", CLAVE);          // sin WiFi: la radio es para el Bluetooth
  bluetooth.empieza(panel, NOMBRE);
#else
  panel.empieza(RED, CONTRASENA, CLAVE, RED_PROPIA);
#endif
}

void loop() {
  panel.atiende();
#if USA_BLUETOOTH
  bluetooth.atiende();
#endif
#if USA_MATRIZ
  matriz.atiende();                      // mueve el texto sin detener la placa
#endif
}
