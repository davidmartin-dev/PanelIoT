// Panel IoT escolar - Ejemplo 2: luz automatica
// Conecta en la placa de expansion:
//   pulsador ................ puerto D2
//   LED ..................... puerto D3
//   zumbador activo ......... puerto D4
//   sensor de luz ........... puerto A0
//   potenciometro ........... puerto A1
#include <PanelIoT.h>

// ---------- CAMBIA ESTOS DATOS ----------
#define RED_PROPIA 0               // 0 = se une a la WiFi RED. 1 = la placa crea la WiFi RED (IP 192.168.4.1)
const char RED[]        = "";      // nombre de la WiFi (2,4 GHz). Vacio = solo USB. Red propia: uno distinto por placa (vacio = Arduino-IoT)
const char CONTRASENA[] = "";      // contrasena de la WiFi. En la red propia, 8 caracteres o mas (si no, 12345678)
const char CLAVE[]      = "1234";  // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
const char NOMBRE[]     = "";      // nombre de esta placa, hasta 20 caracteres. Por ejemplo: Grupo 3
// ----------------------------------------

PanelIoT panel;

void setup() {
  panel.sensorDigital("APULS1", 2);
  panel.sensorAnalogico("ALUZA1", A0);
  panel.sensorAnalogico("APOTE1", A1);
  panel.actuadorPWM("ALEDV1", 3);        // brillo de 0 a 100. Para solo encender: actuadorDigital("ALEDM1", 3)
  panel.actuadorDigital("AZACT1", 4);
  panel.nombre(NOMBRE);
  panel.empieza(RED, CONTRASENA, CLAVE, RED_PROPIA);
}

void loop() {
  panel.atiende();
}
