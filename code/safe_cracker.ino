// Safe cracker
// Board: Arduino UNO (your Snapino)

const int CLK = 2;            // the knob's first switch
const int DT = 3;             // the knob's second switch
const int BUTTON = 4;         // pressing the knob
const int BUZZER = 8;
const int GREEN = 9;          // snap D9
const int YELLOW = 10;        // snap D10
const int RED = 11;           // snap D11

const int TOP = 20;           // the dial goes from 0 to 19
int secret[3];
int found = 0;                // how many numbers you have cracked
int dial = 0;
int lastClk;

void newSafe() {
  for (int i = 0; i < 3; i++) secret[i] = random(TOP);
  found = 0;
  digitalWrite(GREEN, LOW);
  digitalWrite(RED, HIGH);
  Serial.println("New safe. Turn slowly and listen.");
}

void tick() {
  // The right number sounds lower and lights the yellow LED. That is your clue.
  bool warm = (dial == secret[found]);
  tone(BUZZER, warm ? 500 : 1500, 8);
  digitalWrite(YELLOW, warm ? HIGH : LOW);
  Serial.println(dial);
}

void tryNumber() {
  if (dial == secret[found]) {
    found++;
    tone(BUZZER, 1000 + found * 300, 150);
    digitalWrite(GREEN, HIGH);
    delay(200);
    digitalWrite(GREEN, LOW);
  } else {
    found = 0;                                // wrong: start again
    tone(BUZZER, 150, 400);
    delay(400);
  }
  digitalWrite(YELLOW, LOW);

  if (found == 3) {
    digitalWrite(RED, LOW);
    digitalWrite(GREEN, HIGH);
    int tune[] = {523, 659, 784, 1047};
    for (int i = 0; i < 4; i++) { tone(BUZZER, tune[i], 150); delay(180); }
    delay(3000);
    newSafe();
  }
}

void setup() {
  pinMode(CLK, INPUT_PULLUP);
  pinMode(DT, INPUT_PULLUP);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  pinMode(GREEN, OUTPUT);
  pinMode(YELLOW, OUTPUT);
  pinMode(RED, OUTPUT);
  Serial.begin(9600);
  randomSeed(analogRead(A5));
  lastClk = digitalRead(CLK);
  newSafe();
}

void loop() {
  int clk = digitalRead(CLK);
  if (clk != lastClk && clk == LOW) {         // the knob just clicked
    if (digitalRead(DT) != clk) dial++;       // DT is behind: turning one way
    else dial--;                              // DT got there first: the other way
    dial = (dial + TOP) % TOP;
    tick();
  }
  lastClk = clk;

  if (digitalRead(BUTTON) == LOW) {
    tryNumber();
    while (digitalRead(BUTTON) == LOW) {}     // wait until you let go
    delay(30);
  }
  delay(1);
}
