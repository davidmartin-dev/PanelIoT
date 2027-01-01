/* =====================================================================
   1. CATÁLOGO DE IDENTIFICADORES
   abreviatura | tipo (S/A) | kit | nombre | clase | unidad | mín | máx | unidades | rótulos
   clase: d=digital, n=número, c=color RRGGBB, t=texto, o=nombre de una lista
   kit:   i=integrado, m=módulo, b=mBot2, d=mBuild
   ===================================================================== */
const TABLA = {
A: `RSSI|S|i|Intensidad de la señal WiFi|n|dBm|-100|0
LEDI|A|i|LED integrado|d
MTEX|A|i|Matriz LED 12×8: texto|t
MICO|A|i|Matriz LED 12×8: icono|o
PULS|S|m|Pulsador|d
TEMP|S|m|DHT11: temperatura|n|°C|0|50
HUME|S|m|DHT11: humedad del aire|n|%|20|90
LUZA|S|m|Sensor de luz TEMT6000|n||0|1023
POTE|S|m|Potenciómetro|n||0|1023
SONE|S|m|Sensor de sonido|n||0|1023
ACEX|S|m|Acelerómetro: eje X|n|m/s²|-20|20
ACEY|S|m|Acelerómetro: eje Y|n|m/s²|-20|20
ACEZ|S|m|Acelerómetro: eje Z|n|m/s²|-20|20
PRES|S|m|BMP180: presión atmosférica|n|hPa|300|1100
TBMP|S|m|BMP180: temperatura|n|°C|-40|85
LEDM|A|m|Módulo LED: encendido|d
LEDV|A|m|Módulo LED: brillo variable|n|%|0|100
ZACT|A|m|Zumbador activo|d
OLED|A|m|Pantalla OLED 128×64|t
SDIG|S|m|Sensor digital genérico|d
SANA|S|m|Sensor analógico genérico|n||0|1023
ADIG|A|m|Actuador digital genérico|d
AANA|A|m|Actuador analógico genérico|n|%|0|100`,
C: `BOTA|S|i|Botón A|d
BOTB|S|i|Botón B|d
JARR|S|i|Joystick: arriba|d
JABA|S|i|Joystick: abajo|d
JIZQ|S|i|Joystick: izquierda|d
JDER|S|i|Joystick: derecha|d
JCEN|S|i|Joystick: pulsación central|d
LUZI|S|i|Luz ambiente|n||0|100
SONI|S|i|Micrófono: volumen|n||0|100
ACEX|S|i|Acelerómetro: eje X|n|m/s²|-20|20
ACEY|S|i|Acelerómetro: eje Y|n|m/s²|-20|20
ACEZ|S|i|Acelerómetro: eje Z|n|m/s²|-20|20
GIRX|S|i|Giroscopio: velocidad en X|n|°/s|-500|500
GIRY|S|i|Giroscopio: velocidad en Y|n|°/s|-500|500
GIRZ|S|i|Giroscopio: velocidad en Z|n|°/s|-500|500
CABE|S|i|Inclinación adelante/atrás (cabeceo)|n|°|-180|180
ALAB|S|i|Inclinación lateral (alabeo)|n|°|-90|90
GUIN|S|i|Giro horizontal (guiñada)|n|°|-180|180
AGIT|S|i|Fuerza de agitación|n||0|100
LEDR|A|i|LED RGB|c||||5
LEDT|A|i|Los cinco LED a la vez|c
PTEX|A|i|Pantalla a color: texto|t
TONO|A|i|Altavoz: tono|n|Hz|0|5000
SEFE|A|i|Altavoz: sonido grabado|o
VOLU|A|i|Altavoz: volumen|n|%|0|100
BATE|S|b|Batería del escudo|n|%|0|100
DIST|S|b|Sensor ultrasónico 2: distancia|n|cm|3|300
LINE|S|b|Sensor RGB cuádruple: estado de la línea|n||0|15
DESV|S|b|Sensor RGB cuádruple: desviación|n||-100|100
COLN|S|b|Color detectado|o||||4|L2,L1,R1,R2
ROJO|S|b|Componente roja|n||0|255|4|L2,L1,R1,R2
VERD|S|b|Componente verde|n||0|255|4|L2,L1,R1,R2
AZUL|S|b|Componente azul|n||0|255|4|L2,L1,R1,R2
GRIS|S|b|Nivel de gris|n||0|100|4|L2,L1,R1,R2
VENC|S|b|Motor con encoder: velocidad medida|n|rpm|-200|200|2|EM1,EM2
AENC|S|b|Motor con encoder: ángulo girado|n|°|-3600|3600|2|EM1,EM2
MENC|A|b|Motor con encoder: velocidad|n|rpm|-200|200|2|EM1,EM2
ULED|A|b|Luces azules del ultrasónico: brillo|n|%|0|100
QLED|A|b|Luz de relleno del sensor RGB|o
MOTO|A|bd|Motor CC|n|%|-100|100|2
BOMB|A|bd|Bomba de agua|n|%|0|100|2
SERV|A|bd|Servo|n|°|0|180|4
DESL|S|d|Deslizador|n|%|0|100
DISR|S|d|Sensor de rango (infrarrojos)|n|cm|2|200
LUZE|S|d|Sensor de luz|n||0|100
TSON|S|d|Sonda de temperatura|n|°C|-55|125
TEMP|S|d|Sensor de humedad: temperatura del aire|n|°C|-40|125
HUME|S|d|Sensor de humedad: humedad del aire|n|%|0|100
HSUE|S|d|Humedad del suelo|n||0|100
IMAN|S|d|Sensor magnético: imán cerca|d
JOYX|S|d|Joystick: eje X|n||-100|100
JOYY|S|d|Joystick: eje Y|n||-100|100
GASM|S|d|Gas MQ2: concentración|n||0|100
GASD|S|d|Gas MQ2: detectado|d
LLAM|S|d|Llama: intensidad|n||0|100
LLAD|S|d|Llama: detectada|d
ATON|A|d|Altavoz mBuild: tono|n|Hz|0|5000
ASON|A|d|Altavoz mBuild: archivo de sonido|o
AVOL|A|d|Altavoz mBuild: volumen|n|%|0|100
MTEX|A|d|Matriz LED 8×16: texto|t
MICO|A|d|Matriz LED 8×16: icono|o
TSEI|A|d|Tira de 6 LED: color|c||||2
NSEI|A|d|Tira de 6 LED: LED encendidos|n||0|6|2
ANIL|A|d|Anillo de 12 LED: color|c||||2
NANI|A|d|Anillo de 12 LED: LED encendidos|n||0|12|2`,
M: `BOTA|S|i|Botón A|d
BOTB|S|i|Botón B|d
LOGO|S|i|Logotipo táctil|d
LUZI|S|i|Luz ambiente|n||0|255
SONI|S|i|Micrófono: volumen|n||0|255
TEMI|S|i|Temperatura del procesador|n|°C|-40|105
ACEX|S|i|Acelerómetro: eje X|n|mg|-2000|2000
ACEY|S|i|Acelerómetro: eje Y|n|mg|-2000|2000
ACEZ|S|i|Acelerómetro: eje Z|n|mg|-2000|2000
CABE|S|i|Inclinación adelante/atrás (cabeceo)|n|°|-180|180
ALAB|S|i|Inclinación lateral (alabeo)|n|°|-180|180
BRUJ|S|i|Brújula: rumbo|n|°|0|359
CMAX|S|i|Campo magnético: eje X|n|µT|-100|100
CMAY|S|i|Campo magnético: eje Y|n|µT|-100|100
CMAZ|S|i|Campo magnético: eje Z|n|µT|-100|100
MTEX|A|i|Matriz LED 5×5: texto|t
MICO|A|i|Matriz LED 5×5: icono|o
TONO|A|i|Altavoz: tono|n|Hz|0|5000
VOLU|A|i|Altavoz: volumen|n||0|255
LEDM|A|m|LED blanco|d
LEDP|A|m|LED Piranha: brillo|n|%|0|100
LEDA|A|m|LED de alto brillo: brillo|n|%|0|100
LRGB|A|m|LED RGB|c
TNTC|S|m|Temperatura NTC|n|°C|-20|100
LLDR|S|m|Luz LDR|n||0|1023
SONE|S|m|Sonido|n||0|1023
POTE|S|m|Potenciómetro|n||0|1023
ZPAS|A|m|Zumbador pasivo: tono|n|Hz|0|5000
ZACT|A|m|Zumbador activo|d
BARR|S|m|Interruptor de barrera|d
TACT|S|m|Sensor táctil|d
SEMR|A|m|Semáforo: luz roja|d
SEMA|A|m|Semáforo: luz amarilla|d
SEMV|A|m|Semáforo: luz verde|d
HALL|S|m|Sensor Hall: imán cerca|d
SLIN|S|m|Siguelíneas: línea negra|d
OBST|S|m|Distancia IR: obstáculo|d
MOVI|S|m|PIR: movimiento|d
LLAD|S|m|Llama detectada|d
FCAR|S|m|Final de carrera|d
GASM|S|m|Gas MQ-2: concentración|n||0|1023
REED|S|m|Interruptor Reed: imán cerca|d
AGUA|S|m|Nivel de agua|n||0|1023
HSUE|S|m|Humedad de la tierra|n||0|1023
TLMC|S|m|Temperatura LM35|n|°C|0|100
VIBR|S|m|Vibración|n||0|1023
FUER|S|m|Fuerza|n||0|1023
INUV|S|m|Índice ultravioleta|n||0|11
LUZA|S|m|Luz ambiente (módulo)|n||0|1023
JOYX|S|m|Joystick: eje X|n||0|1023
JOYY|S|m|Joystick: eje Y|n||0|1023
JOYB|S|m|Joystick: pulsador|d
RELE|A|m|Relé de 3 A|d
VAPO|S|m|Vapor|n||0|1023
DISP|A|m|Display de 4 dígitos|n||-999|9999
REPR|A|m|Reproductor de música: tono|n|Hz|0|5000
LCDT|A|m|Pantalla LCD 16×2|t
TTRE|A|m|Tira de 30 LED: color|c
NTRE|A|m|Tira de 30 LED: LED encendidos|n||0|30
SERV|A|m|Servo|n|°|0|180|8
DIST|S|m|Ultrasonidos: distancia|n|cm|2|400
MOTO|A|m|Motor CC|n|%|-100|100|4
BOMB|A|m|Bomba de agua|n|%|0|100|4
SDIG|S|m|Sensor digital genérico|d
SANA|S|m|Sensor analógico genérico|n||0|1023
ADIG|A|m|Actuador digital genérico|d
AANA|A|m|Actuador analógico genérico|n|%|0|100`
};
const CATALOGO = new Map();
for (const placa in TABLA) for (const fila of TABLA[placa].split("\n")) {
  const [abr, tipo, kit, nombre, clase, unidad = "", min = "", max = "", n = "", rotulos = ""] = fila.split("|");
  CATALOGO.set(placa + abr, {abr, tipo, kit, nombre, clase, unidad, min: min === "" ? null : +min, max: max === "" ? null : +max,
    unidades: +n || 1, rotulos: rotulos ? rotulos.split(",") : null});
}
const NOMBRES = {A: "Arduino UNO R4 WiFi", C: "CyberPi", M: "micro:bit v2"};
const FORMATO = /^[ACM][A-Z]{4}[1-9]$/;

/* Descripción de un código recibido. Los desconocidos se tratan como sensores genéricos. */
function describe(codigo) {
  const c = CATALOGO.get(codigo.slice(0, 5)), n = +codigo[5];
  if (!c) return {codigo, tipo: "S", clase: "t", unidad: "", min: null, max: null, nombre: "Elemento desconocido", raro: "Este código no está en el catálogo. Revisa cómo está escrito en el programa."};
  let nombre = c.nombre;
  if (c.rotulos && c.rotulos[n - 1]) nombre += ` (${c.rotulos[n - 1]})`;
  else if (c.unidades > 1 || n > 1) nombre += ` ${n}`;
  return {codigo, ...c, nombre, raro: ""};
}

