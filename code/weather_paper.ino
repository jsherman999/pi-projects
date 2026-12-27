// Weather paper
// Board: ESP32 Dev Module (the Waveshare e-Paper ESP32 Driver Board)
// Libraries: GxEPD2, Adafruit GFX, ArduinoJson

#include <ArduinoJson.h>
#include <Fonts/FreeSans18pt7b.h>
#include <Fonts/FreeSansBold24pt7b.h>
#include <GxEPD2_BW.h>
#include <HTTPClient.h>
#include <SPI.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>

const char *WIFI_NAME = "your Wi-Fi name";
const char *WIFI_PASSWORD = "your Wi-Fi password";
const char *LATITUDE = "0.00";     // look these up for your town
const char *LONGITUDE = "0.00";
const int SLEEP_MINUTES = 60;      // never less than 3: the screen needs a rest

// If the picture is garbled, change GxEPD2_750_GDEY075T7 to GxEPD2_750_T7
// (in both places on this line)
GxEPD2_BW<GxEPD2_750_GDEY075T7, GxEPD2_750_GDEY075T7::HEIGHT>
    screen(GxEPD2_750_GDEY075T7(/*CS=*/15, /*DC=*/27, /*RST=*/26, /*BUSY=*/25));
SPIClass wires(HSPI);

struct Weather {
  float now, high, low;
  int rainChance, code;
};

bool getWeather(Weather &w) {
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(500);
  if (WiFi.status() != WL_CONNECTED) return false;

  String url = String("https://api.open-meteo.com/v1/forecast?latitude=") + LATITUDE +
               "&longitude=" + LONGITUDE +
               "&current=temperature_2m,weather_code"
               "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max"
               "&temperature_unit=fahrenheit&timezone=auto&forecast_days=1";
  WiFiClientSecure client;
  client.setInsecure();      // skips checking the website's ID. Fine for weather, not for secrets.
  HTTPClient web;
  if (!web.begin(client, url) || web.GET() != 200) return false;

  JsonDocument answer;
  if (deserializeJson(answer, web.getString())) return false;
  w.now = answer["current"]["temperature_2m"];
  w.code = answer["current"]["weather_code"];
  w.high = answer["daily"]["temperature_2m_max"][0];
  w.low = answer["daily"]["temperature_2m_min"][0];
  w.rainChance = answer["daily"]["precipitation_probability_max"][0];
  return true;
}

void drawSun(int x, int y) {
  screen.fillCircle(x, y, 50, GxEPD_BLACK);
  for (int a = 0; a < 360; a += 45) {
    float r = a * PI / 180;
    screen.drawLine(x + cos(r) * 65, y + sin(r) * 65, x + cos(r) * 90, y + sin(r) * 90, GxEPD_BLACK);
  }
}

void drawCloud(int x, int y) {
  screen.fillCircle(x - 45, y + 10, 32, GxEPD_BLACK);
  screen.fillCircle(x, y - 12, 44, GxEPD_BLACK);
  screen.fillCircle(x + 48, y + 8, 34, GxEPD_BLACK);
  screen.fillRect(x - 45, y + 4, 94, 39, GxEPD_BLACK);
}

void drawPicture(int code) {
  int x = 600, y = 160;
  if (code <= 1) { drawSun(x, y); return; }
  drawCloud(x, y);
  bool snow = (code >= 71 && code <= 77) || code == 85 || code == 86;
  bool rain = code >= 51 && !snow;
  for (int i = -1; i <= 1; i++) {
    if (snow) screen.fillCircle(x + i * 40, y + 75, 7, GxEPD_BLACK);
    if (rain) screen.drawLine(x + i * 40, y + 60, x + i * 40 - 14, y + 95, GxEPD_BLACK);
  }
}

const char *advice(const Weather &w) {
  if (w.rainChance >= 50) return "Take a raincoat.";
  if (w.low < 32) return "Freezing later. Hat and gloves.";
  if (w.high > 85) return "Hot today. Bring water.";
  return "Good day to go outside.";
}

void drawPage(bool ok, const Weather &w) {
  screen.setRotation(0);
  screen.setTextColor(GxEPD_BLACK);
  screen.setFullWindow();
  screen.firstPage();
  do {
    screen.fillScreen(GxEPD_WHITE);
    if (!ok) {
      screen.setFont(&FreeSans18pt7b);
      screen.setCursor(60, 240);
      screen.print("I couldn't get the weather. I'll try again later.");
      continue;
    }
    screen.setFont(&FreeSansBold24pt7b);
    screen.setTextSize(3);
    screen.setCursor(60, 200);
    screen.print(String((int)round(w.now)) + " F");
    screen.setTextSize(1);
    screen.setFont(&FreeSans18pt7b);
    screen.setCursor(60, 290);
    screen.print("High " + String((int)round(w.high)) + "   Low " + String((int)round(w.low)));
    screen.setCursor(60, 340);
    screen.print("Chance of rain or snow: " + String(w.rainChance) + "%");
    screen.setCursor(60, 420);
    screen.print(advice(w));
    drawPicture(w.code);
  } while (screen.nextPage());
}

void setup() {
  Serial.begin(115200);
  Weather w = {};
  bool ok = getWeather(w);
  WiFi.disconnect(true);

  wires.begin(13, 12, 14, 15);        // this board uses unusual pins
  screen.epd2.selectSPI(wires, SPISettings(4000000, MSBFIRST, SPI_MODE0));
  screen.init(115200);
  drawPage(ok, w);
  screen.hibernate();                 // always rest the screen after drawing

  esp_sleep_enable_timer_wakeup((uint64_t)SLEEP_MINUTES * 60 * 1000000);
  esp_deep_sleep_start();             // goodnight. It starts again from the top.
}

void loop() {}                        // never reached
