// Panel IoT escolar: biblioteca para Arduino UNO R4 WiFi. Licencia MIT.
#pragma once
#include <Arduino.h>
#include <WiFiS3.h>

#define PANELIOT_VERSION "1.2.0"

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

  // Nombre para distinguir la placa de las demas, por ejemplo "Grupo 3". Hasta 20 caracteres.
  void nombre(const char *texto) { _nombre = texto; }

  // Si la pagina calla 15 segundos, se paran motores, bombas, reles, zumbadores, tonos y genericos.
  // Con mantiene("AADIG1") ese actuador sigue como esta. Se llama despues de declararlo.
  bool mantiene(const char *codigo);

  // Sin nombre de red se usa solo el USB. Con redPropia = true, la placa crea una WiFi con ese
  // nombre y esa contrasena, y su direccion es 192.168.4.1. Sin nombre usa Arduino-IoT; si la
  // contrasena tiene menos de 8 caracteres usa 12345678.
  void empieza(const char *red = "", const char *contrasena = "", const char *clave = "", bool redPropia = false);
  void atiende();                             // llamalo siempre en loop(), sin usar delay()
  bool conectadoWiFi() const { return _servidorActivo && !_propia; }

  // Respuesta a una peticion, sin salto de linea. Cambia el texto de la peticion.
  const char *responde(char *peticion, bool pedirClave);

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
    bool visto;                               // sensor digital: activo desde la ultima lectura
    bool vistoMira;                           // lo mismo, para la pagina que solo mira
    bool para;                                // actuador: se para si la pagina calla
    Lectura lectura;
    Accion accion;
    char valor[VALOR];
  };
  Elemento _lista[MAXIMO];
  uint8_t _cuantos = 0;
  static const unsigned long SILENCIO = 15000; // el muestreo mas lento de la pagina es de 10 segundos
  const char *_red = "", *_contrasena = "", *_clave = "", *_nombre = "";
  WiFiServer _servidor{80};
  bool _servidorActivo = false, _propia = false, _preguntado = false;
  int _estadoRed = 0;
  unsigned long _ultimoIntento = 0, _ultimaRevision = 0, _ultimoAviso = 0, _ultimoMalos = 0, _ultimaPeticion = 0;
  char _linea[LINEA];
  size_t _largo = 0;
  char _salida[RESPUESTA];
  char _malos[64] = "";                       // codigos no validos, para avisar por el monitor serie

  Elemento *nuevo(const char *codigo, Tipo tipo);
  void aplica(const char *codigo, const char *valor);
  void miraDigitales();
  void vigila();
  void anade(const char *texto, bool codificado);
  void escribeMalos();
  void escribeIP();
  void creaRed();
  void escribeRed();
  void atiendeUSB();
  void atiendeWiFi();
  void mantieneWiFi();
};
