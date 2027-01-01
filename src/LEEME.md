# Cambiar la página

`panel-iot.html` se genera: no lo edites a mano. Cambia los archivos de esta carpeta y ejecuta, con Node 22 o posterior:

| Orden | Para qué |
| --- | --- |
| `node construir.js` | Une los archivos en `panel-iot.html` |
| `npm run prueba` | Prueba las reglas, las respuestas de las placas y los archivos |
| `npm run prueba-navegador` | Recorre la página con el simulador. Necesita Playwright con Chromium |

| Archivo | Contenido |
| --- | --- |
| `pagina.html` | El HTML y el orden en que se unen los demás |
| `estilos.css` | Los estilos |
| `js/inicio.js` | El número de versión |
| `js/catalogo.js` | Los códigos de los elementos |
| `js/enlaces.js` | La conexión por WiFi y USB |
| `js/simulador.js` | La placa simulada y sus averías |
| `js/estado.js` | El estado y el muestreo |
| `js/pantalla.js` | La conexión y el inventario en pantalla |
| `js/tarjetas.js` | Las tarjetas, las gráficas y las alertas |
| `js/reglas.js` | El cálculo de las reglas |
| `js/actuadores.js` | Los envíos, los mandos y la ventana de reglas |
| `js/archivos.js` | El CSV y el archivo de control |
| `js/acciones.js` | Los botones y el arranque |
