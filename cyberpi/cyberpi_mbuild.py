# Panel IoT escolar 1.2.0 - CyberPi con módulos mBuild. Licencia MIT.
# mBlock: dispositivo CyberPi, pestaña Python, modo "Subir" (Upload).
import event
import cyberpi
import time

# ================= CAMBIA ESTOS DATOS =================
RED = ""                    # nombre de la WiFi de clase (2,4 GHz). Vacío = solo USB
CONTRASENA = ""             # contraseña de esa WiFi
CLAVE = "1234"              # clave del panel (solo para WiFi), hasta 20 letras o números, sin tildes ni ñ
                            # Mejor una distinta por grupo
NOMBRE = ""                 # nombre de esta placa, sin tildes. Por ejemplo: Grupo 3
RED_PROPIA = "CyberPi-01"   # WiFi que crea la placa si mantienes B al encender.
                            # Pon un número distinto en cada placa
CONTRASENA_PROPIA = "12345678"   # contraseña de esa red, de 8 caracteres o más

# Escribe los códigos de lo que has conectado. Quita la primera almohadilla # para usar una línea.
# El número final es el puesto entre los módulos iguales de la cadena.
ELEMENTOS = """
CBOTA1 CBOTB1               # botones A y B
CLUZI1 CSONI1               # luz ambiente y micrófono
CLEDT1                      # los cinco LED a la vez
# CJARR1 CJABA1 CJIZQ1 CJDER1 CJCEN1 # (joystick de la placa)
# CACEX1 CACEY1 CACEZ1    # (acelerómetro)
# CGIRX1 CGIRY1 CGIRZ1    # (giroscopio)
# CCABE1 CALAB1 CGUIN1 CAGIT1        # (inclinaciones, giro y agitación)
# CLEDR1 CLEDR2 CLEDR3 CLEDR4 CLEDR5 # (LED uno a uno)
# CPTEX1                  # (texto en la pantalla)
# CTONO1 CSEFE1 CVOLU1    # (altavoz: tono, sonido y volumen)
CDESL1                      # deslizador
# CJOYX1 CJOYY1           # (joystick mBuild)
# CDISR1 CLUZE1           # (distancia y luz)
# CTSON1 CTEMP1 CHUME1    # (sonda de temperatura; temperatura y humedad del aire)
# CHSUE1 CIMAN1           # (humedad del suelo; imán)
# CGASM1 CGASD1           # (gas MQ2: cantidad y aviso)
# CLLAM1 CLLAD1           # (llama: cantidad y aviso)
# CMTEX1 CMICO1           # (matriz LED 8x16: texto e icono)
# CATON1 CASON1 CAVOL1    # (altavoz mBuild: tono, sonido y volumen)
# CTSEI1 CNSEI1           # (tira de 6 LED: color y cuántos)
# CANIL2 CNANI2           # (anillo de 12 LED en el segundo controlador)
# CMOTO1 CBOMB2           # (motor en el primer controlador y bomba en el segundo)
# CSERV1                  # (servo)
"""

# Para añadir un sensor calculado por ti: PROPIOS = {"CTSON2": lambda: 20 + 1}
PROPIOS = {}

# Si la página calla 15 segundos, se paran los motores, las bombas y los tonos.
# Para que uno siga como está, escribe su código: SIGUEN = ["CMOTO1"]
SIGUEN = []
# ======================================================

KIT = "mBuild"
VERSION = "1.2.0"
SIN_AVISOS = 15000
PARAN = ("MENC", "MOTO", "BOMB", "TONO", "ATON")
estado = {"ip": "", "ultima": 0}
valores = {}                # último valor recibido por cada actuador
usados = []                 # códigos en uso, en el orden de la lista
vistos = {}                 # botones de la placa: ¿pulsados desde la última lectura?
vistos_mira = {}            # lo mismo, para la página que solo mira


# ---------- Funciones de la placa y de los módulos ----------
funciones = {}


def placa(nombre, *datos):
    # Busca, por ejemplo, "slider.get" en cyberpi, mbuild y mbot2, y la llama.
    if nombre not in funciones:
        encontrada = None
        for paquete in ("cyberpi", "mbuild", "mbot2"):
            try:
                cosa = cyberpi if paquete == "cyberpi" else __import__(paquete)
                trozos = nombre.split(".")
                if trozos[0] == paquete:
                    trozos = trozos[1:]
                for t in trozos:
                    cosa = getattr(cosa, t)
                encontrada = cosa
                break
            except Exception:
                pass
        if encontrada is None:
            raise ValueError(nombre)
        funciones[nombre] = encontrada
    return funciones[nombre](*datos)


# Sensores sin número: función y dato.
FIJOS = {
    "BOTA": ("controller.is_press", "a"), "BOTB": ("controller.is_press", "b"),
    "JARR": ("controller.is_press", "up"), "JABA": ("controller.is_press", "down"),
    "JIZQ": ("controller.is_press", "left"), "JDER": ("controller.is_press", "right"),
    "JCEN": ("controller.is_press", "middle"),
    "LUZI": ("get_bri",), "SONI": ("get_loudness", "maximum"),
    "ACEX": ("get_acc", "x"), "ACEY": ("get_acc", "y"), "ACEZ": ("get_acc", "z"),
    "GIRX": ("get_gyro", "x"), "GIRY": ("get_gyro", "y"), "GIRZ": ("get_gyro", "z"),
    "CABE": ("get_pitch",), "ALAB": ("get_roll",), "GUIN": ("get_yaw",),
    "AGIT": ("get_shakeval",), "BATE": ("get_extra_battery",)}
# Sensores mBuild: se llaman con su puesto en la cadena.
MODULOS = {
    "DIST": "ultrasonic2.get", "LINE": "quad_rgb_sensor.get_line_sta", "DESV": "quad_rgb_sensor.get_offset_track",
    "DESL": "slider.get", "DISR": "ranging_sensor.get", "LUZE": "light_sensor.get", "TSON": "temp_sensor.get",
    "TEMP": "humiture.get_temp", "HUME": "humiture.get_humidity", "HSUE": "soil_sensor.get",
    "IMAN": "magnetic_sensor.is_detect", "JOYX": "joystick.get_x", "JOYY": "joystick.get_y",
    "GASM": "mq2.get", "LLAM": "flame_sensor.get", "LLAD": "flame_sensor.is_detect"}
# Color del sensor cuádruple: el número elige L2, L1, R1 o R2.
CANALES = {"COLN": "get_color_sta", "ROJO": "get_red", "VERD": "get_green", "AZUL": "get_blue", "GRIS": "get_gray"}
COLORES = {"blanco": "white", "rojo": "red", "amarillo": "yellow", "verde": "green",
           "cian": "cyan", "azul": "blue", "morado": "purple"}
SENSORES = list(FIJOS) + list(MODULOS) + list(CANALES) + ["GASD", "VENC", "AENC"]
ACTUADORES = {"LEDR": "000000", "LEDT": "000000", "PTEX": "", "TONO": "0", "SEFE": "", "VOLU": "50",
              "MENC": "0", "ULED": "0", "QLED": "blanco", "MOTO": "0", "BOMB": "0", "SERV": "90",
              "ATON": "0", "ASON": "", "AVOL": "50", "MTEX": "", "MICO": "nada",
              "TSEI": "000000", "NSEI": "6", "ANIL": "000000", "NANI": "12"}
DIBUJOS = {                 # 8 filas de 8 puntos, cada fila en hexadecimal
    "corazon": "0066FFFF7E3C1800", "feliz": "3C42A581A599423C", "triste": "3C42A58199A5423C",
    "si": "000103068CD87020", "no": "8142241818244281", "arriba": "183C7EDB18181818",
    "abajo": "18181818DB7E3C18", "izquierda": "103060FFFF603010", "derecha": "080C06FFFF060C08"}


def medir(codigo):
    if codigo in PROPIOS:
        return PROPIOS[codigo]()
    abr, n = codigo[1:5], int(codigo[5])
    if abr in FIJOS:
        return placa(*FIJOS[abr])
    if abr in MODULOS:
        return placa(MODULOS[abr], n)
    if abr in CANALES:
        return placa("quad_rgb_sensor." + CANALES[abr], ("L2", "L1", "R1", "R2")[n - 1], 1)
    if abr == "GASD":
        return placa("mq2.is_detect", "high", n)
    return placa("mbot2.EM_get_speed" if abr == "VENC" else "mbot2.EM_get_angle", "EM" + str(n))


def leer(codigo, memoria):
    # Si un sensor falla, se responde vacío en lugar de parar el programa.
    try:
        v = medir(codigo)
        if memoria.get(codigo):
            v = True
        if codigo in memoria:
            memoria[codigo] = False
        if v is None:
            return ""
        if v is True or v is False:
            v = int(v)
        if isinstance(v, float):
            v = round(v, 2)
        return str(v)
    except Exception:
        return ""


def mirar_botones():
    # Una pulsación corta entre dos lecturas no se pierde: se recuerda hasta la siguiente.
    for codigo in vistos:
        try:
            if medir(codigo):
                vistos[codigo] = vistos_mira[codigo] = True
        except Exception:
            pass


def codificado(v):
    return "".join([chr(b) if b < 128 and (chr(b).isalpha() or chr(b).isdigit()) else "%%%02X" % b for b in v.encode()])


def texto_plano(v):
    # Descodifica el texto de la página y quita las tildes.
    b = bytearray()
    i = 0
    while i < len(v):
        if v[i] == "%":
            b.append(int(v[i + 1:i + 3], 16))
            i += 3
        else:
            b.extend(v[i].encode())
            i += 1
    t = bytes(b).decode()
    for con, sin in zip("áéíóúüñÁÉÍÓÚÜÑ¿¡", "aeiouunAEIOUUN  "):
        t = t.replace(con, sin)
    return t


def entero(v, minimo, maximo):
    return max(minimo, min(maximo, int(float(v))))


def rgb(v):
    if len(v) != 6:
        raise ValueError(v)
    return int(v[0:2], 16), int(v[2:4], 16), int(v[4:6], 16)


def tira(n, color, cuantos, total):
    # Tira de 6 LED o anillo de 12: enciende los primeros y apaga el resto.
    r, g, b = rgb(color)
    if cuantos >= total:
        placa("led_driver.on", r, g, b, "all", n)
        return
    placa("led_driver.off", "all", n)
    for k in range(1, cuantos + 1):
        placa("led_driver.on", r, g, b, k, n)


def motor(abr, n, v):
    if abr == "MENC":
        placa("mbot2.EM_set_speed", v, "EM" + str(n))
    elif KIT == "mBot2":
        placa("mbot2.motor_set", v, "M" + str(n))
    else:
        placa("motor_driver.set", v, n)


def pantalla(v):
    placa("display.clear")
    y = 4
    k = 0
    for linea in texto_plano(v).split("|"):
        while linea and k < 7:          # caben 7 líneas de unas 15 letras
            placa("display.show_label", linea[:15], 16, 4, y, k)
            linea = linea[15:]
            y += 17
            k += 1


def actuar(codigo, v):
    # Devuelve el valor que se guarda. Si el dato no vale, da error y no cambia nada.
    abr, n = codigo[1:5], int(codigo[5])
    if abr == "LEDR" or abr == "LEDT":
        r, g, b = rgb(v)
        placa("led.on", r, g, b, n if abr == "LEDR" else "all")
    elif abr == "PTEX":
        pantalla(v)
    elif abr == "TONO" or abr == "ATON":
        f = entero(v, 0, 5000)
        if abr == "TONO":
            if f:
                placa("audio.play_tone", f)
            else:
                placa("audio.stop")
        elif f:
            placa("speaker.play_tone", f, None, n)
        else:
            placa("speaker.stop", n)
        v = str(f)
    elif abr == "SEFE":
        nombre = texto_plano(v)
        if nombre:
            placa("audio.play", nombre)
        else:
            placa("audio.stop")
    elif abr == "ASON":
        nombre = texto_plano(v)
        if nombre:
            placa("speaker.play_music", nombre, n)
        else:
            placa("speaker.stop", n)
    elif abr == "VOLU" or abr == "AVOL":
        v = str(entero(v, 0, 100))
        if abr == "VOLU":
            placa("audio.set_vol", int(v))
        else:
            placa("speaker.set_vol", int(v), n)
    elif abr == "MENC" or abr == "MOTO" or abr == "BOMB":
        tope = 200 if abr == "MENC" else 100
        v = str(entero(v, 0 if abr == "BOMB" else -tope, tope))
        motor(abr, n, int(v))
    elif abr == "SERV":
        v = str(entero(v, 0, 180))
        if KIT == "mBot2":
            placa("mbot2.servo_set", int(v), "S" + str(n))
        else:
            placa("servo_driver.set", int(v), n)
    elif abr == "ULED":
        v = str(entero(v, 0, 100))
        placa("ultrasonic2.set_bri", int(v), "all", n)
    elif abr == "QLED":
        if v == "negro":
            placa("quad_rgb_sensor.off_led", n)
        else:
            placa("quad_rgb_sensor.set_led", COLORES[v], n)
    elif abr == "MTEX":
        t = texto_plano(v).replace("|", " ")
        placa("led_matrix.clear", n)
        if t:
            placa("led_matrix.print", t, n)
        valores["CMICO" + str(n)] = "nada"
    elif abr == "MICO":
        placa("led_matrix.clear", n)
        filas = DIBUJOS.get(v, "")
        for y in range(len(filas) // 2):
            fila = int(filas[y * 2:y * 2 + 2], 16)
            for x in range(8):
                if fila & (128 >> x):
                    placa("led_matrix.on", x + 4, y, n)
        valores["CMTEX" + str(n)] = ""
    elif abr == "TSEI" or abr == "NSEI":
        if abr == "NSEI":
            v = str(entero(v, 0, 6))
        color = v if abr == "TSEI" else valores.get("CTSEI" + str(n), "FFFFFF")
        tira(n, color, int(v if abr == "NSEI" else valores.get("CNSEI" + str(n), "6")), 6)
    elif abr == "ANIL" or abr == "NANI":
        if abr == "NANI":
            v = str(entero(v, 0, 12))
        color = v if abr == "ANIL" else valores.get("CANIL" + str(n), "FFFFFF")
        tira(n, color, int(v if abr == "NANI" else valores.get("CNANI" + str(n), "12")), 12)
    return v


# ---------- Respuestas a la página ----------
def preparar_lista():
    for linea in ELEMENTOS.split("\n"):
        for codigo in linea.split("#")[0].replace(",", " ").split():
            vale = len(codigo) == 6 and codigo[0] == "C" and codigo[5] in "123456789" and codigo not in usados
            if vale and codigo[1:5] in ACTUADORES:
                valores[codigo] = ACTUADORES[codigo[1:5]]
            elif not (vale and codigo[1:5] in SENSORES):
                cyberpi.console.println("Mal: " + codigo)
                continue
            usados.append(codigo)
            if FIJOS.get(codigo[1:5], ("",))[0] == "controller.is_press" and codigo not in PROPIOS:
                vistos[codigo] = False
    for codigo in PROPIOS:
        if codigo not in usados:
            usados.append(codigo)


def responder(peticion, pedir_clave):
    partes = peticion.split("?", 1)
    orden = partes[0]
    pares = []
    if len(partes) > 1:
        for p in partes[1].split("&"):
            if "=" in p:
                pares.append(p.split("=", 1))
    if orden == "info":     # sin clave: sirve para saber qué placa es cada una
        return "NOMBRE=" + codificado(NOMBRE) + ",VERSION=" + VERSION
    if orden != "inventario" and orden != "datos":
        return "ERROR=ORDEN"
    if pedir_clave and CLAVE and ["clave", CLAVE] not in pares:
        return "ERROR=CLAVE"
    # Quien solo mira (mira=1) no cambia nada, no cuenta para la parada a los 15 segundos
    # y no gasta las pulsaciones cortas del otro equipo.
    mira = ["mira", "1"] in pares
    memoria = vistos_mira if mira else vistos
    if not mira:
        estado["ultima"] = milisegundos()
    if orden == "inventario":
        for codigo in vistos:
            memoria[codigo] = False      # lo anterior a la conexión no cuenta
        return ",".join(usados)
    for codigo, valor in pares:
        if codigo in valores and codigo in usados and not mira:
            try:
                valores[codigo] = actuar(codigo, valor)
            except Exception:
                pass
    return ",".join([c + "=" + (valores[c] if c in valores else leer(c, memoria)) for c in usados])


def panel(peticion):
    # USB: la página pide a la placa que ejecute esta función. Un error se envía como texto, sin salir de aquí.
    try:
        return responder(peticion, False)
    except Exception as e:
        return "ERROR=" + repr(e).replace('"', "'")


def milisegundos():
    try:
        return time.ticks_ms()
    except AttributeError:
        return int(time.time() * 1000)


def callados(desde):
    try:
        return time.ticks_diff(time.ticks_ms(), desde)
    except AttributeError:
        return milisegundos() - desde


def vigilar():
    if callados(estado["ultima"]) < SIN_AVISOS:
        return
    for codigo in usados:
        if codigo[1:5] in PARAN and codigo not in SIGUEN and valores.get(codigo, "0") != "0":
            valores[codigo] = "0"
            try:
                actuar(codigo, "0")
            except Exception:
                pass


# ---------- WiFi ----------
def respuesta_http(texto):
    return ("HTTP/1.1 200 OK\r\n"
            "Content-Type: text/plain; charset=utf-8\r\n"
            "Access-Control-Allow-Origin: *\r\n"
            "Cache-Control: no-store\r\n"
            "Content-Length: %d\r\n"
            "Connection: close\r\n\r\n%s" % (len(texto.encode()), texto))


def esperar(condicion, segundos):
    for n in range(segundos * 5):
        try:
            if condicion():
                return True
        except Exception:
            pass
        time.sleep(0.2)
    return False


def conectar():
    # Se usa la WiFi estándar de MicroPython: con cyberpi.wifi.connect() no llega la dirección IP.
    import network
    w = network.WLAN(network.STA_IF)
    w.active(True)
    try:
        w.disconnect()
        time.sleep(1)
    except Exception:
        pass
    for intento in range(3):
        w.connect(RED, CONTRASENA)
        if esperar(lambda: w.isconnected() and w.ifconfig()[0] != "0.0.0.0", 20):
            estado["ip"] = w.ifconfig()[0]
            return True
        cyberpi.console.println("Reintento " + str(intento + 1))
        try:
            w.disconnect()
        except Exception:
            pass
    return False


def red_propia():
    import network
    w = network.WLAN(network.AP_IF)
    w.active(True)
    w.config(essid=RED_PROPIA, password=CONTRASENA_PROPIA if len(CONTRASENA_PROPIA) >= 8 else "12345678", authmode=3)
    estado["ip"] = w.ifconfig()[0]


def abrir_servidor(puerto):
    try:
        import usocket as socket
    except ImportError:
        import socket
    s = socket.socket()
    try:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    except Exception:
        pass
    s.bind(socket.getaddrinfo("0.0.0.0", puerto)[0][-1])
    s.listen(2)
    s.settimeout(0.03)
    return s


def atender_wifi(s):
    try:
        cliente = s.accept()[0]
    except OSError:
        return              # nadie ha llamado
    try:
        cliente.settimeout(1.5)
        datos = b""
        while b"\r\n\r\n" not in datos and len(datos) < 4096:
            trozo = cliente.recv(256)
            if not trozo:
                break
            datos += trozo
        trozos = datos.split(b"\r\n", 1)[0].decode().split(" ")
        texto = "ERROR=ORDEN"
        if len(trozos) > 1 and trozos[0] == "GET":
            texto = responder(trozos[1][1:], True)
        sale = respuesta_http(texto).encode()
        while sale:
            sale = sale[cliente.send(sale):]
    except Exception:
        pass
    finally:
        cliente.close()


def preparar_red():
    cyberpi.console.println("Pulsa B: red propia")
    propia = esperar(lambda: cyberpi.controller.is_press("b"), 5)
    servidores = []
    if not propia and not RED:
        cyberpi.console.println("Listo: solo USB")
        return servidores
    try:
        cyberpi.console.println("WiFi: " + (RED_PROPIA if propia else RED))
        if propia:
            red_propia()
        elif not conectar():
            cyberpi.console.println("Sin WiFi. Revisa nombre y contraseña")
            return servidores
        for puerto in (80, 8765):
            servidores.append(abrir_servidor(puerto))
        cyberpi.console.println("IP: " + estado["ip"])
        cyberpi.console.println("Listo")
    except Exception as e:
        cyberpi.console.println("Red: " + repr(e))
    return servidores


@event.start
def al_empezar():
    cyberpi.console.clear()
    cyberpi.console.println("Panel IoT")
    preparar_lista()
    cyberpi.panel = panel
    cyberpi.panel_prueba = panel    # nombre que usan las versiones anteriores de la página
    servidores = preparar_red()
    while True:
        vigilar()
        mirar_botones()
        for s in servidores:
            atender_wifi(s)
        if not servidores:
            time.sleep(0.05)
