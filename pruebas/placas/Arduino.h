// Lo justo de Arduino para probar la biblioteca en un ordenador. El tiempo y los pines se mueven a mano.
#pragma once
#include <cctype>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <string>
using std::isnan;
enum { LOW, HIGH, INPUT, OUTPUT };
extern unsigned long reloj;
extern int pines[40];
inline unsigned long millis() { return reloj; }
inline void delay(unsigned long ms) { reloj += ms; }
inline void pinMode(int, int) {}
inline int digitalRead(int p) { return pines[p]; }
inline void digitalWrite(int p, int v) { pines[p] = v; }
inline int analogRead(int p) { return pines[p]; }
inline void analogWrite(int p, int v) { pines[p] = v; }
inline long map(long v, long a, long b, long c, long d) { return (v - a) * (d - c) / (b - a) + c; }
#define constrain(v, a, b) ((v) < (a) ? (a) : (v) > (b) ? (b) : (v))
struct Serie {
  std::string entra, sale;
  void begin(long) {}
  int available() { return entra.size(); }
  int read() { int c = entra[0]; entra.erase(0, 1); return c; }
  template <class T> void print(T t) { sale += std::string(t); }
  template <class T> void println(T t) { print(t); sale += "\n"; }
};
extern Serie Serial;
