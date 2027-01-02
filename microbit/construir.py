#!/usr/bin/env python3
"""Actualiza los proyectos .hex de micro:bit con el código de extension/.

Cada .hex lleva dentro su proyecto de MakeCode. Se saca, se cambia la extensión, se compila con
«mkc» (npm install makecode) y se vuelve a guardar dentro, para que MakeCode lo pueda abrir.

    python3 microbit/construir.py RUTA_DE_MKC [carpeta de trabajo]
"""
import json, lzma, os, struct, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = bytes.fromhex("41140E2FB82FA2BB")
# Los de Bluetooth salen de otro: MakeCode no permite usar a la vez la radio y el Bluetooth.
DE_BLUETOOTH = {"0-proyecto-vacio": "0-proyecto-vacio-bluetooth", "1-sin-modulos": "5-bluetooth"}


def saca(ruta):
    datos = b""
    for linea in open(ruta):
        if linea[7:9] == "0E":
            datos += bytes.fromhex(linea.strip()[9:-2])
    i = datos.index(MARCA)
    largo, texto = struct.unpack("<HI", datos[i + 8:i + 14])
    meta = json.loads(datos[i + 16:i + 16 + largo])
    todo = lzma.decompress(datos[i + 16 + largo:i + 16 + largo + texto], format=lzma.FORMAT_ALONE).decode()
    return json.loads(todo[:meta["headerSize"]]), json.loads(todo[meta["headerSize"]:])


def mete(compilado, cabecera, archivos):
    c, t = json.dumps(cabecera, ensure_ascii=False, separators=(",", ":")), json.dumps(archivos, ensure_ascii=False)
    cuerpo = lzma.compress((c + t).encode(), format=lzma.FORMAT_ALONE)
    # Con tildes, MakeCode cuenta letras y no bytes.
    meta = json.dumps({"compression": "LZMA", "headerSize": len(c), "textSize": len(t), "name": cabecera["name"],
                       "eURL": "https://makecode.microbit.org/", "eVER": cabecera["targetVersions"]["target"], "pxtTarget": "microbit"}, separators=(",", ":")).encode()
    datos = MARCA + struct.pack("<HI", len(meta), len(cuerpo)) + b"\0\0" + meta + cuerpo
    datos += b"\0" * (-len(datos) % 16)
    lineas = []
    for i in range(0, len(datos), 16):
        r = bytes([16, i >> 8 & 255, i & 255, 0x0E]) + datos[i:i + 16]
        lineas.append(":" + (r + bytes([-sum(r) & 255])).hex().upper())
    hex_ = [l for l in compilado.split("\n") if l.strip()]
    assert hex_[-1].strip() == ":00000001FF"
    return "\n".join([l.strip() for l in hex_[:-1]] + lineas + [":00000001FF", ""])


def prepara():
    lee = lambda n: open(os.path.join(AQUI, "extension", n), encoding="utf-8").read()
    for n in sorted(os.listdir(AQUI)):
        nombre, ext = os.path.splitext(n)
        if ext != ".hex" or nombre in DE_BLUETOOTH.values():
            continue
        cabecera, archivos = saca(os.path.join(AQUI, n))
        archivos["panel-iot.ts"] = lee("panel-iot.ts")
        yield cabecera, archivos
        if nombre in DE_BLUETOOTH:
            otra, a, pxt = dict(cabecera, name=DE_BLUETOOTH[nombre]), dict(archivos), json.loads(archivos["pxt.json"])
            pxt["name"] = otra["name"]
            del pxt["dependencies"]["radio"]
            pxt["dependencies"]["bluetooth"] = "*"
            pxt["files"].insert(1, "panel-iot-bluetooth.ts")
            pxt["disablesVariants"] = ["mbdal"]      # en la micro:bit v1 no cabe
            pxt["yotta"] = {"config": {"microbit-dal": {"bluetooth": {"open": 1, "whitelist": 0, "security_level": None}}}}
            a["pxt.json"] = json.dumps(pxt, indent=4, ensure_ascii=False)
            a["panel-iot-bluetooth.ts"] = lee("panel-iot-bluetooth.ts")
            a["main.blocks"] = a["main.blocks"].replace('type="panel_empieza"', 'type="panel_empieza_bluetooth"')
            a["main.ts"] = a["main.ts"].replace("panelIoT.empieza()", "panelIoT.empiezaBluetooth()")
            yield otra, a


def compila(proyecto, mkc, trabajo):
    cabecera, archivos = proyecto
    d = os.path.join(trabajo, cabecera["name"])
    os.makedirs(d, exist_ok=True)
    for n, t in dict(archivos, **{"mkc.json": '{"targetWebsite":"https://makecode.microbit.org/"}'}).items():
        open(os.path.join(d, n), "w", encoding="utf-8").write(t)
    r = subprocess.run([mkc, "build"], cwd=d, capture_output=True, text=True, env=dict(os.environ, NODE_USE_ENV_PROXY="1"))
    salida = os.path.join(d, "built", "binary.hex")
    if r.returncode or not os.path.exists(salida):
        return cabecera["name"] + ": ERROR\n" + r.stdout[-1500:] + r.stderr[-1500:]
    destino = os.path.join(AQUI, cabecera["name"] + ".hex")
    open(destino, "w", newline="\n").write(mete(open(salida).read(), cabecera, archivos))
    assert saca(destino) == (cabecera, archivos)
    return cabecera["name"] + ": bien"


if __name__ == "__main__":
    mkc, trabajo = os.path.abspath(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "/tmp/panel-iot-hex"
    for p in prepara():          # de uno en uno: mkc comparte una caché
        print(compila(p, mkc, trabajo))
