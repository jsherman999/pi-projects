// Setup guides and the first projects.
const PROJECTS = [];
const SHARE_NOTE = 'When several wires share one pin in the drawing, join them on the breadboard’s + or − line and run one wire from there to the pin.';

PROJECTS.push({
  id: 'setup-arduino', guide: true, name: 'Set up the Arduino app', art: ['laptop', 'snapino'], time: 'About 20 minutes', brain: 'Your computer', level: 1,
  gear: ['snapino'],
  one: 'Do this once before any Snapino or ESP32 project.',
  intro: 'The Arduino app is where you write a program, check it, and send it down a USB cable to the board. Once it is there, the board keeps the program even with the computer unplugged.',
  need: ['A Mac, Windows or Linux computer', 'Snapino and its USB cable'],
  diagram: {
    nodes: [
      { id: 'pc', art: 'laptop', x: 60, y: 20, w: 190, name: 'Your computer', r: ['USB'] },
      { id: 'uno', art: 'snapino', x: 460, y: 20, w: 200, name: 'Snapino', l: ['USB'] }
    ],
    wires: [['pc.USB', 'uno.USB', 'cable', 'plug', { label: 'program and power', both: true }]],
    note: 'One cable does two jobs. It powers the board and carries your program to it.'
  },
  steps: [
    { id: 'get', t: 'Install the app', team: true, do: ['Go to <a href="https://www.arduino.cc/en/software">arduino.cc/en/software</a> and download the Arduino IDE for your computer.', 'Install it and open it. Say yes if it offers to install USB drivers.'],
      why: 'IDE stands for “integrated development environment”. It is a text editor, a checker and a sender in one window.' },
    { id: 'plug', t: 'Plug in the board', wires: true, do: ['Connect the Snapino to the computer with its USB cable. A light on the board should come on.', 'In the bar at the top of the app, choose the board. If it only says “Unknown”, pick <b>Arduino Uno</b> and the port that appeared when you plugged it in.'],
      check: 'The bar shows “Arduino Uno” and a port name.' },
    { id: 'blink', t: 'Send a test program', do: ['Choose File, Examples, 01.Basics, Blink.', 'Press the round arrow button to upload.', 'Wait for “Done uploading”.'],
      check: 'The small light marked L on the board blinks once a second.',
      why: 'The app turned your words into the only thing the chip understands, a long list of numbers. Then it sent them down the cable, and the chip stored them.' },
    { id: 'lib', t: 'Learn to add a library', do: ['Click the books icon on the left. This is the Library Manager.', 'Type a name, such as <b>FastLED</b>, and press Install.', 'If it asks about extra libraries, choose Install all.'],
      why: 'A library is code someone else wrote and shared. Someone has already worked out the exact timing for LED strings, so you can spend your time on the game.' },
    { id: 'esp', t: 'Add ESP32 boards', do: ['You only need this for Tilt marble, Weather paper and Mission control.', 'Click the board icon on the left, search for <b>esp32</b>, and install the one by <b>Espressif Systems</b>. It is large, so it takes a while.', 'If it is not in the list, open Settings, paste this address into “Additional boards manager URLs”, and search again.'],
      cmd: ['https://espressif.github.io/arduino-esp32/package_esp32_index.json'],
      why: 'The Snapino and the ESP32 have different chips, and each chip speaks its own language. This download teaches the app a second one.' }
  ],
  stuck: [['No port shows up', 'Try another USB cable. Some cables only charge and have no message wires inside. This is the most common problem of all.'], ['An ESP32 board will not accept a program', 'Hold its BOOT button, tap RESET, then let go of BOOT. Upload again.'], ['The upload fails halfway', 'Close any window that is showing messages from the board, then try again. Only one program can use the port at a time.']],
  more: ['Change the two <code>delay(1000)</code> numbers in Blink and upload it again. You have just written your own program.'],
  src: [['Arduino IDE help', 'https://docs.arduino.cc/software/ide-v2/tutorials/getting-started-ide-v2/'], ['Snapino manual', 'https://tech.aph.org/snapino/SCSNAPINO_Manual.pdf'], ['Installing ESP32 boards', 'https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html']]
});

PROJECTS.push({
  id: 'setup-pi', guide: true, name: 'Set up a Raspberry Pi card', art: ['microsd', 'pi4'], time: 'About 40 minutes, mostly waiting', brain: 'Any Raspberry Pi', level: 1,
  gear: ['pi4', 'pi5', 'pizero', 'microsd'],
  one: 'Do this once for each memory card.',
  intro: 'A Raspberry Pi has no built-in storage. Its whole world lives on a microSD card: the operating system, your programs and your files. Swap the card and it becomes a different computer.',
  need: ['A Raspberry Pi and its power supply', 'A microSD card (this erases it)', 'A computer with a card slot or card reader'],
  diagram: {
    nodes: [
      { id: 'pc', art: 'laptop', x: 14, y: 30, w: 180, name: 'Your computer', r: ['card slot'] },
      { id: 'card', art: 'microsd', x: 278, y: 10, w: 164, name: 'microSD card', l: ['in'], r: ['out'] },
      { id: 'pi', art: 'pi4', x: 520, y: 30, w: 186, name: 'Raspberry Pi', l: ['card', 'power'] },
      { id: 'psu', art: 'supply', x: 278, y: 136, w: 164, name: 'Power supply', r: ['USB'] }
    ],
    wires: [['pc.card slot', 'card.in', 'data', 'write', {}], ['card.out', 'pi.card', 'data', 'boot', {}], ['psu.USB', 'pi.power', 'power', 'boot', {}]],
    note: 'The card carries the operating system from your computer to the Pi. You move it by hand.'
  },
  steps: [
    { id: 'imager', t: 'Install Raspberry Pi Imager', team: true, do: ['On your computer, go to <a href="https://www.raspberrypi.com/software/">raspberrypi.com/software</a>.', 'Download Raspberry Pi Imager, install it and open it.', 'Put the microSD card in the computer.'] },
    { id: 'write', t: 'Write the card', team: true, wires: true, do: ['Pick your Raspberry Pi model.', 'For the operating system, pick <b>Raspberry Pi OS (64-bit)</b>.', 'Pick the microSD card. Read the name and size twice, because everything on it will be erased.', 'In the settings, give the Pi a name such as <b>workbench</b>, make a username and password, add your Wi-Fi, and turn on SSH.', 'Press Write and wait until it says it is safe to remove the card.'],
      why: 'An operating system is the program that runs all the other programs. This one is a kind of Linux, the same family that runs most of the internet’s servers. SSH is a way to type commands on the Pi from another computer.' },
    { id: 'boot', t: 'Start it for the first time', wires: true, do: ['With the Pi unplugged, slide the card in. The gold stripes face the board.', 'Plug in the power. The first start takes a few minutes, so let it finish.'],
      check: 'A green light flickers while the Pi reads the card.' },
    { id: 'talk', t: 'Open a terminal', do: ['If the Pi has a screen and keyboard, click the black terminal icon at the top.', 'If not, open Terminal (Mac) or PowerShell (Windows) on your computer and type the line below. Use the username and name you picked.', 'Type the password. Nothing shows while you type. That is normal.'],
      cmd: ['ssh yourname@workbench.local'],
      why: 'A terminal is a place to give a computer orders in words. It looks old-fashioned, but it is still the fastest way to run a machine that has no screen.' },
    { id: 'update', t: 'Update everything', do: ['Copy this line, paste it in the terminal and press Enter.', 'Wait for it to finish. The first time can take 10 minutes or more.'], cmd: ['sudo apt update && sudo apt full-upgrade -y'],
      why: '<code>sudo</code> means “do this as the boss of the computer”. <code>apt</code> is the app store of Linux. The first half gets the newest list, and the second half installs it.' },
    { id: 'file', t: 'Practice making a program', do: ['Type <code>nano hello.py</code>. This opens a small text editor.', 'Type <code>print("Hello from the Pi")</code>.', 'Press Ctrl and O, then Enter, to save. Press Ctrl and X to leave.', 'Run it with the line below.'], cmd: ['python3 hello.py'],
      check: 'The Pi answers “Hello from the Pi”.', why: 'You will use these same moves in every Pi project: make a file, paste the program, save it, run it.' },
    { id: 'off', t: 'Turn it off properly', do: ['Type this, then wait for the green light to stop blinking before you unplug.'], cmd: ['sudo poweroff'],
      why: 'Pulling the plug while the Pi is writing to its card can scramble the card. It is like snatching a page away from someone who is still writing on it.' }
  ],
  stuck: [['<code>workbench.local</code> is not found', 'Give it three more minutes. Then check that the Pi and the computer are on the same Wi-Fi.'], ['A Pi Zero 2 W will not start', 'Some 64-bit cards have had trouble on this model. Update Imager and write the card again, or choose the 32-bit version.'], ['A lightning bolt shows on the screen', 'The power supply is too weak. Use the one made for that Pi.']],
  more: ['Write the project name on a scrap of tape and stick it to the card’s case. Soon you will have several.'],
  src: [['Raspberry Pi Imager', 'https://www.raspberrypi.com/software/'], ['SunFounder’s guide with pictures', 'https://docs.sunfounder.com/projects/pidog/en/latest/'], ['The Pi Zero 2 W problem', 'https://github.com/raspberrypi/rpi-imager/issues/1543']]
});

PROJECTS.push({
  id: 'nightlight', name: 'Night light that thinks', kind: ['science', 'house'], level: 1, time: 'About 45 minutes', brain: 'Snapino', art: ['snapino', 'snapled'],
  gear: ['snapino'], uses: { snapino: 1 }, setup: 'arduino',
  one: 'A light that measures the dark and decides how bright to be.',
  intro: 'Everything needed is in the Snapino box, with no loose wires. You will build a circuit that feels light, turn that feeling into a number, and write the rule that decides what to do with it. Every robot works this way: sense, think, act.',
  learn: ['How a sensor turns light into a number', 'How a program makes a decision', 'How a fast blink can look like a dim light'],
  need: ['Snapino and its USB cable', 'Red LED (D1)', 'Light sensor, the phototransistor (Q4)', '10 kΩ resistor (R4)', 'Snap wires and the clear base'],
  extras: [],
  sim: { kind: 'nightlight', title: 'Try it: dim the room', say: 'Drag the room light. The board measures it as a number from 0 to 1023, and the LED only comes on above your switch point.' },
  diagram: {
    nodes: [
      { id: 'pc', art: 'laptop', x: 14, y: 60, w: 170, name: 'Computer', r: ['USB'] },
      { id: 'uno', art: 'snapino', x: 256, y: 40, w: 200, name: 'Snapino', l: ['USB'], r: ['5V', 'A0', 'D9', 'GND'] },
      { id: 'r', art: 'snapresistor', x: 536, y: 6, w: 170, name: 'Resistor R4', l: ['top', 'bottom'] },
      { id: 'q', art: 'snapsensor', x: 536, y: 118, w: 170, name: 'Light sensor Q4', l: ['+', '−'] },
      { id: 'd', art: 'snapled', x: 536, y: 230, w: 170, name: 'Red LED D1', l: ['+', '−'] }
    ],
    wires: [
      ['pc.USB', 'uno.USB', 'cable', 'load', { label: 'USB', both: true }],
      ['uno.5V', 'r.top', 'power', 'sense'], ['r.bottom', 'uno.A0', 'data', 'sense'], ['uno.A0', 'q.+', 'data', 'sense'], ['q.−', 'uno.GND', 'ground', 'sense'],
      ['uno.D9', 'd.+', 'data2', 'led'], ['d.−', 'uno.GND', 'ground', 'led']
    ],
    note: 'Here each “wire” is a blue snap strip.'
  },
  steps: [
    { id: 'ready', t: 'Get the Arduino app ready', do: ['If this is your first Snapino project, follow <a href="#setup-arduino">Set up the Arduino app</a>.', 'Unplug the Snapino before you build. Always change a circuit with the power off.'] },
    { id: 'sense', t: 'Build the light sensor', wires: true, do: ['Open the Snapino manual to <b>Project 17</b>, on page 27. Its picture shows this exact layout.', 'Join the 5V snap to one end of the resistor (R4).', 'Join the other end of the resistor to snap A0.', 'Join snap A0 to the <b>+</b> end of the light sensor (Q4). Join its other end to GND.'],
      why: 'The resistor and the sensor share the 5 volts between them, like two people sharing a pizza. In bright light the sensor lets electricity through easily and takes a small slice. In the dark it blocks electricity and takes a big one. A0 measures the size of the sensor’s slice.' },
    { id: 'led', t: 'Add the light', wires: true, do: ['Snap the <b>+</b> end of the red LED (D1) to snap D9.', 'Join its other end to GND.', 'Trace the loop with your finger: D9, through the LED, to GND.'],
      why: 'Electricity only flows in a complete loop. LEDs are also one-way streets, so a backward LED simply stays dark.' },
    { id: 'load', t: 'Load the program', wires: true, do: ['Plug in the USB cable.', 'In the Arduino app choose File, New Sketch. Delete what is there and paste this in.', 'Press Upload.'], code: 'nightlight.ino',
      check: 'Cover the sensor with your hand. The LED should glow.',
      read: [['int reading = analogRead(SENSOR);', 'Measure the voltage and call the number “reading”.'], ['if (reading > DARK)', 'The decision. Only do the next part when it is dark enough.'], ['map(reading, DARK, 1023, 5, 255)', 'Stretch one range of numbers to fit another. Darker room, brighter light.']] },
    { id: 'watch', t: 'See what the board sees', do: ['Open Tools, Serial Monitor. Numbers will stream past.', 'Write down the number in normal light, and again with the sensor covered.', 'Change <code>DARK</code> in the program to a number between the two, then upload again.'],
      check: 'The light stays off in normal light and comes on when the room gets dim.',
      why: 'You just calibrated a sensor. Every room is different, so the best number is the one you measured, not the one we guessed.' },
    { id: 'free', t: 'Cut the cord', do: ['Unplug the USB cable.', 'Snap a 9-volt battery into the holder from the Snapino box, plug it into the Snapino and switch it on.', 'Take it into a dark room.'],
      why: 'The program is stored inside the chip, so it does not need the computer any more. Use only the Snapino’s own battery holder. The ones from other Snap Circuits sets can harm it.' }
  ],
  stuck: [['The LED never lights', 'Check that its + end is on D9. Then try <code>DARK = 100</code>.'], ['The LED never turns off', 'Raise <code>DARK</code>, or move to a brighter spot.'], ['It flickers', 'The LED’s own light may be reaching the sensor. Turn them away from each other, or put a folded card between them.']],
  more: ['Make it fade in slowly instead of jumping to the new brightness.', 'Add the green LED on D10 and use it to say “bright enough”.', 'Swap the sensor and the resistor. What happens to the numbers, and why?'],
  src: [['Snapino manual, Project 17', 'https://tech.aph.org/snapino/SCSNAPINO_Manual.pdf']]
});

PROJECTS.push({
  id: 'marble', name: 'Tilt marble', kind: ['games', 'science'], level: 1, time: 'About 45 minutes', brain: 'ESP32 light square', art: ['esp32matrix'],
  gear: ['esp32matrix'], uses: { esp32matrix: 1 }, setup: 'arduino',
  one: 'A glowing marble that rolls downhill when you tilt the board.',
  intro: 'This little square has 64 lights on the front and a motion sensor inside, so there is nothing to wire. Your program asks the sensor which way is down, then works out how a marble would roll.',
  learn: ['How a phone knows which way up it is', 'How games fake gravity and bouncing', 'Why “60 frames a second” looks smooth'],
  need: ['ESP32 light square (Waveshare ESP32-S3-Matrix)', 'USB-C cable that carries data, not only charge'],
  extras: [],
  sim: { kind: 'tilt', title: 'Try it: tilt the board', say: 'Drag inside the circle to tilt. Gravity pulls the marble toward the low side, and the walls bounce it back.' },
  diagram: {
    nodes: [
      { id: 'pc', art: 'laptop', x: 20, y: 40, w: 180, name: 'Computer', r: ['USB'] },
      { id: 'esp', art: 'esp32matrix', x: 280, y: 20, w: 190, name: 'ESP32 light square', l: ['USB-C'], r: ['sensor', 'lights'] },
      { id: 'me', art: 'program', x: 540, y: 34, w: 160, name: 'Your program', l: ['tilt', 'picture'] }
    ],
    wires: [['pc.USB', 'esp.USB-C', 'cable', 'plug', { label: 'USB', both: true }], ['esp.sensor', 'me.tilt', 'data', 'load'], ['me.picture', 'esp.lights', 'data2', 'load']],
    note: 'Your program runs inside the board. It is drawn separately here so you can see the loop: read the tilt, move the marble, draw the picture, repeat.'
  },
  steps: [
    { id: 'ready', t: 'Get the app ready', do: ['Follow <a href="#setup-arduino">Set up the Arduino app</a>, including the last step, which adds ESP32 boards.', 'In the Library Manager, install <b>Adafruit NeoPixel</b>.'] },
    { id: 'plug', t: 'Plug it in and choose the board', wires: true, do: ['Connect the square with a USB-C cable.', 'Choose Tools, Board, esp32, <b>ESP32S3 Dev Module</b>.', 'In the Tools menu, set <b>USB CDC On Boot</b> to Enabled.', 'Under Tools, Port, choose the port that just appeared.'],
      why: 'USB CDC lets the board send messages back to the computer over the same cable. Without it, the board can hear you but you cannot hear it.' },
    { id: 'load', t: 'Load the program', wires: true, do: ['Paste this into a new sketch and upload it.', 'Watch the first second closely. The square should flash red, then green, then blue.'], code: 'tilt_marble.ino',
      check: 'After the three flashes, one orange dot rolls as you tilt.',
      read: [['readTilt(ax, ay)', 'Ask the sensor how hard gravity is pulling sideways.'], ['vx = (vx + ax * FLIP_X * 0.06) * 0.98', 'Tilt adds a little speed. Friction takes 2% away.'], ['vx = -vx * 0.6', 'A bounce: reverse direction and keep 60% of the speed.']] },
    { id: 'aim', t: 'Teach it which way is down', do: ['If the first flash was green instead of red, change <code>NEO_RGB</code> to <code>NEO_GRB</code>.', 'If the marble rolls uphill, change <code>FLIP_X</code> or <code>FLIP_Y</code> to <code>-1</code>.', 'If tilting left makes it go up, change <code>SWAP_XY</code> to <code>true</code>.'],
      why: 'The sensor is glued down in whichever direction suited the factory. Real robot builders do this same check on every new machine.' },
    { id: 'play', t: 'Change the laws of physics', do: ['Change <code>0.98</code> to <code>0.90</code>. It now rolls through honey.', 'Change <code>0.06</code> to <code>0.01</code>. You are close to the gravity on the Moon, which is one sixth of ours.', 'Leave the brightness at 20. The board’s maker warns that brighter settings can overheat it.'],
      why: 'Inside the sensor is a speck of silicon on tiny springs. When you tilt it the speck sags to one side, and the chip measures how far.' }
  ],
  stuck: [['Nothing uploads', 'Hold BOOT, tap RESET, let go of BOOT, and upload again. Afterward, tap RESET once.'], ['It starts, stops and starts again', 'Open the Boards Manager and update the esp32 package. One older version had a bug with these lights.'], ['“I can’t hear the motion sensor”', 'Unplug the board, wait five seconds and plug it back in.']],
  more: ['Add a hole. If the marble stops on one chosen light, flash green and pick a new spot.', 'Leave a fading trail behind the marble.', 'Make a level for hanging pictures: one green dot when it is perfectly flat.'],
  src: [['Waveshare ESP32-S3-Matrix guide', 'https://www.waveshare.com/wiki/ESP32-S3-Matrix'], ['Board pins', 'https://devices.esphome.io/devices/waveshare-esp32s3-matrix/'], ['Motion sensor details', 'https://github.com/lewisxhe/SensorLib'], ['The restart bug', 'https://github.com/espressif/arduino-esp32/issues/11225']]
});

PROJECTS.push({
  id: 'homebase', name: 'Home base computer', kind: ['house'], level: 2, time: 'An afternoon', brain: 'Raspberry Pi 5', art: ['freenove', 'monitor7'],
  gear: ['pi5', 'freenove', 'monitor7', 'microsd'], uses: { pi5: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Build the glowing desktop computer you will use for everything else.',
  intro: 'You will put a computer together from its parts: brain, cooling, sound and screen. When it is done, you can use it to write programs, look up this page and run the radar and Mission control projects.',
  learn: ['What each part inside a computer does', 'Why fast chips need fans', 'What happens between pressing “on” and seeing a desktop'],
  need: ['Raspberry Pi 5 from the RasTech kit, with its 27-watt supply', 'Freenove computer case kit', '7-inch monitor with its HDMI and USB cables', 'microSD card', 'USB keyboard and mouse'],
  extras: [],
  caution: 'The Pi 5 kit and the Freenove case both come with a cooler and a case. Use the Freenove ones here and keep the others as spares.',
  sim: { kind: 'boot', title: 'Try it: switch it on', say: 'Press the switch and follow the start-up from part to part.' },
  diagram: {
    nodes: [
      { id: 'psu', art: 'supply', x: 14, y: 20, w: 160, name: '27W supply', r: ['USB-C'] },
      { id: 'kb', art: 'keyboard', x: 14, y: 160, w: 160, name: 'Keyboard and mouse', r: ['USB'] },
      { id: 'pi', art: 'pi5', x: 262, y: 40, w: 200, name: 'Pi 5 in its case', l: ['power', 'USB '], r: ['HDMI', 'USB', 'fan'] },
      { id: 'mon', art: 'monitor7', x: 534, y: 10, w: 172, name: '7-inch monitor', l: ['HDMI', 'USB'] },
      { id: 'fan', art: 'fan', x: 534, y: 150, w: 172, name: 'Cooler', l: ['fan'] }
    ],
    wires: [['psu.USB-C', 'pi.power', 'power', 'screen'], ['kb.USB', 'pi.USB ', 'data', 'screen'], ['pi.HDMI', 'mon.HDMI', 'data2', 'screen', {}], ['pi.USB', 'mon.USB', 'cable', 'screen', { both: true }], ['pi.fan', 'fan.fan', 'power', 'cool']],
    note: 'The monitor uses two cables: one for the picture, one for power and touch.'
  },
  steps: [
    { id: 'card', t: 'Make the memory card', team: true, do: ['Follow <a href="#setup-pi">Set up a Raspberry Pi card</a> as far as writing the card. Choose Raspberry Pi 5.', 'Come back here before you put the card in.'] },
    { id: 'lay', t: 'Lay everything out', do: ['Open Freenove’s guide on another screen. It has a photo for every screw.', 'Sort the screws into a muffin tin or egg carton.', 'Touch something metal, such as a tap, before you handle the boards.'], link: ['https://docs.freenove.com/projects/fnk0100/en/latest/', 'Freenove’s assembly guide'],
      why: 'Your body can store static electricity. A zap too small for you to feel can still hurt a chip.' },
    { id: 'case', t: 'Fit the speakers, fans and Pi', team: true, do: ['Fix the two speakers and two fans to the case.', 'Put the memory card into the Pi <b>now</b>. It is hard to reach later.', 'Join the Pi 5 to the case adapter board and screw them in.', 'Connect the speaker and small ribbon cables. Slide each connector straight in, and never force one.'] },
    { id: 'cool', t: 'Add the cooler', team: true, wires: true, do: ['Peel the film off the soft heat pads and place them on the chips the guide shows.', 'Press the cooler down until both pins click.', 'Plug its small cable into the Pi’s FAN socket.'],
      why: 'A chip is billions of tiny switches, and each flip makes a little heat. The metal fins spread it out, and the fan blows it away. Without them the Pi would slow itself down to stay safe.' },
    { id: 'close', t: 'Finish the case', do: ['Fit the GPIO board, the small status screen and the camera to the clear front.', 'Connect the camera ribbon to the socket marked CAM/DISP 1.', 'Close the top.'] },
    { id: 'screen', t: 'Connect the screen and start it', wires: true, do: ['Run the HDMI cable from the case to the monitor.', 'Run the USB cable from the Pi to the monitor.', 'Plug in the keyboard and mouse, and the 27-watt supply last.'],
      check: 'The case lights up in rainbow colors, the fans spin fast for about three seconds, and the desktop appears.' },
    { id: 'soft', t: 'Wake up the lights and the little screen', do: ['On the Pi, open the terminal and paste these one at a time.', 'Open Raspberry Pi Configuration from the menu, choose Interfaces, turn on <b>I2C</b>, and restart.'],
      cmd: ['sudo apt install -y python3-luma.oled', 'git clone https://github.com/Freenove/Freenove_Computer_Case_Kit_for_Raspberry_Pi.git', 'cd ~/Freenove_Computer_Case_Kit_for_Raspberry_Pi/Code && sudo python create_desktop_shortcut.py'],
      check: 'A Freenove icon appears on the desktop. Use it to change the lights and see the temperature.',
      why: 'I2C is a way for many small chips to share just two wires. Each one has its own address, like houses on a street.' }
  ],
  stuck: [['The monitor stays black', 'Try the other HDMI socket, then the other USB port. A weak USB port can make the screen flicker or go dark.'], ['Touch does not work', 'The USB cable has to go to the Pi, not to a wall charger. Touch messages travel down it.'], ['The box shows a bigger screen', 'That is another version of the kit. Yours is version A, so the 7-inch monitor takes its place.']],
  more: ['Install Scratch from the Recommended Software menu and make a game with blocks.', 'Open this page on it and keep it on the workbench.', 'Set the case lights to change color as the chip warms up.'],
  src: [['Freenove case guide', 'https://docs.freenove.com/projects/fnk0100/en/latest/'], ['Elecrow monitor', 'https://www.elecrow.com/']]
});

PROJECTS.push({
  id: 'theremin', name: 'Sonar theremin', kind: ['games', 'science'], level: 1, time: 'About an hour', brain: 'Snapino', art: ['ultrasonic', 'buzzer'],
  gear: ['snapino', 'sensorkit', 'raphael'], uses: { snapino: 1, sonar: 1 }, setup: 'arduino',
  one: 'Play music by waving your hand in the air.',
  intro: 'A theremin is an instrument you play without touching it. Yours uses sound to measure sound: it chirps too high for anyone to hear, times the echo from your hand, and turns that distance into a note.',
  learn: ['How bats and submarines measure distance', 'How to turn time into distance', 'Why some notes always sound good together'],
  need: ['Snapino and USB cable', 'Ultrasonic sensor, from the 37-sensor kit', 'Passive buzzer, from the 37-sensor kit', 'Breadboard and jumper wires, from the Raphael kit'],
  extras: [],
  sim: { kind: 'echo', title: 'Try it: move the hand', say: 'Drag the hand. The chirp travels out and back, and the time it takes picks the note.' },
  diagram: {
    nodes: [
      { id: 'son', art: 'ultrasonic', x: 14, y: 40, w: 178, name: 'Ultrasonic sensor', r: ['VCC', 'Trig', 'Echo', 'GND'] },
      { id: 'uno', art: 'snapino', x: 262, y: 30, w: 210, name: 'Snapino', l: ['5V', '4', '5', 'GND'], r: ['5V ', '8', 'GND '] },
      { id: 'buz', art: 'buzzer', x: 542, y: 44, w: 164, name: 'Passive buzzer', l: ['+', 'S', '−'] }
    ],
    wires: [
      ['uno.5V', 'son.VCC', 'power', 'sonar'], ['son.GND', 'uno.GND', 'ground', 'sonar'], ['uno.4', 'son.Trig', 'data', 'sonar'], ['son.Echo', 'uno.5', 'data2', 'sonar'],
      ['uno.5V ', 'buz.+', 'power', 'buzz'], ['uno.8', 'buz.S', 'data3', 'buzz'], ['buz.−', 'uno.GND ', 'ground', 'buzz']
    ],
    note: SHARE_NOTE
  },
  steps: [
    { id: 'rails', t: 'Make power easy to share', do: ['Unplug the Snapino.', 'Run a red wire from the Snapino’s <b>5V</b> pin to the breadboard’s + line.', 'Run a black wire from <b>GND</b> to the − line.'],
      why: 'All the holes along a breadboard’s + line are joined underneath by one strip of metal. It works like a power strip for small parts.' },
    { id: 'sonar', t: 'Connect the ears', wires: true, do: ['VCC goes to the + line and GND to the − line.', '<b>Trig</b> goes to pin 4.', '<b>Echo</b> goes to pin 5.', 'Point the two metal cans away from the table.'],
      why: 'One can is a speaker and the other is a microphone. Trig tells the speaker to chirp. Echo goes high until the microphone hears the chirp come back.' },
    { id: 'buzz', t: 'Connect the voice', wires: true, do: ['Find the <b>passive</b> buzzer. The active one can only play one note.', 'Its + (or V) goes to the + line and − (or G) to the − line.', 'Its S goes to pin 8.'],
      why: 'Inside is a thin disc that moves when power is switched on and off. Flip it 440 times a second and you hear the note A.' },
    { id: 'load', t: 'Load the program', do: ['Check every wire against the drawing, then plug in USB.', 'Paste this into a new sketch and upload it.'], code: 'sonar_theremin.ino',
      check: 'Hold a flat hand 10 to 40 cm in front of the sensor. Move it to change the note, and take it away for silence.',
      read: [['pulseIn(ECHO, HIGH, 12000)', 'Start a stopwatch and wait for the echo, but give up after 12 thousandths of a second.'], ['time * 0.0343 / 2', 'Sound travels 0.0343 cm in a millionth of a second. It went there and back, so halve it.']] },
    { id: 'tune', t: 'Learn a tune', do: ['Lay a ruler in front of the sensor and mark where each note begins.', 'Try “Mary Had a Little Lamb”: third note, second, first, second, third, third, third.'],
      why: 'The program uses only the notes of a pentatonic scale. Any order sounds pleasant, which is why folk songs all over the world use it.' }
  ],
  stuck: [['One note, all the time', 'Trig and Echo may be swapped, or you may have the active buzzer.'], ['The notes jump around', 'Use a book instead of your hand. Soft or slanted things scatter the echo.'], ['Silence', 'Open the Serial Monitor. If the distance says 999, no echo is coming back.']],
  more: ['Delete the scale and use <code>tone(BUZZER, 200 + cm * 20)</code> for a sliding, spooky sound.', 'Add the potentiometer to change the octave.', 'Add the second ultrasonic sensor from the Raphael kit and play two hands at once.'],
  src: [['Snapino manual', 'https://tech.aph.org/snapino/SCSNAPINO_Manual.pdf'], ['Sensor kit contents', 'https://wiki.keyestudio.com/900852_Keyes_37_in_1_Sensor_Kit_for_Arduino']]
});

PROJECTS.push({
  id: 'safe', name: 'Safe cracker', kind: ['games', 'spy'], level: 2, time: 'About 90 minutes', brain: 'Snapino', art: ['encoder', 'snapled'],
  gear: ['snapino', 'sensorkit', 'raphael'], uses: { snapino: 1 }, setup: 'arduino',
  one: 'Turn the dial, listen for the odd click, and crack three secret numbers.',
  intro: 'A spy game for two or more. The board picks three secret numbers from 0 to 19. Every click of the dial makes a tick, but the right number ticks lower. Press the knob to lock it in. One wrong guess and you start again.',
  learn: ['How a knob can tell left from right', 'How a computer picks a random number', 'How a program remembers how far you have got'],
  need: ['Snapino with its green, yellow and red LEDs', 'Rotary encoder, from the 37-sensor kit', 'Passive buzzer, from the 37-sensor kit', 'Breadboard and jumper wires, from the Raphael kit'],
  extras: [],
  sim: { kind: 'safe', title: 'Try it: crack this one', say: 'Turn with the buttons or the arrow keys. Listen or look for the odd tick, then press the knob. Watch how switches A and B take turns.' },
  diagram: {
    nodes: [
      { id: 'enc', art: 'encoder', x: 14, y: 16, w: 176, name: 'Rotary encoder', r: ['+', 'CLK', 'DT', 'SW', 'GND'] },
      { id: 'buz', art: 'buzzer', x: 14, y: 196, w: 176, name: 'Passive buzzer', r: ['+', 'S', '−'] },
      { id: 'uno', art: 'snapino', x: 262, y: 50, w: 210, name: 'Snapino', l: ['5V', '2', '3', '4', '8', 'GND'], r: ['D9', 'D10', 'D11', 'GND '] },
      { id: 'led', art: 'snapled', x: 542, y: 70, w: 164, name: 'Snap LEDs', l: ['green', 'yellow', 'red', '−'] }
    ],
    wires: [
      ['uno.D9', 'led.green', 'data', 'lights'], ['uno.D10', 'led.yellow', 'data2', 'lights'], ['uno.D11', 'led.red', 'data3', 'lights'], ['led.−', 'uno.GND ', 'ground', 'lights'],
      ['uno.5V', 'enc.+', 'power', 'knob'], ['enc.CLK', 'uno.2', 'data', 'knob'], ['enc.DT', 'uno.3', 'data2', 'knob'], ['enc.SW', 'uno.4', 'data3', 'knob'], ['enc.GND', 'uno.GND', 'ground', 'knob'],
      ['uno.5V', 'buz.+', 'power', 'buzz'], ['uno.8', 'buz.S', 'data4', 'buzz'], ['buz.−', 'uno.GND', 'ground', 'buzz']
    ],
    note: SHARE_NOTE
  },
  steps: [
    { id: 'lights', t: 'Snap on the lights', wires: true, do: ['Unplug the Snapino.', 'Build <b>Project 5, “Stoplight”</b>, on page 18 of the Snapino manual.', 'Check the order: green LED (D2) on snap D9, the red and yellow LED (D10) on snap D10 with its yellow + at the snap, red LED (D1) on snap D11.'],
      why: 'Red means locked, green means open, and yellow is your clue light.' },
    { id: 'knob', t: 'Connect the dial', wires: true, do: ['Run 5V and GND from the Snapino to the breadboard’s + and − lines.', 'Encoder + goes to the + line and GND to the − line.', '<b>CLK</b> goes to pin 2, <b>DT</b> to pin 3, <b>SW</b> to pin 4.'],
      why: 'The knob hides two switches set slightly apart. Turn it right and one switches first. Turn it left and the other does. The program works out the direction from who came first.' },
    { id: 'buzz', t: 'Connect the ticker', wires: true, do: ['Passive buzzer + goes to the + line and − to the − line.', 'S goes to pin 8.'] },
    { id: 'load', t: 'Load the game', do: ['Paste this into a new sketch and upload it.', 'Try turning the knob before you play.'], code: 'safe_cracker.ino',
      check: 'The red LED is on, and each click of the knob makes a tick.',
      read: [['if (digitalRead(DT) != clk) dial++;', 'Compare the two switches to find the direction.'], ['dial = (dial + TOP) % TOP', 'Wrap around, so one step below 0 is 19.'], ['found = 0;', 'A wrong guess throws away your progress. Ouch.']] },
    { id: 'play', t: 'Crack the safe', do: ['Turn slowly. Most ticks are high, and one is low. That is the secret number.', 'Press the knob to lock it in, then hunt for the next.', 'Time each other. Fastest safe cracker wins.'],
      check: 'After three right numbers the green LED comes on and you hear a tune.' },
    { id: 'box', t: 'Hide the clue', do: ['When it gets too easy, delete the line that lights the yellow LED. Now you have only your ears.', 'Build a cardboard front with a dial around the knob.'],
      why: 'Real safecrackers listen and feel for tiny differences too. Engineers call this a side channel: the lock gives itself away without meaning to.' }
  ],
  stuck: [['The dial counts backward', 'Swap the wires on pins 2 and 3.'], ['It skips numbers', 'Turn a little slower. If it always moves by two, that knob clicks twice per step. Divide <code>dial</code> by two.'], ['The same three numbers every time', 'Leave pin A5 empty. The program uses the electrical noise on it as its dice.']],
  more: ['Add a 60-second countdown.', 'Make the ticks closer in pitch as you get further in.', 'Join it to the servo from Secret box so the safe really opens.'],
  src: [['Snapino manual, Project 5', 'https://tech.aph.org/snapino/SCSNAPINO_Manual.pdf'], ['Sensor kit contents', 'https://wiki.keyestudio.com/900852_Keyes_37_in_1_Sensor_Kit_for_Arduino']]
});
