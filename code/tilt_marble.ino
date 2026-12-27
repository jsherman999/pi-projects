// Tilt marble
// Board: ESP32S3 Dev Module (the Waveshare ESP32-S3-Matrix)
// Library: Adafruit NeoPixel

#include <Adafruit_NeoPixel.h>
#include <Wire.h>

const int LED_PIN = 14;
const int SDA_PIN = 11;
const int SCL_PIN = 12;
const byte SENSOR = 0x6B;      // the motion sensor's address on the board

// If the start-up colors are not red, then green, then blue, change NEO_RGB to NEO_GRB
Adafruit_NeoPixel leds(64, LED_PIN, NEO_RGB + NEO_KHZ800);

// If the marble rolls the wrong way, change these
const bool SWAP_XY = false;
const int FLIP_X = 1;          // 1 or -1
const int FLIP_Y = 1;          // 1 or -1

float x = 3.5, y = 3.5;        // where the marble is
float vx = 0, vy = 0;          // how fast it is moving

void writeSensor(byte place, byte value) {
  Wire.beginTransmission(SENSOR);
  Wire.write(place);
  Wire.write(value);
  Wire.endTransmission();
}

// Ask the sensor which way is down. 1.0 means the full pull of gravity.
bool readTilt(float &ax, float &ay) {
  Wire.beginTransmission(SENSOR);
  Wire.write(0x35);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom((int)SENSOR, 4) != 4) return false;
  byte xLow = Wire.read(), xHigh = Wire.read();
  byte yLow = Wire.read(), yHigh = Wire.read();
  ax = (int16_t)(xLow | (xHigh << 8)) / 16384.0;
  ay = (int16_t)(yLow | (yHigh << 8)) / 16384.0;
  return true;
}

void flash(uint32_t color) {
  leds.fill(color);
  leds.show();
  delay(400);
}

void setup() {
  Serial.begin(115200);
  leds.begin();
  leds.setBrightness(20);      // keep this low: the board gets hot if it is bright
  flash(leds.Color(60, 0, 0));
  flash(leds.Color(0, 60, 0));
  flash(leds.Color(0, 0, 60));

  Wire.begin(SDA_PIN, SCL_PIN);
  writeSensor(0x02, 0x40);     // send the numbers one after another
  writeSensor(0x03, 0x06);     // measure gently (2 g), about 125 times a second
  writeSensor(0x08, 0x01);     // switch the tilt sensor on
  delay(50);
}

void loop() {
  float ax = 0, ay = 0;
  if (!readTilt(ax, ay)) {
    Serial.println("I can't hear the motion sensor");
    delay(500);
    return;
  }
  if (SWAP_XY) { float t = ax; ax = ay; ay = t; }

  vx = (vx + ax * FLIP_X * 0.06) * 0.98;    // tilt pushes, friction slows
  vy = (vy + ay * FLIP_Y * 0.06) * 0.98;
  x += vx;
  y += vy;

  // Bounce off the four walls and lose some speed each time
  if (x < 0) { x = 0; vx = -vx * 0.6; }
  if (x > 7) { x = 7; vx = -vx * 0.6; }
  if (y < 0) { y = 0; vy = -vy * 0.6; }
  if (y > 7) { y = 7; vy = -vy * 0.6; }

  leds.clear();
  int col = round(x), row = round(y);
  leds.setPixelColor(row * 8 + col, leds.Color(255, 140, 0));
  leds.show();
  delay(16);                                // about 60 pictures a second
}
