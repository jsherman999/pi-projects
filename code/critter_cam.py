# Critter cam: take a photo when something moves
import time
from datetime import datetime
from pathlib import Path

import numpy as np
from picamera2 import Picamera2

SENSITIVITY = 12        # lower number = smaller movements count
REST = 3                # seconds to wait between photos
FOLDER = Path.home() / "critters"
FOLDER.mkdir(exist_ok=True)

W, H = 320, 240         # a small copy of the picture, quick to compare

camera = Picamera2()
camera.configure(camera.create_video_configuration(
    main={"size": (1920, 1080), "format": "RGB888"},
    lores={"size": (W, H), "format": "YUV420"},
))
camera.start()
time.sleep(2)           # let the camera get used to the light


def look():
    """The small picture, brightness only (no color)."""
    return camera.capture_array("lores")[:H, :W].astype(int)


before = look()
print("Watching. Press Ctrl and C together to stop.")
try:
    while True:
        time.sleep(0.2)
        now = look()
        change = np.abs(now - before).mean()     # average change per pixel
        before = now
        if change > SENSITIVITY:
            name = FOLDER / datetime.now().strftime("%Y-%m-%d_%H-%M-%S.jpg")
            camera.capture_file(str(name))
            print(f"Movement {change:.1f}. Saved {name.name}")
            time.sleep(REST)
            before = look()
except KeyboardInterrupt:
    camera.stop()
