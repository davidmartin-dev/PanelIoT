#include "PanelIoT.h"

PanelIoT::Elemento *PanelIoT::nuevo(const char *codigo, Tipo tipo) {
  // Un codigo son seis caracteres: A, cuatro letras y un numero del 1 al 9.
  bool bien = strlen(codigo) == 6 && codigo[0] == 'A' && codigo[5] >= '1' && codigo[5] <= '9';
  for (uint8_t i = 1; bien && i < 5; i++) bien = codigo[i] >= 'A' && codigo[i] <= 'Z';
  for (uint8_t i = 0; bien && i < _cuantos; i++) bien = strcmp(_lista[i].codigo, codigo) != 0;
  if (!bien || _cuantos >= MAXIMO) {
    // El puerto serie todavia no esta abierto: se apunta y se avisa en atiende().
    size_t n = strlen(_malos);
    snprintf(_malos + n, sizeof(_malos) - n, " %.10s", codigo);
    return nullptr;
  }
  Elemento *e = &_lista[_cuantos++];
  memset(e, 0, sizeof(*e));
  strcpy(e->codigo, codigo);
  e->tipo = tipo;
  static const char *const PARAN[] = {"MOTO", "MENC", "BOMB", "RELE", "ZACT", "ZPAS", "TONO", "ATON", "REPR", "ADIG", "AANA"};
  for (const char *p : PARAN) if (tipo >= SALIDA && strncmp(codigo + 1, p, 4) == 0) e->para = true;
  return e;
}

bool PanelIoT::sensorDigital(const char *codigo, uint8_t pin, uint8_t activo) {
  Elemento *e = nuevo(codigo, DIGITAL);
  if (!e) return false;
  e->pin = pin;
  e->activo = activo;
  pinMode(pin, INPUT);
  return true;
}

bool PanelIoT::sensorAnalogico(const char *codigo, uint8_t pin) {
  Elemento *e = nuevo(codigo, ANALOGICO);
  if (!e) return false;
  e->pin = pin;
  return true;
}

bool PanelIoT::sensor(const char *codigo, Lectura lectura) {
  Elemento *e = nuevo(codigo, LECTURA);
  if (!e) return false;
  e->lectura = lectura;
  return true;
}

bool PanelIoT::actuadorDigital(const char *codigo, uint8_t pin) {
  Elemento *e = nuevo(codigo, SALIDA);
  if (!e) return false;
  e->pin = pin;
  strcpy(e->valor, "0");
  pinMode(pin, OUTPUT);
  digitalWrite(pin, LOW);
  return true;
}

bool PanelIoT::actuadorPWM(const char *codigo, uint8_t pin) {
  Elemento *e = nuevo(codigo, PWM);
  if (!e) return false;
  e->pin = pin;
  strcpy(e->valor, "0");
  pinMode(pin, OUTPUT);
  analogWrite(pin, 0);
  return true;
}

bool PanelIoT::actuador(const char *codigo, Accion accion, const char *inicial) {
  Elemento *e = nuevo(codigo, ACCION);
  if (!e) return false;
  e->accion = accion;
  strncpy(e->valor, inicial, VALOR - 1);
  return true;
}

bool PanelIoT::mantiene(const char *codigo) {
  for (uint8_t i = 0; i < _cuantos; i++)
    if (strcmp(_lista[i].codigo, codigo) == 0) { _lista[i].para = false; return true; }
  return false;
}

// Una pulsacion corta entre dos lecturas no se pierde: se recuerda hasta la siguiente.
void PanelIoT::miraDigitales() {
  for (uint8_t i = 0; i < _cuantos; i++) {
    Elemento &e = _lista[i];
    if (e.tipo == DIGITAL && digitalRead(e.pin) == e.activo) e.visto = e.vistoMira = true;
  }
}

void PanelIoT::vigila() {
  if (millis() - _ultimaPeticion < SILENCIO) return;
  for (uint8_t i = 0; i < _cuantos; i++) {
    Elemento &e = _lista[i];
    if (e.para && e.valor[0] && strcmp(e.valor, "0") != 0) aplica(e.codigo, "0");
  }
}

void PanelIoT::empieza(const char *red, const char *contrasena, const char *clave, bool redPropia) {
  _red = red;
  _contrasena = contrasena;
  _clave = clave;
  _propia = redPropia;
  if (_propia) {
    // Valores de reserva: sin nombre, o con menos de 8 caracteres de contrasena, la red no se crearia.
    if (_red[0] == '\0') _red = "Arduino-IoT";
    if (strlen(_contrasena) < 8) _contrasena = "12345678";
  }
  Serial.begin(115200);
}

void PanelIoT::escribeMalos() {
  Serial.print("# CODIGO NO VALIDO, REPETIDO O DE MAS:");
  Serial.println(_malos);
}

void PanelIoT::atiende() {
  // Se repite hasta la primera peticion de la pagina: asi se ve al abrir el monitor serie.
  if (_malos[0] && !_preguntado && (_ultimoMalos == 0 || millis() - _ultimoMalos > 6000)) {
    _ultimoMalos = millis();
    escribeMalos();
  }
  miraDigitales();
  atiendeUSB();
  atiendeWiFi();
  vigila();
  // Preguntar el estado de la WiFi es lento: basta con hacerlo cada 3 segundos.
  if (_ultimaRevision == 0 || millis() - _ultimaRevision > 3000) {
    _ultimaRevision = millis();
    mantieneWiFi();
  }
}

static uint8_t hexadecimal(char c) {
  if (c >= '0' && c <= '9') return c - '0';
  if (c >= 'a' && c <= 'f') return c - 'a' + 10;
  if (c >= 'A' && c <= 'F') return c - 'A' + 10;
  return 255;
}

// Convierte %20 en un espacio, %C3%A1 en una a con tilde, etc.
static void descodifica(const char *entrada, char *salida, size_t tam) {
  size_t n = 0;
  while (*entrada && n + 1 < tam) {
    if (*entrada == '%' && hexadecimal(entrada[1]) < 16 && hexadecimal(entrada[2]) < 16) {
      salida[n++] = (char)(hexadecimal(entrada[1]) << 4 | hexadecimal(entrada[2]));
      entrada += 3;
    } else {
      salida[n++] = *entrada++;
    }
  }
  salida[n] = '\0';
}

void PanelIoT::aplica(const char *codigo, const char *valor) {
  for (uint8_t i = 0; i < _cuantos; i++) {
    Elemento &e = _lista[i];
    if (strcmp(e.codigo, codigo) != 0) continue;
    if (e.tipo == SALIDA) {
      bool encendido = atoi(valor) > 0;
      strcpy(e.valor, encendido ? "1" : "0");
      digitalWrite(e.pin, encendido ? HIGH : LOW);
    } else if (e.tipo == PWM) {
      int tanto = constrain(atoi(valor), 0, 100);
      snprintf(e.valor, VALOR, "%d", tanto);
      analogWrite(e.pin, map(tanto, 0, 100, 0, 255));
    } else if (e.tipo == ACCION) {
      descodifica(valor, e.valor, VALOR);
      e.accion(e.valor);
    }
    return;
  }
}

void PanelIoT::anade(const char *texto, bool codificado) {
  size_t n = strlen(_salida);
  for (; *texto; texto++) {
    unsigned char c = *texto;
    bool normal = !codificado || isalnum(c) || strchr("-._~", c);
    if (n + (normal ? 2 : 4) > RESPUESTA) break;
    if (normal) _salida[n++] = c;
    else n += snprintf(_salida + n, 4, "%%%02X", c);
  }
  _salida[n] = '\0';
}

static void escribeNumero(float v, char *salida, size_t tam) {
  if (isnan(v)) { salida[0] = '\0'; return; }
  long centesimas = lround(v * 100.0f);
  long entero = labs(centesimas) / 100, resto = labs(centesimas) % 100;
  const char *signo = centesimas < 0 ? "-" : "";
  if (resto == 0) snprintf(salida, tam, "%s%ld", signo, entero);
  else if (resto % 10 == 0) snprintf(salida, tam, "%s%ld.%ld", signo, entero, resto / 10);
  else snprintf(salida, tam, "%s%ld.%02ld", signo, entero, resto);
}

// La pagina del profesor puede solo mirar: pide los datos con mira=1.
static bool soloMira(const char *p) {
  while (p) {
    if (strncmp(p, "mira=1", 6) == 0 && (p[6] == '\0' || p[6] == '&')) return true;
    p = strchr(p, '&');
    if (p) p++;
  }
  return false;
}

// Recibe "info", "inventario?clave=1234" o "datos?clave=1234&ALEDM1=1". Por USB no se pide la clave.
// "info" no la necesita: sirve para saber que placa es cada una.
const char *PanelIoT::responde(char *peticion, bool pedirClave) {
  _preguntado = true;
  _salida[0] = '\0';
  char *parametros = strchr(peticion, '?');
  if (parametros) *parametros++ = '\0';
  if (strcmp(peticion, "info") == 0) {
    anade("NOMBRE=", false);
    anade(_nombre, true);
    anade(",VERSION=" PANELIOT_VERSION, false);
    return _salida;
  }
  bool esInventario = strcmp(peticion, "inventario") == 0;
  if (!esInventario && strcmp(peticion, "datos") != 0) { anade("ERROR=ORDEN", false); return _salida; }

  // Primero se comprueba la clave: sin ella no se aplica ningun cambio.
  bool claveCorrecta = !pedirClave || _clave[0] == '\0';
  for (char *p = parametros; p && !claveCorrecta;) {
    char *fin = strchr(p, '&');
    if (fin) *fin = '\0';
    if (strncmp(p, "clave=", 6) == 0) {
      char recibida[32];
      descodifica(p + 6, recibida, sizeof(recibida));
      claveCorrecta = strcmp(recibida, _clave) == 0;
    }
    if (fin) *fin++ = '&';
    p = fin;
  }
  if (!claveCorrecta) { anade("ERROR=CLAVE", false); return _salida; }
  // Quien mira no cambia nada, no cuenta para la parada a los 15 segundos y no gasta las pulsaciones cortas del otro equipo.
  bool mira = soloMira(parametros);
  if (!mira) _ultimaPeticion = millis();

  if (!esInventario && !mira) {
    for (char *p = parametros; p;) {
      char *fin = strchr(p, '&');
      if (fin) *fin++ = '\0';
      char *igual = strchr(p, '=');
      if (igual) { *igual = '\0'; aplica(p, igual + 1); }
      p = fin;
    }
  }
  for (uint8_t i = 0; i < _cuantos; i++) {
    Elemento &e = _lista[i];
    if (i) anade(",", false);
    anade(e.codigo, false);
    bool &visto = mira ? e.vistoMira : e.visto;
    if (esInventario) { visto = false; continue; }   // lo anterior a la conexion no cuenta
    anade("=", false);
    char numero[24];
    if (e.tipo == DIGITAL) { anade(visto || digitalRead(e.pin) == e.activo ? "1" : "0", false); visto = false; }
    else if (e.tipo == ANALOGICO) { escribeNumero(analogRead(e.pin), numero, sizeof(numero)); anade(numero, false); }
    else if (e.tipo == LECTURA) { escribeNumero(e.lectura(), numero, sizeof(numero)); anade(numero, false); }
    else anade(e.valor, true);
  }
  return _salida;
}

void PanelIoT::escribeIP() {
  // Las lineas que empiezan por # son informativas: la pagina no las toma por datos.
  if (_servidorActivo) {
    Serial.print("# IP ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("# SIN WIFI");
  }
}

void PanelIoT::atiendeUSB() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\r') continue;
    if (c != '\n') {
      if (_largo < LINEA - 1) _linea[_largo++] = c;
      continue;
    }
    _linea[_largo] = '\0';
    _largo = 0;
    if (_linea[0] == '\0') continue;
    if (strncmp(_linea, "inventario", 10) == 0) escribeIP();
    responde(_linea, false);
    Serial.println(_salida);
  }
}

void PanelIoT::atiendeWiFi() {
  if (!_servidorActivo) return;
  WiFiClient cliente = _servidor.available();
  if (!cliente) return;

  // Se guarda la primera linea y se lee el resto hasta la linea en blanco.
  char linea[LINEA];
  size_t largo = 0;
  bool primera = true, vacia = true, completa = false;
  unsigned long inicio = millis();
  while (cliente.connected() && millis() - inicio < 1500) {
    if (!cliente.available()) continue;
    char c = cliente.read();
    if (c == '\n') {
      if (vacia) { completa = true; break; }
      primera = false;
      vacia = true;
    } else if (c != '\r') {
      vacia = false;
      if (primera && largo < sizeof(linea) - 1) linea[largo++] = c;
    }
  }
  linea[largo] = '\0';

  if (completa) {
    if (strncmp(linea, "GET /", 5) == 0) {
      char *peticion = linea + 5;
      char *fin = strchr(peticion, ' ');
      if (fin) *fin = '\0';
      responde(peticion, true);
    } else {
      strcpy(_salida, "ERROR=ORDEN");
    }
    // Todo en un solo envio: varios print seguidos son mucho mas lentos.
    static char respuesta[RESPUESTA + 220];
    snprintf(respuesta, sizeof(respuesta),
             "HTTP/1.1 200 OK\r\n"
             "Content-Type: text/plain; charset=utf-8\r\n"
             "Access-Control-Allow-Origin: *\r\n"
             "Cache-Control: no-store\r\n"
             "Content-Length: %u\r\n"
             "Connection: close\r\n\r\n%s",
             (unsigned)strlen(_salida), _salida);
    cliente.print(respuesta);
    cliente.flush();
    delay(5);
  }
  cliente.stop();
}

// Mismos pasos que el ejemplo oficial AP_SimpleWebServer.
void PanelIoT::creaRed() {
  if (WiFi.status() == WL_NO_MODULE) { _estadoRed = WL_NO_MODULE; return; }
  WiFi.config(IPAddress(192, 168, 4, 1));
  _estadoRed = WiFi.beginAP(_red, _contrasena);
  if (_estadoRed != WL_AP_LISTENING) return;
  delay(500);                                 // tiempo para que la red arranque
  _servidor.begin();
  _servidorActivo = true;
}

void PanelIoT::escribeRed() {
  Serial.print(_servidorActivo ? "# Red propia creada: " : "# No se ha podido crear la red propia: ");
  Serial.println(_red);
  Serial.print("# Contrasena de la red: ");
  Serial.println(_contrasena);
  if (_servidorActivo) Serial.println("# IP 192.168.4.1");
  char texto[70];
  snprintf(texto, sizeof(texto), "# Estado %d, firmware WiFi %s", (int)_estadoRed, WiFi.firmwareVersion());
  Serial.println(texto);
}

void PanelIoT::mantieneWiFi() {
  if (_propia) {
    // La red solo se crea una vez. Si falla, se intenta de nuevo cada 5 segundos.
    if (!_servidorActivo && (_ultimoIntento == 0 || millis() - _ultimoIntento > 5000)) {
      creaRed();
      _ultimoIntento = millis();
    }
    // Hasta la primera peticion, el estado se repite: asi se ve al abrir el monitor serie.
    if (!_preguntado && (_ultimoAviso == 0 || millis() - _ultimoAviso > 6000)) {
      _ultimoAviso = millis();
      escribeRed();
    }
    return;
  }
  if (_red[0] == '\0') return;
  bool conectada = WiFi.status() == WL_CONNECTED && WiFi.localIP()[0] != 0;
  if (conectada && !_servidorActivo) {
    _servidor.begin();
    _servidorActivo = true;
    escribeIP();
  } else if (!conectada) {
    _servidorActivo = false;
    if (_ultimoIntento == 0 || millis() - _ultimoIntento > 30000) {
      // Mientras intenta conectarse (unos segundos), la placa no atiende el USB.
      if (_contrasena[0]) WiFi.begin(_red, _contrasena);
      else WiFi.begin(_red);
      _ultimoIntento = millis();
    }
  }
}

void PanelIoT::sinTildes(const char *texto, char *salida, size_t tam) {
  size_t n = 0;
  for (const unsigned char *p = (const unsigned char *)texto; *p && n + 1 < tam; p++) {
    if (*p < 0x80) { salida[n++] = *p; continue; }
    if (*p != 0xC3 && *p != 0xC2) continue;
    unsigned char c = p[1];
    if (!c) break;
    char r = '\0';
    if (*p == 0xC3) {
      if (c == 0xA1) r = 'a'; else if (c == 0xA9) r = 'e'; else if (c == 0xAD) r = 'i';
      else if (c == 0xB3) r = 'o'; else if (c == 0xBA || c == 0xBC) r = 'u'; else if (c == 0xB1) r = 'n';
      else if (c == 0x81) r = 'A'; else if (c == 0x89) r = 'E'; else if (c == 0x8D) r = 'I';
      else if (c == 0x93) r = 'O'; else if (c == 0x9A || c == 0x9C) r = 'U'; else if (c == 0x91) r = 'N';
    } else if (c == 0xBA) r = 'o';
    if (r) salida[n++] = r;
    p++;
  }
  salida[n] = '\0';
}
