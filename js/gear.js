// What is on the table. "id" is how projects refer to each part.
const GEAR = [
  { id: 'pi5', art: 'pi5kit', name: 'Raspberry Pi 5 kit', what: 'A whole computer the size of a deck of cards, and the fastest one on the table. The kit adds a fan, a case and a strong 27-watt power supply.' },
  { id: 'freenove', art: 'freenove', wide: true, name: 'Freenove computer case', what: 'A clear-sided case that turns the Pi 5 into a small desktop computer, with lit fans, speakers, a camera and a tiny status screen. Yours is version A, so the bigger touchscreen shown on the box is not included. The 7-inch monitor does that job.' },
  { id: 'monitor7', art: 'monitor7', wide: true, name: '7-inch touch monitor', what: 'A small screen for any Raspberry Pi. HDMI carries the picture. USB carries the power, and also tells the Pi where you touched.' },
  { id: 'pi4', art: 'pi4', name: 'Raspberry Pi 4', what: 'The all-rounder, with 8 GB of memory. It works with every add-on board here, so it moves from project to project. It is a bare board and needs its own USB-C power supply.' },
  { id: 'pizero', art: 'pizero', name: 'Pi Zero 2 W', what: 'A Raspberry Pi as small as a stick of gum. It is slower but uses little power, so it suits jobs that run all day. Its row of 40 pins is loose in the bag and has to be fitted.' },
  { id: 'snapino', art: 'snapino', wide: true, name: 'Snapino', what: 'An Arduino UNO on a snap-together base. It runs one small program over and over, starts instantly, and can measure voltages. The best place to start.' },
  { id: 'esp32matrix', art: 'esp32matrix', name: 'ESP32 light square', what: 'A tiny Wi-Fi computer with 64 color lights on the front and a motion sensor inside. It needs only a USB-C cable.' },
  { id: 'panel64', art: 'panel64', wide: true, name: '64 × 64 LED panel', what: 'A panel of 4,096 color lights, the kind used to build stadium screens. It has no brain of its own. A Raspberry Pi has to redraw it hundreds of times a second.' },
  { id: 'seengreat', art: 'seengreat', name: 'LED panel adapter', what: 'The Seengreat board. It sits on top of a Raspberry Pi, connects its pins to the big LED panel, and shares one 5-volt supply between them.' },
  { id: 'ws2812', art: 'ws2812', wide: true, name: '16 × 16 LED panels', what: 'Flexible panels of 256 color lights, all joined in one long zigzag string. One wire controls the lot. The label looks like a two-pack, so check the bag.' },
  { id: 'epaper', art: 'epaper', name: 'E-paper screen', what: 'A 7.5-inch black and white screen like the one in an e-reader. It only uses power when the picture changes. The ribbon is delicate, so never fold it.' },
  { id: 'epaperesp', art: 'epaperesp', name: 'E-paper Wi-Fi board', what: 'An ESP32 board made to drive a bare e-paper screen. It can join your Wi-Fi, fetch something, draw it and go back to sleep.' },
  { id: 'epaperhat', art: 'epaperhat', name: 'E-paper kit for Pi', what: 'A second 7.5-inch e-paper screen, this one with an add-on board that sits on a Raspberry Pi. There is also a spare driver board in a silver bag.' },
  { id: 'camera', art: 'camera', name: 'Camera Module 2', what: 'An 8-megapixel camera that plugs into a Raspberry Pi with a flat ribbon. The cable in the box fits the Pi 4. The Pi 5 and Pi Zero need a narrower one.' },
  { id: 'pidog', art: 'pidog', wide: true, name: 'PiDog robot dog', what: 'A robot dog with 12 motors, a camera, touch sensors on its head, ears that find the direction of a sound, and a distance sensor for eyes. It needs a Raspberry Pi for a brain.' },
  { id: 'distiller', art: 'distiller', name: 'Pamir Distiller', what: 'A pocket computer with an e-paper face, built to run an AI coding helper. You describe a program, and it writes and tests it while you watch.' },
  { id: 'sensorkit', art: 'sensorkit', wide: true, name: '37-sensor kit', what: 'Thirty-seven small boards that each sense or do one thing. Most have three pins: power, ground and signal. They are made for 5-volt boards, so pair them with the Snapino.', link: ['#sensors', 'See all 37 and something to try with each'] },
  { id: 'raphael', art: 'raphael', wide: true, name: 'Raphael kit', what: 'A big box of Raspberry Pi parts: a breadboard, jumper wires, lights, motors, a card reader, a keypad and small displays. Several projects borrow its breadboard and wires.' },
  { id: 'kasa', art: 'kasa', name: 'Kasa smart plugs', what: 'Four wall plugs that switch on and off over Wi-Fi. They let your code control a lamp without anyone touching wall electricity.' },
  { id: 'psu', art: 'psu', name: '5V 4A power supply', what: 'A strong 5-volt supply with a round plug. LED panels need it, because a USB port cannot give enough current.' },
  { id: 'microsd', art: 'microsd', name: 'Memory cards', what: 'Two 64 GB microSD cards that fit a Raspberry Pi. The third card, marked INDMEM, is a full-size SD card. It fits a camera or laptop but no Raspberry Pi.' },
  { id: 'mystery', art: 'mystery', name: 'Mystery box', what: 'The brown box holds a circuit board, brass posts, a cable and a telescoping antenna. We have not worked out what it is yet.', link: ['#mystery', 'Help solve it'] }
];

// How many of each scarce thing you have. The planner compares these with what projects use.
const HAVE = {
  pi5: [1, 'Raspberry Pi 5'],
  pi4: [1, 'Raspberry Pi 4'],
  pizero: [1, 'Pi Zero 2 W'],
  snapino: [1, 'Snapino'],
  esp32matrix: [1, 'ESP32 light square'],
  sd: [2, 'microSD card'],
  psu: [1, '5V 4A power supply'],
  sonar: [2, 'distance sensor'],
  panel64: [1, '64 × 64 LED panel']
};
const FIXES = {
  pi5: 'Take turns, or buy a second Pi 5.',
  pi4: 'Take turns by swapping memory cards, one card per project. Another Pi 4 would end the queue.',
  pizero: 'Take turns, or move one project to the Pi 4.',
  snapino: 'Take turns. Loading a new program takes seconds. Any Arduino UNO also works, for about $15 to $30.',
  esp32matrix: 'Take turns by loading the other program.',
  sd: 'Buy another microSD card, 32 GB or bigger.',
  psu: 'Buy a second 5V 4A supply with the same plug, or power the 64 × 64 panel from a 5V 4A USB-C supply instead.',
  sonar: 'Take turns.',
  panel64: 'Take turns.'
};

// [name, what it does, something to try, a warning if it needs one]
const SENSORS = [
  ['Temperature and air', [
    ['18B20 temperature', 'Measures temperature exactly and sends it as a digital number.', 'Compare the top and bottom of a room. How big is the difference?'],
    ['LM35 temperature', 'Gives a voltage that rises with heat, by 0.01 volts for each degree Celsius.', 'Read it with <code>analogRead</code> and work out the temperature yourself.'],
    ['Thermistor', 'A resistor that changes with heat. Fast, but rough.', 'Pinch it and watch how quickly the number moves compared with the 18B20.'],
    ['DHT11 temperature and humidity', 'Measures warmth and how damp the air is.', 'Watch the bathroom before, during and after a shower. Keep it dry.'],
    ['MQ-2 gas', 'Reacts to smoke and some gases.', 'Leave it running in clean air and see how long the number takes to settle.', 'It has a heater inside and gets hot. It is not a real smoke alarm.'],
    ['Analog alcohol', 'Reacts to alcohol vapor.', 'With an adult, hold it near a freshly used hand-sanitizer wipe.', 'It also gets hot. Never use it to decide whether someone can drive.']
  ]],
  ['Light', [
    ['Photoresistor', 'A resistor that changes with light.', 'Make a drawer that knows when it is open.'],
    ['TEMT6000 light', 'Measures light much the way an eye does.', 'Compare a window, a lamp and a phone screen.'],
    ['Photo interrupter', 'A light beam across a small gap. It notices when something blocks the beam.', 'Spin a card with a slot through the gap and count the turns.'],
    ['Line tracking', 'Tells dark from light just below it.', 'Slide it over black tape on white paper and watch the signal flip.'],
    ['Obstacle avoidance', 'Shines invisible light and looks for a reflection.', 'Test a white sock and a black sock. Which is easier to see?'],
    ['IR receiver', 'Hears the invisible flashes from a TV remote.', 'Use the IRremote library to read the code behind each button.'],
    ['IR transmitter', 'Sends the same invisible flashes.', 'Copy one button from an old remote.']
  ]],
  ['Movement and touch', [
    ['PIR motion', 'Notices warm things that move.', 'Find out if it can see you through a window. It can’t. Why not?'],
    ['Ultrasonic', 'Measures distance with sound too high to hear.', 'Used in Sonar theremin and Robot radar.'],
    ['ADXL345 acceleration', 'Feels tilt and shaking in three directions.', 'Tape it to a skateboard helmet and record a bumpy ride.'],
    ['Tilt', 'A switch that closes when tipped.', 'Build a box that complains when you turn it over.'],
    ['Knock', 'Closes for an instant when tapped.', 'Make a box that opens only for a secret knock.'],
    ['Crash', 'A lever switch, the kind a robot vacuum uses in its bumper.', 'Use it as the finish line of a marble run.'],
    ['Capacitive touch', 'Feels a finger, even through thin plastic.', 'Hide it behind a drawing so the picture becomes a button.']
  ]],
  ['Sound, magnets and heartbeats', [
    ['Microphone', 'Measures how loud it is.', 'Make a noise meter for the car.'],
    ['Hall magnetic', 'Notices a magnet nearby.', 'Put a magnet on a bike wheel and count the turns.'],
    ['Reed switch', 'Two metal strips that touch when a magnet comes close.', 'Make a door alarm.'],
    ['Pulse rate monitor', 'Shines light into a finger and watches the blood pulse.', 'Open the Serial Plotter to see your heartbeat as a wave. Fun, not medical.']
  ]],
  ['Knobs and buttons', [
    ['Button', 'On when pressed.', 'Build a who-was-first buzzer for quiz night.'],
    ['Joystick', 'Two knobs and a button in one.', 'Used in LED Snake.'],
    ['Potentiometer', 'A knob that gives a number from 0 to 1023.', 'Use it to change the brightness of a light.'],
    ['Rotary encoder', 'A knob that clicks and never stops turning.', 'Used in Safe cracker.']
  ]],
  ['Things that light up, beep or switch', [
    ['3-watt LED', 'A very bright white light.', 'Build a flashlight that comes on in the dark.', 'Never look straight at it. It also gets warm.'],
    ['5mm RGB LED', 'Red, green and blue in one bulb.', 'Mix a perfect orange. Which numbers did it take?'],
    ['RGB LED', 'The same idea, small and flat.', 'Make a mood light that drifts slowly between colors.'],
    ['Double-color LED', 'Two colors in one bulb.', 'Show busy or free outside your room.'],
    ['Laser head', 'A thin red beam.', 'With an adult, build a trip wire across a hallway, close to the floor.', 'Never point it at eyes, pets, mirrors or windows. Adult nearby, always.'],
    ['Magical light cup', 'A light and a tilt switch together.', 'Pair it with a second light so tipping one seems to pour light into the other.'],
    ['Active buzzer', 'Beeps one note as soon as it gets power.', 'Make a kitchen timer.'],
    ['Passive buzzer', 'Plays whatever note you send it.', 'Used in Sonar theremin and Safe cracker.'],
    ['5V relay', 'A small signal flips a big switch. You can hear it click.', 'Use it to switch a battery-powered toy on and off.', 'Never connect it to wall power. That is what the smart plugs are for.']
  ]]
];

const SHOPPING = [
  ['USB-C power supply for the Pi 4, 5V 3A', '$8 to $10', 'The Pi 4 came as a bare board. It also charges the PiDog.', 'Critter cam, Secret box, Magic lamp, PiDog'],
  ['Barrel jack to screw terminal adapter, 5.5 × 2.1 mm', '$5 to $8 for several', 'Turns the round plug on the 5V supply into two screw posts, so no soldering.', 'LED Snake'],
  ['microSD cards, 32 GB or bigger', '$7 to $10 each', 'One card per project means you can swap projects without starting over.', 'Any Raspberry Pi project'],
  ['Solderless “hammer” header with fitting jig', 'about $8 to $12', 'Pushes onto the Pi Zero, so nobody has to solder.', 'Message frame on the Pi Zero'],
  ['USB microphone, clip-on or tabletop', '$6 to $25', 'Nothing in the pile has a microphone that plugs into a Pi. A clip-on one near the mouth works best for speech.', 'Live captions, Caption necklace, Bird listener'],
  ['5-inch DSI touch screen, 800 × 480', '$33 to $42', 'Light enough to wear, with one flat cable to the Pi 4.', 'Caption necklace'],
  ['USB power bank, 10,000 mAh, 5V 3A', '$20 to $30', 'Runs a Pi 4 and a small screen for about five hours.', 'Caption necklace'],
  ['Breakaway lanyard', '$5 to $8', 'Pops open if it catches on something.', 'Caption necklace'],
  ['microSD card reader', '$6 to $10', 'Only if your computer has no slot for one.', 'Any Raspberry Pi project']
];
