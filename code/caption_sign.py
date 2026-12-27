# Caption sign: shows words from live_captions.py on the 64 x 64 LED panel
import json
import socket
import sys
import time

from PIL import Image, ImageDraw, ImageFont
from rgbmatrix import RGBMatrix, RGBMatrixOptions

STYLE = sys.argv[1] if len(sys.argv) > 1 else "stack"     # "stack" or "scroll"
SPEED = 45                       # scroll only: lights moved per second
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SIZE, ROWS, ROW = 64, 5, 12
WHITE, YELLOW = (255, 255, 255), (255, 190, 40)

small = ImageFont.truetype(FONT, 10)
big = ImageFont.truetype(FONT, 28)

options = RGBMatrixOptions()
options.rows = options.cols = SIZE
options.hardware_mapping = "regular"
options.gpio_slowdown = 4
options.brightness = 40
options.disable_hardware_pulsing = True
matrix = RGBMatrix(options=options)
canvas = matrix.CreateFrameCanvas()

ear = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
ear.bind(("", 5005))
ear.setblocking(False)


def wrap(sentence):
    """Split a sentence into rows that fit across the panel."""
    rows = [""]
    for word in sentence.split():
        longer = (rows[-1] + " " + word).strip()
        if rows[-1] and small.getlength(longer) > SIZE:
            rows.append(word)
        else:
            rows[-1] = longer
    return rows


def stack(news):
    """The newest rows at the bottom. Older rows move up only when a row fills."""
    picture = Image.new("RGB", (SIZE, SIZE))
    pen = ImageDraw.Draw(picture)
    rows = [(row, WHITE) for sentence in news["done"] for row in wrap(sentence)]
    if news["live"]:
        rows += [(row, YELLOW) for row in wrap(news["live"])]     # may still change
    for i, (row, color) in enumerate(rows[-ROWS:]):
        pen.text((0, i * ROW + 2), row, font=small, fill=color)
    return picture


def scroll(text, x):
    """One line of huge letters, sliding left."""
    picture = Image.new("RGB", (SIZE, SIZE))
    ImageDraw.Draw(picture).text((x, 32), text, font=big, fill=WHITE, anchor="lm")
    return picture


news, waiting, seen = {"total": 0, "done": [], "live": ""}, "", 0
x = SIZE
print("Waiting for words. Press Ctrl and C together to stop.")
try:
    while True:
        try:
            while True:                            # read everything that has arrived
                news = json.loads(ear.recv(4096))
        except BlockingIOError:
            pass
        except ValueError:
            continue                               # not a message for us
        if STYLE == "scroll":
            fresh = news["total"] - seen           # new sentences join the end of the line
            if fresh:
                waiting += "   ".join(news["done"][-fresh:] if fresh > 0 else []) + "   "
                seen = news["total"]
            picture = scroll(waiting[:40], x)
            x -= 1
            if waiting and x < -big.getlength(waiting[0]):
                x += big.getlength(waiting[0])     # that letter has gone, so forget it
                waiting = waiting[1:]
            if not waiting:
                x = SIZE
            time.sleep(1 / SPEED)
        else:
            picture = stack(news)
            time.sleep(0.05)
        canvas.SetImage(picture)
        canvas = matrix.SwapOnVSync(canvas)
except KeyboardInterrupt:
    matrix.Clear()
