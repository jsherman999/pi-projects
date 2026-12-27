# Robot radar: the screen part
# Run it on the home base computer:  python3 radar_screen.py
import math
import tkinter as tk

import serial
from serial.tools import list_ports

WIDTH, HEIGHT, RANGE_CM = 900, 500, 100
CX, CY, R = WIDTH // 2, HEIGHT - 30, HEIGHT - 70

ports = [p.device for p in list_ports.comports() if "ACM" in p.device or "usb" in p.device]
if not ports:
    raise SystemExit("I can't find the Snapino. Is the USB cable plugged in?")
snapino = serial.Serial(ports[0], 9600, timeout=0)

window = tk.Tk()
window.title("Robot radar")
screen = tk.Canvas(window, width=WIDTH, height=HEIGHT, bg="#08233f", highlightthickness=0)
screen.pack()

seen = {}          # the last distance at each angle
now = 90           # where the radar is pointing
leftover = ""


def spot(angle, cm):
    """Turn an angle and a distance into a place on the screen."""
    a = math.radians(angle)
    far = R * cm / RANGE_CM
    return CX + far * math.cos(a), CY - far * math.sin(a)


def read_snapino():
    global now, leftover
    leftover += snapino.read(500).decode(errors="ignore")
    *lines, leftover = leftover.split("\n")
    for line in lines:
        try:
            angle, cm = (int(n) for n in line.split(","))
        except ValueError:
            continue           # half a message: skip it
        now = angle
        seen[angle] = cm


def draw():
    read_snapino()
    screen.delete("all")
    for ring in (25, 50, 75, 100):
        r = R * ring / RANGE_CM
        screen.create_arc(CX - r, CY - r, CX + r, CY + r, start=0, extent=180, outline="#3d78b4")
        screen.create_text(CX + r, CY + 14, text=f"{ring} cm", fill="#9cc4ea")
    for angle, cm in seen.items():
        if 0 < cm <= RANGE_CM:
            x, y = spot(angle, cm)
            screen.create_oval(x - 6, y - 6, x + 6, y + 6, fill="#ffc72c", outline="")
    screen.create_line(CX, CY, *spot(now, RANGE_CM), fill="white", width=2)
    window.after(40, draw)


draw()
window.mainloop()
