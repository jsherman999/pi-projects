// Night light that thinks
// Board: Arduino UNO (your Snapino)

const int SENSOR = A0;   // snap A0: the light sensor
const int LED = 9;       // snap D9: the red LED
const int DARK = 400;    // raise this to make the light wait for a darker room

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);    // lets us watch the numbers on the computer
}

void loop() {
  int reading = analogRead(SENSOR);   // 0 to 1023. A bigger number means darker.
  int glow = 0;                       // start by assuming the light is off

  if (reading > DARK) {
    glow = map(reading, DARK, 1023, 5, 255);   // darker room, brighter light
  }

  analogWrite(LED, glow);
  Serial.println(reading);
  delay(50);
}
