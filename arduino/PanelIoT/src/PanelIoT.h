// Panel IoT escolar: biblioteca para Arduino UNO R4 WiFi. Licencia MIT.
#pragma once
#include <Arduino.h>
#include <WiFiS3.h>

class PanelIoT {
public:
  typedef float (*Lectura)();                 // devuelve el valor, o NAN si el sensor falla
  typedef void (*Accion)(const char *valor);  // recibe el valor que envia la pagina

  // Sensores. "activo" es el nivel que significa detectado o pulsado.
  bool sensorDigital(const char *codigo, uint8_t pin, uint8_t activo = HIGH);
  bool sensorAnalogico(const char *codigo, uint8_t pin);
  bool sensor(const char *codigo, Lectura lectura);

  // Actuadores.
  bool actuadorDigital(const char *codigo, uint8_t pin);
  bool actuadorPWM(const char *codigo, uint8_t pin);     // de 0 a 100 %. Pines 3, 5, 6 y 9
  bool actuador(const char *codigo, Accion accion, const char *inicial = "0");

  // Sin nombre de red se usa solo el USB. Con redPropia = true, la placa crea una WiFi con ese
  // nombre y esa contrasena, y su direccion es 192.168.4.1. Sin nombre usa Arduino-IoT; si la
  // contrasena tiene menos de 8 caracteres usa 12345678.
  void empieza(const char *red = "", const char *contrasena = "", const char *clave = "", bool redPropia = false);
  void atiende();                             // llamalo siempre en loop(), sin usar delay()
  bool conectadoWiFi() const { return _servidorActivo && !_propia; }

  // Quita las tildes: las pantallas pequenas no las muestran bien.
  static void sinTildes(const char *texto, char *salida, size_t tam);

private:
  enum Tipo : uint8_t { DIGITAL, ANALOGICO, LECTURA, SALIDA, PWM, ACCION };
  static const uint8_t MAXIMO = 24;
  static const size_t LINEA = 320, RESPUESTA = 1200, VALOR = 101;
  struct Elemento {
    char codigo[7];
    Tipo tipo;
    uint8_t pin, activo;
    Lectura lectura;
    Accion accion;
    char valor[VALOR];
  };
  Elemento _lista[MAXIMO];
  uint8_t _cuantos = 0;
  const char *_red = "", *_contrasena = "", *_clave = "";
  WiFiServer _servidor{80};
  bool _servidorActivo = false, _propia = false, _preguntado = false;
  int _estadoRed = 0;
  unsigned long _ultimoIntento = 0, _ultimaRevision = 0, _ultimoAviso = 0, _ultimoMalos = 0;
  char _linea[LINEA];
  size_t _largo = 0;
  char _salida[RESPUESTA];
  char _malos[64] = "";                       // codigos no validos, para avisar por el monitor serie

  Elemento *nuevo(const char *codigo, Tipo tipo);
  void aplica(const char *codigo, const char *valor);
  void responde(char *peticion, bool pedirClave);
  void anade(const char *texto, bool codificado);
  void escribeMalos();
  void escribeIP();
  void creaRed();
  void escribeRed();
  void atiendeUSB();
  void atiendeWiFi();
  void mantieneWiFi();
};
