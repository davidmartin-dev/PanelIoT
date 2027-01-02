/* Crea los PDF de docs/pdf a partir de las guías en Markdown.
   Uso: node docs/fuente/hacer_pdf.js   (necesita Playwright con Chromium, pandoc y Python con pypdf) */
const {chromium} = require("playwright");
const {execFileSync} = require("child_process");
const fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), SALIDA = path.join(RAIZ, "docs/pdf");
const WEB = "https://github.com/davidmartin-dev/PanelIoT", VERSION = /VERSION = "([\d.]+)"/.exec(fs.readFileSync(path.join(RAIZ, "panel-iot.html"), "utf8"))[1];
const DOCS = [
  ["presentacion", "Presentación y primeros pasos", ["README.md"]],
  ["guia-visual", "Guía visual del panel", ["docs/guia-visual.md"]],
  ["guia-placas", "Guía para preparar las placas", ["docs/guia-placas.md"]],
  ["extension-mblock", "Extensión de bloques para mBlock", ["docs/extension-mblock.md"]],
  ["bibliotecas", "Biblioteca de Arduino y extensión de MakeCode", ["arduino/PanelIoT/README.md", "microbit/extension/README.md"]],
  ["codigos", "Códigos y comunicación", ["docs/codigos.md"]],
  ["sesion-de-clase", "Sesión de clase", ["docs/sesion-de-clase.md"]],
  ["situaciones", "Situaciones de aprendizaje", ["docs/situaciones-de-aprendizaje/README.md"], true],
  ["cambios", "Cambios de cada versión", ["CHANGELOG.md"], true]   // true: solo en el manual completo
];
const TITULOS = {"arduino/PanelIoT/README.md": "Biblioteca de Arduino", "microbit/extension/README.md": "Extensión de MakeCode"};
const deQuien = f => DOCS.find(d => d[2].includes(f));

/* Pasa un documento a HTML: un h1 con su título, identificadores únicos y enlaces que funcionan en el PDF. */
function capitulo([id, titulo, archivos], manual) {
  let html = `<h1 id="${id}">${titulo}</h1>`;
  for (const f of archivos) {
    const pre = archivos.length > 1 ? `${id}-${archivos.indexOf(f)}` : id;
    let h = execFileSync("pandoc", ["-f", "gfm", "-t", "html", "--no-highlight", path.join(RAIZ, f)], {encoding: "utf8"});
    h = h.replace(/<h1[^>]*>[\s\S]*?<\/h1>/, archivos.length > 1 ? `<h2 id="cap">${TITULOS[f]}</h2>` : "");
    h = h.replace(/ id="([^"]+)"/g, (_, x) => ` id="${pre}--${x}"`);
    h = h.replace(/<table>\s*<colgroup>[\s\S]*?<\/colgroup>/g, "<table>");
    h = h.replace(/src="([^":]+)"/g, (_, x) => `src="file://${path.resolve(RAIZ, path.dirname(f), x)}"`);
    h = h.replace(/href="([^"]+)"/g, (todo, x) => {
      if (/^[a-z]+:/i.test(x)) return todo;
      if (x[0] === "#") return `href="#${pre}--${decodeURIComponent(x.slice(1))}"`;
      const [ruta, parte] = x.split("#"), r = path.relative(RAIZ, path.resolve(RAIZ, path.dirname(f), ruta)), d = deQuien(r);
      if (!fs.existsSync(path.join(RAIZ, r)) && !r.startsWith("docs/pdf/")) throw new Error(`Enlace roto en ${f}: ${x}`);
      if (d && manual) return `href="#${d[0]}${parte && d[2].length === 1 ? "--" + decodeURIComponent(parte) : ""}"`;
      if (d && !d[3] && d[0] !== id) return `href="${WEB}/blob/main/docs/pdf/PanelIoT-${d[0]}.pdf"`;
      return `href="${WEB}/${fs.existsSync(path.join(RAIZ, r)) && fs.statSync(path.join(RAIZ, r)).isDirectory() ? "tree" : "blob"}/main/${r}"`;
    });
    html += h;
  }
  return `<section class="cap">${html}</section>`;
}
const CSS = `
@page{size:A4;margin:18mm 17mm 20mm}
*{box-sizing:border-box}
body{margin:0;font:10.5pt/1.5 "Liberation Sans",Arial,sans-serif;color:#17313a}
a{color:#0b6b74}
h1{font-size:21pt;line-height:1.2;margin:0 0 10pt;color:#0b6b74}
h2{font-size:15pt;line-height:1.25;margin:18pt 0 6pt;color:#0b6b74;break-after:avoid}
h3{font-size:11.5pt;margin:13pt 0 4pt;break-after:avoid}
p,ul,ol{margin:0 0 7pt;orphans:3;widows:3}
li{margin-bottom:2.5pt}
ul:has(input){list-style:none;padding-left:0}
.portada,.cap:not(:last-child){break-after:page}
.manual .cap h1{border-bottom:2px solid #0b6b74;padding-bottom:6pt}
table{width:100%;border-collapse:collapse;margin:5pt 0 11pt;font-size:9.3pt;line-height:1.38}
th{background:#0b6b74;color:#fff;text-align:left}
th,td{border:1px solid #b9cacd;padding:4pt 6pt;vertical-align:top}
tbody tr:nth-child(even){background:#f1f7f7}
tr,img{break-inside:avoid}
thead{display:table-header-group}
td:empty{height:24pt}
code{font:.92em "Liberation Mono",monospace;background:#eaf2f3;padding:0 2pt;border-radius:2pt}
pre{background:#eaf2f3;padding:8pt 10pt;border-radius:4pt;white-space:pre-wrap;break-inside:avoid}
pre code{padding:0}
img{max-width:100%;border:1px solid #c5d3d5;border-radius:4pt;vertical-align:top}
p:has(img){break-inside:avoid;margin:7pt 0 9pt}
p[align=center],p:has(>img:only-child){text-align:center}
p>img:only-child{max-width:88%}
img[src$="/panel.png"]{max-width:54%!important}
table:not(:has(tr:nth-child(12))){break-inside:avoid}
img[width="200"]{width:158px}
img[width="290"],img[width="300"]{width:225px}
img[width="330"]{width:285px}
img[width="230"]{width:180px}
img[width="380"],img[width="400"]{width:335px}
img[width="480"]{width:400px}
p:has(img[width="380"]+img[width="230"])>img:first-child{width:315px}
img[width="420"],img[width="430"],img[width="440"]{width:375px}
[id$="--hoja-de-comprobación"]{break-before:page}
td a{white-space:nowrap}
p:has(+p>img:first-child),p:has(+figure){break-after:avoid}
.portada{display:flex;flex-direction:column;height:250mm}
.portada .marca{display:flex;align-items:center;gap:10pt;background:#17313a;color:#fff;padding:13pt 16pt;border-radius:7pt;font-size:15pt;font-weight:700}
.portada .titulo{font-size:29pt;line-height:1.15;font-weight:800;color:#0b6b74;margin:32pt 0 6pt}
.portada .sub{font-size:11.5pt;color:#50666e;margin:0 0 20pt}
.indice{list-style:none;padding:0;margin:0;font-size:10pt}
.indice li{display:flex;align-items:baseline;gap:5pt;margin:0 0 3pt}
.indice .n1{font-weight:700;margin-top:6pt}
.indice .n2{padding-left:13pt}
.solo .indice .n2{padding-left:0}
.indice a{color:inherit;text-decoration:none}
.indice i{flex:1;border-bottom:1px dotted #9fb3b7}
.manual .indice{columns:2;column-gap:22pt;font-size:9.2pt}
.manual .indice li{break-inside:avoid}
.manual .portada .titulo{margin-top:18pt}
.creditos{margin-top:auto;padding-top:14pt;font-size:9pt;color:#50666e}
`;
const LOGO = /<header>[\s\S]*?(<svg[\s\S]*?<\/svg>)/.exec(fs.readFileSync(path.join(RAIZ, "panel-iot.html"), "utf8"))[1];
/* Página en la que empieza cada título, sacada de los marcadores del PDF. */
const LEE = `import sys,json
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject
w=PdfWriter(clone_from=sys.argv[1])
# Chromium repite el texto de los títulos que empiezan página: se deja una sola vez.
def g(x):
    while x is not None:
        x=x.get_object();t=str(x.get("/Title",""));m=len(t)//2
        if t and t[:m]==t[m:]: x[NameObject("/Title")]=TextStringObject(t[:m])
        if "/First" in x: g(x["/First"])
        x=x.get("/Next")
g(w._root_object["/Outlines"]);w.write(sys.argv[1])
r=PdfReader(sys.argv[1]);o=[]
def f(l):
    for x in l:
        if isinstance(x,list): f(x)
        else: o.append([x.title,r.get_destination_page_number(x)+1])
f(r.outline);print(json.dumps(o))`;

(async () => {
  fs.mkdirSync(SALIDA, {recursive: true});
  const nav = await chromium.launch();
  const crea = async (nombre, titulo, docs, manual) => {
    const cuerpo = docs.map(d => capitulo(d, manual)).join("\n");
    const limpio = x => x.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
    const indice = [...cuerpo.matchAll(/<h([12]) id="([^"]+)">([\s\S]*?)<\/h\1>/g)].filter(m => manual || m[1] === "2").map(m => ({n: m[1], id: m[2], t: limpio(m[3])}));
    const destino = path.join(SALIDA, `PanelIoT-${nombre}.pdf`), tmp = path.join(SALIDA, `.${nombre}.html`);
    const p = await nav.newPage();
    const pinta = async paginas => {
      fs.writeFileSync(tmp, `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>PanelIoT · ${titulo}</title><style>${CSS}</style></head><body class="${manual ? "manual" : "solo"}">
<div class="portada"><div class="marca">${LOGO}<span>PanelIoT</span></div><p class="titulo">${titulo}</p><p class="sub">Internet de las cosas en clase con Arduino UNO R4 WiFi, CyberPi y micro:bit v2</p>
<ul class="indice">${indice.map((x, i) => `<li class="n${x.n}"><a href="#${x.id}">${x.t}</a><i></i><span>${paginas ? paginas[i] : "00"}</span></li>`).join("")}</ul>
<p class="creditos">Para la versión ${VERSION} de PanelIoT.<br>Autor: David Martín Pascual. Licencia MIT.<br><a href="${WEB}">github.com/davidmartin-dev/PanelIoT</a></p></div>${cuerpo}</body></html>`);
      await p.goto("file://" + tmp, {waitUntil: "load"});
      const pie = `<div style="width:100%;padding:0 17mm;display:flex;justify-content:space-between;font:7.5px Liberation Sans,Arial,sans-serif;color:#50666e"><span>PanelIoT ${VERSION} · ${titulo} · David Martín Pascual · Licencia MIT</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`;
      await p.pdf({path: destino, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: pie});
      return JSON.parse(execFileSync("python3", ["-c", LEE, destino], {encoding: "utf8"}));
    };
    const donde = marcas => { let i = 0; return indice.map(x => { while (i < marcas.length && limpio(marcas[i][0]) !== x.t) i++; if (i === marcas.length) throw new Error("Sin página: " + x.t); return marcas[i++][1]; }); };
    const uno = donde(await pinta(null)), dos = donde(await pinta(uno));
    if (uno.join() !== dos.join()) throw new Error("El índice ha movido las páginas de " + nombre);
    await p.close(); fs.unlinkSync(tmp);
    console.log(path.basename(destino), Math.round(fs.statSync(destino).size / 1024) + " KB");
  };
  await Promise.all([...DOCS.filter(d => !d[3]).map(d => crea(d[0], d[1], [d], false)), crea("manual-completo", "Manual completo", DOCS, true)]);
  await nav.close();
})().catch(e => { console.error(e); process.exit(1); });
