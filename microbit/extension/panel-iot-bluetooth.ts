/**
 * Panel IoT escolar: conexión por Bluetooth para micro:bit v2. Licencia MIT.
 * Es un archivo aparte porque la extensión «bluetooth» de MakeCode no permite usar la radio.
 */
namespace panelIoT {
    let conBluetooth = false
    /**
     * Empieza a contestar a la página por Bluetooth y por el cable USB. Ponlo al final de «al iniciar».
     */
    //% blockId=panel_empieza_bluetooth block="empezar el panel por Bluetooth y USB"
    //% group="Empezar" weight=95
    export function empiezaBluetooth(): void {
        if (conBluetooth) return
        conBluetooth = true
        bluetooth.startUartService()
        bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
            const linea = bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)).trim()
            if (linea.length == 0) return
            // El Bluetooth envía como mucho 20 letras cada vez.
            const respuesta = responde(linea) + "\n"
            for (let i = 0; i < respuesta.length; i += 20) bluetooth.uartWriteString(respuesta.substr(i, 20))
        })
        empieza()
    }
}
