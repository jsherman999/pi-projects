// LED Snake
// Board: Arduino UNO (your Snapino)
// Library: FastLED

#include <FastLED.h>

const int DATA_PIN = 6;
const int STICK_X = A0;
const int STICK_Y = A1;
const int SIZE = 16;
const int COUNT = SIZE * SIZE;

CRGB leds[COUNT];

byte bodyX[100];               // the snake: one x and one y for each piece
byte bodyY[100];
int snakeLength = 3;
int dx = 1, dy = 0;            // which way it is heading
byte foodX, foodY;
unsigned long lastMove = 0;
int pace = 220;                // milliseconds between moves

// The LEDs are one long string that zigzags, so every second row runs backward
int ledNumber(int x, int y) {
  if (y % 2 == 0) return y * SIZE + x;
  return y * SIZE + (SIZE - 1 - x);
}

bool onSnake(int x, int y) {
  for (int i = 0; i < snakeLength; i++) {
    if (bodyX[i] == x && bodyY[i] == y) return true;
  }
  return false;
}

void placeFood() {
  do {
    foodX = random(SIZE);
    foodY = random(SIZE);
  } while (onSnake(foodX, foodY));
}

void newGame() {
  snakeLength = 3;
  for (int i = 0; i < snakeLength; i++) {
    bodyX[i] = 8 - i;
    bodyY[i] = 8;
  }
  dx = 1;
  dy = 0;
  pace = 220;
  placeFood();
}

void readStick() {
  int sx = analogRead(STICK_X) - 512;     // 0 in the middle
  int sy = analogRead(STICK_Y) - 512;
  if (abs(sx) < 200 && abs(sy) < 200) return;
  if (abs(sx) > abs(sy)) {
    if (dx == 0) { dx = sx > 0 ? 1 : -1; dy = 0; }
  } else {
    if (dy == 0) { dy = sy > 0 ? 1 : -1; dx = 0; }
  }
}

void gameOver() {
  for (int i = 0; i < 3; i++) {
    fill_solid(leds, COUNT, CRGB(20, 0, 0));
    FastLED.show();
    delay(200);
    FastLED.clear(true);
    delay(200);
  }
  newGame();
}

void moveSnake() {
  int x = bodyX[0] + dx;
  int y = bodyY[0] + dy;
  if (x < 0 || y < 0 || x >= SIZE || y >= SIZE || onSnake(x, y)) {
    gameOver();
    return;
  }
  bool ate = (x == foodX && y == foodY);
  if (ate && snakeLength < 100) snakeLength++;
  for (int i = snakeLength - 1; i > 0; i--) {   // each piece follows the one ahead
    bodyX[i] = bodyX[i - 1];
    bodyY[i] = bodyY[i - 1];
  }
  bodyX[0] = x;
  bodyY[0] = y;
  if (ate) {
    placeFood();
    pace = max(80, pace - 8);                   // a little faster each time
  }
}

void draw() {
  FastLED.clear();
  leds[ledNumber(foodX, foodY)] = CRGB(255, 60, 0);
  for (int i = 0; i < snakeLength; i++) {
    leds[ledNumber(bodyX[i], bodyY[i])] = (i == 0) ? CRGB(120, 255, 120) : CRGB(0, 120, 40);
  }
  FastLED.show();
}

void setup() {
  FastLED.addLeds<WS2812B, DATA_PIN, GRB>(leds, COUNT);
  FastLED.setBrightness(40);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, 2000);   // never use more than 2 amps
  randomSeed(analogRead(A5));
  newGame();
}

void loop() {
  readStick();
  if (millis() - lastMove > (unsigned long)pace) {
    lastMove = millis();
    moveSnake();
    draw();
  }
}
