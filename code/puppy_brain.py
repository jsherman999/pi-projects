# Puppy brain: four moods and the rules for changing between them
import time

from pidog import Pidog

dog = Pidog()


def resting():
    dog.rgb_strip.set_mode("breath", "white", bps=0.3)
    dog.do_action("lie", speed=50)


def curious():
    dog.rgb_strip.set_mode("breath", "yellow", bps=1)
    dog.do_action("sit", speed=60)
    dog.do_action("tilting_head", step_count=2, speed=60)


def happy():
    dog.rgb_strip.set_mode("breath", "pink", bps=2)
    dog.speak("pant", 80)
    dog.do_action("wag_tail", step_count=20, speed=95)


def nervous():
    dog.rgb_strip.set_mode("boom", "red", bps=2)
    dog.speak("confused_1", 80)
    dog.do_action("backward", step_count=2, speed=70)


DO = {"resting": resting, "curious": curious, "happy": happy, "nervous": nervous}


def choose(mood, cm, touch, seconds):
    """Read the senses and decide on the next mood. The order matters."""
    if touch != "N":
        return "happy"                       # someone is stroking me
    if 0 < cm < 12:
        return "nervous"                     # too close!
    if 0 < cm < 50:
        return "curious"                     # who is that?
    if seconds > 8:
        return "resting"                     # nothing going on
    return mood                              # otherwise stay as I am


mood = "resting"
since = time.time()
DO[mood]()
print("Press Ctrl and C together to stop.")
try:
    while True:
        cm = dog.ultrasonic.read_distance()
        touch = dog.dual_touch.read()
        new_mood = choose(mood, cm, touch, time.time() - since)
        if new_mood != mood:
            print(f"{mood} -> {new_mood}  (distance {cm:.0f} cm, touch {touch})")
            mood, since = new_mood, time.time()
            DO[mood]()
            dog.wait_all_done()
        time.sleep(0.1)
except KeyboardInterrupt:
    pass
finally:
    dog.stop_and_lie()
    dog.close()
