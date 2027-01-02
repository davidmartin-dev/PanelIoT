# Panel IoT

Extensión de MakeCode para conectar la micro:bit v2 con el Panel IoT escolar por USB o por Bluetooth. Licencia MIT.

Añade un bloque por cada módulo y termina con «empezar el panel por USB»:

```blocks
panelIoT.anadeIntegrado(panelIoT.Integrado.Luz)
panelIoT.anadeEncendido(panelIoT.Encendido.LedBlanco, DigitalPin.P16)
panelIoT.empieza()
```

En la página, elige micro:bit y conecta con el cable USB.

Para usar Bluetooth, añade también `panel-iot-bluetooth.ts` y la extensión «bluetooth» de MakeCode, y termina con «empezar el panel por Bluetooth y USB». Es más fácil partir de `0-proyecto-vacio-bluetooth.hex`, que ya lo trae todo. MakeCode no permite usar a la vez el Bluetooth y la radio.
