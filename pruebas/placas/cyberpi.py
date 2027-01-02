# Ejecuta el programa de CyberPi con una placa de mentira. Lee las mismas órdenes que arduino.cpp.
import sys, types, time
reloj, pulsado, hecho = [0], {}, []
def anota(nombre):
    return lambda *d: hecho.append(nombre + ":" + ",".join(map(str, d)))
cyberpi, mbot2, event = types.ModuleType("cyberpi"), types.ModuleType("mbot2"), types.ModuleType("event")
cyberpi.controller = types.SimpleNamespace(is_press=lambda b: pulsado.get(b, False))
cyberpi.console = types.SimpleNamespace(println=lambda t: None, clear=lambda: None)
cyberpi.audio = types.SimpleNamespace(play_tone=anota("tono"), stop=anota("calla"))
cyberpi.led = types.SimpleNamespace(on=anota("led"))
mbot2.motor_set = anota("motor")
event.start = lambda f: f
sys.modules.update(cyberpi=cyberpi, mbot2=mbot2, event=event)
time.ticks_ms, time.ticks_diff = (lambda: reloj[0]), (lambda a, b: a - b)
texto = open(sys.argv[1], encoding="utf-8").read()
bloques = "iot_empezar" in texto        # el programa que escribe la extensión de mBlock ya lleva sus datos
P = "iot_" if bloques else ""
if not bloques:
    ini = texto.index('ELEMENTOS = """')
    texto = texto[:ini] + 'ELEMENTOS = """CBOTA1 CLEDT1 CTONO1 CMOTO1 CMOTO2' + texto[texto.index('"""', ini + 15):]
    for a, b in (('NOMBRE = ""', 'NOMBRE = "Año 3"'), ("SIGUEN = []", 'SIGUEN = ["CMOTO2"]')):
        assert texto.count(a) == 1, a
        texto = texto.replace(a, b)
g = {"__name__": "programa"}
exec(compile(texto.replace('KIT = "mBuild"', 'KIT = "mBot2"'), sys.argv[1], "exec"), g)
if not bloques:
    g["preparar_lista"]()
def vuelta():
    g[P + "vigilar"](); g[P + "mirar_botones"]()
for linea in sys.stdin:
    que, resto = linea.strip().split(" ", 1)
    if que == "espera":
        for n in range(int(resto) // 100): reloj[0] += 100; vuelta()
    elif que == "boton": pulsado["a"] = resto == "1"; vuelta()
    elif que == "clave": print(g[P + "responder"](resto, True))
    elif que == "hecho": print(" ".join(hecho)); del hecho[:]
    else: print(g[P + "panel"](resto))
