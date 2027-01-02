# Códigos y comunicación

## Cómo se forma un código

Cada código tiene seis caracteres, como `ALEDM1`:

| Parte | Significado |
| --- | --- |
| `A` | La placa: `A` Arduino UNO R4 WiFi, `C` CyberPi, `M` micro:bit |
| `LEDM` | El elemento, con cuatro letras |
| `1` | El número, del 1 al 9, para distinguir elementos iguales |

## Cómo se comunica la página con la placa

Por WiFi, la página hace peticiones HTTP a la placa:

| Petición | Respuesta |
| --- | --- |
| `http://IP/inventario?clave=1234` | Los códigos de lo que hay conectado, separados por comas |
| `http://IP/datos?clave=1234` | El valor de cada elemento: `ATEMP1=21.5,ALEDM1=0` |
| `http://IP/datos?clave=1234&ALEDM1=1` | Cambia un actuador y devuelve los valores |
| `http://IP/datos?clave=1234&mira=1` | Los valores, para quien solo mira: no cambia nada ni cuenta para la parada a los 15 segundos |
| `http://IP/info` | El nombre de la placa y la versión de su programa: `NOMBRE=Grupo%203,VERSION=1.2.0` |

La placa debe enviar la cabecera `Access-Control-Allow-Origin: *`. Si la clave no coincide, contesta `ERROR=CLAVE`.

Por USB, Arduino y micro:bit reciben la misma petición como una línea de texto a 115200 baudios, sin dirección ni clave: `inventario` o `datos?ALEDM1=1`. En la CyberPi, la página llama a la función `cyberpi.panel` del programa.

Por Bluetooth, las peticiones son las mismas que por USB, en trozos de 20 letras. Arduino y micro:bit usan el servicio UART de Nordic (`6e400001-b5a3-f393-e0a9-e50e24dcca9e`), y la CyberPi, el de Makeblock (`ffe1`) con trozos de 64. El Arduino pide además la clave: `datos?clave=1234&ALEDM1=1`.

## Arduino UNO R4 WiFi

### Sensores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `ARSSI1` | Intensidad de la señal WiFi | Integrado | De −100 a 0 dBm |
| `APULS1` | Pulsador | Módulo | 0 o 1 |
| `ATEMP1` | DHT11: temperatura | Módulo | De 0 a 50 °C |
| `AHUME1` | DHT11: humedad del aire | Módulo | De 20 a 90 % |
| `ALUZA1` | Sensor de luz TEMT6000 | Módulo | De 0 a 1023 |
| `APOTE1` | Potenciómetro | Módulo | De 0 a 1023 |
| `ASONE1` | Sensor de sonido | Módulo | De 0 a 1023 |
| `AACEX1` | Acelerómetro: eje X | Módulo | De −20 a 20 m/s² |
| `AACEY1` | Acelerómetro: eje Y | Módulo | De −20 a 20 m/s² |
| `AACEZ1` | Acelerómetro: eje Z | Módulo | De −20 a 20 m/s² |
| `APRES1` | BMP180: presión atmosférica | Módulo | De 300 a 1100 hPa |
| `ATBMP1` | BMP180: temperatura | Módulo | De −40 a 85 °C |
| `ASDIG1` | Sensor digital genérico | Módulo | 0 o 1 |
| `ASANA1` | Sensor analógico genérico | Módulo | De 0 a 1023 |

### Actuadores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `ALEDI1` | LED integrado | Integrado | 0 o 1 |
| `AMTEX1` | Matriz LED 12×8: texto | Integrado | Texto |
| `AMICO1` | Matriz LED 12×8: icono | Integrado | Nombre de una lista |
| `ALEDM1` | Módulo LED: encendido | Módulo | 0 o 1 |
| `ALEDV1` | Módulo LED: brillo variable | Módulo | De 0 a 100 % |
| `AZACT1` | Zumbador activo | Módulo | 0 o 1 |
| `AOLED1` | Pantalla OLED 128×64 | Módulo | Texto |
| `AADIG1` | Actuador digital genérico | Módulo | 0 o 1 |
| `AAANA1` | Actuador analógico genérico | Módulo | De 0 a 100 % |

## CyberPi

### Sensores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `CBOTA1` | Botón A | Integrado | 0 o 1 |
| `CBOTB1` | Botón B | Integrado | 0 o 1 |
| `CJARR1` | Joystick: arriba | Integrado | 0 o 1 |
| `CJABA1` | Joystick: abajo | Integrado | 0 o 1 |
| `CJIZQ1` | Joystick: izquierda | Integrado | 0 o 1 |
| `CJDER1` | Joystick: derecha | Integrado | 0 o 1 |
| `CJCEN1` | Joystick: pulsación central | Integrado | 0 o 1 |
| `CLUZI1` | Luz ambiente | Integrado | De 0 a 100 |
| `CSONI1` | Micrófono: volumen | Integrado | De 0 a 100 |
| `CACEX1` | Acelerómetro: eje X | Integrado | De −20 a 20 m/s² |
| `CACEY1` | Acelerómetro: eje Y | Integrado | De −20 a 20 m/s² |
| `CACEZ1` | Acelerómetro: eje Z | Integrado | De −20 a 20 m/s² |
| `CGIRX1` | Giroscopio: velocidad en X | Integrado | De −500 a 500 °/s |
| `CGIRY1` | Giroscopio: velocidad en Y | Integrado | De −500 a 500 °/s |
| `CGIRZ1` | Giroscopio: velocidad en Z | Integrado | De −500 a 500 °/s |
| `CCABE1` | Inclinación adelante/atrás (cabeceo) | Integrado | De −180 a 180 ° |
| `CALAB1` | Inclinación lateral (alabeo) | Integrado | De −90 a 90 ° |
| `CGUIN1` | Giro horizontal (guiñada) | Integrado | De −180 a 180 ° |
| `CAGIT1` | Fuerza de agitación | Integrado | De 0 a 100 |
| `CBATE1` | Batería del escudo | mBot2 | De 0 a 100 % |
| `CDIST1` | Sensor ultrasónico 2: distancia | mBot2 | De 3 a 300 cm |
| `CLINE1` | Sensor RGB cuádruple: estado de la línea | mBot2 | De 0 a 15 |
| `CDESV1` | Sensor RGB cuádruple: desviación | mBot2 | De −100 a 100 |
| `CCOLN1` a `CCOLN4` | Color detectado (L2, L1, R1, R2) | mBot2 | Nombre de una lista |
| `CROJO1` a `CROJO4` | Componente roja (L2, L1, R1, R2) | mBot2 | De 0 a 255 |
| `CVERD1` a `CVERD4` | Componente verde (L2, L1, R1, R2) | mBot2 | De 0 a 255 |
| `CAZUL1` a `CAZUL4` | Componente azul (L2, L1, R1, R2) | mBot2 | De 0 a 255 |
| `CGRIS1` a `CGRIS4` | Nivel de gris (L2, L1, R1, R2) | mBot2 | De 0 a 100 |
| `CVENC1` a `CVENC2` | Motor con encoder: velocidad medida (EM1, EM2) | mBot2 | De −200 a 200 rpm |
| `CAENC1` a `CAENC2` | Motor con encoder: ángulo girado (EM1, EM2) | mBot2 | De −3600 a 3600 ° |
| `CDESL1` | Deslizador | mBuild | De 0 a 100 % |
| `CDISR1` | Sensor de rango (infrarrojos) | mBuild | De 2 a 200 cm |
| `CLUZE1` | Sensor de luz | mBuild | De 0 a 100 |
| `CTSON1` | Sonda de temperatura | mBuild | De −55 a 125 °C |
| `CTEMP1` | Sensor de humedad: temperatura del aire | mBuild | De −40 a 125 °C |
| `CHUME1` | Sensor de humedad: humedad del aire | mBuild | De 0 a 100 % |
| `CHSUE1` | Humedad del suelo | mBuild | De 0 a 100 |
| `CIMAN1` | Sensor magnético: imán cerca | mBuild | 0 o 1 |
| `CJOYX1` | Joystick: eje X | mBuild | De −100 a 100 |
| `CJOYY1` | Joystick: eje Y | mBuild | De −100 a 100 |
| `CGASM1` | Gas MQ2: concentración | mBuild | De 0 a 100 |
| `CGASD1` | Gas MQ2: detectado | mBuild | 0 o 1 |
| `CLLAM1` | Llama: intensidad | mBuild | De 0 a 100 |
| `CLLAD1` | Llama: detectada | mBuild | 0 o 1 |

### Actuadores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `CLEDR1` a `CLEDR5` | LED RGB | Integrado | Color RRGGBB |
| `CLEDT1` | Los cinco LED a la vez | Integrado | Color RRGGBB |
| `CPTEX1` | Pantalla a color: texto | Integrado | Texto |
| `CTONO1` | Altavoz: tono | Integrado | De 0 a 5000 Hz |
| `CSEFE1` | Altavoz: sonido grabado | Integrado | Nombre de una lista |
| `CVOLU1` | Altavoz: volumen | Integrado | De 0 a 100 % |
| `CMENC1` a `CMENC2` | Motor con encoder: velocidad (EM1, EM2) | mBot2 | De −200 a 200 rpm |
| `CULED1` | Luces azules del ultrasónico: brillo | mBot2 | De 0 a 100 % |
| `CQLED1` | Luz de relleno del sensor RGB | mBot2 | Nombre de una lista |
| `CMOTO1` a `CMOTO2` | Motor CC | mBot2 y mBuild | De −100 a 100 % |
| `CBOMB1` a `CBOMB2` | Bomba de agua | mBot2 y mBuild | De 0 a 100 % |
| `CSERV1` a `CSERV4` | Servo | mBot2 y mBuild | De 0 a 180 ° |
| `CATON1` | Altavoz mBuild: tono | mBuild | De 0 a 5000 Hz |
| `CASON1` | Altavoz mBuild: archivo de sonido | mBuild | Nombre de una lista |
| `CAVOL1` | Altavoz mBuild: volumen | mBuild | De 0 a 100 % |
| `CMTEX1` | Matriz LED 8×16: texto | mBuild | Texto |
| `CMICO1` | Matriz LED 8×16: icono | mBuild | Nombre de una lista |
| `CTSEI1` a `CTSEI2` | Tira de 6 LED: color | mBuild | Color RRGGBB |
| `CNSEI1` a `CNSEI2` | Tira de 6 LED: LED encendidos | mBuild | De 0 a 6 |
| `CANIL1` a `CANIL2` | Anillo de 12 LED: color | mBuild | Color RRGGBB |
| `CNANI1` a `CNANI2` | Anillo de 12 LED: LED encendidos | mBuild | De 0 a 12 |

## micro:bit v2

### Sensores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `MBOTA1` | Botón A | Integrado | 0 o 1 |
| `MBOTB1` | Botón B | Integrado | 0 o 1 |
| `MLOGO1` | Logotipo táctil | Integrado | 0 o 1 |
| `MLUZI1` | Luz ambiente | Integrado | De 0 a 255 |
| `MSONI1` | Micrófono: volumen | Integrado | De 0 a 255 |
| `MTEMI1` | Temperatura del procesador | Integrado | De −40 a 105 °C |
| `MACEX1` | Acelerómetro: eje X | Integrado | De −2000 a 2000 mg |
| `MACEY1` | Acelerómetro: eje Y | Integrado | De −2000 a 2000 mg |
| `MACEZ1` | Acelerómetro: eje Z | Integrado | De −2000 a 2000 mg |
| `MCABE1` | Inclinación adelante/atrás (cabeceo) | Integrado | De −180 a 180 ° |
| `MALAB1` | Inclinación lateral (alabeo) | Integrado | De −180 a 180 ° |
| `MBRUJ1` | Brújula: rumbo | Integrado | De 0 a 359 ° |
| `MCMAX1` | Campo magnético: eje X | Integrado | De −100 a 100 µT |
| `MCMAY1` | Campo magnético: eje Y | Integrado | De −100 a 100 µT |
| `MCMAZ1` | Campo magnético: eje Z | Integrado | De −100 a 100 µT |
| `MTNTC1` | Temperatura NTC | Módulo | De −20 a 100 °C |
| `MLLDR1` | Luz LDR | Módulo | De 0 a 1023 |
| `MSONE1` | Sonido | Módulo | De 0 a 1023 |
| `MPOTE1` | Potenciómetro | Módulo | De 0 a 1023 |
| `MBARR1` | Interruptor de barrera | Módulo | 0 o 1 |
| `MTACT1` | Sensor táctil | Módulo | 0 o 1 |
| `MHALL1` | Sensor Hall: imán cerca | Módulo | 0 o 1 |
| `MSLIN1` | Siguelíneas: línea negra | Módulo | 0 o 1 |
| `MOBST1` | Distancia IR: obstáculo | Módulo | 0 o 1 |
| `MMOVI1` | PIR: movimiento | Módulo | 0 o 1 |
| `MLLAD1` | Llama detectada | Módulo | 0 o 1 |
| `MFCAR1` | Final de carrera | Módulo | 0 o 1 |
| `MGASM1` | Gas MQ-2: concentración | Módulo | De 0 a 1023 |
| `MREED1` | Interruptor Reed: imán cerca | Módulo | 0 o 1 |
| `MAGUA1` | Nivel de agua | Módulo | De 0 a 1023 |
| `MHSUE1` | Humedad de la tierra | Módulo | De 0 a 1023 |
| `MTLMC1` | Temperatura LM35 | Módulo | De 0 a 100 °C |
| `MVIBR1` | Vibración | Módulo | De 0 a 1023 |
| `MFUER1` | Fuerza | Módulo | De 0 a 1023 |
| `MINUV1` | Índice ultravioleta | Módulo | De 0 a 11 |
| `MLUZA1` | Luz ambiente (módulo) | Módulo | De 0 a 1023 |
| `MJOYX1` | Joystick: eje X | Módulo | De 0 a 1023 |
| `MJOYY1` | Joystick: eje Y | Módulo | De 0 a 1023 |
| `MJOYB1` | Joystick: pulsador | Módulo | 0 o 1 |
| `MVAPO1` | Vapor | Módulo | De 0 a 1023 |
| `MDIST1` | Ultrasonidos: distancia | Módulo | De 2 a 400 cm |
| `MSDIG1` | Sensor digital genérico | Módulo | 0 o 1 |
| `MSANA1` | Sensor analógico genérico | Módulo | De 0 a 1023 |

### Actuadores

| Código | Elemento | Dónde está | Valores |
| --- | --- | --- | --- |
| `MMTEX1` | Matriz LED 5×5: texto | Integrado | Texto |
| `MMICO1` | Matriz LED 5×5: icono | Integrado | Nombre de una lista |
| `MTONO1` | Altavoz: tono | Integrado | De 0 a 5000 Hz |
| `MVOLU1` | Altavoz: volumen | Integrado | De 0 a 255 |
| `MLEDM1` | LED blanco | Módulo | 0 o 1 |
| `MLEDP1` | LED Piranha: brillo | Módulo | De 0 a 100 % |
| `MLEDA1` | LED de alto brillo: brillo | Módulo | De 0 a 100 % |
| `MLRGB1` | LED RGB | Módulo | Color RRGGBB |
| `MZPAS1` | Zumbador pasivo: tono | Módulo | De 0 a 5000 Hz |
| `MZACT1` | Zumbador activo | Módulo | 0 o 1 |
| `MSEMR1` | Semáforo: luz roja | Módulo | 0 o 1 |
| `MSEMA1` | Semáforo: luz amarilla | Módulo | 0 o 1 |
| `MSEMV1` | Semáforo: luz verde | Módulo | 0 o 1 |
| `MRELE1` | Relé de 3 A | Módulo | 0 o 1 |
| `MDISP1` | Display de 4 dígitos | Módulo | De −999 a 9999 |
| `MREPR1` | Reproductor de música: tono | Módulo | De 0 a 5000 Hz |
| `MLCDT1` | Pantalla LCD 16×2 | Módulo | Texto |
| `MTTRE1` | Tira de 30 LED: color | Módulo | Color RRGGBB |
| `MNTRE1` | Tira de 30 LED: LED encendidos | Módulo | De 0 a 30 |
| `MSERV1` a `MSERV8` | Servo | Módulo | De 0 a 180 ° |
| `MMOTO1` a `MMOTO4` | Motor CC | Módulo | De −100 a 100 % |
| `MBOMB1` a `MBOMB4` | Bomba de agua | Módulo | De 0 a 100 % |
| `MADIG1` | Actuador digital genérico | Módulo | 0 o 1 |
| `MAANA1` | Actuador analógico genérico | Módulo | De 0 a 100 % |
