// Prueba de Bluetooth de PanelIoT para Arduino UNO R4 WiFi.
// Necesita la biblioteca ArduinoBLE y el firmware de radio 0.2.0 o posterior.
// No usa la WiFi. Lee A0 a A5, el valor que tengan, y maneja el LED de la placa.
#include <ArduinoBLE.h>

const char NOMBRE[] = "PanelIoT-01";   // distinto en cada placa, hasta 20 letras

BLEService servicio("6E400001-B5A3-F393-E0A9-E50E24DCCA9E");
BLECharacteristic entrada("6E400002-B5A3-F393-E0A9-E50E24DCCA9E", BLEWrite | BLEWriteWithoutResponse, 20);
BLECharacteristic salida("6E400003-B5A3-F393-E0A9-E50E24DCCA9E", BLENotify, 20);

char orden[200];
size_t largo = 0;
bool encendido = false;

void envia(const char *texto) {
  size_t total = strlen(texto);
  for (size_t i = 0; i < total; i += 20) salida.writeValue((const uint8_t *)texto + i, min((size_t)20, total - i));
}

void responde() {
  char r[200];
  if (strcmp(orden, "inventario") == 0) {
    strcpy(r, "ALEDI1,ASANA1,ASANA2,ASANA3,ASANA4,ASANA5,ASANA6\n");
  } else if (strncmp(orden, "datos", 5) == 0) {
    const char *cambio = strstr(orden, "ALEDI1=");
    if (cambio) { encendido = cambio[7] == '1'; digitalWrite(LED_BUILTIN, encendido ? HIGH : LOW); }
    int n = snprintf(r, sizeof(r), "ALEDI1=%d", encendido ? 1 : 0);
    for (int i = 0; i < 6; i++) n += snprintf(r + n, sizeof(r) - n, ",ASANA%d=%d", i + 1, analogRead(A0 + i));
    strcpy(r + n, "\n");
  } else strcpy(r, "ERROR=ORDEN\n");
  envia(r);
}

void setup() {
  Serial.begin(115200);
  pinMode(LED_BUILTIN, OUTPUT);
  while (!BLE.begin()) {
    Serial.println("El Bluetooth no arranca. Actualiza el firmware: Herramientas > Firmware Updater.");
    delay(3000);
  }
  BLE.setLocalName(NOMBRE);
  BLE.setDeviceName(NOMBRE);
  BLE.setAdvertisedService(servicio);
  servicio.addCharacteristic(entrada);
  servicio.addCharacteristic(salida);
  BLE.addService(servicio);
  BLE.advertise();
  Serial.print("Listo. Busca la placa ");
  Serial.println(NOMBRE);
}

void loop() {
  BLE.poll();
  if (!entrada.written()) return;
  const uint8_t *datos = entrada.value();
  for (int i = 0, n = entrada.valueLength(); i < n; i++) {
    if (datos[i] != '\n') { if (largo < sizeof(orden) - 1) orden[largo++] = datos[i]; continue; }
    orden[largo] = '\0';
    largo = 0;
    responde();
  }
}
