// Mission control: the house light
// Board: ESP32S3 Dev Module (the Waveshare ESP32-S3-Matrix)
// Libraries: Adafruit NeoPixel, PubSubClient

#include <Adafruit_NeoPixel.h>
#include <PubSubClient.h>
#include <WiFi.h>

const char *WIFI_NAME = "your Wi-Fi name";
const char *WIFI_PASSWORD = "your Wi-Fi password";
const char *HOME_BASE = "192.168.1.20";       // the home base computer's address
const char *HOUSE_PASSWORD = "your house password";

Adafruit_NeoPixel leds(64, 14, NEO_RGB + NEO_KHZ800);   // same color order as Tilt marble
WiFiClient wifi;
PubSubClient house(wifi);

// This runs each time a message arrives, for example "60,30,0"
void heard(char *topic, byte *payload, unsigned int length) {
  char text[20];
  length = min(length, (unsigned int)19);
  memcpy(text, payload, length);
  text[length] = 0;
  int r, g, b;
  if (sscanf(text, "%d,%d,%d", &r, &g, &b) == 3) {
    leds.fill(leds.Color(constrain(r, 0, 80), constrain(g, 0, 80), constrain(b, 0, 80)));
    leds.show();
  }
}

void setup() {
  Serial.begin(115200);
  leds.begin();
  leds.setBrightness(30);
  leds.show();
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) delay(300);
  house.setServer(HOME_BASE, 1883);
  house.setCallback(heard);
}

void loop() {
  if (!house.connected()) {
    if (house.connect("house-light", "workbench", HOUSE_PASSWORD)) {
      house.subscribe("house/color");         // only send me color messages
    } else {
      delay(3000);
    }
  }
  house.loop();
}
