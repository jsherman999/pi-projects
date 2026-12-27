# Gray photo stream: color photos in, four-gray pictures out
import sys
import threading
import time
from pathlib import Path

from flask import Flask, redirect, request
from PIL import Image, ImageEnhance, ImageOps

sys.path.insert(0, str(Path.home() / "e-Paper/RaspberryPi_JetsonNano/python/lib"))
from waveshare_epd import epd7in5_V2

FOLDER = Path.home() / "photos"
FOLDER.mkdir(exist_ok=True)
SIZE = (800, 480)
REST = 180                              # the screen needs 3 minutes between pictures

GRAYS = (0, 85, 170, 255)               # black, dark gray, light gray, white
CODES = (0x00, 0x80, 0xC0, 0xFF)        # the screen's own numbers for the same four
palette = Image.new("P", (1, 1))
palette.putpalette([part for gray in GRAYS for part in (gray, gray, gray)])

PAGE = """
<!doctype html><meta name="viewport" content="width=device-width">
<title>Gray photo stream</title>
<body style="font:20px sans-serif;max-width:30em;margin:2em auto;padding:0 1em">
<h1>Send photos to the frame</h1>
<form method="post" enctype="multipart/form-data">
  <p><input type="file" name="photos" accept="image/jpeg,image/png" multiple style="font:inherit">
  <p><button style="font:inherit;padding:.5em 1em">Send photos</button>
</form>
<p>New photos go to the front of the line. The picture changes every 3 minutes.</p>
"""


def to_four_grays(photo):
    """The whole trick: color, to brightness, to four grays with scattered dots."""
    photo = ImageOps.exif_transpose(photo).convert("RGB")       # turn it the right way up
    if photo.width >= photo.height:
        photo = ImageOps.fit(photo, SIZE)                       # fill the screen
    else:
        photo = ImageOps.pad(photo, SIZE, color="white")        # tall photo: white sides
    gray = ImageOps.autocontrast(photo.convert("L"), cutoff=1)  # use the full range
    gray = ImageEnhance.Brightness(gray).enhance(1.1)           # e-paper looks a bit dark
    dots = gray.convert("RGB").quantize(palette=palette, dither=Image.Dither.FLOYDSTEINBERG)
    codes = bytes(CODES) + bytes(256 - len(CODES))
    return Image.frombytes("L", SIZE, dots.tobytes().translate(codes))


def next_photo(shown):
    """Any new photo first. Otherwise the one that has waited longest."""
    photos = [p for p in FOLDER.iterdir() if p.suffix.lower() in (".jpg", ".jpeg", ".png")]
    if not photos:
        return None
    return min(photos, key=lambda p: (shown.get((p.name, p.stat().st_mtime), 0), -p.stat().st_mtime))


def screen_worker():
    screen, shown = epd7in5_V2.EPD(), {}
    while True:
        path = next_photo(shown)
        if path is None:
            time.sleep(5)
            continue
        shown[(path.name, path.stat().st_mtime)] = time.time()
        try:
            with Image.open(path) as photo:
                picture = to_four_grays(photo)
        except OSError as problem:                  # a broken or half-copied file
            print("Skipping", path.name, problem)
            time.sleep(5)
            continue
        print("Showing", path.name)
        screen.init_4Gray()
        screen.display_4Gray(screen.getbuffer_4Gray(picture))
        screen.sleep()
        time.sleep(REST)


app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024        # 100 MB at a time


@app.route("/", methods=["GET", "POST"])
def home():
    for number, upload in enumerate(request.files.getlist("photos")):
        try:
            photo = ImageOps.exif_transpose(Image.open(upload.stream)).convert("RGB")
        except (OSError, Image.DecompressionBombError):
            continue                                        # not a photo, so ignore it
        photo.thumbnail((1600, 1600))                       # plenty for an 800-dot screen
        photo.save(FOLDER / f"{time.time_ns()}-{number}.jpg", quality=90)
    return redirect("/") if request.method == "POST" else PAGE


threading.Thread(target=screen_worker, daemon=True).start()
app.run(host="0.0.0.0", port=8000)
