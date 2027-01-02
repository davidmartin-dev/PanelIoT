// Panel IoT escolar - Ejemplo 1: sin ningun modulo
// Enciende el LED de la placa desde la pagina. Sirve para probar la conexion.
#include <PanelIoT.h>

// ---------- CAMBIA ESTOS DATOS ----------
#define RED_PROPIA 0               // 0 = se une a la WiFi RED. 1 = la placa crea la WiFi RED (IP 192.168.4.1)
const char RED[]        = "";      // nombre de la WiFi (2,4 GHz). Vacio = solo USB. Red propia: uno distinto por placa (vacio = Arduino-IoT)
const char CONTRASENA[] = "";      // contrasena de la WiFi. En la red propia, 8 caracteres o mas (si no, 12345678)
const char CLAVE[]      = "1234";  // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
const char NOMBRE[]     = "";      // nombre de esta placa, hasta 20 caracteres. Por ejemplo: Grupo 3
// ----------------------------------------

PanelIoT panel;

float leerSenal() {
  return panel.conectadoWiFi() ? WiFi.RSSI() : NAN;   // NAN significa "sin dato"
}

void setup() {
  panel.sensor("ARSSI1", leerSenal);
  panel.actuadorDigital("ALEDI1", LED_BUILTIN);
  panel.nombre(NOMBRE);
  panel.empieza(RED, CONTRASENA, CLAVE, RED_PROPIA);
}

void loop() {
  panel.atiende();      // no uses delay() aqui: la placa dejaria de contestar
}
