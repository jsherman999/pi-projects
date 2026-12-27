# First tricks: a little show you can rearrange
import time

from pidog import Pidog

dog = Pidog()


def trick(name, times=1, speed=60):
    print(name)
    dog.do_action(name, step_count=times, speed=speed)
    dog.wait_all_done()


try:
    dog.rgb_strip.set_mode("breath", "pink", bps=1)
    trick("stand")
    trick("stretch")
    dog.speak("single_bark_1", 80)
    trick("wag_tail", times=10, speed=90)
    trick("sit")
    trick("tilting_head", times=2)
    trick("push_up", times=3, speed=80)
    dog.speak("pant", 80)
    time.sleep(1)
    trick("lie")
finally:
    dog.close()        # always relax the motors, even if something went wrong
