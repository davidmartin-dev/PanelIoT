// Panel IoT escolar - Ejemplo 6: Bluetooth, sin ningun modulo
// La placa contesta por Bluetooth y por USB. No usa la WiFi.
// Necesita la biblioteca "ArduinoBLE" (Gestor de bibliotecas) y el firmware de radio 0.2.0 o posterior.
#include <PanelIoT.h>
#include <PanelIoTBluetooth.h>

// ---------- CAMBIA ESTOS DATOS ----------
const char NOMBRE[] = "PanelIoT-01";   // distinto en cada placa, hasta 20 caracteres, sin tildes
const char CLAVE[]  = "1234";          // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
// ----------------------------------------

PanelIoT panel;
PanelIoTBluetooth bluetooth;

void setup() {
  panel.actuadorDigital("ALEDI1", LED_BUILTIN);
  panel.sensorAnalogico("ASANA1", A0);
  panel.nombre(NOMBRE);
  panel.empieza("", "", CLAVE);        // sin WiFi: la radio es para el Bluetooth
  bluetooth.empieza(panel, NOMBRE);
}

void loop() {
  panel.atiende();
  bluetooth.atiende();
}
