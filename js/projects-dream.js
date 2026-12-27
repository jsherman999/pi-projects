// Dream builds. These need bigger purchases, so each one has a budget and a cheap way to start.
// Prices were looked up in December 2026.
PROJECTS.push({
  id: 'planes', name: 'Plane spotter', kind: ['spy', 'science'], level: 4, budget: '$40 to $75', time: 'One weekend', brain: 'Raspberry Pi 4', art: ['plane', 'dongle'],
  gear: ['pi4', 'microsd', 'panel64', 'seengreat', 'psu'], uses: { pi4: 1, sd: 1, panel64: 1, psu: 1 }, setup: 'pi', team: true,
  one: 'Catch radio messages straight from the planes overhead and draw them on your LED panel.',
  intro: 'Most planes shout their position, height and speed about twice a second, and anyone may listen. A small USB radio and an antenna are enough to hear them from many miles away. You will build your own live map without asking any website.',
  learn: ['What radio waves are and why height helps', 'How numbers hide inside radio blips', 'How to turn a direction and a distance into a dot'],
  need: ['Raspberry Pi 4 and a microSD card', 'Finished Pixel wall, for the LED map'],
  extras: [['RTL-SDR Blog V4 radio with antenna kit', 'about $40', 'The radio is a USB stick. The kit includes simple antennas to start with.'], ['Better 1090 MHz antenna and cable', '$15 to $35, optional', 'Only if you get hooked. Height matters more than price.']],
  caution: 'This radio only listens. It cannot send, so it cannot bother anyone. Keep antennas well away from power lines, and leave roofs to adults.',
  sim: { kind: 'planes', title: 'Try it: raise the antenna', say: 'Move the antenna up and down. Hills and the curve of the Earth hide planes that are low or far away.' },
  diagram: {
    nodes: [
      { id: 'pl', art: 'plane', x: 14, y: 14, w: 150, name: 'Plane', r: ['radio'], min: 70 },
      { id: 'sdr', art: 'dongle', x: 224, y: 14, w: 160, name: 'Radio and antenna', l: ['antenna'], r: ['USB'], min: 70 },
      { id: 'pi', art: 'pi4', x: 452, y: 14, w: 180, name: 'Raspberry Pi 4', l: ['USB', 'pins'], r: ['Wi-Fi'], min: 74 },
      { id: 'pan', art: 'panel64', x: 196, y: 160, w: 188, name: 'LED panel and adapter', r: ['HUB75'], min: 96 },
      { id: 'lap', art: 'laptop', x: 470, y: 176, w: 180, name: 'Map in a browser', r: ['Wi-Fi'], min: 74 }
    ],
    wires: [['pl.radio', 'sdr.antenna', 'air', 'hear'], ['sdr.USB', 'pi.USB', 'data', 'hear'], ['pi.pins', 'pan.HUB75', 'data2', 'wall', { bend: 20 }], ['pi.Wi-Fi', 'lap.Wi-Fi', 'air', 'hear', { bend: 0 }]],
    note: 'Power wires are left out here. They are the same as in Pixel wall.'
  },
  steps: [
    { id: 'small', t: 'Start for free', do: ['Look up a live plane map such as <a href="https://globe.adsbexchange.com/">ADS-B Exchange</a> and find a plane you can see out of the window.', 'Thousands of people with small home receivers feed that map. You are about to do what they do.'] },
    { id: 'hear', t: 'Set up the radio', team: true, wires: true, do: ['Make a new card with <a href="#setup-pi">Set up a Raspberry Pi card</a>. The Lite version is fine.', 'The V4 radio needs its own driver first. Follow the Debian package steps on its page.', 'Then paste in this line, which installs the listener. Read what it says as it runs, and restart after.', 'Put the antenna upright by a window, as high as you can.'], link: ['https://www.rtl-sdr.com/V4/', 'Driver steps for the V4'],
      cmd: ['sudo bash -c "$(wget -O - https://github.com/wiedehopf/adsb-scripts/raw/master/readsb-install.sh)"', 'sudo reboot'],
      check: 'Open <code>http://workbench.local/tar1090</code> with your Pi’s name. Within a few minutes, planes appear.',
      why: 'The planes use one agreed radio frequency, 1090 megahertz. Each message is 120 tiny on-off blips long and is over in a blink. Inside are the plane’s own number, its height and its place.' },
    { id: 'tune', t: 'Tune it', team: true, do: ['Set your location so it can measure distances. This stays on your Pi. Use a spot nearby rather than your exact house.', 'Let it choose its own sensitivity with the second line.', 'Move the antenna, wait ten minutes and count the planes. Draw a small chart of place against count.'], cmd: ['sudo readsb-set-location 45.00 -93.00', 'sudo readsb-gain auto'],
      why: 'These waves travel in straight lines. Walls and hills block them, and the curved Earth gets in the way too. A few more feet of height can beat a pricier radio.' },
    { id: 'wall', t: 'Put planes on the panel', wires: true, do: ['On the same Pi, follow the first two steps of <a href="#p-pixelwall">Pixel wall</a>.', 'Make <code>plane_wall.py</code> and paste in the program. Run it with the line below.', 'You are the dot in the middle. Color shows how high each plane is.'], cmd: ['sudo ~/wall/bin/python plane_wall.py'], code: 'plane_wall.py',
      check: 'Dots creep across the panel. Go outside and find the one overhead.',
      why: 'Each plane has a distance and a compass direction. Sine and cosine turn that pair into left-right and up-down. Your radar project used the same math.' },
    { id: 'log', t: 'Become the family air expert', do: ['Keep a list of the farthest, highest and fastest plane you catch.', 'Look up odd ones by their number. Medical helicopters, old warbirds and weather planes all turn up.'] }
  ],
  stuck: [['No planes at all', 'Make sure the V4 driver was installed before the listener, then restart. Try the antenna outside.'], ['Only very near planes', 'Raise the antenna, or move it away from metal and other electronics.']],
  more: ['Light the ESP32 square when a plane passes right over your house.', 'Share your data with a mapping site, if an adult agrees. It shows roughly where you live.'],
  src: [['RTL-SDR V4 guide', 'https://www.rtl-sdr.com/V4/'], ['Listener scripts', 'https://github.com/wiedehopf/adsb-scripts'], ['Starter kit price', 'https://adsbiq.com/pi']]
});

PROJECTS.push({
  id: 'birds', name: 'Bird listener', kind: ['science', 'spy'], level: 4, budget: '$15 to $90', time: 'One afternoon, then all year', brain: 'Raspberry Pi 4 or 5', art: ['bird', 'mic'],
  gear: ['pi4', 'microsd', 'epaperhat'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'A microphone outside that names every bird it hears, day and night.',
  intro: 'Birds are easier to hear than to see. A program called BirdNET has learned the songs of thousands of kinds. It turns sound into a picture and then recognizes the picture. By next spring you could know who visits your yard, and when.',
  learn: ['How sound can be turned into a picture', 'What “87% sure” means', 'How to collect data like a scientist'],
  need: ['Raspberry Pi 4 and a microSD card'],
  extras: [['USB microphone', '$6 to $25', 'The same one as Live captions works to start with.'], ['Weatherproof box and a foam cover', '$10 to $20', 'Keeps rain out and wind noise down.'], ['Raspberry Pi AI Camera', 'about $70, optional', 'A camera with its own recognizing chip, for a feeder.']],
  caution: 'A microphone outdoors can also pick up people. Aim it at trees, not at a neighbor’s porch, and tell your family it is there.',
  sim: { kind: 'birds', title: 'Try it: read a song', say: 'Pick a bird and watch its song draw itself. High notes are near the top. Add wind and see how sure it stays.' },
  diagram: {
    nodes: [
      { id: 'b', art: 'bird', x: 14, y: 40, w: 146, name: 'Bird', r: ['song'], min: 70 },
      { id: 'm', art: 'mic', x: 212, y: 40, w: 134, name: 'Microphone', l: ['air'], r: ['USB'], min: 70 },
      { id: 'pi', art: 'pi4', x: 398, y: 40, w: 150, name: 'Raspberry Pi', l: ['USB', 'power'], r: ['Wi-Fi'], min: 74 },
      { id: 'ph', art: 'phone', x: 600, y: 40, w: 106, name: 'Your phone', l: ['list'], min: 74 },
      { id: 'p', art: 'supply', x: 212, y: 170, w: 134, name: 'Pi supply', r: ['USB-C'] }
    ],
    wires: [['b.song', 'm.air', 'air', 'mic'], ['m.USB', 'pi.USB', 'data', 'mic'], ['p.USB-C', 'pi.power', 'power', 'mic'], ['pi.Wi-Fi', 'ph.list', 'air', 'soft']],
    note: 'The recognizing happens on the Pi, not on a website, so it keeps working if the internet is down.'
  },
  steps: [
    { id: 'small', t: 'Start for free', do: ['Try the free Merlin Bird ID app on a phone for a morning walk.', 'Write down five birds it hears. You will see if your own listener finds the same ones.'] },
    { id: 'mic', t: 'Connect the microphone', wires: true, do: ['Make a card with <a href="#setup-pi">Set up a Raspberry Pi card</a>. It must be the 64-bit version.', 'Plug in the microphone and test it with the lines below.'], cmd: ['arecord -l', 'arecord -f S16_LE -r 48000 -d 5 test.wav && aplay test.wav'] },
    { id: 'soft', t: 'Install the listener', team: true, wires: true, do: ['Paste in these lines one at a time. The first downloads the installer. The second lets you read it. The third runs it.', 'Answer its questions. Pick your microphone, and a location near you.'], cmd: ['curl -fsSL https://github.com/tphakala/birdnet-go/raw/main/install.sh -o install.sh', 'less install.sh', 'bash ./install.sh'],
      check: 'Open <code>http://workbench.local:8080</code> with your Pi’s name. Play a bird song near the microphone, and it appears in the list.',
      why: 'The program slices sound into three-second pieces. It draws each one as a picture, with time across and pitch going up. Then it compares that picture with everything it has learned.' },
    { id: 'out', t: 'Move it outdoors', team: true, do: ['Put the microphone under an eave, pointing down, with foam around it.', 'Keep the Pi indoors if you can, with only the microphone cable going out.', 'Use an outdoor-safe route for the cable. No power bricks in the rain.'] },
    { id: 'science', t: 'Do some science', do: ['Make a prediction first. Which bird sings earliest?', 'After a week, look at the hours for each bird. Were you right?', 'Pick one surprising bird and check its recording by ear. Do you believe it?'],
      why: '“70% sure” means that about 3 in 10 answers like that are wrong. Real scientists listen again before they announce anything rare.' }
  ],
  stuck: [['It names birds that do not live here', 'Set your location, and raise the confidence level in its settings.'], ['It hears almost nothing', 'Wind and traffic drown out birds. Move the microphone toward the trees and add more foam.']],
  more: ['Show “bird of the day” on the e-paper frame each morning.', 'Compare this winter with next spring.', 'Add the AI Camera at a feeder and match faces to voices.'],
  src: [['BirdNET-Go', 'https://github.com/tphakala/birdnet-go'], ['BirdNET project', 'https://birdnet.cornell.edu/']]
});

PROJECTS.push({
  id: 'bigwall', name: 'Giant pixel wall', kind: ['games', 'house'], level: 4, budget: '$130 to $170', time: 'Two weekends', brain: 'Raspberry Pi 4', art: ['bigpanel'],
  gear: ['panel64', 'seengreat', 'pi4', 'microsd'], uses: { pi4: 1, sd: 1, panel64: 1 }, setup: 'pi', team: true,
  one: 'Join four LED panels into one 16,384-light picture for the family room.',
  intro: 'You already own one 64 × 64 panel and the board to drive it. Three more panels make a screen 15 inches square, and one Pi can run all of it. It can be a clock, an art frame, a scoreboard or a very large caption screen.',
  learn: ['How panels pass a picture along a chain', 'Why power has to be planned', 'How a chain can be folded into a square'],
  need: ['Finished Pixel wall', '64 × 64 panel, adapter board and Raspberry Pi 4'],
  extras: [['3 more P3 64 × 64 HUB75 panels', 'about $29 each', 'Same size, same 3 mm spacing and same scan type (1/32) as the one you own. Mixing types makes a mess.'], ['5V 20A power supply, enclosed type', '$25 to $40', 'Four panels at full white could want 16 amps.'], ['Thick wire, fuse and wood for a frame', '$20 to $30', 'For an adult to plan.']],
  caution: 'The big supply connects to wall electricity, and 20 amps can melt a thin wire. An adult who is comfortable with wiring does all of the power side, with the terminals covered. If nobody is, buy a sealed supply with the plug already attached.',
  sim: { kind: 'bigwall', title: 'Try it: fold the chain', say: 'The Pi thinks it has one long row of panels. Fold it and see where each piece of the picture lands.' },
  diagram: {
    nodes: [
      { id: 'pi', art: 'seengreat', x: 14, y: 20, w: 146, name: 'Pi 4 and adapter', r: ['HUB75'], min: 74 },
      { id: 'a', art: 'panel64', x: 196, y: 14, w: 146, name: 'Panel 1', l: ['IN'], r: ['OUT', '5V'], min: 90 },
      { id: 'b', art: 'panel64', x: 536, y: 14, w: 146, name: 'Panel 2', l: ['IN', '5V'], r: ['OUT'], min: 90 },
      { id: 'c', art: 'panel64', x: 536, y: 190, w: 146, name: 'Panel 3', l: ['5V', 'OUT'], r: ['IN'], min: 90 },
      { id: 'd', art: 'panel64', x: 196, y: 190, w: 146, name: 'Panel 4', r: ['5V', 'IN'], min: 90 },
      { id: 'ps', art: 'plugwall', x: 370, y: 108, w: 138, name: '5V 20A supply', l: ['1', '4'], r: ['2', '3'], min: 62 }
    ],
    wires: [['pi.HUB75', 'a.IN', 'data', 'chain'], ['a.OUT', 'b.IN', 'data', 'chain'], ['b.OUT', 'c.IN', 'data', 'chain', { bend: -34 }], ['c.OUT', 'd.IN', 'data', 'chain'], ['ps.1', 'a.5V', 'power', 'power'], ['ps.2', 'b.5V', 'power', 'power'], ['ps.3', 'c.5V', 'power', 'power'], ['ps.4', 'd.5V', 'power', 'power']],
    note: 'The picture travels from panel to panel. Power does not. Every panel gets its own thick pair of wires from the supply.'
  },
  steps: [
    { id: 'small', t: 'Start with one', do: ['Get <a href="#p-pixelwall">Pixel wall</a> working well first.', 'Decide what the big wall is for, and draw it on squared paper: 128 squares by 128.'] },
    { id: 'math', t: 'Plan the power', team: true, do: ['One panel can use up to 4 amps at full white. Four panels: 4 × 4 = 16 amps.', 'Add some spare. That is why the list says 20.', 'At 40% brightness, with pictures instead of solid white, you will use far less.'],
      why: 'Plan for the worst case, not the usual one. The wires must survive the day someone fills the screen with white.' },
    { id: 'frame', t: 'Build the frame', team: true, do: ['Lay the panels face down. Turn the bottom two upside down, so the chain can fold back.', 'Join them with the screws in their corners to strips of wood or metal.', 'Leave the back open for air.'] },
    { id: 'power', t: 'Run the power', team: true, wires: true, do: ['An adult connects the supply, with a fuse, and covers the terminals.', 'Give every panel its own red and black pair.', 'Check each plug twice: red to VCC, black to GND. Backwards power kills a panel at once.'] },
    { id: 'chain', t: 'Chain the picture', wires: true, do: ['Join OUT of each panel to IN of the next with the ribbons.', 'In your program, set these three lines. Then draw on a canvas that is 128 by 128.'], cmd: ['options.chain_length = 4', 'options.pixel_mapper_config = "U-mapper"', 'options.gpio_slowdown = 4'],
      check: 'A test picture appears whole, with no panel upside down.',
      why: 'The Pi only knows how to send one long strip, 256 lights wide. The U-mapper is a small piece of math that says, “when you want this spot, light that one instead”.' },
    { id: 'make', t: 'Give it a job', do: ['Try a clock, the weather, live planes or the family calendar.', 'Or run <a href="#p-captions">Live captions</a> on it. Twice the width means much better lines for reading.'] }
  ],
  stuck: [['Two panels are upside down', 'That is the fold. Turn those panels around, or try <code>U-mapper;Rotate:180</code>.'], ['Colors shift near the end of the chain', 'The power wires are too thin or too long.'], ['It flickers', 'Four panels are harder work. Lower <code>pwm_bits</code> to 8.']],
  more: ['Play the Game of Life on four times the space.', 'Let guests draw on it from their phones.'],
  src: [['Panel software and mappers', 'https://github.com/hzeller/rpi-rgb-led-matrix'], ['Matching panel', 'https://seengreat.com/product/192/matrix-panel-3mm']]
});

PROJECTS.push({
  id: 'mesh', name: 'Off-grid messengers', kind: ['spy', 'science'], level: 4, budget: '$75 to $160', time: 'One weekend', brain: 'Two or more small radios', art: ['lora'],
  gear: [], uses: {}, team: true,
  one: 'Text each other with no cell service, no Wi-Fi and no monthly bill.',
  intro: 'These pocket radios send short messages for miles using very little power. If a friend is out of reach, another radio in between passes the message on. Every person who joins makes the network stronger. It is also text only, which suits family members who are deaf.',
  learn: ['How a message hops across a network', 'Why slow radio reaches farther than fast radio', 'What encryption does'],
  need: ['Phones with Bluetooth'],
  extras: [['2 ready-made Meshtastic radios, such as SenseCAP T1000-E', 'about $35 to $45 each', 'Pocket-size and waterproof, with nothing to build.'], ['Or 2 bare boards, such as Heltec V3 or V4', 'about $20 to $40 each', 'Cheaper, and you build the case. You also add a battery.'], ['A radio with its own keyboard, such as T-Deck Plus', '$60 to $100, optional', 'No phone needed at all.']],
  caution: 'Screw the antenna on before you ever turn the power on, or the radio can damage itself. Set the region to your own country, because the law decides which radio channels are allowed. This is not a replacement for calling 911.',
  sim: { kind: 'mesh', title: 'Try it: pass it on', say: 'Drag the radios around and send a message from A to B. Lines show who can hear whom.' },
  diagram: {
    nodes: [
      { id: 'p1', art: 'phone', x: 14, y: 40, w: 120, name: 'Your phone', r: ['Bluetooth'], min: 84 },
      { id: 'r1', art: 'lora', x: 178, y: 40, w: 110, name: 'Your radio', l: ['app'], r: ['air'], min: 84 },
      { id: 'r2', art: 'lora', x: 324, y: 150, w: 104, name: 'Helper', l: ['in'], r: ['out'], min: 84 },
      { id: 'r3', art: 'lora', x: 452, y: 40, w: 110, name: 'Their radio', l: ['air'], r: ['app'], min: 84 },
      { id: 'p2', art: 'phone', x: 596, y: 40, w: 112, name: 'Their phone', l: ['app'], min: 84 }
    ],
    wires: [['p1.Bluetooth', 'r1.app', 'air', 'pair'], ['r1.air', 'r3.air', 'air', 'range'], ['r1.air', 'r2.in', 'air', 'hop'], ['r2.out', 'r3.air', 'air', 'hop'], ['r3.app', 'p2.app', 'air', 'pair']],
    note: 'A phone talks only to the radio next to it. The radios do the long part, and any radio in between repeats what it hears.'
  },
  steps: [
    { id: 'small', t: 'Start with two', do: ['Buy two of the same kind. One alone has nobody to talk to.', 'Look at the Meshtastic map to see if other people near you already run radios.'], link: ['https://meshtastic.org/docs/getting-started/', 'Meshtastic’s getting started guide'] },
    { id: 'pair', t: 'Set them up', team: true, wires: true, do: ['Attach the antennas first.', 'Install the Meshtastic app and connect a phone to each radio by Bluetooth.', 'Set the <b>region</b> to your country. In the United States, choose US.', 'Give each radio a fun name, not your real one.', 'Make a private family channel and share it by its QR code.'],
      check: 'A message from one phone appears on the other, even in airplane mode with Bluetooth on.',
      why: 'The private channel has a secret key inside its QR code. Other radios can still carry your message along, but they cannot read it. It is like passing on a locked box.' },
    { id: 'range', t: 'Test the range', team: true, wires: true, do: ['One person stays home. The other walks or rides away with an adult, sending a number every minute.', 'Mark on a map where messages stop.', 'Put one radio in an upstairs window and do it again.'],
      why: 'These radios say each bit very slowly, stretched across a sweep of frequencies, so it can be picked out of the noise. That gives great range. The price is speed: short texts only, no photos and no voice.' },
    { id: 'hop', t: 'Add a helper', team: true, wires: true, do: ['Borrow or buy a third radio.', 'Place it on a hill or in a high window, halfway to a spot you could not reach before.', 'Try that spot again.'], check: 'The app shows that your message took one hop.' },
    { id: 'use', t: 'Give it a real job', do: ['Take the radios camping or skiing, or to a big fair.', 'Make a family code sheet: 1 means “on my way”, 2 means “come here”.'] }
  ],
  stuck: [['Messages do not arrive', 'Both radios need the same region and the same channel. Check those two first.'], ['The range is poor', 'Get it higher and out of pockets. Bodies and buildings soak up the signal.']],
  more: ['Leave one running on a small solar panel.', 'Plug one into the home base Pi and have it send the weather when asked.'],
  src: [['Meshtastic', 'https://meshtastic.org/docs/introduction/'], ['Device guide', 'https://nodakmesh.org/meshtastic/devices']]
});

PROJECTS.push({
  id: 'nightsky', name: 'Night-sky camera', kind: ['science', 'spy'], level: 4, budget: '$100 to $150', time: 'Two weekends', brain: 'Raspberry Pi 4', art: ['dome', 'lens'],
  gear: ['pi4', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'A camera that watches the whole sky all night, and catches meteors while you sleep.',
  intro: 'A fisheye lens under a clear dome sees from horizon to horizon. Each night the Pi takes hundreds of long photos and builds a time-lapse of the turning stars. In the morning you check what flew over: planes, satellites, clouds, meteors and maybe the northern lights.',
  learn: ['How a long exposure gathers faint light', 'Why stars seem to turn', 'How to keep electronics dry outdoors'],
  need: ['Raspberry Pi 4 and a microSD card'],
  extras: [['Raspberry Pi HQ Camera', 'about $50', 'Its bigger light-catching dots work far better at night than Camera Module 2.'], ['Fisheye lens that fits the HQ Camera', '$20 to $35', 'Sees almost the whole sky at once.'], ['Clear acrylic dome, 4 inch', '$10 to $15', 'Keeps out rain.'], ['Weatherproof box, cable glands and sealant', '$20 to $30', 'The part that decides whether it lasts a winter.'], ['Small dew heater', '$5 to $15', 'Stops the dome from fogging up.']],
  caution: 'Never point a camera or a lens at the sun by hand. Outdoor power needs a covered, weather-safe outlet, set up by an adult.',
  sim: { kind: 'nightsky', title: 'Try it: hold the shutter open', say: 'Slide the exposure longer. Faint stars appear first. Then the Earth’s spin starts to smear them.' },
  diagram: {
    nodes: [
      { id: 'cam', art: 'dome', x: 14, y: 24, w: 180, name: 'Dome, lens, camera', r: ['ribbon', 'heater'], min: 80 },
      { id: 'pi', art: 'pi4', x: 280, y: 24, w: 180, name: 'Raspberry Pi 4', l: ['CAMERA', 'heat', 'power'], r: ['Wi-Fi'], min: 80 },
      { id: 'web', art: 'laptop', x: 540, y: 24, w: 166, name: 'Your morning view', l: ['Wi-Fi'], min: 80 },
      { id: 'ps', art: 'supply', x: 14, y: 160, w: 180, name: 'Outdoor-safe supply', r: ['USB-C'] }
    ],
    wires: [['cam.ribbon', 'pi.CAMERA', 'data', 'cam'], ['pi.heat', 'cam.heater', 'data2', 'box'], ['ps.USB-C', 'pi.power', 'power', 'box'], ['pi.Wi-Fi', 'web.Wi-Fi', 'air', 'soft']],
    note: 'The Pi only tells the heater when to switch. The heater’s power goes through a relay board, not through the Pi’s pins.'
  },
  steps: [
    { id: 'small', t: 'Start with the camera you own', do: ['Connect Camera Module 2 to the Pi 4 as in <a href="#p-critter">Critter cam</a>.', 'On a clear night, put it on a windowsill in a dark room and take a ten-second photo with the line below.', 'Can you find any stars? If this is fun, the rest is worth buying.'], cmd: ['rpicam-still -n --shutter 10000000 --gain 8 --immediate -o stars.jpg'],
      why: 'The number is in millionths of a second. Ten million of them is ten seconds of collecting light. Your eye refreshes its view many times each second, so a patient camera can see fainter things than you can.' },
    { id: 'cam', t: 'Focus the real camera', wires: true, do: ['Connect the HQ Camera and screw on the lens.', 'Focus in daylight on something far away, then lock the lens ring.'] },
    { id: 'soft', t: 'Install the sky software', wires: true, do: ['Install Allsky by following its guide. It is free and made for this.', 'Enter a rough location so it knows when night begins.', 'Let it run indoors at a window for one night.'], link: ['https://allskyteam.github.io/allsky/', 'Allsky’s guide'], check: 'Its web page shows a fresh picture every minute or so, and a time-lapse in the morning.' },
    { id: 'box', t: 'Build the box', team: true, wires: true, do: ['Drill the hole for the dome and glue it with outdoor sealant. Let it dry fully.', 'Bring cables in from below through cable glands, so water drips off.', 'Put a packet of drying beads inside.', 'Test it empty under a garden sprinkler, before the electronics go in.'],
      why: 'Water finds every gap. Testing an empty box costs nothing. Testing a full one could cost $150.' },
    { id: 'out', t: 'Put it outside', team: true, do: ['Choose a spot with open sky, away from street lights.', 'Check it after the first rain.', 'Mark meteor showers on the calendar. The Perseids in August and the Geminids in December are the strongest.'] }
  ],
  stuck: [['Pictures are white or orange', 'City lights. Use shorter exposures, and look on nights without a moon.'], ['The dome fogs up', 'Turn on the dew heater before sunset, not after.'], ['Everything is blurry', 'Focus again in daylight. Heat and cold can shift the lens a little.']],
  more: ['Stack a whole night into one picture of star trails.', 'Show last night’s best photo on the <a href="#p-graystream">Gray photo stream</a>.', 'Use star trails to find true north.'],
  src: [['Allsky software', 'https://github.com/AllskyTeam/allsky'], ['HQ Camera', 'https://www.raspberrypi.com/products/raspberry-pi-high-quality-camera/']]
});

PROJECTS.push({
  id: 'mapper', name: 'Robot that maps your house', kind: ['robots', 'science'], level: 4, budget: '$240 to $420', time: 'A month of weekends', brain: 'Raspberry Pi 5', art: ['rover'],
  gear: ['pi5', 'microsd'], uses: { pi5: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'A rover that measures walls with a spinning laser, draws a floor plan and drives itself around it.',
  intro: 'Robot vacuums and self-driving cars share one hard problem. To make a map you must know where you are. To know where you are, you need a map. This rover solves both at once. It is the biggest step up on the page, and it uses the same software that robot companies use.',
  learn: ['How laser distance sensing works', 'How a robot works out where it is', 'How big robot programs are split into small parts'],
  need: ['Raspberry Pi 5 (you own one, but it is busy as the home base)'],
  extras: [['Robot kit with lidar, sold without a Raspberry Pi, such as Hiwonder MentorPi M1', 'about $240 to $300', 'Wheels, motors, lidar, battery and the driver board, all known to work together.'], ['Second Raspberry Pi 5, 8 GB', 'check today’s price', 'So the home base does not lose its brain. Or take turns with memory cards.'], ['Or a full rover, such as Waveshare UGV Rover with ROS 2', '$420 and up', 'Sturdier, faster and happier outdoors.']],
  caution: 'Buy a kit whose lidar is rated eye-safe (Class 1), as the common ones are. Charge the battery with its own charger, where someone can see it. Block the stairs.',
  sim: { kind: 'mapper', title: 'Try it: draw the map', say: 'Drive the robot. It knows nothing until its laser touches something. Dark areas are still a mystery.' },
  diagram: {
    nodes: [
      { id: 'lid', art: 'lidar', x: 14, y: 14, w: 160, name: 'Spinning laser', r: ['distances'], min: 70 },
      { id: 'enc', art: 'encoder', x: 14, y: 140, w: 160, name: 'Wheel counters', r: ['turns'], min: 70 },
      { id: 'pi', art: 'pi5', x: 268, y: 60, w: 184, name: 'Raspberry Pi 5', l: ['laser', 'wheels'], r: ['moves', 'map'], min: 90 },
      { id: 'mot', art: 'rover', x: 540, y: 14, w: 166, name: 'Motor board, wheels', l: ['speeds'], min: 74 },
      { id: 'map', art: 'laptop', x: 540, y: 146, w: 166, name: 'Map on a laptop', l: ['Wi-Fi'], min: 70 }
    ],
    wires: [['lid.distances', 'pi.laser', 'data', 'map'], ['enc.turns', 'pi.wheels', 'data2', 'map'], ['pi.moves', 'mot.speeds', 'data3', 'drive'], ['pi.map', 'map.Wi-Fi', 'air', 'map']],
    note: 'Wheels slip, so counting turns drifts wrong. The laser corrects it by matching walls. Neither is good enough alone.'
  },
  steps: [
    { id: 'small', t: 'Start with what you own', do: ['Build <a href="#p-radar">Robot radar</a>. It is the same idea with one slow sensor.', 'On squared paper, draw a room from its readings. Move the sensor two feet and add a second set. Do the walls line up?'],
      why: 'Lining up those two drawings by hand is what the robot does ten times a second.' },
    { id: 'choose', t: 'Choose the kit together', team: true, do: ['Check three things: it lists the Raspberry Pi 5, it uses ROS 2, and it has lessons with pictures.', 'Read reviews that mention support. A good forum is worth more than a stronger motor.'] },
    { id: 'drive', t: 'Build it and drive it', team: true, wires: true, do: ['Follow the maker’s assembly guide.', 'Drive it by hand first, with a game controller or keyboard.', 'Tell it to go exactly one meter, then measure. Adjust until it is right.'], check: 'It drives one meter and stops within a finger’s width.' },
    { id: 'map', t: 'Make the first map', wires: true, do: ['Start the kit’s mapping lesson. It is often called SLAM.', 'Drive slowly around one room, then come back to where you started.', 'Watch the moment the map snaps into line when it recognizes the first wall.'], check: 'You can recognize your own room from above.',
      why: 'SLAM stands for simultaneous localization and mapping. When the robot sees a place again, it learns how far it had drifted, and it can fix the whole path behind it.' },
    { id: 'auto', t: 'Let it drive itself', do: ['Load the finished map and click a place on it. The robot plans its own route.', 'Step in its way. What does it do?'] },
    { id: 'job', t: 'Give it a mission', do: ['Deliver snacks, patrol for the cat, or measure Wi-Fi strength in every room and color the map with it.'] }
  ],
  stuck: [['The map has double walls', 'Drive slower, especially in turns.'], ['It gets lost in a hallway', 'Long bare walls all look alike to a laser. Put a chair or box there.'], ['It cannot see the glass door', 'Laser light goes straight through. Put a strip of tape at the laser’s height.']],
  more: ['Combine it with Mission control, so it reports from each room.', 'Add the camera and have it look for a red ball.'],
  src: [['Hiwonder MentorPi', 'https://www.hiwonder.com/products/mentorpi-m1'], ['Waveshare UGV Rover', 'https://www.waveshare.com/ugv-rover-ros2-kit.htm'], ['ROS 2', 'https://docs.ros.org/']]
});

PROJECTS.push({
  id: 'arm', name: 'Robot arm that learns by watching', kind: ['robots', 'science'], level: 4, budget: '$300 to $500', time: 'A month of weekends', brain: 'A recent Mac or a gaming PC', art: ['arm'],
  gear: ['camera'], uses: {}, team: true,
  one: 'Show it a job fifty times by moving its twin, and it learns to do the job alone.',
  intro: 'You never write the moves. You hold one small arm and a second arm copies you, while cameras record. Then a computer studies your examples overnight and learns to do it from what it sees. University labs use this same open design, called SO-101.',
  learn: ['How machines learn from examples', 'Why good practice data beats clever code', 'Why robots get confused by small changes'],
  need: ['A recent Mac, or a PC with a strong graphics card, for the training'],
  extras: [['SO-101 pair of arms, leader and follower', 'about $300 to $390', 'Sold as a kit or assembled. Building one takes a day and is a great project by itself.'], ['Two USB webcams', '$30 to $60', 'One above the table and one near the hand.'], ['Clamps, a plain mat and a bright lamp', '$20', 'Steady light makes learning much easier.']],
  caution: 'The arms are small but can pinch. Keep faces back, and keep the power plug within reach as your stop button.',
  sim: { kind: 'arm', title: 'Try it: teach the arm', say: 'Drag the block somewhere and show the arm what to do. After two or three examples, move the block to a new spot and test it.' },
  diagram: {
    nodes: [
      { id: 'you', art: 'arm', x: 14, y: 14, w: 160, name: 'Leader arm, you', r: ['angles'], min: 78 },
      { id: 'cam', art: 'camera', x: 14, y: 146, w: 160, name: 'Two webcams', r: ['pictures'], min: 70 },
      { id: 'pc', art: 'laptop', x: 268, y: 60, w: 184, name: 'Computer', l: ['angles', 'pictures'], r: ['moves'], min: 86 },
      { id: 'fol', art: 'arm', x: 540, y: 60, w: 166, name: 'Follower arm', l: ['moves'], min: 86 }
    ],
    wires: [['you.angles', 'pc.angles', 'data', 'copy'], ['cam.pictures', 'pc.pictures', 'data2', 'record'], ['pc.moves', 'fol.moves', 'data3', 'copy']],
    note: 'While you teach, the moves come from your hand. After training, the leader arm rests and the moves come from the computer.'
  },
  steps: [
    { id: 'small', t: 'Start with an idea', do: ['Choose one small job, such as putting a block in a bowl.', 'Do it by hand ten times and notice how you use your eyes. When do you look at the block, and when at the bowl?', 'Watch other people’s SO-101 videos, and look for the failures too.'] },
    { id: 'build', t: 'Build the pair', team: true, do: ['Follow the maker’s guide. Set each motor’s number before you assemble, and label it.', 'Clamp both arms to the table.', 'Install LeRobot, the free program that runs them, by following its SO-101 guide.'], link: ['https://huggingface.co/docs/lerobot/so101', 'LeRobot’s SO-101 guide'] },
    { id: 'copy', t: 'Make them mirror', wires: true, do: ['Run the calibration in the guide.', 'Move the leader. The follower should copy you smoothly.', 'Practice the job until you can do it neatly every time.'], check: 'You can pick up a block with the follower without looking at your own hand.' },
    { id: 'record', t: 'Record fifty examples', wires: true, do: ['Set up the cameras and do not bump them again.', 'Record the job fifty times. Move the block a little each time.', 'Throw away the messy ones.'],
      why: 'The computer will copy your habits, good and bad. If the block is always in the same place, it learns the place and not the block.' },
    { id: 'train', t: 'Train it', do: ['Start training with the guide’s settings for ACT, a method that learns short bursts of movement.', 'Leave it for several hours, or overnight.'],
      why: 'The computer looks at a picture and guesses the next move. It compares the guess with what you did and adjusts millions of small numbers inside itself. Then it does that again, tens of thousands of times.' },
    { id: 'run', t: 'Let go', team: true, do: ['Run the trained program with a hand near the power plug.', 'Try ten times and count the successes. Then move the lamp and try ten more.', 'Record twenty new examples of whatever went wrong, and train again.'], check: 'It does the job by itself at least once. Celebrate that one.' }
  ],
  stuck: [['It reaches beside the block', 'A camera moved. Put it back exactly, or record again.'], ['It shakes', 'Record slower, smoother examples.'], ['Training is far too slow', 'Your computer may not be using its graphics chip. The guide explains the setting for a Mac and for a PC.']],
  more: ['Teach it to sort socks, or to feed the dog a treat.', 'Have two people teach the same job, and compare the two robots.'],
  src: [['SO-101 design', 'https://github.com/TheRobotStudio/SO-ARM100'], ['LeRobot', 'https://huggingface.co/docs/lerobot'], ['Kit prices', 'https://makermods.ai/so101-buy']]
});
