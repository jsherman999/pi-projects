// Medium projects.
PROJECTS.push({
  id: 'snake', name: 'LED Snake arcade', kind: ['games'], level: 2, time: 'An afternoon', brain: 'Snapino', art: ['ws2812', 'joystick'],
  gear: ['snapino', 'ws2812', 'sensorkit', 'raphael', 'psu'], uses: { snapino: 1, psu: 1 }, setup: 'arduino', team: true,
  one: 'The classic snake game on a wall of 256 lights.',
  intro: 'You steer a glowing snake with a real joystick. The trick is that the panel is not really a grid. It is one long string of lights folded back and forth, and your program has to know which light is where.',
  learn: ['How one wire can control 256 lights', 'Why big lights need their own power supply', 'How a snake is only a list of places'],
  need: ['Snapino and USB cable', 'One 16 × 16 LED panel', '5V 4A power supply', 'Joystick, from the 37-sensor kit', 'Breadboard, jumper wires and one 220 Ω resistor, from the Raphael kit'],
  extras: [['Barrel jack to screw terminal adapter (5.5 × 2.1 mm)', '$5 to $8', 'Connects the round power plug to bare wires with no soldering.'], ['White paper or thin foam', 'free', 'Optional. A sheet in front turns dots into soft squares.']],
  caution: 'At full white this panel could draw about 15 amps, far more than the supply can give. The program caps it at 2 amps. Leave that line in.',
  sim: { kind: 'snake', title: 'Try it: play it here first', say: 'Use the arrow keys or the pad. Then press “Show the hidden string” to see how the 256 lights are really joined.' },
  diagram: {
    nodes: [
      { id: 'joy', art: 'joystick', x: 14, y: 16, w: 170, name: 'Joystick', r: ['5V', 'X', 'Y', 'GND'] },
      { id: 'uno', art: 'snapino', x: 262, y: 20, w: 200, name: 'Snapino', l: ['5V', 'A0', 'A1', 'GND'], r: ['6', 'GND '] },
      { id: 'pan', art: 'ws2812', x: 536, y: 14, w: 170, min: 120, name: 'LED panel', l: ['data in', '5V', 'GND'] },
      { id: 'res', art: 'resistor', x: 290, y: 176, w: 150, min: 50, name: '220 Ω resistor', r: ['in', 'out'] },
      { id: 'psu', art: 'psu', x: 14, y: 290, w: 170, name: '5V 4A supply', r: ['plug'] },
      { id: 'ad', art: 'adapter', x: 290, y: 280, w: 170, name: 'Screw adapter', l: ['socket'], r: ['+', '−'] }
    ],
    wires: [
      ['uno.5V', 'joy.5V', 'power', 'stick'], ['joy.X', 'uno.A0', 'data', 'stick'], ['joy.Y', 'uno.A1', 'data2', 'stick'], ['joy.GND', 'uno.GND', 'ground', 'stick'],
      ['psu.plug', 'ad.socket', 'power', 'power', { label: 'plug in last', dy: -14 }], ['ad.+', 'pan.5V', 'power', 'power'], ['pan.GND', 'ad.−', 'ground', 'power'],
      ['uno.GND ', 'ad.−', 'ground', 'data', { bend: 40 }], ['uno.6', 'res.in', 'data', 'data', { bend: -10 }], ['res.out', 'pan.data in', 'data', 'data']
    ],
    note: 'The panel gets its power from the big supply, not from the Snapino. The black wire between them matters: both need to agree on what zero volts means.'
  },
  steps: [
    { id: 'stick', t: 'Connect the joystick', wires: true, do: ['Unplug everything first.', 'Joystick 5V (or VCC) goes to the Snapino’s 5V, and GND to GND.', 'X goes to <b>A0</b> and Y goes to <b>A1</b>. They may be printed as VRx and VRy.', 'Leave the button pin empty for now.'],
      why: 'Inside are two knobs at right angles. Each gives a voltage that the Snapino reads as 0 to 1023, with about 512 in the middle.' },
    { id: 'power', t: 'Wire the big power supply', team: true, wires: true, do: ['Keep the supply <b>unplugged from the wall</b>.', 'Find the panel’s bare red and white wires. Red is 5V. White is ground on this panel.', 'Loosen the adapter’s screws. Red goes in + and white goes in −. Tighten them and tug gently.', 'Make sure no bare metal touches anything else.'],
      why: 'A USB port gives about half an amp. Lights are hungry: each one can use as much as 0.06 amps at full white, and you have 256 of them.' },
    { id: 'data', t: 'Connect the message wire', wires: true, do: ['Find the plug marked <b>DIN</b> on the back of the panel. The one marked DOUT is the wrong end.', 'Run a wire from the Snapino’s GND to the adapter’s − screw. Two wires can share it.', 'Run pin 6 to one end of the resistor on the breadboard. Run the other end to the panel’s green data wire.'],
      why: 'The first light takes the first color it hears and passes the rest along. The second does the same, and so on for all 256. The resistor softens the signal so the first light is not damaged by a sudden spike.' },
    { id: 'load', t: 'Load the game', do: ['In the Library Manager, install <b>FastLED</b>.', 'Paste this into a new sketch and upload it.', 'Plug the big supply into the wall.'], code: 'led_snake.ino',
      check: 'A short green snake crosses the panel, and one orange dot waits to be eaten.',
      read: [['if (y % 2 == 0)', 'Even rows run left to right. Odd rows run right to left.'], ['bodyX[i] = bodyX[i - 1]', 'Each piece of the snake steps to where the piece ahead was.'], ['setMaxPowerInVoltsAndMilliamps(5, 2000)', 'A safety limit. If a picture would use too much power, dim all of it.']] },
    { id: 'aim', t: 'Get the directions right', do: ['Push the stick up. If the snake goes down, swap the <code>1</code> and <code>-1</code> on the <code>dy</code> line of <code>readStick</code>.', 'If the snake looks broken into pieces, your panel’s string runs up and down instead. In <code>ledNumber</code>, trade every x and y.'],
      why: 'Finding out how the hardware is really laid out is a normal part of every project. Engineers call it bring-up.' },
    { id: 'case', t: 'Make it an arcade', do: ['Stand the panel in a shallow box and cover it with white paper.', 'Cut a hole for the joystick.', 'Write a high-score list on the side.'] }
  ],
  stuck: [['No lights at all', 'Check that you used DIN and not DOUT. Then check the black wire between the Snapino and the adapter.'], ['The first few lights flicker', 'Shorten the data wire, and check the ground wire.'], ['The colors are swapped', 'Change <code>GRB</code> to <code>RGB</code> in <code>setup</code>.']],
  more: ['Connect the joystick button to pin 2 and use it to pause.', 'Join the second panel’s DIN to the first one’s DOUT for a longer board. Give it power of its own.', 'Turn it into Tetris or Pong. The <code>ledNumber</code> function works for any game.'],
  src: [['FastLED library', 'https://github.com/FastLED/FastLED'], ['Sensor kit contents', 'https://wiki.keyestudio.com/900852_Keyes_37_in_1_Sensor_Kit_for_Arduino']]
});

PROJECTS.push({
  id: 'radar', name: 'Robot radar', kind: ['robots', 'spy', 'science'], level: 2, time: 'An afternoon', brain: 'Snapino and a computer', art: ['ultrasonic', 'servo'],
  gear: ['snapino', 'sensorkit', 'raphael', 'pi5'], uses: { snapino: 1, sonar: 1, pi5: 1 }, setup: 'arduino',
  one: 'A sweeping sensor that draws a map of whatever is in front of it.',
  intro: 'A small motor turns a distance sensor from side to side like a lighthouse. At every angle the Snapino reports how far away things are, and a program on your computer draws them on a radar screen.',
  learn: ['How a servo motor knows where to point', 'How two computers talk down a wire', 'How angle and distance make a map'],
  need: ['Snapino and USB cable', 'Ultrasonic sensor', 'SG90 servo motor, breadboard and jumper wires, from the Raphael kit', 'The home base computer, or any Raspberry Pi with a screen'],
  extras: [['Double-sided tape or a rubber band', 'free', 'Holds the sensor on the motor.']],
  sim: { kind: 'radar', title: 'Try it: move the objects', say: 'Drag the boxes around the room. The radar only learns about them when the beam sweeps past.' },
  diagram: {
    nodes: [
      { id: 'son', art: 'ultrasonic', x: 14, y: 10, w: 176, name: 'Ultrasonic sensor', r: ['VCC', 'Trig', 'Echo', 'GND'] },
      { id: 'srv', art: 'servo', x: 14, y: 180, w: 176, name: 'Servo motor', r: ['red', 'orange', 'brown'] },
      { id: 'uno', art: 'snapino', x: 262, y: 50, w: 200, name: 'Snapino', l: ['5V', '4', '5', '6', 'GND'], r: ['USB'] },
      { id: 'pi', art: 'monitor7', x: 536, y: 60, w: 170, name: 'Home base', l: ['USB'] }
    ],
    wires: [
      ['uno.5V', 'son.VCC', 'power', 'sonar'], ['uno.4', 'son.Trig', 'data', 'sonar'], ['son.Echo', 'uno.5', 'data2', 'sonar'], ['son.GND', 'uno.GND', 'ground', 'sonar'],
      ['uno.5V', 'srv.red', 'power', 'servo'], ['uno.6', 'srv.orange', 'data3', 'servo'], ['srv.brown', 'uno.GND', 'ground', 'servo'],
      ['uno.USB', 'pi.USB', 'cable', 'screen', { label: 'angle, cm', both: true }]
    ],
    note: SHARE_NOTE
  },
  steps: [
    { id: 'sonar', t: 'Connect the distance sensor', wires: true, do: ['Unplug the Snapino. Run its 5V and GND to the breadboard’s + and − lines.', 'Sensor VCC goes to + and GND to −.', 'Trig goes to pin 4 and Echo to pin 5.', 'Use long wires. This part will be moving.'] },
    { id: 'servo', t: 'Connect the motor', wires: true, do: ['Red goes to the + line and brown to the − line.', 'Orange goes to pin 6.', 'Never turn the motor’s arm by hand while it has power.'],
      why: 'A servo contains a motor, some gears and a knob that measures its own angle. You send it a pulse, and the length of the pulse means “go to this angle”. It keeps adjusting until its own knob agrees.' },
    { id: 'load', t: 'Load the moving part', do: ['Paste this into a new sketch and upload it.', 'Watch the arm sweep. Unplug the USB cable when it is near the middle.', 'Tape the sensor to the arm, facing forward.'], code: 'radar.ino',
      check: 'The Serial Monitor shows pairs of numbers such as <code>45,23</code>.' },
    { id: 'screen', t: 'Start the radar screen', wires: true, do: ['Plug the Snapino into the home base computer. Close the Serial Monitor if it is open.', 'Install two helpers with the first line.', 'Make a file with <code>nano radar_screen.py</code>, paste in the program and save it.', 'Run it with the last line.'], cmd: ['sudo apt install -y python3-serial python3-tk', 'python3 radar_screen.py'], code: 'radar_screen.py',
      check: 'A white line sweeps across the screen, and yellow dots mark anything within a meter.',
      read: [['angle, cm = (int(n) for n in line.split(","))', 'Cut “45,23” at the comma and turn both halves into numbers.'], ['CX + far * math.cos(a)', 'Turn an angle and a distance into left-right. The next part, with <code>sin</code>, gives up-down.']],
      why: 'The two programs are written in different languages and run on different machines. They work together because both agreed on one small rule: angle, comma, distance, new line. That kind of agreement is called a protocol.' },
    { id: 'test', t: 'Map the room', do: ['Stand books and boxes at different places and compare the screen with the room.', 'Try a pillow. Try a glass. Try a box turned at 45 degrees.'],
      why: 'Soft things swallow the sound, and slanted things bounce it away. Stealth aircraft hide from radar with the same two tricks.' }
  ],
  stuck: [['The Snapino restarts when the motor moves', 'The motor is using too much power. Make sure nothing is blocking the arm, and plug USB into the computer directly, not into a hub.'], ['“I can’t find the Snapino”', 'Close the Arduino app on the home base, because it may be holding the port.'], ['The picture is a mirror image', 'In <code>spot</code>, change <code>angle</code> to <code>180 - angle</code>.']],
  more: ['Beep when something comes closer than 20 cm.', 'Remember the empty room, and mark only what has changed. Now it is a burglar alarm.', 'Mount it on a toy car.'],
  src: [['Servo lesson', 'https://docs.sunfounder.com/projects/raphael-kit/en/latest/python/1.3.2_servo_python.html'], ['Snapino manual', 'https://tech.aph.org/snapino/SCSNAPINO_Manual.pdf']]
});

PROJECTS.push({
  id: 'pixelwall', name: 'Pixel wall', kind: ['games', 'science', 'house'], level: 2, time: 'An afternoon', brain: 'Raspberry Pi 4', art: ['panel64', 'seengreat'],
  gear: ['pi4', 'panel64', 'seengreat', 'psu', 'microsd'], uses: { pi4: 1, sd: 1, psu: 1, panel64: 1 }, setup: 'pi', team: true,
  one: 'A bright 4,096-light screen, running a universe with only four rules.',
  intro: 'The Seengreat board and the LED panel in your pile were made for each other. You will join them to the Pi 4 and run the Game of Life, where colorful creatures grow, crash and die out by rules simple enough to write on your hand.',
  learn: ['How big screens trick your eyes', 'How complicated things come from simple rules', 'Why the picture is drawn on a hidden page first'],
  need: ['Raspberry Pi 4 and a microSD card', '64 × 64 LED panel with its ribbon and power cable', 'Seengreat adapter board, tall header and brass posts', '5V 4A power supply'],
  extras: [],
  caution: 'This one supply powers the panel and the Pi together, through the Seengreat board. Do not also plug a USB-C supply into the Pi. Two supplies pushing against each other can damage both.',
  sim: { kind: 'life', title: 'Try it: draw some life', say: 'Draw on the panel, then let it run. Slow the scan right down to see the secret: only two rows are ever lit at once.' },
  diagram: {
    nodes: [
      { id: 'psu', art: 'psu', x: 14, y: 16, w: 176, name: '5V 4A supply', r: ['plug'] },
      { id: 'pi', art: 'pi4', x: 14, y: 166, w: 176, name: 'Raspberry Pi 4', r: ['5V', '40 pins'] },
      { id: 'hat', art: 'seengreat', x: 270, y: 60, w: 196, name: 'Seengreat board', l: ['5V in', '5V to Pi', 'Pi pins'], r: ['power out', 'HUB75'] },
      { id: 'pan', art: 'panel64', x: 540, y: 40, w: 166, min: 120, name: 'LED panel', l: ['power', 'HUB75 in'] }
    ],
    wires: [
      ['hat.5V to Pi', 'pi.5V', 'power', 'stack'], ['pi.40 pins', 'hat.Pi pins', 'data', 'stack'],
      ['hat.HUB75', 'pan.HUB75 in', 'data2', 'panel', { label: 'ribbon', dy: 24 }], ['hat.power out', 'pan.power', 'power', 'panel'],
      ['psu.plug', 'hat.5V in', 'power', 'on']
    ],
    note: 'The Seengreat board stacks straight onto the Pi’s 40 pins. It is drawn beside it here so you can see what goes where.'
  },
  steps: [
    { id: 'soft', t: 'Set up the Pi before you build', do: ['Make a card with <a href="#setup-pi">Set up a Raspberry Pi card</a>, and start the Pi on an ordinary USB-C supply just this once. The Pi 5’s supply works too.', 'Paste these lines one at a time. The last one builds the panel software and takes several minutes.', 'Make the file with <code>nano pixel_wall.py</code> and paste in the program.', 'Shut down with <code>sudo poweroff</code> and <b>unplug the Pi’s own supply</b>.'],
      cmd: ['sudo apt install -y git python3-dev python3-venv cython3 build-essential', 'python3 -m venv --system-site-packages ~/wall', '~/wall/bin/pip install git+https://github.com/hzeller/rpi-rgb-led-matrix'], code: 'pixel_wall.py',
      why: 'Installing first means the Pi has its normal supply while you type. A <code>venv</code> is a private toolbox, so this project’s tools do not get mixed up with another’s.' },
    { id: 'stack', t: 'Stack the boards', team: true, wires: true, do: ['Push the tall header onto the Pi’s 40 pins.', 'Line up the Seengreat board so all 40 pins enter all 40 holes. Look from both sides.', 'Press down evenly, and support it with the brass posts.'],
      why: 'The tall header leaves an air gap, because the Pi 4 gets warm. Being off by one row could send 5 volts to a pin that must never get it, so this is the step to check twice.' },
    { id: 'panel', t: 'Connect the panel', team: true, wires: true, do: ['Find the panel socket with arrows or “IN” printed near it.', 'Push in the ribbon with its red edge next to pin 1. The notch only fits one way.', 'Connect the thick power cable. Red goes to VCC or +, black goes to GND.'] },
    { id: 'on', t: 'Turn it on and run it', wires: true, do: ['Ask an adult to check the stack and the red and black wires.', 'Plug the 5V supply into the round socket on the Seengreat board. The Pi starts too.', 'Connect to the Pi from another computer and run the line below.'], cmd: ['sudo ~/wall/bin/python pixel_wall.py'],
      check: 'The panel fills with yellow cells that turn blue as they get older.',
      read: [['if count == 3 or (count == 2 and place in cells)', 'The whole universe. Three neighbors: be alive. Two: stay as you are. Anything else: be empty.'], ['canvas = matrix.SwapOnVSync(canvas)', 'Draw on a hidden page, then swap it with the visible one. That is why you never see it half drawn.']],
      why: 'The panel can only light two of its rows at a time. The Pi shows rows 1 and 33, then 2 and 34, and so on, hundreds of times a second. Your eyes blend it into one steady picture.' },
    { id: 'play', t: 'Play with the universe', do: ['Press Ctrl and C to stop. Open the file with nano.', 'Change <code>0.25</code> in <code>random_world</code> to start with more or less life.', 'Change <code>count == 3</code> to <code>count in (3, 6)</code>. One tiny rule change makes a very different world.', 'Keep brightness at 40 or lower. That is plenty indoors.'] },
    { id: 'off', t: 'Shut it down properly', do: ['Stop the program, then type <code>sudo poweroff</code>.', 'Wait ten seconds and unplug the supply. Never pull the ribbon out while it is on.'] }
  ],
  stuck: [['Garbled or flickering picture', 'Try <code>gpio_slowdown</code> at 2, 3, 4 and 5. The Pi can be too fast for the panel.'], ['Only half the panel works', 'Check that <code>rows</code> is 64 and the ribbon is pushed in all the way.'], ['The round plug does not fit', 'The Seengreat board also accepts 5V through its USB-C socket. Use a supply that says 5V 4A.'], ['The Pi keeps restarting', 'Lower the brightness. The supply is running out of strength.']],
  more: ['Show the time. The library’s <code>samples</code> folder has examples with text.', 'Show pixel art you drew at 64 × 64.', 'Turn it into a live map of planes. See the <a href="#p-planes">Plane spotter</a> dream build.'],
  src: [['Seengreat board guide', 'https://seengreat.com/wiki/75/rgb-matrix-adapter-board'], ['Panel software', 'https://github.com/hzeller/rpi-rgb-led-matrix'], ['Panel facts', 'https://www.waveshare.com/wiki/RGB-Matrix-P3-64x64']]
});

PROJECTS.push({
  id: 'critter', name: 'Critter cam', kind: ['spy', 'science'], level: 2, time: 'About 2 hours', brain: 'Raspberry Pi 4', art: ['camera', 'pi4'],
  gear: ['pi4', 'camera', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi',
  one: 'A camera that waits, and takes a photo only when something moves.',
  intro: 'Point it at a bird feeder, a pet’s bed or the cookie jar. The program compares each picture with the last one. When enough has changed, it saves a photo with the time on it.',
  learn: ['How a computer notices movement', 'Why it looks at a tiny gray copy first', 'How to pick a trigger that ignores the wind'],
  need: ['Raspberry Pi 4 and a microSD card', 'Camera Module 2 and the ribbon in its box'],
  extras: [['USB-C power supply, 5V 3A', '$8 to $10', 'Your Pi 4 came without one.'], ['A clear plastic box', 'free', 'Keeps rain off if it goes outside.']],
  caution: 'Agree on the rules before you start. Tell people when a camera is on, keep it out of bathrooms and bedrooms, and do not point it at a neighbor’s house.',
  sim: { kind: 'motion', title: 'Try it: set the trap', say: 'The big picture is what the camera sees. The small one shows only what changed. Set the trigger so it catches the fox but ignores the leaves.' },
  diagram: {
    nodes: [
      { id: 'cam', art: 'camera', x: 14, y: 16, w: 170, name: 'Camera Module 2', r: ['ribbon'] },
      { id: 'psu', art: 'supply', x: 14, y: 150, w: 170, name: '5V 3A supply', r: ['USB-C'] },
      { id: 'pi', art: 'pi4', x: 270, y: 60, w: 186, name: 'Raspberry Pi 4', l: ['CAMERA', 'power'], r: ['Wi-Fi'] },
      { id: 'pc', art: 'laptop', x: 540, y: 70, w: 166, name: 'Your computer', l: ['Wi-Fi'] }
    ],
    wires: [['psu.USB-C', 'pi.power', 'power', 'cam'], ['cam.ribbon', 'pi.CAMERA', 'data', 'cam'], ['pi.Wi-Fi', 'pc.Wi-Fi', 'air', 'see', { label: 'photos' }]],
    note: 'The flat ribbon carries the picture one way and a little power the other way.'
  },
  steps: [
    { id: 'cam', t: 'Connect the camera', team: true, wires: true, do: ['Turn the Pi off and unplug it.', 'Find the socket marked <b>CAMERA</b>. Gently lift its plastic clip.', 'Slide the ribbon straight in, with the shiny contacts facing the HDMI sockets.', 'Press the clip down.'],
      check: 'The ribbon sits level and does not slide out when you tug it lightly.' },
    { id: 'test', t: 'Take a test photo', do: ['Start the Pi and open a terminal.', 'The first line lists cameras. The second takes a picture.'], cmd: ['rpicam-hello --list-cameras', 'rpicam-still -o test.jpg'],
      check: 'The list includes <b>imx219</b>, the name of the camera’s sensor chip.' },
    { id: 'prog', t: 'Make the watcher', do: ['Install the camera helper. It may already be there.', 'Make the file with <code>nano critter_cam.py</code>, paste in the program and save it.', 'Run it and wave your hand.'], cmd: ['sudo apt install -y python3-picamera2', 'python3 critter_cam.py'], code: 'critter_cam.py',
      check: 'The terminal prints “Movement” and a file name each time you wave.',
      read: [['np.abs(now - before).mean()', 'Subtract the old picture from the new one, spot by spot. Nothing moved means nearly zero.'], ['if change > SENSITIVITY', 'The trigger. Too low and every leaf sets it off. Too high and it misses the mouse.']],
      why: 'The full picture has two million dots. The program compares a small gray copy with 76,800 instead, so it can check five times a second without breaking a sweat.' },
    { id: 'see', t: 'Look at your photos', wires: true, do: ['Open a second terminal on the Pi and run the line below.', 'On your computer’s browser, go to <code>http://workbench.local:8000</code>, using your Pi’s name.', 'Press Ctrl and C in that terminal when you finish looking.'], cmd: ['python3 -m http.server 8000 --directory ~/critters'],
      why: 'You just started a web server. Anyone on your home Wi-Fi can see that page while it runs, but nobody outside your home can.' },
    { id: 'place', t: 'Set it up in the wild', do: ['Tape the Pi and camera so they cannot wobble.', 'Watch for ten minutes, then change <code>SENSITIVITY</code> until only real visitors set it off.', 'Leave it overnight and check in the morning.'] }
  ],
  stuck: [['No cameras available', 'The ribbon is backward or loose. Turn the power off before you fix it.'], ['Photos of nothing', 'Moving shadows count as movement. Raise <code>SENSITIVITY</code> or point it away from trees.'], ['It is too dark', 'This camera cannot see in the dark. Leave a lamp on, or put it on a smart plug.']],
  more: ['Join the photos into a time-lapse film.', 'Only save photos between sunrise and sunset.', 'Have it name the birds it hears. See the <a href="#p-birds">Bird listener</a> dream build.'],
  src: [['Raspberry Pi camera software', 'https://www.raspberrypi.com/documentation/computers/camera_software.html'], ['Picamera2', 'https://github.com/raspberrypi/picamera2']]
});

PROJECTS.push({
  id: 'secretbox', name: 'Secret box', kind: ['spy', 'house'], level: 2, time: 'An afternoon', brain: 'Raspberry Pi 4', art: ['rc522', 'servo'],
  gear: ['pi4', 'raphael', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Tap the right card and the latch swings open. Tap the wrong one and it blinks red.',
  intro: 'This is how hotel doors and library books work. The card has no battery. The reader sends out a small magnetic field, the card uses it to wake up for an instant, and it whispers back its number.',
  learn: ['How a card works without a battery', 'How a list decides who gets in', 'Why a card number is not a real secret'],
  need: ['Raspberry Pi 4 and a microSD card', 'From the Raphael kit: card reader and cards, SG90 servo, red and green LEDs, two 220 Ω resistors, breadboard, jumper wires, and the GPIO board that joins the Pi to the breadboard'],
  extras: [['USB-C power supply, 5V 3A', '$8 to $10', 'Your Pi 4 came without one.'], ['Shoebox, a craft stick and tape', 'free', 'The box and its latch.']],
  sim: { kind: 'rfid', title: 'Try it: tap a card', say: 'Tap a card on the reader. Then change who is on the list and try again.' },
  diagram: {
    nodes: [
      { id: 'srv', art: 'servo', x: 14, y: 14, w: 172, name: 'Servo latch', r: ['red', 'orange', 'brown'] },
      { id: 'led', art: 'leds', x: 14, y: 150, w: 172, name: 'LEDs and resistors', r: ['red', 'green', 'GND'] },
      { id: 'pi', art: 'pi4', x: 258, y: 30, w: 216, name: 'Raspberry Pi 4', l: ['5V', 'GPIO 18', 'GND', 'GPIO 23', 'GPIO 24'], r: ['3.3V', 'GPIO 8', 'GPIO 11', 'GPIO 10', 'GPIO 9', 'GND '] },
      { id: 'rf', art: 'rc522', x: 546, y: 20, w: 160, name: 'Card reader', l: ['3.3V', 'RST', 'SDA', 'SCK', 'MOSI', 'MISO', 'GND'] }
    ],
    wires: [
      ['pi.3.3V', 'rf.3.3V', 'power', 'reader'], ['pi.3.3V', 'rf.RST', 'power', 'reader'], ['pi.GPIO 8', 'rf.SDA', 'data', 'reader'], ['pi.GPIO 11', 'rf.SCK', 'data2', 'reader'], ['pi.GPIO 10', 'rf.MOSI', 'data3', 'reader'], ['rf.MISO', 'pi.GPIO 9', 'data4', 'reader'], ['rf.GND', 'pi.GND ', 'ground', 'reader'],
      ['pi.5V', 'srv.red', 'power', 'servo'], ['pi.GPIO 18', 'srv.orange', 'data', 'servo'], ['srv.brown', 'pi.GND', 'ground', 'servo'],
      ['pi.GPIO 23', 'led.red', 'data2', 'lights'], ['pi.GPIO 24', 'led.green', 'data3', 'lights'], ['led.GND', 'pi.GND', 'ground', 'lights']
    ],
    note: 'The reader must have 3.3 volts. Five volts would damage it. ' + SHARE_NOTE
  },
  steps: [
    { id: 'spi', t: 'Turn on the reader’s language', do: ['Make a card with <a href="#setup-pi">Set up a Raspberry Pi card</a> and open a terminal.', 'Run the first line, choose Interface Options, then <b>SPI</b>, then Yes. Restart.', 'Run the second line to get SunFounder’s card reader program.'], cmd: ['sudo raspi-config', 'git clone --depth 1 https://github.com/sunfounder/raphael-kit.git'],
      why: 'SPI is a fast way for chips to talk. One wire keeps the beat, one sends, one receives, and one says “I’m talking to you”.' },
    { id: 'reader', t: 'Wire the card reader', team: true, wires: true, do: ['Turn the Pi off and unplug it. Push the GPIO board into the breadboard and connect its ribbon to the Pi.', 'Join the reader to <b>3.3V</b> and GND.', 'Connect SDA to GPIO 8, SCK to GPIO 11, MOSI to GPIO 10 and MISO to GPIO 9.', 'Connect RST to 3.3V. Leave IRQ empty.'],
      why: 'The GPIO board has every pin’s name printed on it, so you do not have to count along the Pi’s 40 pins.' },
    { id: 'servo', t: 'Wire the latch motor', wires: true, do: ['Red goes to <b>5V</b> and brown to GND.', 'Orange goes to GPIO 18.'] },
    { id: 'lights', t: 'Wire the lights', wires: true, do: ['Put a 220 Ω resistor in line with each LED.', 'GPIO 23 goes to the long leg of the red LED. GPIO 24 goes to the long leg of the green one.', 'Both short legs go to GND.'],
      why: 'An LED would gulp down as much electricity as it could get and burn out. The resistor is a narrow straw that makes it sip.' },
    { id: 'prog', t: 'Find your card’s number', do: ['Check the 3.3V wire once more, then start the Pi.', 'Make the file with <code>nano secret_box.py</code>, paste in the program, save it and run it.', 'Tap a card. The box says it is unknown and prints its number.'], cmd: ['sudo apt install -y python3-spidev python3-gpiozero', 'python3 secret_box.py'], code: 'secret_box.py',
      check: 'The red LED blinks and the terminal shows something like <code>Unknown card 9BF6210B</code>.' },
    { id: 'allow', t: 'Put a card on the list', do: ['Press Ctrl and C. Open the file again.', 'Under <code>ALLOWED</code>, remove the # and type your card’s number and a name.', 'Save, run it, and tap the card.'],
      check: 'Green light, a whir from the motor, and five seconds to grab the treasure.',
      read: [['if card in ALLOWED', 'The whole security system is one question: is this number on the list?'], ['latch.detach()', 'Let the motor relax so it does not buzz all night.']] },
    { id: 'box', t: 'Build the box', do: ['Tape the servo inside the lid and glue a craft stick to its arm.', 'Cut a slot in the side for the stick to slide behind.', 'Tape the reader just under the lid. It reads through cardboard.'],
      why: 'A card’s number is easy to copy with cheap tools, so this box keeps out little brothers, not burglars. Bank cards are much smarter. They answer a new puzzle every time, so a copied answer is useless.' }
  ],
  stuck: [['It never sees a card', 'Check that SPI is on, and look hard at MISO and MOSI, which are easy to swap.'], ['The card reader’s pins are loose in the bag', 'They would need soldering. Ask an adult, or buy one with the pins already on.'], ['The latch moves the wrong way', 'Trade the numbers for <code>CLOSED</code> and <code>OPEN</code>.'], ['The motor jitters', 'That is normal for a moment. It should stop when the program relaxes it.']],
  more: ['Give each family member a card and a greeting of their own.', 'Keep a list of who opened it and when.', 'Require two cards, one after the other, like a missile launch in a film.'],
  src: [['Card reader lesson', 'https://docs.sunfounder.com/projects/raphael-kit/en/latest/python/2.2.10_mfrc522_rfid_module_python.html'], ['Servo lesson', 'https://docs.sunfounder.com/projects/raphael-kit/en/latest/python/1.3.2_servo_python.html']]
});

PROJECTS.push({
  id: 'lamp', name: 'Magic lamp', kind: ['house', 'spy'], level: 2, time: 'About 90 minutes', brain: 'Raspberry Pi 4', art: ['pir', 'lamp'],
  gear: ['pi4', 'kasa', 'raphael', 'sensorkit', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Walk into the room and a real lamp turns on by itself.',
  intro: 'A motion sensor notices warm things that move. The Pi hears it and sends a message over Wi-Fi to a smart plug, which switches the lamp. Nobody touches wall electricity.',
  learn: ['How a sensor sees body heat', 'How devices at home talk over Wi-Fi', 'Why the lamp waits before it turns off'],
  need: ['Raspberry Pi 4 and a microSD card', 'One Kasa smart plug and an ordinary lamp', 'PIR motion sensor and three jumper wires, from the Raphael kit'],
  extras: [['USB-C power supply, 5V 3A', '$8 to $10', 'Your Pi 4 came without one.']],
  caution: 'The lamp plugs into the smart plug and the smart plug into the wall, exactly as they are made to. Nobody opens a plug, a lamp or an outlet.',
  sim: { kind: 'lamp', title: 'Try it: walk past', say: 'Send someone past the sensor and follow the message. Change how long the lamp waits, and see what happens when the person sits still.' },
  diagram: {
    nodes: [
      { id: 'pir', art: 'pir', x: 14, y: 30, w: 172, name: 'Motion sensor', r: ['VCC', 'OUT', 'GND'] },
      { id: 'pi', art: 'pi4', x: 262, y: 24, w: 200, name: 'Raspberry Pi 4', l: ['5V', 'GPIO 17', 'GND'], r: ['Wi-Fi'] },
      { id: 'rt', art: 'router', x: 540, y: 16, w: 166, name: 'Home Wi-Fi', l: ['in', 'out'] },
      { id: 'plug', art: 'kasa', x: 540, y: 170, w: 166, name: 'Smart plug', l: ['Wi-Fi', 'outlet'] },
      { id: 'lamp', art: 'lamp', x: 262, y: 190, w: 200, name: 'Lamp', r: ['cord'] }
    ],
    wires: [['pi.5V', 'pir.VCC', 'power', 'pir'], ['pir.OUT', 'pi.GPIO 17', 'data', 'pir'], ['pir.GND', 'pi.GND', 'ground', 'pir'], ['pi.Wi-Fi', 'rt.in', 'air', 'run'], ['rt.out', 'plug.Wi-Fi', 'air', 'run', { label: 'turn on' }], ['plug.outlet', 'lamp.cord', 'power', 'plug', { label: 'wall power', dy: 24 }]],
    note: 'Wall power stays inside the plug and the lamp’s own cord.'
  },
  steps: [
    { id: 'plug', t: 'Set up the smart plug', team: true, wires: true, do: ['An adult sets up the plug with the Kasa app and gives it a name.', 'Let the app update the plug.', 'Plug in the lamp and leave its own switch on.', 'In the app, open the plug’s Device Info and write down its <b>IP address</b>, which looks like 192.168.1.50.'],
      why: 'An IP address is a house number for a gadget on your network. Messages need to know which door to knock on.' },
    { id: 'pir', t: 'Connect the motion sensor', wires: true, do: ['Turn the Pi off.', 'VCC goes to 5V, GND to GND and <b>OUT</b> to GPIO 17.', 'On the sensor, turn both small orange dials gently counterclockwise as far as they go.'],
      why: 'You glow. Every warm thing gives off infrared light, which your eyes cannot see. Under the bumpy white dome are two heat sensors side by side. When you walk past, one warms up before the other, and that difference means “someone moved”.' },
    { id: 'tools', t: 'Install the plug’s language', do: ['Paste these one at a time. The last one looks for plugs on your Wi-Fi.'], cmd: ['sudo apt install -y python3-venv python3-gpiozero', 'python3 -m venv --system-site-packages ~/lamp', '~/lamp/bin/pip install python-kasa', '~/lamp/bin/kasa discover'],
      check: 'Your plug’s name appears in the list.' },
    { id: 'run', t: 'Run the program', team: true, wires: true, do: ['Make the file with <code>nano magic_lamp.py</code> and paste in the program.', 'Change <code>PLUG</code> to your plug’s address and save it.', 'Newer plugs ask for the Kasa account. If yours does, an adult types the first two lines, with their own details inside the quotes, each time before running.', 'Run the last line and walk past.'], cmd: ['export KASA_USERNAME="adult email here"', 'export KASA_PASSWORD="adult types it here"', '~/lamp/bin/python magic_lamp.py'], code: 'magic_lamp.py',
      check: 'The lamp turns on when you move, and off after a minute of stillness.',
      read: [['os.environ.get("KASA_PASSWORD")', 'Read the password from outside the program, so it never ends up saved in a file you might share.'], ['quiet += 1', 'Count the seconds since the last movement.']] },
    { id: 'tune', t: 'Make it feel right', do: ['Sit still and read. Does the lamp give up on you? Raise <code>STAY_ON</code>.', 'Try the sensor in a corner, up high, looking across the path people walk.'],
      why: 'The sensor sees movement, not people. Someone sitting still becomes invisible. Every office worker who has waved at a ceiling light knows this problem.' }
  ],
  stuck: [['The sensor goes off all the time', 'Give it a full minute to settle after it gets power. Keep it away from heaters and sunny windows.'], ['Authentication error', 'The plug wants the Kasa account. Follow the adult part of the “Run the program” step.'], ['The plug’s address changed', 'Routers sometimes hand out new ones. Run <code>kasa discover</code> again, or reserve the address in the router’s settings.']],
  more: ['Only turn on after sunset.', 'Use a second plug for a fan, and switch it with a temperature sensor.', 'Start the program by itself when the Pi turns on.'],
  src: [['python-kasa', 'https://github.com/python-kasa/python-kasa'], ['Kasa software updates', 'https://www.tp-link.com/us/support/faq/5342/'], ['Motion sensor lesson', 'https://docs.sunfounder.com/projects/raphael-kit/en/latest/python/2.2.7_pir_python.html']]
});

PROJECTS.push({
  id: 'weather', name: 'Weather paper', kind: ['house', 'science'], level: 2, time: 'An afternoon', brain: 'E-paper Wi-Fi board', art: ['epaper', 'epaperesp'],
  gear: ['epaper', 'epaperesp'], uses: {}, setup: 'arduino', team: true,
  one: 'A paper-like screen by the door that says whether you need a raincoat.',
  intro: 'Once an hour this little board wakes up, joins the Wi-Fi, asks a free weather service about your town, draws the answer and falls asleep. The picture stays on the screen even with the power off.',
  learn: ['How a screen can hold a picture with no power', 'How programs ask other computers questions', 'Why sleeping saves so much energy'],
  need: ['E-paper screen (the bare one)', 'E-paper Wi-Fi board', 'Micro-USB cable that carries data', 'Any USB phone charger'],
  extras: [['A 5 × 7 inch picture frame', '$5 to $10', 'Optional, but it makes it look like something from a shop.']],
  caution: 'The ribbon on the screen is the most fragile thing on the table. Never fold it, crease it, or lift the screen by it.',
  sim: { kind: 'eink', title: 'Try it: move the particles', say: 'Each capsule holds white and black specks with opposite charges. Tap a capsule to flip it, then unplug the power and see what stays.' },
  diagram: {
    nodes: [
      { id: 'cl', art: 'cloud', x: 14, y: 16, w: 176, name: 'Weather service', r: ['answer'] },
      { id: 'psu', art: 'supply', x: 14, y: 150, w: 176, name: 'Phone charger', r: ['USB'] },
      { id: 'esp', art: 'epaperesp', x: 270, y: 60, w: 196, name: 'E-paper Wi-Fi board', l: ['Wi-Fi', 'USB'], r: ['ribbon'] },
      { id: 'ep', art: 'epaper', x: 540, y: 50, w: 166, name: 'E-paper screen', l: ['ribbon'] }
    ],
    wires: [['cl.answer', 'esp.Wi-Fi', 'air', 'load', { both: true, label: 'hourly' }], ['psu.USB', 'esp.USB', 'power', 'done'], ['esp.ribbon', 'ep.ribbon', 'cable', 'ribbon', { label: 'picture', dy: -14 }]],
    note: 'The ribbon carries both the picture and the short burst of power that draws it.'
  },
  steps: [
    { id: 'ribbon', t: 'Connect the screen', team: true, wires: true, do: ['Put the screen face down on a soft cloth.', 'Lift the dark clip on the board’s ribbon socket.', 'Slide the ribbon in straight, then press the clip down.', 'Set the small switch 1 to <b>B</b>, which suits this size of screen. Set switch 2 to <b>ON</b> so the USB port can load programs.'],
      why: 'Switch 1 picks how strong a push the board gives the screen. Bigger screens need a different push from small ones.' },
    { id: 'libs', t: 'Get the app ready', do: ['Follow <a href="#setup-arduino">Set up the Arduino app</a>, including the ESP32 step.', 'In the Library Manager, install <b>GxEPD2</b>, <b>Adafruit GFX Library</b> and <b>ArduinoJson</b>.', 'Choose the board called <b>ESP32 Dev Module</b>.'] },
    { id: 'load', t: 'Tell it where you live', team: true, wires: true, do: ['Paste this into a new sketch.', 'Search online for your town’s latitude and longitude and type them in. Two decimal places are plenty.', 'An adult types the Wi-Fi name and password. Do not share this file afterward, because the password is in it.', 'Upload it.'], code: 'weather_paper.ino',
      check: 'The screen flashes black and white for a few seconds, then shows the temperature.',
      read: [['answer["current"]["temperature_2m"]', 'The reply is a labeled list, and this picks out one label. “2m” means measured two meters above the ground.'], ['screen.hibernate()', 'Always rest the screen after drawing. Leaving it powered can ruin it for good.'], ['esp_deep_sleep_start()', 'Sleep for an hour, using almost no power.']],
      why: 'Your board sent a web address and got back text, just as a browser does. This kind of question-and-answer service is called an API.' },
    { id: 'words', t: 'Write your own advice', do: ['Find the function called <code>advice</code>.', 'Change the messages. “Hat and gloves” could become “Penguin weather”.', 'Add a rule of your own, such as one for very windy days.'] },
    { id: 'done', t: 'Hang it up', wires: true, do: ['Move the USB cable from the computer to a phone charger.', 'Put the screen in a picture frame, with room for the ribbon to curve gently.', 'Keep it out of direct sun, which fades e-paper.'],
      why: 'The maker asks for at least three minutes between pictures and one new picture every day. Once an hour is comfortable for the screen, and weather does not change faster than that anyway.' }
  ],
  stuck: [['The picture is garbled or faint', 'Change <code>GxEPD2_750_GDEY075T7</code> to <code>GxEPD2_750_T7</code> in both places. There are two versions of this screen.'], ['The screen never changes', 'Push the ribbon in again and check switch 1. Then open the Serial Monitor at 115200 to look for clues.'], ['“I couldn’t get the weather”', 'Check the Wi-Fi name and password. This board only uses 2.4 GHz Wi-Fi.']],
  more: ['Add sunrise and sunset. The weather service already knows them.', 'Show tomorrow as well as today.', 'Run it from a USB battery pack and see how many days it lasts.'],
  src: [['Driver board guide', 'https://www.waveshare.com/wiki/E-Paper_ESP32_Driver_Board'], ['Screen care rules', 'https://www.waveshare.com/wiki/7.5inch_e-Paper_HAT_Manual'], ['GxEPD2 library', 'https://github.com/ZinggJM/GxEPD2'], ['Open-Meteo weather service', 'https://open-meteo.com/']]
});

PROJECTS.push({
  id: 'frame', name: 'Message frame', kind: ['house'], level: 2, time: 'An afternoon', brain: 'Pi Zero 2 W or Pi 4', art: ['epaperhat', 'phone'],
  gear: ['epaperhat', 'pizero', 'microsd'], uses: { pizero: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Type a note on your phone and it appears on a frame in the kitchen.',
  intro: 'You will run a tiny website on a computer smaller than a candy bar. Anyone at home can open it and send a message to the wall: dinner is ready, good luck today, or a terrible joke.',
  learn: ['What a web server really is', 'How shades of gray can come from only black dots', 'How to make a fast program wait for a slow screen'],
  need: ['E-paper kit for Pi (the screen with its add-on board)', 'Pi Zero 2 W with its case kit and power supply, or a Pi 4', 'microSD card'],
  extras: [['Solderless “hammer” header with fitting jig', 'about $8 to $12', 'Adds pins to the Pi Zero. Skip it if you use the Pi 4, which already has them.'], ['microSD card', '$7 to $10', 'So this can run all the time without borrowing a card.']],
  sim: { kind: 'dither', title: 'Try it: make gray from black', say: 'E-paper has only black and white. Switch between a plain cut-off and scattered dots, and squint.' },
  diagram: {
    nodes: [
      { id: 'ph', art: 'phone', x: 14, y: 10, w: 160, name: 'Any phone', r: ['Wi-Fi'] },
      { id: 'psu', art: 'supply', x: 14, y: 150, w: 160, name: 'Pi supply', r: ['USB'] },
      { id: 'pi', art: 'pizero', x: 262, y: 60, w: 200, name: 'Pi Zero 2 W', l: ['Wi-Fi', 'power'], r: ['40 pins'] },
      { id: 'ep', art: 'epaperhat', x: 536, y: 50, w: 170, name: 'E-paper kit', l: ['40 pins'] }
    ],
    wires: [['ph.Wi-Fi', 'pi.Wi-Fi', 'air', 'run', { label: 'message', both: true }], ['psu.USB', 'pi.power', 'power', 'hat'], ['pi.40 pins', 'ep.40 pins', 'cable', 'hat', { label: 'picture' }]],
    note: 'The add-on board sits directly on the Pi’s pins and takes its power from them.'
  },
  steps: [
    { id: 'pins', t: 'Give the Pi Zero its pins', team: true, do: ['Skip this step if you are using the Pi 4.', 'Lay the Pi Zero in the jig that comes with the hammer header.', 'An adult taps the header in, a little at a time and evenly along its length.'], link: ['https://learn.pimoroni.com/article/fitting-hammer-headers', 'Pimoroni’s picture guide'],
      why: 'These pins are slightly springy, so they grip the sides of the holes. That makes an electrical connection without solder.' },
    { id: 'hat', t: 'Join the screen', team: true, wires: true, do: ['With no power, connect the screen’s ribbon to the add-on board. Be gentle with the clip.', 'Check the board’s two small switches against its guide. A 7.5-inch screen uses <b>B</b>, and the other switch goes to <b>0</b>.', 'Push the board onto all 40 pins.'] },
    { id: 'soft', t: 'Install the helpers', do: ['Start the Pi with a card from <a href="#setup-pi">Set up a Raspberry Pi card</a>.', 'Turn on SPI: run the first line, then choose Interface Options, SPI, Yes. Restart.', 'Paste in the others.'], cmd: ['sudo raspi-config', 'sudo apt install -y git python3-pil python3-numpy python3-spidev python3-gpiozero python3-flask fonts-dejavu-core', 'git clone --depth 1 https://github.com/waveshare/e-Paper.git'] },
    { id: 'test', t: 'Test the screen', do: ['Run the maker’s own test. It takes a minute or two.'], cmd: ['cd ~/e-Paper/RaspberryPi_JetsonNano/python/examples && python3 epd_7in5_V2_test.py'],
      check: 'The screen flashes, then shows shapes and a picture. The flashing is normal. It shakes the old specks loose.' },
    { id: 'run', t: 'Start the website', wires: true, do: ['Type <code>cd ~</code>, make the file with <code>nano message_frame.py</code>, and paste in the program.', 'Run it.', 'On a phone at home, open <code>http://workbench.local:8000</code>, using your Pi’s name.'], cmd: ['python3 message_frame.py'], code: 'message_frame.py',
      check: 'Your message appears on the frame within three minutes.',
      read: [['@app.route("/", methods=["GET", "POST"])', 'When someone visits the front page, do this.'], ['changed.wait(...)', 'The screen worker naps until a new message arrives.'], ['time.sleep(REST)', 'E-paper needs three minutes of rest between pictures. If five people write at once, only the newest message is drawn.']],
      why: 'A web server is only a program that waits for a question and sends back a page. Yours works at home and nowhere else, because your router keeps strangers out.' },
    { id: 'auto', t: 'Start it automatically', team: true, do: ['Run the line below. If it asks, pick nano.', 'At the very bottom, add this line, with your own username:<br><code>@reboot sleep 30 && python3 /home/yourname/message_frame.py</code>', 'Save and restart the Pi.'], cmd: ['crontab -e'],
      why: '<code>cron</code> is the Pi’s alarm clock. It runs things at set times, or every time the Pi starts.' }
  ],
  stuck: [['The test shows nothing', 'Check that SPI is on and the ribbon clip is closed. Screens sold before late 2023 need the <code>epd_7in5_V2_old</code> version.'], ['The page does not load', 'The phone must be on your home Wi-Fi, not on cell service.'], ['The Pi Zero will not start', 'Look at the Pi Zero note in <a href="#setup-pi">Set up a Raspberry Pi card</a>.']],
  more: ['Add a countdown to a birthday.', 'Let people send a photo, turned into dots with Pillow’s <code>convert("1")</code>.', 'Show a different joke every morning.'],
  src: [['E-paper kit guide', 'https://www.waveshare.com/wiki/7.5inch_e-Paper_HAT_Manual'], ['Fitting hammer headers', 'https://learn.pimoroni.com/article/fitting-hammer-headers'], ['Flask', 'https://flask.palletsprojects.com/']]
});
