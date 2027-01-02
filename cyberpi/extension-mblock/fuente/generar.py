#!/usr/bin/env python3
# Genera PanelIoT.mext a partir del programa cyberpi_mbot2.py.
# Uso: python3 generar.py cyberpi_mbot2.py carpeta_de_salida
import ast, csv, io, json, sys, zipfile
from pathlib import Path

ID, VERSION = "panel_iot_escolar", "0.2.0"
AQUI = Path(__file__).resolve().parent
ORIGEN, SALIDA = Path(sys.argv[1]), Path(sys.argv[2])
IDIOMAS = "zh de es fr id ja ja-jph ko pl uk zh-hant nl it hr ru pt fi tr tk en".split()
P = "iot_"

# ---------- Elementos de los menús: constante, códigos, español, inglés ----------
PLACA = [
    ("BOTON_A", "BOTA", "botón A", "button A"),
    ("BOTON_B", "BOTB", "botón B", "button B"),
    ("JOYSTICK", "JARR JABA JIZQ JDER JCEN", "joystick (5 posiciones)", "joystick (5 positions)"),
    ("LUZ", "LUZI", "luz ambiente", "ambient light"),
    ("SONIDO", "SONI", "micrófono (volumen)", "microphone (loudness)"),
    ("ACELEROMETRO", "ACEX ACEY ACEZ", "acelerómetro (X, Y, Z)", "accelerometer (X, Y, Z)"),
    ("GIROSCOPIO", "GIRX GIRY GIRZ", "giroscopio (X, Y, Z)", "gyroscope (X, Y, Z)"),
    ("INCLINACION", "CABE ALAB", "inclinación (cabeceo y alabeo)", "tilt (pitch and roll)"),
    ("GIRO", "GUIN", "giro (guiñada)", "rotation (yaw)"),
    ("AGITACION", "AGIT", "agitación", "shaking strength"),
    ("LEDS", "LEDT", "los 5 LED a la vez", "all 5 LEDs together"),
    ("LED_1_A_5", "LEDR1 LEDR2 LEDR3 LEDR4 LEDR5", "los 5 LED uno a uno", "the 5 LEDs one by one"),
    ("PANTALLA", "PTEX", "texto en la pantalla", "text on the screen"),
    ("TONO", "TONO", "altavoz: tono", "speaker: tone"),
    ("GRABADO", "SEFE", "altavoz: sonido grabado", "speaker: recorded sound"),
    ("VOLUMEN", "VOLU", "altavoz: volumen", "speaker: volume"),
]
MBOT2 = [
    ("DISTANCIA", "DIST", "sensor ultrasónico", "ultrasonic sensor"),
    ("LUCES_ULTRA", "ULED", "luces del ultrasónico", "ultrasonic sensor lights"),
    ("LINEA", "LINE DESV", "siguelíneas (línea y desviación)", "line follower (line and offset)"),
    ("COLOR", "COLN", "color del siguelíneas (1 a 4)", "line follower colour (1 to 4)"),
    ("ROJO_VERDE_AZUL", "ROJO VERD AZUL", "rojo, verde y azul (1 a 4)", "red, green and blue (1 to 4)"),
    ("GRIS", "GRIS", "nivel de gris (1 a 4)", "grey level (1 to 4)"),
    ("LUZ_LINEA", "QLED", "luz del siguelíneas", "line follower light"),
    ("RUEDA", "MENC", "motor de rueda EM (1 y 2)", "wheel motor EM (1 and 2)"),
    ("VELOCIDAD", "VENC", "velocidad de rueda (1 y 2)", "wheel speed (1 and 2)"),
    ("ANGULO", "AENC", "ángulo de rueda (1 y 2)", "wheel angle (1 and 2)"),
    ("SERVO", "SERV", "servo S (1 a 4)", "servo S (1 to 4)"),
    ("MOTOR", "MOTO", "motor CC M (1 y 2)", "DC motor M (1 and 2)"),
    ("BOMBA", "BOMB", "bomba de agua M (1 y 2)", "water pump M (1 and 2)"),
    ("BATERIA", "BATE", "batería del mBot2", "mBot2 battery"),
]
MBUILD = [
    ("DESLIZADOR", "DESL", "deslizador", "slider"),
    ("PALANCA", "JOYX JOYY", "joystick (X, Y)", "joystick (X, Y)"),
    ("DISTANCIA_LASER", "DISR", "sensor de distancia", "ranging sensor"),
    ("LUZ_EXTERNA", "LUZE", "sensor de luz", "light sensor"),
    ("SONDA", "TSON", "sonda de temperatura", "temperature probe"),
    ("AIRE", "TEMP HUME", "temperatura y humedad del aire", "air temperature and humidity"),
    ("SUELO", "HSUE", "humedad del suelo", "soil moisture"),
    ("IMAN", "IMAN", "sensor magnético", "magnetic sensor"),
    ("GAS", "GASM GASD", "gas MQ2 (cantidad y aviso)", "MQ2 gas (amount and alert)"),
    ("LLAMA", "LLAM LLAD", "llama (cantidad y aviso)", "flame (amount and alert)"),
    ("MATRIZ", "MTEX MICO", "matriz LED (texto e icono)", "LED matrix (text and icon)"),
    ("ALTAVOZ", "ATON ASON AVOL", "altavoz (tono, sonido y volumen)", "speaker (tone, sound and volume)"),
    ("TIRA_6", "TSEI NSEI", "tira de 6 LED", "6-LED strip"),
    ("ANILLO_12", "ANIL NANI", "anillo de 12 LED", "12-LED ring"),
    ("MOTOR_CC", "MOTO", "motor CC", "DC motor"),
    ("BOMBA_AGUA", "BOMB", "bomba de agua", "water pump"),
    ("SERVO_B", "SERV", "servo", "servo"),
]
# Lo que se para solo si la página calla 15 segundos.
SE_PARA = [
    ("RUEDA", "MENC", "motor de rueda EM", "wheel motor EM"),
    ("MOTOR", "MOTO", "motor CC", "DC motor"),
    ("BOMBA", "BOMB", "bomba de agua", "water pump"),
    ("TONO", "TONO", "tono de la placa", "board tone"),
    ("ALTAVOZ_TONO", "ATON", "tono del altavoz mBuild", "mBuild speaker tone"),
]

# ---------- Biblioteca de Python ----------
EXTRA = '''
def elegido(e):
    e = str(e)
    return getattr(IOT, e[4:]) if e[:4] == "IOT." else e


def anotar(e, n):
    for abr in elegido(e).split():
        codigo = "C" + abr + (str(n) if len(abr) == 4 else "")
        tope = TOPES.get(abr, 9) if KIT == "mBot2" else 9
        if codigo[1:5] not in ACTUADORES and codigo[1:5] not in SENSORES or not 0 < int(codigo[5:]) <= tope:
            avisos.append(codigo)
        elif codigo not in usados:
            if codigo[1:5] in ACTUADORES:
                valores[codigo] = ACTUADORES[codigo[1:5]]
            usados.append(codigo)
            if FIJOS.get(codigo[1:5], ("",))[0] == "controller.is_press":
                vistos[codigo] = False


def de_placa(e):
    anotar(e, 1)


def de_mbot2(e, n):
    global KIT
    KIT = "mBot2"
    anotar(e, 1 if elegido(e) == "BATE" else int(float(n)))


def de_mbuild(e, n):
    global KIT
    KIT = "mBuild"
    anotar(e, int(float(n)))


def clave(c):
    global CLAVE
    CLAVE = str(c).strip()


def llamar(n):
    global NOMBRE
    NOMBRE = str(n).strip()


def no_parar(e, n):
    SIGUEN.append("C" + elegido(e) + str(int(float(n))))


def wifi(r, c):
    global RED, CONTRASENA, PROPIA
    RED, CONTRASENA, PROPIA = str(r), str(c), False


def crear_wifi(r, c):
    global RED, CONTRASENA, PROPIA
    RED, CONTRASENA, PROPIA = str(r), str(c), True


def preparar_red():
    servidores = []
    if not RED:
        cyberpi.console.println("Listo: solo USB")
        return servidores
    try:
        cyberpi.console.println("WiFi: " + RED)
        if PROPIA:
            if len(CONTRASENA) < 8:
                cyberpi.console.println("La clave WiFi necesita 8 letras")
                return servidores
            red_propia()
        elif not conectar():
            cyberpi.console.println("Sin WiFi. Revisa nombre y clave")
            return servidores
        for puerto in (80, 8765):
            servidores.append(abrir_servidor(puerto))
        cyberpi.console.println("IP: " + estado["ip"])
        cyberpi.console.println("Listo")
    except Exception as e:
        cyberpi.console.println("Red: " + repr(e))
    return servidores


def empezar():
    cyberpi.console.clear()
    cyberpi.console.println("Panel IoT")
    for codigo in avisos:
        cyberpi.console.println("Mal: " + codigo)
    cyberpi.panel = panel
    cyberpi.panel_prueba = panel
    servidores = preparar_red()
    while True:
        vigilar()
        mirar_botones()
        for s in servidores:
            atender_wifi(s)
        if not servidores:
            time.sleep(0.05)
'''


def biblioteca():
    texto = ORIGEN.read_text(encoding="utf-8")
    viejo = 'w.config(essid=RED_PROPIA, password=CONTRASENA_PROPIA if len(CONTRASENA_PROPIA) >= 8 else "12345678", authmode=3)'
    assert texto.count(viejo) == 1, "ha cambiado red_propia()"
    arbol = ast.parse(texto.replace(viejo, "w.config(essid=RED, password=CONTRASENA, authmode=3)"))
    quitar = {"RED", "CONTRASENA", "CLAVE", "NOMBRE", "RED_PROPIA", "CONTRASENA_PROPIA", "ELEMENTOS", "KIT",
              "preparar_lista", "preparar_red", "al_empezar"}
    cuerpo = []
    for n in arbol.body:
        nombre = n.name if isinstance(n, ast.FunctionDef) else n.targets[0].id if isinstance(n, ast.Assign) else ""
        if nombre in quitar:
            quitar.discard(nombre)
        elif not isinstance(n, ast.Import):
            cuerpo.append(n)
    assert not quitar, quitar
    cabeza = ("import cyberpi, time\n"
              'RED = CONTRASENA = ""\nPROPIA = False\nCLAVE = NOMBRE = ""\nKIT = "mBot2"\navisos = []\n'
              "TOPES = {'MENC': 2, 'VENC': 2, 'AENC': 2, 'MOTO': 2, 'BOMB': 2, 'SERV': 4,"
              " 'COLN': 4, 'ROJO': 4, 'VERD': 4, 'AZUL': 4, 'GRIS': 4}\nclass IOT:\n")
    constantes = {}
    for x in PLACA + MBOT2 + MBUILD + SE_PARA:
        assert constantes.setdefault(x[0], x[1]) == x[1], x
    cabeza += "".join('    %s = "%s"\n' % x for x in constantes.items())
    nuevo = ast.parse(cabeza).body + cuerpo + ast.parse(EXTRA).body
    propios = set()
    for n in nuevo:
        if isinstance(n, ast.FunctionDef):
            propios.add(n.name)
        elif isinstance(n, ast.Assign):
            propios |= {t.id for t in n.targets}

    class Cambia(ast.NodeTransformer):
        # Prefijo iot_ para no chocar con las variables del alumno, y nada que
        # el generador de mBlock pueda confundir: llaves, almohadillas, barras, tildes.
        def visit_Name(self, n):
            if n.id in propios:
                n.id = P + n.id
            return n

        def visit_arg(self, n):
            if n.arg in propios:
                n.arg = P + n.arg
            return n

        def visit_FunctionDef(self, n):
            self.generic_visit(n)
            if n.name in propios:
                n.name = P + n.name
            return n

        def visit_Global(self, n):
            n.names = [P + x if x in propios else x for x in n.names]
            return n

        def visit_Dict(self, n):
            self.generic_visit(n)
            pares = [ast.Tuple([k, v], ast.Load()) for k, v in zip(n.keys, n.values)]
            return ast.Call(ast.Name("dict", ast.Load()), [ast.Tuple(pares, ast.Load())] if pares else [], [])

        def visit_Constant(self, n):
            v = n.value
            if isinstance(v, bytes) and any(b < 32 or b > 126 for b in v):
                return ast.parse("bytes(%r)" % (tuple(v),)).body[0].value
            if isinstance(v, str) and "\r\n" in v and "|" not in v:     # la respuesta HTTP
                return ast.parse("%r.replace('|', chr(13) + chr(10))" % v.replace("\r\n", "|")).body[0].value
            if isinstance(v, str) and any(ord(c) < 32 or ord(c) > 126 or c in "{}#$\\`" for c in v):
                return ast.parse("''.join([chr(c) for c in %r])" % (tuple(map(ord, v)),)).body[0].value
            return n

    modulo = ast.fix_missing_locations(Cambia().visit(ast.Module(nuevo, [])))
    lib = "\n".join(l for l in ast.unparse(modulo).split("\n") if l.strip()) + "\n"
    malos = [c for c in lib if c in "{}#$\\`" or (c != "\n" and not 32 <= ord(c) < 127)]
    assert not malos, malos[:5]
    ast.parse(lib)
    return lib


# ---------- Bloques ----------
NUM = lambda n: [(str(k), str(k), str(k)) for k in range(1, n + 1)]
MENU = lambda lista: [("IOT." + x[0], x[2], x[3]) for x in lista]
LIB = biblioteca()
BLOQUES = [
    ("placa", "añadir de la placa [ELEMENTO]", "add from the board [ELEMENTO]",
     [("ELEMENTO", "menu", MENU(PLACA))], "iot_de_placa({ELEMENTO})"),
    ("mbot2", "añadir de mBot2 [ELEMENTO] conector [NUMERO]", "add from mBot2 [ELEMENTO] port [NUMERO]",
     [("ELEMENTO", "menu", MENU(MBOT2)), ("NUMERO", "menu", NUM(4))], "iot_de_mbot2({ELEMENTO}, {NUMERO})"),
    ("mbuild", "añadir de mBuild [ELEMENTO] número [NUMERO]", "add from mBuild [ELEMENTO] number [NUMERO]",
     [("ELEMENTO", "menu", MENU(MBUILD)), ("NUMERO", "menu", NUM(8))], "iot_de_mbuild({ELEMENTO}, {NUMERO})"),
    ("clave", "clave del panel [CLAVE]", "panel password [CLAVE]",
     [("CLAVE", "string", "1234")], "iot_clave({CLAVE})"),
    ("nombre", "llamar a esta placa [NOMBRE]", "name this board [NOMBRE]",
     [("NOMBRE", "string", "Grupo 1")], "iot_llamar({NOMBRE})"),
    ("no_parar", "no parar [ELEMENTO] número [NUMERO] si se corta la conexión", "do not stop [ELEMENTO] number [NUMERO] if the connection is lost",
     [("ELEMENTO", "menu", MENU(SE_PARA)), ("NUMERO", "menu", NUM(8))], "iot_no_parar({ELEMENTO}, {NUMERO})"),
    ("wifi", "usar la WiFi [RED] contraseña [CONTRASENA]", "use WiFi [RED] password [CONTRASENA]",
     [("RED", "string", ""), ("CONTRASENA", "string", "")], "iot_wifi({RED}, {CONTRASENA})"),
    ("propia", "crear la WiFi [RED] contraseña [CONTRASENA]", "create WiFi [RED] password [CONTRASENA]",
     [("RED", "string", "CyberPi-01"), ("CONTRASENA", "string", "12345678")], "iot_crear_wifi({RED}, {CONTRASENA})"),
    ("empezar", "empezar el panel (último bloque)", "start the panel (last block)", [], "iot_empezar()"),
]
DESC = {"es": "Conecta la CyberPi con la página Panel IoT escolar por USB o WiFi, sin internet. Elige con bloques los sensores y actuadores que quieres ver y manejar.",
        "en": "Connect the CyberPi to the School IoT Panel web page over USB or WiFi, without internet. Choose with blocks which sensors and actuators to see and control."}
NOMBRE, COLOR = "Panel IoT", ["#0F766E", "#0B5F59", "#084C47"]
PLATAFORMA, DESTINOS = ["mblockpc", "mblockweb"], ["cyberpi", "mbotneo"]


def textos(idioma):
    i = 0 if idioma == "es" else 1
    t = {ID: NOMBRE, "extensionName": NOMBRE, "extensionDescription": DESC["es" if i == 0 else "en"], "panel": NOMBRE}
    for op, es, en, args, _ in BLOQUES:
        t[op] = (es, en)[i]
        for nombre, tipo, dato in args:
            if tipo == "menu":
                for k, x in enumerate(dato):
                    t["%s_%s_%d" % (op.upper(), nombre, k)] = x[1 + i]
    return t


T = {i: textos(i) for i in IDIOMAS}
bloques, guardados, menus = [], [], {}
for k, (op, es, en, args, code) in enumerate(BLOQUES):
    lib = LIB if op == "empezar" else ""
    arg, bak, nombre = {}, [], en
    for a, tipo, dato in args:
        if tipo == "menu":
            m = "%s_%s" % (op.upper(), a)
            menus[m] = [{"text": "%s_%d" % (m, j), "value": x[0]} for j, x in enumerate(dato)]
            arg[a] = {"type": "fieldMenu", "defaultValue": dato[0][0], "menu": m}
            bak.append({"type": "fieldMenu", "name": a, "val": dato[0][0], "menus": [{"text": x[2], "value": x[0]} for x in dato]})
            nombre = nombre.replace("[%s]" % a, "@[Dropdown](fieldMenu)")
        else:
            arg[a] = {"type": "string", "defaultValue": dato}
            bak.append({"type": "string", "name": a, "val": dato, "checkNumber": False})
            nombre = nombre.replace("[%s]" % a, "@[String](string)")
    py = {"code": code}
    if lib:
        py["sections"] = {"import": ["cyberpi"], "lib": lib}
    comun = {"opcode": op, "blockType": "command", "checkboxInFlyout": False, "gap": 12, "platform": PLATAFORMA, "hidden": False}
    bloques.append({**comun, "arguments": arg, "branchCount": 0, "codes": {"python": py}})
    b = {"eid": "99000201", "cid": "99000202", "name": nombre, **comun, "disableOnline": False, "disableOffline": False,
         "generatorCode": False, "blockState": "incomplete", "id": str(99000210 + k), "sort": k,
         "handler": {"onRun": "(args, app, device, block) => {\n  // solo modo Subir\n}"},
         "codes": {"python": {"import": ["cyberpi"] if lib else "", "lib": lib, "code": code, "loop": ""}},
         "create_time": 1766700000, "modify_time": 1766700000, "uid": 0}
    if bak:
        b["args"] = bak
    guardados.append(b)

INFO = {"id": ID, "targets": [{"name": d, "options": {"upload": {}}} for d in DESTINOS], "codeTypes": ["python"],
        "version": VERSION, "platform": PLATAFORMA,
        "categories": [{"name": "panel", "colors": COLOR, "menuIconURI": "", "blockIcon": None, "blocks": bloques, "menus": menus}],
        "generators": [], "translationMap": T, "snippets": [], "generatorStartBlocks": [], "feature": [],
        "mustLoginBlocks": [], "disabledOffline": [], "disabledOnline": []}
MANIFIESTO = {"id": ID, "iconURL": ID + "/imgs/icono.png", "coverURL": ID + "/imgs/portada.jpg",
              "name": {i: NOMBRE for i in IDIOMAS}, "description": {i: T[i]["extensionDescription"] for i in IDIOMAS},
              "targets": DESTINOS, "main": ID + "/index.js", "codeTypes": ["python"], "device": False, "sortId": 999,
              "version": VERSION, "extApiVersion": [], "platform": PLATAFORMA, "homepage": "https://github.com/davidmartin-dev/PanelIoT", "feature": []}
plantilla = json.loads((AQUI / "generador.json").read_text(encoding="utf-8"))
# La web de Makeblock estropea el paquete si la portada está vacía: se pone la suya por defecto.
EXT = {"device": False, "identify": ID, "version": VERSION, "name": NOMBRE, "description": DESC["en"], "homepage": "https://github.com/davidmartin-dev/PanelIoT",
       "cover": {"name": "ext-cover.png", "url": "https://mblock-extend.oss-cn-shenzhen.aliyuncs.com/prod/default--cover.png"}, "platform": PLATAFORMA, "targets": DESTINOS, "id": "99000201", "sort": 999,
       "codeTypes": ["python"], "generator": plantilla}
CATEGORIA = [{"eid": "99000201", "identify": "panel", "name": NOMBRE, "menuIconURI": "", "blockIcon": "",
              "colors": COLOR[0], "id": "99000202", "sort": 999, "create_time": 1766700000, "modify_time": 1766700000, "uid": 0}]

J = lambda x: json.dumps(x, ensure_ascii=False, indent=1)
partes = [("index.js", (AQUI / "index.plantilla.js").read_text(encoding="utf-8").replace("__INFO__", J(INFO))),
          ("manifest.json", J(MANIFIESTO)), ("data.bak/", ""), ("data.bak/ext.json", J(EXT)),
          ("data.bak/categroy.json", J(CATEGORIA)), ("data.bak/block.json", J(guardados)),
          ("data.bak/translate.json", "[]"), ("data.bak/facepanel.json", "[]"), ("imgs/", ""),
          ("imgs/icono.png", (AQUI / "icono.png").read_bytes()), ("imgs/portada.jpg", (AQUI / "portada.jpg").read_bytes()),
          ("i18n/", "")] + [("i18n/%s.json" % i, J(T[i])) for i in IDIOMAS]
SALIDA.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(SALIDA / "PanelIoT.mext", "w", zipfile.ZIP_STORED) as z:
    for n, d in partes:
        z.writestr(zipfile.ZipInfo(n, (2026, 12, 29, 12, 0, 0)), d)
with open(SALIDA / "traducciones.csv", "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["clave", "inglés", "español"])
    w.writerows([c, T["en"][c], T["es"][c]] for c in T["en"])
(SALIDA / "biblioteca.py").write_text(LIB, encoding="utf-8")
print("biblioteca:", len(LIB), "letras; bloques:", len(BLOQUES))
