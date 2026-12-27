# Plane wall: a live radar of the planes overhead on the 64 x 64 panel
import json
import math
import time
import urllib.request

from PIL import Image, ImageDraw, ImageFont
from rgbmatrix import RGBMatrix, RGBMatrixOptions

SKY = "http://localhost/tar1090/data/aircraft.json"   # use the radio Pi's address if it is a different Pi
RANGE = 40              # how many nautical miles from the middle to the edge

options = RGBMatrixOptions()
options.rows = options.cols = 64
options.hardware_mapping = "regular"
options.gpio_slowdown = 4
options.brightness = 40
options.disable_hardware_pulsing = True
matrix = RGBMatrix(options=options)
canvas = matrix.CreateFrameCanvas()
font = ImageFont.load_default(size=10)


def get_planes():
    """Every plane we know the position of, nearest first."""
    with urllib.request.urlopen(SKY, timeout=5) as answer:
        planes = json.load(answer)["aircraft"]
    near = [p for p in planes if "r_dst" in p and "r_dir" in p]
    return sorted(near, key=lambda p: p["r_dst"])


def place(plane):
    """Turn distance and direction into a dot. North is up."""
    a = math.radians(plane["r_dir"])
    far = plane["r_dst"] / RANGE * 27
    return 32 + far * math.sin(a), 27 - far * math.cos(a)


while True:
    try:
        planes = get_planes()
    except (OSError, ValueError, KeyError):
        planes = []
    picture = Image.new("RGB", (64, 64))
    pen = ImageDraw.Draw(picture)
    pen.ellipse((5, 0, 59, 54), outline=(0, 30, 60))
    pen.point((32, 27), fill=(255, 255, 255))
    for plane in planes:
        if plane["r_dst"] <= RANGE:
            x, y = place(plane)
            low = plane.get("alt_baro", 0) in ("ground",) or plane.get("alt_baro", 99999) < 10000
            pen.rectangle((x, y, x + 1, y + 1), fill=(255, 120, 0) if low else (0, 160, 255))
    if planes:
        name = planes[0].get("flight", planes[0].get("hex", "")).strip()
        pen.text((32, 64), name, font=font, fill=(255, 200, 40), anchor="mb")
    canvas.SetImage(picture)
    canvas = matrix.SwapOnVSync(canvas)
    time.sleep(1)
