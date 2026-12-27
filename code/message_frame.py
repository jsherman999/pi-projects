# Message frame: a web page that writes on the e-paper screen
import sys
import textwrap
import threading
import time
from pathlib import Path

from flask import Flask, redirect, render_template_string, request
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path.home() / "e-Paper/RaspberryPi_JetsonNano/python/lib"))
from waveshare_epd import epd7in5_V2

REST = 180                 # the screen needs 3 minutes between pictures
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

PAGE = """
<!doctype html><meta name="viewport" content="width=device-width">
<title>Message frame</title>
<body style="font:20px sans-serif;max-width:30em;margin:2em auto;padding:0 1em">
<h1>Write on the frame</h1>
<form method="post">
  <p><textarea name="message" maxlength="160" rows="4" style="width:100%;font:inherit">{{ text }}</textarea>
  <p><label>From <input name="who" maxlength="20" style="font:inherit" value="{{ who }}"></label>
  <p><button style="font:inherit;padding:.5em 1em">Send to the frame</button>
</form>
<p>{{ note }}</p>
"""

app = Flask(__name__)
latest = {"text": "Hello, family!", "who": "The frame"}
changed = threading.Event()
changed.set()


def make_picture(screen, message):
    """Draw the message as a black and white picture the size of the screen."""
    picture = Image.new("1", (screen.width, screen.height), 255)
    pen = ImageDraw.Draw(picture)
    words = message["text"]
    size = 90 if len(words) < 30 else 64 if len(words) < 80 else 46
    font = ImageFont.truetype(FONT, size)
    lines = textwrap.wrap(words, width=int(1120 / size))
    y = max(30, (400 - len(lines) * size * 1.2) / 2)
    for line in lines:
        pen.text((screen.width / 2, y), line, font=font, fill=0, anchor="ma")
        y += size * 1.2
    pen.text((screen.width - 30, screen.height - 50), "from " + message["who"],
             font=ImageFont.truetype(FONT, 28), fill=0, anchor="ra")
    return picture


def screen_worker():
    """Wait for a new message, draw it, then rest."""
    screen = epd7in5_V2.EPD()
    while True:
        changed.wait(timeout=20 * 60 * 60)      # redraw at least once a day
        changed.clear()
        screen.init()
        screen.display(screen.getbuffer(make_picture(screen, dict(latest))))
        screen.sleep()                          # never leave the screen powered up
        time.sleep(REST)


@app.route("/", methods=["GET", "POST"])
def home():
    if request.method == "POST":
        latest["text"] = request.form.get("message", "").strip()[:160] or "(blank)"
        latest["who"] = request.form.get("who", "").strip()[:20] or "someone"
        changed.set()
        return redirect("/")
    note = "The frame may take up to 3 minutes to change."
    return render_template_string(PAGE, text=latest["text"], who=latest["who"], note=note)


threading.Thread(target=screen_worker, daemon=True).start()
app.run(host="0.0.0.0", port=8000)
