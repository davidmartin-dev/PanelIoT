// Panel IoT escolar - Ejemplo 5: elementos que no vienen en el kit
// Codigos genericos, numerados del 1 al 9:
//   ASDIG1 sensor digital      ASANA1 sensor analogico (0 a 1023, o el valor que calcules)
//   AADIG1 actuador digital    AAANA1 actuador analogico (0 a 100 %)
// En la pagina, pulsa sobre el nombre de la tarjeta para escribir el del elemento.
#include <PanelIoT.h>

// ---------- CAMBIA ESTOS DATOS ----------
#define RED_PROPIA 0               // 0 = se une a la WiFi RED. 1 = la placa crea la WiFi RED (IP 192.168.4.1)
const char RED[]        = "";      // nombre de la WiFi (2,4 GHz). Vacio = solo USB. Red propia: uno distinto por placa (vacio = Arduino-IoT)
const char CONTRASENA[] = "";      // contrasena de la WiFi. En la red propia, 8 caracteres o mas (si no, 12345678)
const char CLAVE[]      = "1234";  // clave del panel, de 0 a 20 caracteres. Mejor una distinta por grupo
const char NOMBRE[]     = "";      // nombre de esta placa, hasta 20 caracteres. Por ejemplo: Grupo 3
// ----------------------------------------

PanelIoT panel;

// Un sensor calculado: aqui, los voltios del pin A1.
float leerVoltios() { return analogRead(A1) * 5.0 / 1023; }

// Un actuador con programa propio: recibe el texto que envia la pagina.
void moverAlgo(const char *valor) {
  int tanto = atoi(valor);               // de 0 a 100
  analogWrite(6, tanto * 255 / 100);
}

void setup() {
  pinMode(6, OUTPUT);
  panel.sensorDigital("ASDIG1", 2);      // 1 = detectado. Si tu sensor da 0 al detectar: ("ASDIG1", 2, LOW)
  panel.sensorAnalogico("ASANA1", A0);   // lectura directa, de 0 a 1023
  panel.sensor("ASANA2", leerVoltios);
  panel.actuadorDigital("AADIG1", 4);
  panel.actuadorPWM("AAANA1", 5);        // pines 3, 5, 6 y 9
  panel.actuador("AAANA2", moverAlgo);
  // Si la pagina calla 15 segundos, los genericos se paran. Para que uno siga como esta:
  // panel.mantiene("AADIG1");
  panel.nombre(NOMBRE);
  panel.empieza(RED, CONTRASENA, CLAVE, RED_PROPIA);
}

void loop() {
  panel.atiende();
}
