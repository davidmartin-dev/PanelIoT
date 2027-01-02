// Lee órdenes: "espera 15000", "pin 2 1" o "pide datos?AADIG1=1". Escribe las respuestas.
#include <iostream>
#include "PanelIoT.h"
unsigned long reloj = 0;
int pines[40];
Serie Serial;
static std::string propio = "0";

int main() {
  PanelIoT panel;
  panel.sensorDigital("APULS1", 2);
  panel.sensorDigital("ASDIG1", 3, LOW);
  panel.actuadorDigital("AZACT1", 4);
  panel.actuadorDigital("ALEDM1", 5);
  panel.actuadorPWM("AAANA1", 6);
  panel.actuador("AADIG1", [](const char *v) { propio = v; });
  panel.actuadorDigital("AADIG2", 7);
  panel.mantiene("AADIG2");
  panel.nombre("Grupo 3");
  pines[3] = HIGH;
  panel.empieza("", "", "1234");
  std::string que, resto;
  while (std::cin >> que) {
    std::getline(std::cin >> std::ws, resto);
    if (que == "espera") { for (unsigned long fin = reloj + atol(resto.c_str()); reloj < fin; reloj += 100) panel.atiende(); }
    else if (que == "pin") { int p, v; sscanf(resto.c_str(), "%d %d", &p, &v); pines[p] = v; panel.atiende(); }
    else if (que == "clave") { char t[100]; strcpy(t, resto.c_str()); std::cout << panel.responde(t, true) << "\n"; }
    else if (que == "propio") std::cout << propio << pines[4] << pines[5] << pines[6] << pines[7] << "\n";
    else { Serial.sale = ""; Serial.entra = resto + "\n"; panel.atiende(); size_t f = Serial.sale.rfind("\n", Serial.sale.size() - 2); std::cout << Serial.sale.substr(f == std::string::npos ? 0 : f + 1); }
  }
}
