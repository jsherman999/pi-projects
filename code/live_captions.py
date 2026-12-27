# Live captions: speech becomes big words on a screen, with no internet
import argparse
import json
import queue
import socket
import tkinter as tk
from pathlib import Path

from moonshine_voice import MicTranscriber, ModelArch

BRAINS = {                                  # bigger = fewer mistakes, but slower
    "tiny": ModelArch.TINY_STREAMING,
    "small": ModelArch.SMALL_STREAMING,
    "medium": ModelArch.MEDIUM_STREAMING,
}
options = argparse.ArgumentParser()
options.add_argument("--brain", choices=BRAINS, default="small")
options.add_argument("--letters", type=int, default=56, help="how tall the words are")
options.add_argument("--sign", help="address of a Pi that is running caption_sign.py")
args = options.parse_args()

SIGN_PORT = 5005
sign = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
heard = queue.Queue()                       # words wait here until the screen is ready
finished = []                               # sentences that will not change any more
total = 0                                   # how many sentences so far
paused = False

# One name on each line. Knowing them in advance helps a lot.
names_file = Path.home() / "names.txt"
names = names_file.read_text().replace(",", " ").splitlines() if names_file.exists() else []
names = [name.strip() for name in names if name.strip()]

print("Loading. The first time takes a few minutes, because it downloads the model.")
ear = MicTranscriber().language("en").model_arch(BRAINS[args.brain])
ear.on_text(lambda text: heard.put(("live", text)))
ear.on_line(lambda line: heard.put(("done", line.text)))
ear.on_error(lambda problem: print("Listening problem:", problem))
ear.load()
if names:
    ear.set_keyterms(names)
ear.start()

window = tk.Tk()
window.title("Live captions")
window.attributes("-fullscreen", True)
page = tk.Text(window, bg="black", fg="white", wrap="word", bd=0, padx=24, pady=16,
               font=("DejaVu Sans", -args.letters, "bold"), cursor="none", takefocus=0)
page.pack(fill="both", expand=True)
page.tag_config("live", foreground="#ffd75e")     # yellow words may still change
page.tag_config("note", foreground="#9fd2ff")


def draw(live=""):
    page.config(state="normal")
    page.delete("1.0", "end")
    for line in finished:
        page.insert("end", line + "\n")
    page.insert("end", "Paused. Tap to listen." if paused else live, "note" if paused else "live")
    page.see("end")
    page.config(state="disabled")
    if args.sign:
        words = {"total": total, "done": [line[-300:] for line in finished[-3:]],
                 "live": "" if paused else live[-300:]}
        try:
            sign.sendto(json.dumps(words).encode(), (args.sign, SIGN_PORT))
        except OSError as problem:
            print("Could not reach the sign:", problem)


def check():
    """Ten times a second, show whatever has been heard."""
    global total
    news = None
    while not heard.empty():
        kind, text = heard.get()
        if paused:
            continue
        if kind == "done" and text.strip():
            finished.append(text.strip())
            total += 1
            del finished[:-6]               # keep the last six, forget the rest
        news = text if kind == "live" else ""
    if news is not None:
        draw(news)
    window.after(100, check)


def pause(event=None):
    global paused
    paused = not paused
    ear.mute(paused)
    draw()


window.bind("<Button-1>", pause)            # tap anywhere
window.bind("<space>", pause)
window.bind("<Escape>", lambda event: window.destroy())
draw("Listening")
check()
try:
    window.mainloop()
finally:
    ear.stop()
    ear.close()
