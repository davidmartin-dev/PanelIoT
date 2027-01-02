/**
 * Panel IoT escolar: extensión de MakeCode para micro:bit v2. Licencia MIT.
 * Cada bloque «añadir» declara un módulo. La página los descubre por el cable USB.
 */
//% color="#0b6b74" icon="\uf1eb" block="Panel IoT" weight=95
//% groups='["Empezar", "En la placa", "Sensores", "Actuadores", "Placa de expansión", "A tu manera"]'
namespace panelIoT {
    export enum Integrado {
        //% block="botón A"
        BotonA,
        //% block="botón B"
        BotonB,
        //% block="logotipo táctil"
        Logo,
        //% block="luz ambiente"
        Luz,
        //% block="volumen del micrófono"
        Sonido,
        //% block="temperatura del procesador"
        Temperatura,
        //% block="aceleración X"
        AceleracionX,
        //% block="aceleración Y"
        AceleracionY,
        //% block="aceleración Z"
        AceleracionZ,
        //% block="inclinación adelante/atrás"
        Cabeceo,
        //% block="inclinación lateral"
        Alabeo,
        //% block="brújula"
        Brujula,
        //% block="campo magnético X"
        MagneticoX,
        //% block="campo magnético Y"
        MagneticoY,
        //% block="campo magnético Z"
        MagneticoZ
    }
    export enum SensorDigital {
        //% block="interruptor de barrera"
        Barrera,
        //% block="sensor táctil"
        Tactil,
        //% block="sensor Hall"
        Hall,
        //% block="siguelíneas"
        Siguelineas,
        //% block="distancia IR"
        Obstaculo,
        //% block="PIR (movimiento)"
        Movimiento,
        //% block="llama"
        Llama,
        //% block="final de carrera"
        FinalCarrera,
        //% block="interruptor Reed"
        Reed,
        //% block="pulsador del joystick"
        BotonJoystick,
        //% block="otro sensor digital"
        Generico
    }
    export enum SensorAnalogico {
        //% block="temperatura NTC"
        NTC,
        //% block="temperatura LM35"
        LM35,
        //% block="luz LDR"
        LDR,
        //% block="luz ambiente"
        LuzAmbiente,
        //% block="sonido"
        Sonido,
        //% block="potenciómetro"
        Potenciometro,
        //% block="gas MQ-2"
        Gas,
        //% block="nivel de agua"
        Agua,
        //% block="humedad de la tierra"
        Tierra,
        //% block="vibración"
        Vibracion,
        //% block="fuerza"
        Fuerza,
        //% block="ultravioleta"
        Ultravioleta,
        //% block="vapor"
        Vapor,
        //% block="joystick, eje X"
        JoystickX,
        //% block="joystick, eje Y"
        JoystickY,
        //% block="otro sensor analógico"
        Generico
    }
    export enum Encendido {
        //% block="LED blanco"
        LedBlanco,
        //% block="zumbador activo"
        Zumbador,
        //% block="semáforo, luz roja"
        Rojo,
        //% block="semáforo, luz amarilla"
        Amarillo,
        //% block="semáforo, luz verde"
        Verde,
        //% block="relé"
        Rele,
        //% block="otro actuador digital"
        Generico
    }
    export enum Brillo {
        //% block="LED Piranha"
        Piranha,
        //% block="LED de alto brillo"
        AltoBrillo,
        //% block="otro actuador analógico"
        Generico
    }
    export enum Tono {
        //% block="zumbador pasivo"
        ZumbadorPasivo,
        //% block="reproductor de música"
        Reproductor
    }

    interface Elemento {
        codigo: string
        lee: () => string            // valor actual, ya codificado
        aplica: (v: string) => void  // null en los sensores
    }
    const VERSION = "1.2.0"
    const lista: Elemento[] = []
    // Si la página calla, estos actuadores se paran. Los LED, los servos y las pantallas se quedan como están.
    const PARAN = ["MOTO", "BOMB", "RELE", "ZACT", "ZPAS", "TONO", "REPR", "ADIG", "AANA"]
    const siguen: string[] = []
    let nombre = ""
    let ultimaPeticion = 0
    let empezado = false

    function busca(codigo: string): Elemento {
        for (let e of lista) if (e.codigo == codigo) return e
        return null
    }
    // Un código son seis caracteres: M, cuatro letras y un número del 1 al 9.
    function valido(codigo: string): boolean {
        if (codigo.length != 6 || codigo.charAt(0) != "M") return false
        for (let i = 1; i < 5; i++) if (codigo.charCodeAt(i) < 65 || codigo.charCodeAt(i) > 90) return false
        return codigo.charCodeAt(5) >= 49 && codigo.charCodeAt(5) <= 57
    }
    function declara(codigo: string, lee: () => string, aplica: (v: string) => void): void {
        if (!valido(codigo) || busca(codigo)) {
            control.runInParallel(() => serial.writeLine("# CODIGO NO VALIDO O REPETIDO " + codigo))
            return
        }
        lista.push({ codigo: codigo, lee: lee, aplica: aplica })
    }
    // Sensor de dos estados: recuerda si ha estado activo desde la última lectura, para no perder una pulsación corta.
    const activos: (() => boolean)[] = []
    const vistos: boolean[] = []
    // La página del profesor puede solo mirar: pide los datos con mira=1. Tiene su propia memoria, para no gastar las pulsaciones del otro equipo.
    const vistosMira: boolean[] = []
    let mira = false
    function digital(codigo: string, activo: () => boolean): void {
        const k = activos.length
        activos.push(activo)
        vistos.push(false)
        vistosMira.push(false)
        declara(codigo, () => {
            const memoria = mira ? vistosMira : vistos
            const si = memoria[k] || activo()
            memoria[k] = false
            return si ? "1" : "0"
        }, null)
    }
    // Actuador que recuerda su último valor numérico.
    function numerico(codigo: string, minimo: number, maximo: number, accion: (n: number) => void): void {
        let actual = 0
        declara(codigo, () => "" + actual, (v: string) => {
            const n = parseInt(v)
            if (isNaN(n)) return
            actual = Math.constrain(n, minimo, maximo)
            accion(actual)
        })
    }
    function decimales(n: number): string {
        if (isNaN(n)) return ""
        return "" + Math.round(n * 100) / 100
    }
    const HEX = "0123456789ABCDEF"
    function byteHex(t: string, i: number): number {
        const a = HEX.indexOf(t.charAt(i).toUpperCase()), b = HEX.indexOf(t.charAt(i + 1).toUpperCase())
        return a < 0 || b < 0 || i + 1 >= t.length ? -1 : a * 16 + b
    }
    const CON_TILDE = [0xE1, 0xE9, 0xED, 0xF3, 0xFA, 0xFC, 0xF1, 0xC1, 0xC9, 0xCD, 0xD3, 0xDA, 0xDC, 0xD1, 0xBA]
    const SIN_TILDE = "aeiouunAEIOUUNo"
    /** Descodifica el texto que envía la página y quita las tildes, que las pantallas no muestran. */
    export function textoPlano(v: string): string {
        let r = "", i = 0
        while (i < v.length) {
            let c = v.charCodeAt(i)
            if (v.charAt(i) == "%" && byteHex(v, i + 1) >= 0) {
                c = byteHex(v, i + 1)
                i += 3
                if (c >= 0xC0 && v.charAt(i) == "%") {
                    const sigue = byteHex(v, i + 1)
                    i += 3
                    c = (c & 3) << 6 | sigue & 63
                }
            } else i++
            if (c < 128) r += String.fromCharCode(c)
            else {
                const k = CON_TILDE.indexOf(c)
                if (k >= 0) r += SIN_TILDE.charAt(k)
            }
        }
        return r
    }
    function codifica(v: string): string {
        let r = ""
        for (let i = 0; i < v.length; i++) {
            const c = v.charCodeAt(i), normal = c >= 48 && c <= 57 || c >= 65 && c <= 90 || c >= 97 && c <= 122 || c == 45 || c == 46 || c == 95
            if (normal) r += v.charAt(i)
            else if (c < 128) r += "%" + HEX.charAt(c >> 4) + HEX.charAt(c & 15)
        }
        return r
    }

    /** Respuesta a una petición de la página, sin el salto de línea. */
    export function responde(peticion: string): string {
        const corte = peticion.indexOf("?")
        const orden = corte >= 0 ? peticion.substr(0, corte) : peticion
        if (orden == "info") return "NOMBRE=" + codifica(nombre) + ",VERSION=" + VERSION
        const pares = corte >= 0 ? peticion.substr(corte + 1).split("&") : []
        // Quien mira no cambia nada y no cuenta para la parada a los 15 segundos.
        mira = pares.indexOf("mira=1") >= 0
        if (!mira) ultimaPeticion = input.runningTime()
        const memoria = mira ? vistosMira : vistos
        for (let i = 0; i < memoria.length && orden == "inventario"; i++) memoria[i] = false   // lo anterior a la conexión no cuenta
        if (orden == "inventario") return lista.map(e => e.codigo).join(",")
        if (orden != "datos") return "ERROR=ORDEN"
        if (!mira) for (let par of pares) {
            const igual = par.indexOf("=")
            const e = igual == 6 ? busca(par.substr(0, 6)) : null
            if (e && e.aplica) e.aplica(par.substr(7))
        }
        return lista.map(e => e.codigo + "=" + e.lee()).join(",")
    }

    /**
     * Empieza a contestar a la página por el cable USB. Ponlo al final de «al iniciar».
     */
    //% blockId=panel_empieza block="empezar el panel por USB"
    //% group="Empezar" weight=100
    export function empieza(): void {
        if (empezado) return
        empezado = true
        serial.redirectToUSB()
        serial.setBaudRate(BaudRate.BaudRate115200)
        serial.setRxBufferSize(250)
        serial.setTxBufferSize(250)
        serial.onDataReceived(serial.delimiters(Delimiters.NewLine), function () {
            const linea = serial.readUntil(serial.delimiters(Delimiters.NewLine)).trim()
            if (linea.length > 0) serial.writeLine(responde(linea))
        })
        control.inBackground(function () {
            while (true) {
                vigila()
                basic.pause(500)
            }
        })
        control.inBackground(function () {
            while (true) {
                for (let i = 0; i < activos.length; i++) if (activos[i]()) vistos[i] = vistosMira[i] = true
                basic.pause(20)
            }
        })
    }

    /**
     * Pone nombre a la placa para distinguirla de las demás, por ejemplo Grupo 3.
     */
    //% blockId=panel_nombre block="llamar a esta placa %texto"
    //% group="Empezar" weight=90 texto.defl="Grupo 1"
    export function ponNombre(texto: string): void {
        nombre = texto.substr(0, 20)
    }

    /**
     * Si la página deja de preguntar 15 segundos, los motores, las bombas, los relés, los zumbadores, los tonos y los genéricos se paran. Con este bloque, el actuador elegido sigue como está.
     */
    //% blockId=panel_mantiene block="no parar %codigo si se corta la conexión"
    //% group="A tu manera" weight=10 codigo.defl="MADIG1" advanced=true
    export function mantiene(codigo: string): void {
        siguen.push(codigo)
    }

    /**
     * Añade un sensor de la propia micro:bit.
     */
    //% blockId=panel_integrado block="añadir %que de la placa"
    //% group="En la placa" weight=90
    export function anadeIntegrado(que: Integrado): void {
        switch (que) {
            case Integrado.BotonA: digital("MBOTA1", () => input.buttonIsPressed(Button.A)); break
            case Integrado.BotonB: digital("MBOTB1", () => input.buttonIsPressed(Button.B)); break
            case Integrado.Logo: digital("MLOGO1", () => input.logoIsPressed()); break
            case Integrado.Luz: declara("MLUZI1", () => "" + input.lightLevel(), null); break
            case Integrado.Sonido: declara("MSONI1", () => "" + input.soundLevel(), null); break
            case Integrado.Temperatura: declara("MTEMI1", () => "" + input.temperature(), null); break
            case Integrado.AceleracionX: declara("MACEX1", () => "" + input.acceleration(Dimension.X), null); break
            case Integrado.AceleracionY: declara("MACEY1", () => "" + input.acceleration(Dimension.Y), null); break
            case Integrado.AceleracionZ: declara("MACEZ1", () => "" + input.acceleration(Dimension.Z), null); break
            case Integrado.Cabeceo: declara("MCABE1", () => "" + input.rotation(Rotation.Pitch), null); break
            case Integrado.Alabeo: declara("MALAB1", () => "" + input.rotation(Rotation.Roll), null); break
            case Integrado.Brujula: declara("MBRUJ1", () => "" + input.compassHeading(), null); break
            case Integrado.MagneticoX: declara("MCMAX1", () => decimales(input.magneticForce(Dimension.X)), null); break
            case Integrado.MagneticoY: declara("MCMAY1", () => decimales(input.magneticForce(Dimension.Y)), null); break
            case Integrado.MagneticoZ: declara("MCMAZ1", () => decimales(input.magneticForce(Dimension.Z)), null); break
        }
    }

    let textoMatriz = ""
    const NOMBRES = ["corazon", "feliz", "triste", "si", "no", "arriba", "abajo", "izquierda", "derecha"]
    const DIBUJOS = ["0101011111111110111000100", "0000001010000001000101110", "0000001010000000111010001", "0000000001000101010001000", "1000101010001000101010001",
        "0010001110101010010000100", "0010000100101010111000100", "0010001000111110100000100", "0010000010111110001000100"]
    /**
     * Añade la matriz de LED: la página puede enviar textos e iconos.
     */
    //% blockId=panel_matriz block="añadir la matriz de LED"
    //% group="En la placa" weight=80
    export function anadeMatriz(): void {
        let crudo = "", icono = "nada"
        declara("MMTEX1", () => crudo, (v: string) => {
            crudo = v
            icono = "nada"
            textoMatriz = textoPlano(v).split("|").join(" ")
            led.stopAnimation()
            basic.clearScreen()
        })
        declara("MMICO1", () => codifica(icono), (v: string) => {
            crudo = ""
            textoMatriz = ""
            icono = textoPlano(v)
            led.stopAnimation()
            basic.clearScreen()
            const k = NOMBRES.indexOf(icono)
            if (k >= 0) for (let i = 0; i < 25; i++) if (DIBUJOS[k].charAt(i) == "1") led.plot(i % 5, Math.idiv(i, 5))
        })
        // El texto se repite en segundo plano: así la placa sigue contestando.
        control.inBackground(function () {
            while (true) {
                if (textoMatriz.length > 0) basic.showString(textoMatriz + " ")
                basic.pause(100)
            }
        })
    }

    /**
     * Añade el altavoz de la placa: tono y volumen.
     */
    //% blockId=panel_altavoz block="añadir el altavoz de la placa"
    //% group="En la placa" weight=70
    export function anadeAltavoz(): void {
        // No se usa music.ringTone: con Bluetooth detiene la placa con el error 070 (codal-microbit-v2, aviso 506).
        // Los efectos de sonido no tienen ese fallo, pero duran 10 segundos como mucho: uno sigue a otro.
        let tono = 0, suena = 0, desde = 0
        numerico("MTONO1", 0, 5000, n => { tono = n })
        control.inBackground(function () {
            while (true) {
                const cambia = tono != suena
                if (cambia && suena > 0) music.__stopSoundExpressions()
                if (tono > 0 && (cambia || input.runningTime() - desde > 9900)) {
                    suena = tono
                    music.play(music.createSoundExpression(WaveShape.Square, suena, suena, 255, 255, 9999, SoundExpressionEffect.None, InterpolationCurve.Linear), music.PlaybackMode.InBackground)
                    desde = input.runningTime()
                } else if (cambia) suena = tono
                basic.pause(20)
            }
        })
        let volumen = 128
        declara("MVOLU1", () => "" + volumen, (v: string) => {
            const n = parseInt(v)
            if (isNaN(n)) return
            volumen = Math.constrain(n, 0, 255)
            music.setVolume(volumen)
        })
        music.setVolume(volumen)
    }

    /**
     * Añade un sensor que solo distingue dos estados. En la página, 1 siempre significa detectado o pulsado.
     */
    //% blockId=panel_digital block="añadir %modulo en %pin || número %numero"
    //% group="Sensores" weight=90 numero.defl=1 numero.min=1 numero.max=9
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeDigital(modulo: SensorDigital, pin: DigitalPin, numero: number = 1): void {
        const abreviatura = ["BARR", "TACT", "HALL", "SLIN", "OBST", "MOVI", "LLAD", "FCAR", "REED", "JOYB", "SDIG"][modulo]
        // Estos tres módulos dan 0 al detectar, según los programas del manual del kit.
        const alReves = modulo == SensorDigital.Siguelineas || modulo == SensorDigital.Llama || modulo == SensorDigital.Reed
        digital("M" + abreviatura + numero, () => (pins.digitalReadPin(pin) == 1) != alReves)
    }

    /**
     * Añade un sensor que da un valor variable.
     */
    //% blockId=panel_analogico block="añadir %modulo en %pin || número %numero"
    //% group="Sensores" weight=80 numero.defl=1 numero.min=1 numero.max=9
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeAnalogico(modulo: SensorAnalogico, pin: AnalogPin, numero: number = 1): void {
        const abreviatura = ["TNTC", "TLMC", "LLDR", "LUZA", "SONE", "POTE", "GASM", "AGUA", "HSUE", "VIBR", "FUER", "INUV", "VAPO", "JOYX", "JOYY", "SANA"][modulo]
        declara("M" + abreviatura + numero, () => {
            const lectura = pins.analogReadPin(pin)
            if (modulo == SensorAnalogico.NTC) return decimales((1023 - lectura) * 40 / 1023)   // fórmula del manual del kit
            if (modulo == SensorAnalogico.LM35) return decimales(lectura * 330 / 1023)          // 10 mV por grado, con 3,3 V
            if (modulo == SensorAnalogico.Ultravioleta) return decimales(lectura * 11 / 1023)
            return "" + lectura
        }, null)
    }

    /**
     * Añade el sensor de distancia por ultrasonidos, en centímetros.
     */
    //% blockId=panel_ultrasonidos block="añadir ultrasonidos trigger %trigger echo %echo"
    //% group="Sensores" weight=70 trigger.defl=DigitalPin.P16 echo.defl=DigitalPin.P15
    //% trigger.fieldEditor="gridpicker" trigger.fieldOptions.columns=4
    //% echo.fieldEditor="gridpicker" echo.fieldOptions.columns=4
    export function anadeUltrasonidos(trigger: DigitalPin, echo: DigitalPin): void {
        declara("MDIST1", () => {
            pins.setPull(trigger, PinPullMode.PullNone)
            pins.digitalWritePin(trigger, 0)
            control.waitMicros(2)
            pins.digitalWritePin(trigger, 1)
            control.waitMicros(10)
            pins.digitalWritePin(trigger, 0)
            const cm = Math.idiv(pins.pulseIn(echo, PulseValue.High, 25000), 58)
            return cm < 2 || cm > 400 ? "" : "" + cm   // sin eco no hay dato
        }, null)
    }

    /**
     * Añade un actuador que se enciende y se apaga.
     */
    //% blockId=panel_encendido block="añadir %modulo en %pin || número %numero"
    //% group="Actuadores" weight=90 numero.defl=1 numero.min=1 numero.max=9 pin.defl=DigitalPin.P16
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeEncendido(modulo: Encendido, pin: DigitalPin, numero: number = 1): void {
        const abreviatura = ["LEDM", "ZACT", "SEMR", "SEMA", "SEMV", "RELE", "ADIG"][modulo]
        pins.digitalWritePin(pin, 0)
        numerico("M" + abreviatura + numero, 0, 1, n => pins.digitalWritePin(pin, n))
    }

    /**
     * Añade un LED, u otro actuador, que se regula de 0 a 100 %.
     */
    //% blockId=panel_brillo block="añadir %modulo en %pin || número %numero"
    //% group="Actuadores" weight=80 numero.defl=1 numero.min=1 numero.max=9 pin.defl=AnalogPin.P16
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeBrillo(modulo: Brillo, pin: AnalogPin, numero: number = 1): void {
        numerico("M" + ["LEDP", "LEDA", "AANA"][modulo] + numero, 0, 100, n => pins.analogWritePin(pin, Math.idiv(n * 1023, 100)))
    }

    /**
     * Añade un módulo que reproduce tonos.
     */
    //% blockId=panel_tono block="añadir %modulo en %pin || número %numero"
    //% group="Actuadores" weight=75 numero.defl=1 numero.min=1 numero.max=9
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeTono(modulo: Tono, pin: AnalogPin, numero: number = 1): void {
        numerico("M" + ["ZPAS", "REPR"][modulo] + numero, 0, 5000, n => {
            if (n < 20) { pins.analogWritePin(pin, 0); return }
            pins.analogWritePin(pin, 512)
            pins.analogSetPeriod(pin, Math.idiv(1000000, n))
        })
    }

    function lecturaColor(v: string): number {
        if (v.length != 6) return -1
        const r = byteHex(v, 0), g = byteHex(v, 2), b = byteHex(v, 4)
        return r < 0 || g < 0 || b < 0 ? -1 : r << 16 | g << 8 | b
    }
    /**
     * Añade el módulo LED RGB de tres cables.
     */
    //% blockId=panel_rgb block="añadir LED RGB rojo %rojo verde %verde azul %azul"
    //% group="Actuadores" weight=70 rojo.defl=AnalogPin.P14 verde.defl=AnalogPin.P15 azul.defl=AnalogPin.P16
    //% inlineInputMode=inline
    export function anadeLedRGB(rojo: AnalogPin, verde: AnalogPin, azul: AnalogPin): void {
        let actual = "000000"
        declara("MLRGB1", () => actual, (v: string) => {
            const c = lecturaColor(v)
            if (c < 0) return
            actual = v
            pins.analogWritePin(rojo, (c >> 16) * 4)
            pins.analogWritePin(verde, (c >> 8 & 255) * 4)
            pins.analogWritePin(azul, (c & 255) * 4)
        })
    }

    /**
     * Añade la tira de 30 LED. El color y el número de LED encendidos son dos actuadores. Úsala por USB: con Bluetooth puede reiniciar la placa.
     */
    //% blockId=panel_tira block="añadir tira de 30 LED en %pin"
    //% group="Actuadores" weight=65 pin.defl=DigitalPin.P16
    //% pin.fieldEditor="gridpicker" pin.fieldOptions.columns=4
    export function anadeTira(pin: DigitalPin): void {
        const datos = pins.createBuffer(90)
        let color = "000000", cuantos = 30
        const pinta = () => {
            const c = lecturaColor(color)
            datos.fill(0)
            for (let i = 0; i < cuantos; i++) {   // un cuarto del brillo: la tira completa gasta mucho
                datos[i * 3] = (c >> 8 & 255) >> 2
                datos[i * 3 + 1] = c >> 16 >> 2
                datos[i * 3 + 2] = (c & 255) >> 2
            }
            light.sendWS2812Buffer(datos, pin)
        }
        declara("MTTRE1", () => color, (v: string) => { if (lecturaColor(v) >= 0) { color = v; pinta() } })
        declara("MNTRE1", () => "" + cuantos, (v: string) => {
            const n = parseInt(v)
            if (isNaN(n)) return
            cuantos = Math.constrain(n, 0, 30)
            pinta()
        })
        pinta()
    }

    /**
     * Añade el display de 4 dígitos.
     */
    //% blockId=panel_display block="añadir display de 4 dígitos SCL %scl SDA %sda"
    //% group="Actuadores" weight=60 scl.defl=DigitalPin.P1 sda.defl=DigitalPin.P2
    //% scl.fieldEditor="gridpicker" scl.fieldOptions.columns=4
    //% sda.fieldEditor="gridpicker" sda.fieldOptions.columns=4
    export function anadeDisplay(scl: DigitalPin, sda: DigitalPin): void {
        const SEGMENTOS = [0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F]
        const octeto = (b: number) => {
            for (let i = 0; i < 8; i++) {
                pins.digitalWritePin(sda, b >> i & 1)
                pins.digitalWritePin(scl, 1)
                pins.digitalWritePin(scl, 0)
            }
            pins.digitalWritePin(scl, 1)
            pins.digitalWritePin(scl, 0)
        }
        const envia = (octetos: number[]) => {
            pins.digitalWritePin(sda, 0)
            pins.digitalWritePin(scl, 0)
            for (let b of octetos) octeto(b)
            pins.digitalWritePin(sda, 0)
            pins.digitalWritePin(scl, 1)
            pins.digitalWritePin(sda, 1)
        }
        const muestra = (n: number) => {
            const texto = "" + n, cifras: number[] = []
            for (let i = 0; i < 4 - texto.length; i++) cifras.push(0)
            for (let i = 0; i < texto.length; i++) cifras.push(texto.charAt(i) == "-" ? 0x40 : SEGMENTOS[parseInt(texto.charAt(i))])
            envia([0x40])
            envia([0xC0, cifras[0], cifras[1], cifras[2], cifras[3]])
            envia([0x8F])
        }
        pins.digitalWritePin(scl, 1)
        pins.digitalWritePin(sda, 1)
        numerico("MDISP1", -999, 9999, muestra)
        muestra(0)
    }

    /**
     * Añade la pantalla LCD de 16x2 en los conectores I2C.
     */
    //% blockId=panel_lcd block="añadir pantalla LCD || dirección %direccion"
    //% group="Actuadores" weight=55 direccion.defl=39
    export function anadeLCD(direccion: number = 39): void {
        const medio = (b: number) => {
            pins.i2cWriteNumber(direccion, b | 8, NumberFormat.UInt8BE)
            pins.i2cWriteNumber(direccion, b | 12, NumberFormat.UInt8BE)
            control.waitMicros(1)
            pins.i2cWriteNumber(direccion, b | 8, NumberFormat.UInt8BE)
            control.waitMicros(50)
        }
        const manda = (b: number, letra: number) => { medio(b & 0xF0 | letra); medio((b << 4) & 0xF0 | letra) }
        basic.pause(50)
        for (let b of [0x30, 0x30, 0x30, 0x20]) { medio(b); basic.pause(5) }
        for (let b of [0x28, 0x0C, 0x06, 0x01]) manda(b, 0)
        basic.pause(5)
        let crudo = ""
        declara("MLCDT1", () => crudo, (v: string) => {
            crudo = v
            const filas = textoPlano(v).split("|")
            for (let f = 0; f < 2; f++) {
                manda(f == 0 ? 0x80 : 0xC0, 0)
                for (let i = 0; i < 16; i++) manda(f < filas.length && i < filas[f].length ? filas[f].charCodeAt(i) : 32, 1)
            }
        })
    }

    // ---------- Placa de expansión: servos y motores por I2C (PCA9685) ----------
    const EXPANSION = 0x40
    let expansionLista = false
    const motores: number[] = [0, 0, 0, 0]
    function registro(r: number, v: number): void {
        const b = pins.createBuffer(2)
        b[0] = r
        b[1] = v
        pins.i2cWriteBuffer(EXPANSION, b)
    }
    function pulso(canal: number, valor: number): void {
        if (!expansionLista) {
            expansionLista = true
            registro(0x00, 0x10)   // en reposo para fijar la frecuencia
            registro(0xFE, 121)    // 50 Hz
            registro(0x00, 0x00)
            control.waitMicros(5000)
            registro(0x00, 0xA1)
        }
        const b = pins.createBuffer(5)
        b[0] = 6 + 4 * canal
        b[1] = 0
        b[2] = 0
        b[3] = valor & 255
        b[4] = valor >> 8
        pins.i2cWriteBuffer(EXPANSION, b)
    }
    function mueve(motor: number, tanto: number): void {
        motores[motor - 1] = tanto
        const fuerza = Math.min(4095, Math.idiv(Math.abs(tanto) * 4095, 100)), canal = (4 - motor) * 2
        pulso(canal + 1, tanto > 0 ? fuerza : 0)
        pulso(canal, tanto < 0 ? fuerza : 0)
    }
    // Si la página deja de preguntar, se para lo que puede dar problemas. El muestreo más lento es de 10 segundos.
    function vigila(): void {
        if (input.runningTime() - ultimaPeticion < 15000) return
        for (let e of lista) {
            if (!e.aplica || PARAN.indexOf(e.codigo.substr(1, 4)) < 0 || siguen.indexOf(e.codigo) >= 0) continue
            const v = e.lee()
            if (v != "0" && v != "") e.aplica("0")
        }
    }

    /**
     * Añade un servo de 0 a 180 grados en los conectores S1 a S8.
     */
    //% blockId=panel_servo block="añadir servo en S %numero"
    //% group="Placa de expansión" weight=50 numero.defl=1 numero.min=1 numero.max=8
    export function anadeServo(numero: number): void {
        numero = Math.constrain(numero, 1, 8)
        numerico("MSERV" + numero, 0, 180, n => pulso(16 - numero, Math.idiv((n * 10 + 600) * 4096, 20000)))
    }

    /**
     * Añade un motor de corriente continua en los conectores M1 a M4.
     */
    //% blockId=panel_motor block="añadir motor en M %numero"
    //% group="Placa de expansión" weight=45 numero.defl=1 numero.min=1 numero.max=4
    export function anadeMotor(numero: number): void {
        numero = Math.constrain(numero, 1, 4)
        declara("MMOTO" + numero, () => "" + motores[numero - 1], (v: string) => { const n = parseInt(v); if (!isNaN(n)) mueve(numero, Math.constrain(n, -100, 100)) })
    }

    /**
     * Añade una bomba de agua en los conectores M1 a M4.
     */
    //% blockId=panel_bomba block="añadir bomba de agua en M %numero"
    //% group="Placa de expansión" weight=40 numero.defl=1 numero.min=1 numero.max=4
    export function anadeBomba(numero: number): void {
        numero = Math.constrain(numero, 1, 4)
        declara("MBOMB" + numero, () => "" + motores[numero - 1], (v: string) => { const n = parseInt(v); if (!isNaN(n)) mueve(numero, Math.constrain(n, 0, 100)) })
    }

    /**
     * Envía a la página el valor de un sensor que calculas tú, por ejemplo MSANA1.
     */
    //% blockId=panel_valor block="el sensor con código %codigo vale %valor"
    //% group="A tu manera" weight=30 codigo.defl="MSANA1" advanced=true
    export function ponValor(codigo: string, valor: number): void {
        let i = propios.indexOf(codigo)
        if (i < 0) {
            i = propios.length
            propios.push(codigo)
            valores.push(valor)
            const k = i
            declara(codigo, () => decimales(valores[k]), null)
        }
        valores[i] = valor
    }
    const propios: string[] = []
    const valores: number[] = []

    /**
     * Ejecuta tus bloques cuando la página cambia un actuador. «valor» es un texto, como 1 o FF0000.
     */
    //% blockId=panel_recibe block="cuando la página cambie el actuador %codigo a $valor"
    //% group="A tu manera" weight=20 codigo.defl="MADIG1" advanced=true draggableParameters="reporter"
    export function alCambiar(codigo: string, accion: (valor: string) => void): void {
        let crudo = "0"
        declara(codigo, () => crudo, (v: string) => { crudo = v; accion(textoPlano(v)) })
    }
}
