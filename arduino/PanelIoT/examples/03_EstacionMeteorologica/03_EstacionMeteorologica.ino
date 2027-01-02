// Panel IoT escolar - Ejemplo 3: estacion meteorologica
// Conecta en la placa de expansion:
//   temperatura y humedad DHT11 ... puerto D2
//   presion BMP180 ................ puerto I2C
//   pantalla OLED ................. puerto I2C
// Bibliotecas (Gestor de bibliotecas): "DHT sensor library", "Adafruit BMP085 Library"
// y "Adafruit SSD1306". Acepta instalar tambien sus dependencias.
#include <PanelIoT.h>
#include <Wire.h>
#include <DHT.h>
#include <Adafruit_BMP085.h>
#include <Adafruit_SSD1306.h>

// ---------- CAMBIA ESTOS DATOS ----------
#define RED_PROPIA 0               // 0 = se une a la WiFi RED. 1 = la placa crea la WiFi RED (IP 192.168.4.1)
const char RED[]        = "";      // nombre de la WiFi (2,4 GHz). Vacio = solo USB. Red propia: uno distinto por placa (vacio = Arduino-IoT)
const char CONTRASENA[] = "";      // contrasena de la WiFi. En la red propia, 8 caracteres o mas (si no, 12345678)
const char CLAVE[]      = "1234";  // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
const char NOMBRE[]     = "";      // nombre de esta placa, hasta 20 caracteres. Por ejemplo: Grupo 3
// ----------------------------------------

PanelIoT panel;
DHT dht(2, DHT11);
Adafruit_BMP085 bmp;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
bool hayPresion = false;

float leerTemperatura() { return dht.readTemperature(); }
float leerHumedad()     { return dht.readHumidity(); }
float leerPresion()     { return hayPresion ? bmp.readPressure() / 100.0 : NAN; }
float leerTempBMP()     { return hayPresion ? bmp.readTemperature() : NAN; }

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

void setup() {
  Wire.begin();
  Wire.setTimeout(100);                 // evita bloqueos si falta un modulo I2C
  dht.begin();
  hayPresion = bmp.begin();
  panel.sensor("ATEMP1", leerTemperatura);
  panel.sensor("AHUME1", leerHumedad);
  panel.sensor("APRES1", leerPresion);
  panel.sensor("ATBMP1", leerTempBMP);
  if (oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    oled.setTextSize(1);
    oled.setTextColor(SSD1306_WHITE);
    oled.clearDisplay();
    oled.display();
    panel.actuador("AOLED1", escribirOLED, "");
  }
  panel.nombre(NOMBRE);
  panel.empieza(RED, CONTRASENA, CLAVE, RED_PROPIA);
}

void loop() {
  panel.atiende();
}
