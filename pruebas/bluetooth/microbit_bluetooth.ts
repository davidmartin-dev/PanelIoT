// Prueba de Bluetooth de PanelIoT para micro:bit v2.
// En MakeCode: extensión «bluetooth» y, en Configuración del proyecto, «No Pairing Required».
let encendido = false

function responde(orden: string): string {
    if (orden == "inventario") return "MMICO1,MBOTA1,MBOTB1,MLUZI1,MTEMI1,MACEX1,MACEY1,MACEZ1"
    if (orden.substr(0, 5) != "datos") return "ERROR=ORDEN"
    const i = orden.indexOf("MMICO1=")
    if (i >= 0) {
        encendido = orden.substr(i + 7) == "corazon"
        if (encendido) basic.showIcon(IconNames.Heart, 0)
        else basic.clearScreen()
    }
    return "MMICO1=" + (encendido ? "corazon" : "nada")
        + ",MBOTA1=" + (input.buttonIsPressed(Button.A) ? "1" : "0")
        + ",MBOTB1=" + (input.buttonIsPressed(Button.B) ? "1" : "0")
        + ",MLUZI1=" + input.lightLevel()
        + ",MTEMI1=" + input.temperature()
        + ",MACEX1=" + input.acceleration(Dimension.X)
        + ",MACEY1=" + input.acceleration(Dimension.Y)
        + ",MACEZ1=" + input.acceleration(Dimension.Z)
}

bluetooth.startUartService()
bluetooth.onUartDataReceived(serial.delimiters(Delimiters.NewLine), function () {
    const respuesta = responde(bluetooth.uartReadUntil(serial.delimiters(Delimiters.NewLine)).trim()) + "\n"
    // El Bluetooth envía como mucho 20 letras cada vez.
    for (let i = 0; i < respuesta.length; i += 20) bluetooth.uartWriteString(respuesta.substr(i, 20))
})
bluetooth.onBluetoothConnected(function () { basic.showIcon(IconNames.Yes, 0) })
bluetooth.onBluetoothDisconnected(function () { basic.showIcon(IconNames.No, 0) })
basic.showIcon(IconNames.SmallDiamond, 0)
