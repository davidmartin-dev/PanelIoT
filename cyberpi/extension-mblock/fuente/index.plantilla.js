(function (global, factory) {
  if (typeof define === "function" && define.amd) { define(["exports"], factory); }
  else if (typeof exports !== "undefined") { factory(exports); }
  else { var mod = { exports: {} }; factory(mod.exports); global.unknown = mod.exports; }
})(this, function (_exports) {
  "use strict";
  Object.defineProperty(_exports, "__esModule", { value: true });
  var INFO = __INFO__;
  function Extension() {}
  Extension.prototype.getInfo = function () {
    // Solo modo Subir: en vivo los bloques no hacen nada.
    INFO.categories.forEach(function (c) {
      c.blocks.forEach(function (b) { b.handler = { onRun: function () { return ""; } }; });
    });
    return INFO;
  };
  Extension.prototype.getHandler = function () {
    return { onLoad: function () {}, onUnload: function () {}, onConnect: function () {}, onDisconnect: function () {},
      onStopAll: function () {}, beforeChangeUploadMode: function () { return true; },
      beforeChangeDebugMode: function () { return true; }, afterChangeUploadMode: function () { return true; },
      afterChangeDebugMode: function () { return true; } };
  };
  _exports.default = Extension;
});
