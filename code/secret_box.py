# Secret box: a card opens the latch
import sys
import time
from pathlib import Path

from gpiozero import LED, AngularServo

# SunFounder's card reader program lives in the Raphael Kit folder
sys.path.insert(0, str(Path.home() / "raphael-kit" / "python"))
import MFRC522

ALLOWED = {
    # "9BF6210B": "Blue card",
}

CLOSED, OPEN = 0, 90    # servo positions, change them to suit your latch

red = LED(23)
green = LED(24)
latch = AngularServo(18, min_angle=0, max_angle=180,
                     min_pulse_width=0.0005, max_pulse_width=0.0025,
                     initial_angle=None)
reader = MFRC522.MFRC522()


def move(angle):
    latch.angle = angle
    time.sleep(0.6)
    latch.detach()      # relax the motor so it does not buzz


def read_card():
    """Return the card's ID, or None if there is no card."""
    status, _ = reader.MFRC522_Request(reader.PICC_REQIDL)
    if status != reader.MI_OK:
        return None
    status, uid = reader.MFRC522_SelectTagSN()
    if status != reader.MI_OK:
        return None
    return "".join(f"{number:02X}" for number in uid)


move(CLOSED)
red.on()
print("Hold a card near the reader. Press Ctrl and C together to stop.")
try:
    while True:
        card = read_card()
        if card in ALLOWED:
            print(f"Hello, {ALLOWED[card]}")
            red.off()
            green.on()
            move(OPEN)
            time.sleep(5)
            move(CLOSED)
            green.off()
            red.on()
        elif card:
            print(f"Unknown card {card}")
            red.blink(0.1, 0.1, n=5, background=False)
            red.on()
        time.sleep(0.3)
except KeyboardInterrupt:
    red.off()
    green.off()
