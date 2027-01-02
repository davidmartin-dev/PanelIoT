// WiFi de mentira: nunca hay red.
#pragma once
enum { WL_CONNECTED = 3, WL_NO_MODULE = 255, WL_AP_LISTENING = 7 };
struct IPAddress { IPAddress(int = 0, int = 0, int = 0, int = 0) {} int operator[](int) const { return 0; } operator std::string() const { return "0.0.0.0"; } };
struct WiFiClient { operator bool() { return false; } bool connected() { return false; } int available() { return 0; } int read() { return -1; } void print(const char *) {} void flush() {} void stop() {} };
struct WiFiServer { WiFiServer(int) {} void begin() {} WiFiClient available() { return WiFiClient(); } };
struct Red { int status() { return 0; } IPAddress localIP() { return IPAddress(); } void config(IPAddress) {} int beginAP(const char *, const char *) { return 0; } int begin(const char *, const char * = "") { return 0; } const char *firmwareVersion() { return ""; } };
static Red WiFi;
