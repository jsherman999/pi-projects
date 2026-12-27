# Magic lamp: movement turns on a smart plug
import asyncio
import os

from gpiozero import MotionSensor
from kasa import Discover

PLUG = "192.168.1.50"      # change this to your plug's address
STAY_ON = 60               # seconds after the last movement

# An adult sets these two outside the program, so no password is saved in here
USER = os.environ.get("KASA_USERNAME")
PASSWORD = os.environ.get("KASA_PASSWORD")

sensor = MotionSensor(17)


async def main():
    lamp = await Discover.discover_single(PLUG, username=USER, password=PASSWORD)
    await lamp.update()
    print(f"Found the plug called {lamp.alias}. Walk past the sensor.")
    quiet = 0
    try:
        while True:
            if sensor.motion_detected:
                quiet = 0
                if not lamp.is_on:
                    print("Movement! Lamp on.")
                    await lamp.turn_on()
                    await lamp.update()
            else:
                quiet += 1
                if lamp.is_on and quiet >= STAY_ON:
                    print("All quiet. Lamp off.")
                    await lamp.turn_off()
                    await lamp.update()
            await asyncio.sleep(1)
    finally:
        await lamp.disconnect()


try:
    asyncio.run(main())
except KeyboardInterrupt:
    print("Stopped.")
