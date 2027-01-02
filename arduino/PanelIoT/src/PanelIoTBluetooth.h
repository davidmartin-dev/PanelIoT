// Panel IoT escolar: conexion por Bluetooth para Arduino UNO R4 WiFi. El USB sigue funcionando.
// Necesita la biblioteca ArduinoBLE y el firmware de radio 0.2.0 o posterior.
// La placa no puede usar la WiFi y el Bluetooth a la vez: deja vacio el nombre de la red.
#pragma once
#include <ArduinoBLE.h>
#include "PanelIoT.h"

class PanelIoTBluetooth {
public:
  // Llamalo despues de panel.empieza(). El nombre es el que sale en la lista del navegador.
  void empieza(PanelIoT &panel, const char *nombre) {
    _panel = &panel;
    _nombre = nombre[0] ? nombre : "PanelIoT";
    _activo = BLE.begin();
    if (!_activo) return;
    BLE.setLocalName(_nombre);
    BLE.setDeviceName(_nombre);
    BLE.setAdvertisedService(_servicio);
    _servicio.addCharacteristic(_entrada);
    _servicio.addCharacteristic(_salida);
    BLE.addService(_servicio);
    BLE.advertise();
  }

  void atiende() {
    // El aviso se repite durante el primer minuto: asi se ve al abrir el monitor serie.
    if (millis() < 60000 && (_aviso == 0 || millis() - _aviso > 6000)) {
      _aviso = millis();
      Serial.print(_activo ? "# Bluetooth: " : "# EL BLUETOOTH NO ARRANCA. Actualiza el firmware: Herramientas > Firmware Updater. ");
      Serial.println(_activo ? _nombre : "");
    }
    if (!_activo) return;
    BLE.poll();
    if (!_entrada.written()) return;
    const uint8_t *datos = _entrada.value();
    for (int i = 0, n = _entrada.valueLength(); i < n; i++) {
      if (datos[i] != '\n') { if (_largo < sizeof(_linea) - 1) _linea[_largo++] = datos[i]; continue; }
      _linea[_largo] = '\0';
      _largo = 0;
      if (_linea[0]) envia(_panel->responde(_linea, true));
    }
  }

private:
  // El mismo servicio que usa la micro:bit: texto de ida y de vuelta, en trozos de 20 letras.
  BLEService _servicio{"6E400001-B5A3-F393-E0A9-E50E24DCCA9E"};
  BLECharacteristic _entrada{"6E400002-B5A3-F393-E0A9-E50E24DCCA9E", BLEWrite | BLEWriteWithoutResponse, 20};
  BLECharacteristic _salida{"6E400003-B5A3-F393-E0A9-E50E24DCCA9E", BLENotify, 20};
  PanelIoT *_panel = nullptr;
  const char *_nombre = "";
  bool _activo = false;
  unsigned long _aviso = 0;
  char _linea[320];
  size_t _largo = 0;

  void envia(const char *texto) {
    size_t total = strlen(texto);
    for (size_t i = 0; i < total; i += 20) _salida.writeValue((const uint8_t *)texto + i, min((size_t)20, total - i));
    _salida.writeValue((const uint8_t *)"\n", 1);
  }
};
