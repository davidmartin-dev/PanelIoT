// PanelIoT - Visualizador de datos en Processing. Licencia MIT.
// Lee el archivo CSV que descarga la página («Descargar datos») y lo dibuja.
// Guarda tu archivo en la carpeta "data" de este programa y escribe aquí su nombre:
String ARCHIVO = "datos.csv";

String[] nombres;      // códigos de los sensores, como ATEMP1
String[] horas;        // hora de cada medida
float[][] valores;     // valores[sensor][medida]
int elegido = 0;       // sensor que se está dibujando
int medida = 0;        // medida que se está mostrando
boolean enMarcha = true;

void setup() {
  size(900, 520);
  textFont(createFont("SansSerif", 18));
  frameRate(30);
  leeDatos();
}

void draw() {
  background(238, 243, 243);
  float minimo = menor(valores[elegido]);
  float maximo = mayor(valores[elegido]);
  if (maximo == minimo) maximo = minimo + 1;

  dibujaEjes(minimo, maximo);
  dibujaLinea(minimo, maximo);
  dibujaValor();

  // Avanza una medida cada 5 fotogramas y vuelve a empezar al terminar
  if (enMarcha && frameCount % 5 == 0) medida = (medida + 1) % horas.length;
}

void keyPressed() {
  if (key == ' ') enMarcha = !enMarcha;                             // pausa
  if (key == 's' || key == 'S') saveFrame("captura-####.png");      // guarda una imagen
  if (keyCode == RIGHT) elegido = (elegido + 1) % nombres.length;   // sensor siguiente
  if (keyCode == LEFT) elegido = (elegido + nombres.length - 1) % nombres.length;
}

// ---------- Dibujo ----------
void dibujaEjes(float minimo, float maximo) {
  stroke(200);
  strokeWeight(1);
  textSize(14);
  textAlign(RIGHT, CENTER);
  for (int i = 0; i <= 4; i++) {
    float y = map(i, 0, 4, 440, 120);
    line(80, y, 860, y);
    fill(80, 102, 110);
    text(nf(lerp(minimo, maximo, i / 4.0), 0, 1), 70, y);
  }
  textAlign(LEFT, CENTER);
  text(horas[0], 80, 465);
  textAlign(RIGHT, CENTER);
  text(horas[horas.length - 1], 860, 465);
  textAlign(LEFT, CENTER);
  text("Flechas: cambiar de sensor. Espacio: pausa. S: guardar imagen.", 80, 498);
}

void dibujaLinea(float minimo, float maximo) {
  noFill();
  stroke(11, 107, 116);
  strokeWeight(3);
  beginShape();
  for (int i = 0; i <= medida; i++) {
    float v = valores[elegido][i];
    if (Float.isNaN(v)) {            // falta el dato: se corta la línea
      endShape();
      beginShape();
    } else {
      vertex(posicionX(i), map(v, minimo, maximo, 440, 120));
    }
  }
  endShape();
}

void dibujaValor() {
  float v = valores[elegido][medida];
  fill(23, 49, 58);
  textAlign(LEFT, CENTER);
  textSize(30);
  text(nombres[elegido] + ":  " + (Float.isNaN(v) ? "sin dato" : nf(v, 0, 1)), 80, 45);
  textSize(18);
  text(horas[medida], 80, 80);
}

float posicionX(int i) {
  return horas.length > 1 ? map(i, 0, horas.length - 1, 80, 860) : 80;
}

// ---------- Datos ----------
void leeDatos() {
  String[] lineas = loadStrings(ARCHIVO);
  if (lineas == null || lineas.length < 2) {
    println("No encuentro datos en data/" + ARCHIVO);
    exit();
    lineas = new String[] { "Fecha y hora;SIN DATOS", "0;0" };
  }
  String[] cabecera = split(lineas[0], ';');          // la primera columna es la fecha
  nombres = subset(cabecera, 1);
  horas = new String[lineas.length - 1];
  valores = new float[nombres.length][lineas.length - 1];
  for (int fila = 1; fila < lineas.length; fila++) {
    String[] celdas = split(lineas[fila], ';');
    horas[fila - 1] = celdas[0];
    for (int c = 0; c < nombres.length; c++) {
      // El CSV usa coma decimal y Processing necesita un punto
      String texto = c + 1 < celdas.length ? celdas[c + 1].replace(',', '.') : "";
      valores[c][fila - 1] = float(texto);            // sin dato, vale NaN
    }
  }
}

float menor(float[] lista) {
  float m = Float.MAX_VALUE;
  for (float v : lista) if (!Float.isNaN(v)) m = min(m, v);
  return m == Float.MAX_VALUE ? 0 : m;
}

float mayor(float[] lista) {
  float m = -Float.MAX_VALUE;
  for (float v : lista) if (!Float.isNaN(v)) m = max(m, v);
  return m == -Float.MAX_VALUE ? 1 : m;
}
