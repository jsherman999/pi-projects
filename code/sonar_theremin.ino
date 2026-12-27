// Sonar theremin
// Board: Arduino UNO (your Snapino)

const int TRIG = 4;
const int ECHO = 5;
const int BUZZER = 8;

// Notes that sound good in any order (a pentatonic scale), low to high
const int NOTES[] = {262, 294, 330, 392, 440, 523, 587, 659, 784, 880};
const int NOTE_COUNT = 10;
const float NEAREST = 5;      // cm
const float FARTHEST = 45;    // cm

float readDistance() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(3);
  digitalWrite(TRIG, HIGH);                      // send one tiny chirp
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long time = pulseIn(ECHO, HIGH, 12000);  // wait for the echo
  if (time == 0) return 999;                     // nothing came back
  return time * 0.0343 / 2;                      // there and back, so halve it
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float cm = readDistance();
  Serial.println(cm);

  if (cm >= NEAREST && cm <= FARTHEST) {
    int step = (cm - NEAREST) / (FARTHEST - NEAREST) * NOTE_COUNT;
    step = constrain(step, 0, NOTE_COUNT - 1);
    tone(BUZZER, NOTES[step]);
  } else {
    noTone(BUZZER);                              // hand gone, music stops
  }
  delay(40);                                     // let old echoes fade away
}
