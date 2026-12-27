# Mission control: listen to the reporter, then tell the whole house
import os

import paho.mqtt.client as mqtt
import serial
from serial.tools import list_ports

PASSWORD = os.environ["HOUSE_PASSWORD"]      # an adult sets this outside the program


def color_for(f):
    """Blue when it is cold, orange when it is warm, red when it is hot."""
    if f < 64:
        return "0,0,60"
    if f < 72:
        return "0,50,20"
    if f < 80:
        return "60,30,0"
    return "70,0,0"


def connected(client, userdata, flags, reason, properties):
    print("Connected to the message center:", reason)
    client.subscribe("house/#")              # the # means "everything about the house"


def heard(client, userdata, message):
    print(f"  {message.topic}: {message.payload.decode()}")


ports = [p.device for p in list_ports.comports() if "ACM" in p.device or "usb" in p.device]
if not ports:
    raise SystemExit("I can't find the Snapino. Is the USB cable plugged in?")
snapino = serial.Serial(ports[0], 9600, timeout=5)

house = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
house.username_pw_set("workbench", PASSWORD)
house.on_connect = connected
house.on_message = heard
house.connect("localhost")
house.loop_start()                           # keep listening in the background

print("Press Ctrl and C together to stop.")
try:
    while True:
        line = snapino.readline().decode(errors="ignore").strip()
        try:
            f, wet, light = (float(n) for n in line.split(","))
        except ValueError:
            continue                         # half a message: skip it
        house.publish("house/temperature", f"{f:.0f}", retain=True)
        house.publish("house/humidity", f"{wet:.0f}", retain=True)
        house.publish("house/light", f"{light:.0f}", retain=True)
        house.publish("house/color", color_for(f), retain=True)
except KeyboardInterrupt:
    house.loop_stop()
