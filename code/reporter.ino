// Mission control: the reporter
// Board: Arduino UNO (your Snapino)
// Library: DHT sensor library (by Adafruit)

#include <DHT.h>

DHT sensor(7, DHT11);          // the temperature sensor is on pin 7
const int LIGHT = A0;          // the light sensor

void setup() {
  Serial.begin(9600);
  sensor.begin();
}

void loop() {
  float f = sensor.readTemperature(true);    // true means Fahrenheit
  float wet = sensor.readHumidity();
  int light = analogRead(LIGHT);
  if (!isnan(f) && !isnan(wet)) {
    Serial.print(f);
    Serial.print(",");
    Serial.print(wet);
    Serial.print(",");
    Serial.println(light);
  }
  delay(3000);                               // this sensor is slow. Give it time.
}
