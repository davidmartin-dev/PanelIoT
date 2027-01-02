# Cambiar la página

`panel-iot.html` se genera: no lo edites a mano. Cambia los archivos de esta carpeta y ejecuta, con Node 22 o posterior:

| Orden | Para qué |
| --- | --- |
| `node construir.js` | Une los archivos en `panel-iot.html` |
| `npm run prueba` | Prueba las reglas, las gráficas, los enlaces, los archivos y los programas de las placas, con placas de mentira. Los de las placas necesitan g++ y python3 |
| `npm run prueba-navegador` | Recorre la página con el simulador. Necesita Playwright con Chromium |
| `node construir.js --larga prueba-larga.html` | Crea una copia de la página con un medidor de fallos, tiempos y memoria |

| Archivo | Contenido |
| --- | --- |
| `pagina.html` | El HTML y el orden en que se unen los demás |
| `estilos.css` | Los estilos |
| `js/inicio.js` | El número de versión |
| `js/catalogo.js` | Los códigos de los elementos |
| `js/enlaces.js` | La conexión por WiFi y USB |
| `js/simulador.js` | La placa simulada, sus averías, sus mandos y los escenarios |
| `js/reproductor.js` | La reproducción de un archivo de datos |
| `js/estado.js` | El estado y el muestreo |
| `js/pantalla.js` | La conexión y el inventario en pantalla |
| `js/tarjetas.js` | Las tarjetas y las alertas |
| `js/graficas.js` | Las gráficas, la comparación, la estadística y las imágenes |
| `js/reglas.js` | El cálculo de las reglas |
| `js/actuadores.js` | Los envíos, los mandos y la ventana de reglas |
| `js/aula.js` | El orden de las tarjetas, la vista para el proyector y la hoja de la placa |
| `js/qr.js` | El generador de códigos QR |
| `js/eventos.js` | Los eventos y las marcas |
| `js/archivos.js` | El CSV y el archivo de control |
| `js/acciones.js` | Los botones y el arranque |

## Cambiar los programas de las placas

- **Arduino:** después de cambiar `arduino/PanelIoT/`, vuelve a crear el ZIP: `cd arduino && rm PanelIoT.zip && zip -rX PanelIoT.zip PanelIoT`.
- **micro:bit:** `python3 microbit/construir.py RUTA_DE_MKC` actualiza los `.hex` con el código de `microbit/extension/`. Necesita el paquete `makecode` de npm y conexión a internet.
- **CyberPi:** los dos programas son iguales salvo KIT y ELEMENTOS. Cambia los dos a la vez.
