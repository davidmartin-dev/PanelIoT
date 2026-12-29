// Matriz LED 12x8 del Arduino UNO R4 WiFi: iconos y texto que se desplaza sin detener la placa.
// Necesita la biblioteca ArduinoGraphics.
#pragma once
#include <ArduinoGraphics.h>
#include <Arduino_LED_Matrix.h>
#include "PanelIoT.h"

class PanelIoTMatriz {
public:
  void empieza() { _matriz.begin(); borra(); }

  void icono(const char *nombre) {
    _texto[0] = '\0';
    borra();
    static const struct { const char *nombre; uint8_t filas[5]; } DIBUJOS[] = {
      {"corazon", {0b01010, 0b11111, 0b11111, 0b01110, 0b00100}},
      {"feliz", {0b00000, 0b01010, 0b00000, 0b10001, 0b01110}},
      {"triste", {0b00000, 0b01010, 0b00000, 0b01110, 0b10001}},
      {"si", {0b00000, 0b00001, 0b00010, 0b10100, 0b01000}},
      {"no", {0b10001, 0b01010, 0b00100, 0b01010, 0b10001}},
      {"arriba", {0b00100, 0b01110, 0b10101, 0b00100, 0b00100}},
      {"abajo", {0b00100, 0b00100, 0b10101, 0b01110, 0b00100}},
      {"izquierda", {0b00100, 0b01000, 0b11111, 0b01000, 0b00100}},
      {"derecha", {0b00100, 0b00010, 0b11111, 0b00010, 0b00100}}
    };
    for (const auto &d : DIBUJOS) {
      if (strcmp(d.nombre, nombre) != 0) continue;
      _matriz.beginDraw();
      _matriz.stroke(0xFFFFFFFF);
      for (int y = 0; y < 5; y++)
        for (int x = 0; x < 5; x++)
          if (d.filas[y] >> (4 - x) & 1) _matriz.point(x + 3, y + 1);
      _matriz.endDraw();
    }
  }

  void texto(const char *valor) {
    PanelIoT::sinTildes(valor, _texto, sizeof(_texto));
    for (char *p = _texto; *p; p++) if (*p == '|') *p = ' ';
    _x = 12;
    if (_texto[0] == '\0') borra();
  }

  void atiende() {
    if (_texto[0] == '\0' || millis() - _ultimo < 90) return;
    _ultimo = millis();
    _matriz.beginDraw();
    _matriz.clear();
    _matriz.stroke(0xFFFFFFFF);
    _matriz.textFont(Font_5x7);
    _matriz.text(_texto, _x, 1);
    _matriz.endDraw();
    if (--_x < -(int)strlen(_texto) * 5) _x = 12;
  }

private:
  ArduinoLEDMatrix _matriz;
  char _texto[101] = "";
  int _x = 12;
  unsigned long _ultimo = 0;
  void borra() { _matriz.beginDraw(); _matriz.clear(); _matriz.endDraw(); }
};
