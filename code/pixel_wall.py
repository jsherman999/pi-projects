# Pixel wall: Conway's Game of Life on the 64 x 64 panel
import colorsys
import random
import time
from collections import Counter

from rgbmatrix import RGBMatrix, RGBMatrixOptions

SIZE = 64

options = RGBMatrixOptions()
options.rows = SIZE
options.cols = SIZE
options.hardware_mapping = "regular"      # how the Seengreat board is wired
options.gpio_slowdown = 4                 # try 2 or 3 for a smoother picture
options.brightness = 40                   # keep it low: easier on eyes and power
options.disable_hardware_pulsing = True   # lets it run without turning off Pi sound
matrix = RGBMatrix(options=options)
canvas = matrix.CreateFrameCanvas()


def random_world():
    """A dictionary of living cells: each place, and how long it has been alive."""
    return {(x, y): 0 for x in range(SIZE) for y in range(SIZE) if random.random() < 0.25}


def next_world(cells):
    neighbors = Counter(
        ((x + dx) % SIZE, (y + dy) % SIZE)
        for x, y in cells
        for dx in (-1, 0, 1)
        for dy in (-1, 0, 1)
        if dx or dy
    )
    # Alive next time if it has 3 neighbors, or 2 and it was already alive
    return {
        place: cells.get(place, -1) + 1
        for place, count in neighbors.items()
        if count == 3 or (count == 2 and place in cells)
    }


def color_for(age):
    """New cells are yellow. They cool toward blue as they get older."""
    hue = 0.13 + min(age, 60) / 60 * 0.5
    return [int(255 * c) for c in colorsys.hsv_to_rgb(hue, 1, 1)]


world = random_world()
turns = 0
print("Press Ctrl and C together to stop.")
try:
    while True:
        canvas.Clear()
        for (x, y), age in world.items():
            canvas.SetPixel(x, y, *color_for(age))
        canvas = matrix.SwapOnVSync(canvas)      # show the finished picture all at once
        world = next_world(world)
        turns += 1
        if turns > 600 or len(world) < 20:       # start again when it gets dull
            world, turns = random_world(), 0
        time.sleep(0.05)
except KeyboardInterrupt:
    matrix.Clear()
