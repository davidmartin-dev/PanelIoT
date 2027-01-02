/* Une los archivos de src/ en panel-iot.html, el único archivo que se reparte.
   Uso: node construir.js               crea panel-iot.html
        node construir.js --comprueba   avisa si panel-iot.html no corresponde a src/
        node construir.js --larga RUTA  la misma página con el medidor de pruebas/larga/ */
const fs = require("fs"), path = require("path");
const FUENTE = path.join(__dirname, "src"), SALIDA = path.join(__dirname, "panel-iot.html");

/* En pagina.html, una línea @@archivo@@ se cambia por el contenido de ese archivo. */
function construye() {
  return fs.readFileSync(path.join(FUENTE, "pagina.html"), "utf8")
    .replace(/^@@(.+)@@\n/gm, (_, archivo) => fs.readFileSync(path.join(FUENTE, archivo), "utf8"));
}
/* Los archivos de JavaScript, en el orden en que los une pagina.html. */
const archivosJs = () => [...fs.readFileSync(path.join(FUENTE, "pagina.html"), "utf8").matchAll(/^@@(js\/.+)@@$/gm)].map(m => path.join(FUENTE, m[1]));

if (require.main === module) {
  if (process.argv.includes("--comprueba")) {
    if (fs.readFileSync(SALIDA, "utf8") !== construye()) { console.error("panel-iot.html no corresponde a src/. Ejecuta: node construir.js"); process.exit(1); }
    console.log("panel-iot.html corresponde a src/");
  } else if (process.argv.includes("--larga")) {
    const medidor = fs.readFileSync(path.join(__dirname, "pruebas/larga/medidor.html"), "utf8");
    fs.writeFileSync(process.argv[process.argv.indexOf("--larga") + 1], construye().replace("</body>", () => medidor + "</body>"));
  } else {
    fs.writeFileSync(SALIDA, construye());
    console.log(`panel-iot.html creado: ${Math.round(fs.statSync(SALIDA).size / 1024)} KB`);
  }
}
module.exports = {construye, archivosJs};
