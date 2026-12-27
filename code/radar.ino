// Robot radar: the moving part
// Board: Arduino UNO (your Snapino)

#include <Servo.h>

const int TRIG = 4;
const int ECHO = 5;
Servo neck;

int readDistance() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(3);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long time = pulseIn(ECHO, HIGH, 12000);
  if (time == 0) return 0;               // 0 means "saw nothing"
  return time * 0.0343 / 2;
}

void look(int angle) {
  neck.write(angle);
  delay(30);                             // give the motor time to arrive
  Serial.print(angle);                   // send "angle,distance" to the computer
  Serial.print(",");
  Serial.println(readDistance());
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  neck.attach(6);
  Serial.begin(9600);
}

void loop() {
  for (int angle = 15; angle <= 165; angle += 2) look(angle);
  for (int angle = 165; angle >= 15; angle -= 2) look(angle);
}
