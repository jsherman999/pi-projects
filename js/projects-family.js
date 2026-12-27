// Projects the family asked for: words on a screen as people speak, and photos in gray.
PROJECTS.push({
  id: 'captions', name: 'Live captions', kind: ['house', 'science'], level: 2, time: 'An afternoon', brain: 'Raspberry Pi 5', art: ['talker', 'mic'],
  gear: ['pi5', 'freenove', 'monitor7', 'microsd'], uses: { pi5: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Talk near a microphone and your words appear in big letters, about half a second later.',
  intro: 'This turns the small touch screen into live captions for the dinner table, so someone who is deaf can follow the talk as it happens. All the listening is done inside the Pi. No recording is kept, and nothing goes to the internet.',
  learn: ['How a computer gets words out of wobbling air', 'Why it changes its mind halfway through a sentence', 'How to measure mistakes fairly'],
  need: ['Home base computer, or a Raspberry Pi 5 with its supply', '7-inch touch monitor'],
  extras: [['USB microphone, clip-on or tabletop', 'about $6 to $25', 'None of the boards came with a microphone that plugs into a Pi. Closer to the mouth beats more expensive.']],
  caution: 'Captions made by a computer contain mistakes, and it never tells you which words it got wrong. They are great for chatting. For a doctor, a legal matter or an emergency, use a qualified interpreter or captioner.',
  sim: { kind: 'hear', title: 'Try it: watch it change its mind', say: 'Pick a sentence and press Play. Yellow words are guesses that may still change. White words are finished.' },
  diagram: {
    nodes: [
      { id: 'you', art: 'talker', x: 14, y: 10, w: 146, name: 'Someone talking', r: ['voice'], min: 78 },
      { id: 'mic', art: 'mic', x: 190, y: 14, w: 122, name: 'Microphone', l: ['air'], r: ['USB'], min: 70 },
      { id: 'pi', art: 'pi5', x: 346, y: 62, w: 172, name: 'Raspberry Pi 5', l: ['USB in', 'power'], r: ['HDMI', 'USB'], min: 70 },
      { id: 'mon', art: 'monitor7', x: 552, y: 56, w: 154, name: '7-inch monitor', l: ['HDMI', 'USB'], min: 82 },
      { id: 'psu', art: 'supply', x: 190, y: 160, w: 122, name: 'Pi supply', r: ['USB-C'] }
    ],
    wires: [['you.voice', 'mic.air', 'air', 'mic'], ['mic.USB', 'pi.USB in', 'data', 'mic'], ['psu.USB-C', 'pi.power', 'power', 'mic'], ['pi.HDMI', 'mon.HDMI', 'data2', 'mic'], ['pi.USB', 'mon.USB', 'cable', 'mic']],
    note: 'The voice is only a wobble in the air until the microphone turns it into numbers, 16,000 of them each second.'
  },
  steps: [
    { id: 'ask', t: 'Ask the people it is for', do: ['Before you build, ask the deaf or hard of hearing people who will read it how they like to talk with others. Signing, writing, reading lips and phone apps are all common, and people mix them.', 'Ask what is hardest. Is it the dinner table, the car, or one-to-one chat?', 'Try the free captions already in many phones. Android has Live Transcribe, and iPhones have Live Captions. That is the score to beat.'],
      why: 'Engineers call this user research. The person who will use a thing knows more about it than the person building it. You may also learn that they would love for you to know more signs. Do that too.' },
    { id: 'mic', t: 'Connect the microphone', wires: true, do: ['Start the Pi 5 with its screen. If you have not built it yet, do <a href="#p-homebase">Home base computer</a> first.', 'Plug in the USB microphone.', 'Paste in these lines. The second records five seconds of you talking, and the third plays it back.'],
      cmd: ['arecord -l', 'arecord -f S16_LE -r 16000 -d 5 test.wav', 'aplay test.wav'],
      check: 'The first line lists your microphone. After the third, you hear yourself, if speakers are connected.' },
    { id: 'install', t: 'Install the listener', do: ['Paste these in one at a time. The listener is a free program called Moonshine Voice.', 'Run the last one and talk. The first run downloads its trained model, so it takes a few minutes. After that it works with Wi-Fi off.'],
      cmd: ['sudo apt install -y python3-venv python3-tk libportaudio2 fonts-dejavu-core', 'python3 -m venv --system-site-packages ~/captions', '~/captions/bin/pip install moonshine-voice', '~/captions/bin/moonshine-voice mic --language en'],
      check: 'Your words appear in the terminal as you speak. Press Ctrl and C to stop.',
      why: 'It was trained by hearing a huge amount of speech with the right words beside it. It learned which sounds go with which letters, and also which words tend to follow each other. It uses both to guess.' },
    { id: 'big', t: 'Make the words big', do: ['Make the file with <code>nano live_captions.py</code> and paste in the program.', 'Run it from a terminal on the Pi’s own screen.', 'Tap the screen to pause. Press Escape to quit.'], cmd: ['~/captions/bin/python live_captions.py'], code: 'live_captions.py',
      check: 'Yellow words appear while you talk. They turn white when the sentence is finished.',
      read: [['heard = queue.Queue()', 'Listening and drawing happen at the same time. The queue is a tray where one leaves words for the other.'], ['del finished[:-6]', 'Only the last six sentences are kept. Older ones are gone for good, so nobody’s chat gets saved.']],
      why: 'Always tell visitors that captions are on. People should get to choose if a machine listens, even one that forgets.' },
    { id: 'names', t: 'Teach it your names', do: ['Say everyone’s name and see what it writes. It has probably never met your cat.', 'Make a list with <code>nano names.txt</code>. Put one name on each line. Add places and nicknames too.', 'Start the program again and test the same names.'],
      why: 'When a sound could be two things, the list tips the balance. It cannot help with a word that sounds nothing like what it heard.' },
    { id: 'score', t: 'Give it a fair test', do: ['Pick a paragraph of 100 words from a book.', 'One person reads it aloud. Another counts every wrong, missing or extra word. That number is its error rate, in percent.', 'Test it up close, across the table and with music on.', 'Try <code>--brain tiny</code> and <code>--brain medium</code>. Which mix of speed and mistakes is best? Let the reader decide.'], cmd: ['~/captions/bin/python live_captions.py --brain medium'],
      why: 'Its makers measured a Pi 5 too. The tiny brain answers in about 0.2 seconds with 12 mistakes per 100 words. The small one takes 0.5 seconds with 8. The medium one takes 0.8 seconds with 7. A noisy kitchen will be worse than their test.' },
    { id: 'sign', t: 'Put it on the big LED panel', team: true, do: ['This step is optional. You need a finished <a href="#p-pixelwall">Pixel wall</a> on the Pi 4.', 'On the Pi 4, make <code>caption_sign.py</code> from the program below and run the first line. Type <code>hostname -I</code> there to see its address.', 'On the Pi 5, run the second line with that address.', 'Then change <code>stack</code> to <code>scroll</code> and let your reader pick a favorite.'],
      cmd: ['sudo ~/wall/bin/python caption_sign.py stack', '~/captions/bin/python live_captions.py --sign 192.168.1.50'], code: 'caption_sign.py',
      check: 'The words on the small screen also appear on the panel.',
      why: 'The panel is only 64 lights wide. In big scrolling letters, that is about four letters at a time. In small rows that stay still, it is about ten words. Scrolling looks exciting, but you cannot look back at a word you missed. The words cross your home Wi-Fi without a lock on them, so use this only on your own network.' }
  ],
  stuck: [['No words appear', 'Run the <code>arecord</code> test again. If your voice is not in the recording, the Pi is listening to the wrong microphone.'], ['It falls further and further behind', 'Use <code>--brain tiny</code>, and check that the fan is running.'], ['Lots of wrong words', 'Move the microphone closer. A hand’s width from the mouth beats any setting. One person at a time helps too.'], ['“No display name” error', 'Start it from the Pi’s own screen, not from another computer.']],
  more: ['Wear it. See <a href="#p-necklace">Caption necklace</a>.', 'Give each person a color when they press their own button before talking.', 'Moonshine Voice also understands Spanish, German and several other languages.'],
  src: [['Moonshine Voice', 'https://github.com/moonshine-ai/moonshine'], ['Speed and mistake figures', 'https://github.com/moonshine-ai/moonshine/blob/main/docs/moonshine-vs-whisper.md'], ['Teaching it names', 'https://github.com/moonshine-ai/moonshine/blob/main/docs/models/domain-customization.md']]
});

PROJECTS.push({
  id: 'necklace', name: 'Caption necklace', kind: ['house', 'spy'], level: 3, time: 'A weekend', brain: 'Raspberry Pi 4', art: ['necklace'],
  gear: ['pi4', 'microsd', 'raphael'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Wear a small screen that shows your words as you say them.',
  intro: 'A screen on a table makes people look away from you. Wear the words on your chest, and a deaf relative can see your face, your hands and the captions in one glance. You are building a real assistive device, so the most important tester is the person reading it.',
  learn: ['How to design for a person, not for yourself', 'How to work out battery life', 'Why where you put a screen matters as much as the screen'],
  need: ['Raspberry Pi 4 and a microSD card', 'The microphone from Live captions', 'A wide lanyard or soft strap', 'Stiff cardboard, tape and a hole punch for the case'],
  extras: [['5-inch DSI touch screen for Raspberry Pi, 800 × 480', 'about $33 to $42', 'Plugs into the Pi 4 with one flat cable that carries both picture and power, and screws onto its back.'], ['USB power bank, 10,000 mAh, marked 5V 3A', 'about $20 to $30', 'Goes in a pocket, not around the neck.'], ['Breakaway lanyard', 'about $5 to $8', 'It pops open if it gets caught, so it cannot choke anyone.'], ['USB microphone', 'about $6 to $25', 'Skip this if you bought one for Live captions.']],
  caution: 'Always use a breakaway lanyard. Keep the battery in a pocket and leave open holes over the Pi, because it gets warm. As with all computer captions, do not rely on it for medical, legal or emergency talk.',
  sim: { kind: 'readtest', title: 'Try it: be the reader', say: 'Read along in each style. Then press “Look at their face” and see which style lets you catch up.' },
  diagram: {
    nodes: [
      { id: 'bank', art: 'powerbank', x: 14, y: 20, w: 170, name: 'Power bank, in pocket', r: ['USB-C'] },
      { id: 'mic', art: 'mic', x: 14, y: 146, w: 170, name: 'Clip-on microphone', r: ['USB'], min: 72 },
      { id: 'pi', art: 'pi4', x: 266, y: 66, w: 190, name: 'Raspberry Pi 4', l: ['power', 'USB'], r: ['DISPLAY'], min: 80 },
      { id: 'scr', art: 'necklace', x: 540, y: 14, w: 166, name: '5-inch screen', l: ['flat cable', 'light'], min: 100 },
      { id: 'eye', art: 'reader', x: 300, y: 206, w: 156, name: 'Your reader', r: ['eyes'], min: 72 }
    ],
    wires: [['bank.USB-C', 'pi.power', 'power', 'fit'], ['mic.USB', 'pi.USB', 'data', 'fit'], ['pi.DISPLAY', 'scr.flat cable', 'cable', 'screen'], ['scr.light', 'eye.eyes', 'air', 'screen', { label: 'words' }]],
    note: 'The Pi hides behind the screen. Only two cables leave the necklace: one to your pocket and one to the microphone at your collar.'
  },
  steps: [
    { id: 'paper', t: 'Make a paper one first', do: ['Cut a card the size of the screen, about 12 by 8 centimeters. Write a sentence on it in thick marker.', 'Hang it around your neck and sit across from your reader.', 'Ask: how high should it be? How big should the letters be? How many lines?', 'Write their answers down. This is your design.'],
      why: 'Designers call this a paper prototype. It takes five minutes and saves you from building the wrong thing beautifully.' },
    { id: 'screen', t: 'Join the screen and the Pi', team: true, wires: true, do: ['With everything unplugged, find the Pi socket marked DISPLAY. The camera socket looks the same, so read the label.', 'Lift the clip gently, slide the flat cable in the way the screen’s guide shows, and press the clip down.', 'Screw the Pi onto the posts on the back of the screen.'], link: ['https://www.waveshare.com/wiki/5inch_DSI_LCD', 'Guide for Waveshare’s 5-inch screen'],
      check: 'With an ordinary USB-C supply, the desktop appears on the small screen.' },
    { id: 'soft', t: 'Install the captions', do: ['Follow <a href="#p-captions">Live captions</a> from “Connect the microphone” to “Teach it your names”, on this Pi.', 'Run the program with the small brain first. If it falls behind on the Pi 4, use the tiny one.'], cmd: ['~/captions/bin/python live_captions.py --brain tiny --letters 60'],
      why: 'Published speeds are for the Pi 5. Your Pi 4 is slower, so test it yourself. Slow captions can be worse than a few wrong words, because the talk has already moved on.' },
    { id: 'math', t: 'Work out the battery', do: ['Guess that the Pi and screen use about 6 watts.', 'A 10,000 mAh power bank holds about 37 watt-hours, and roughly 30 of them reach the Pi.', 'Divide: 30 ÷ 6 is about 5 hours. Now time it for real.'],
      why: 'Watts say how fast energy is used. Watt-hours say how much is in the tank. It is the same sum as miles per gallon.' },
    { id: 'fit', t: 'Make it wearable', team: true, wires: true, do: ['Build a cardboard tray that covers the sharp corners and leaves the screen and the air holes open.', 'Hang it from two corners so it does not spin.', 'Run the power cable to your pocket. Clip the microphone to your collar.', 'Walk, sit and lean over. Does anything pull?'] },
    { id: 'auto', t: 'Start it without a keyboard', do: ['Paste in this line. It tells the desktop to open captions each time the Pi starts.', 'Restart and wait about a minute.'],
      cmd: ['mkdir -p ~/.config/autostart && printf "[Desktop Entry]\\nType=Application\\nName=Captions\\nExec=$HOME/captions/bin/python $HOME/live_captions.py --brain tiny --letters 60\\n" > ~/.config/autostart/captions.desktop'],
      check: 'The word “Listening” appears without touching anything.' },
    { id: 'test', t: 'Test it with your reader', do: ['Have a real five-minute talk about anything.', 'Then ask three things. What did you miss? What was annoying? What one thing should we change?', 'Change that one thing. Test again.', 'Give your reader the off switch. A tap on the screen pauses it.'],
      why: 'You will want to defend your design. Try not to. The best assistive tools come from deaf and disabled people and builders working side by side.' }
  ],
  stuck: [['The screen stays dark', 'Check that the cable is in DISPLAY, not CAMERA, and push it in straight. Then see the screen maker’s guide.'], ['A lightning bolt or “low voltage” appears', 'The power bank or cable is too weak. It must say 5V 3A.'], ['It hears everyone except you', 'Clip the microphone higher, about a hand’s width below your chin.'], ['Hard to read outside', 'Turn the brightness up in the Pi’s screen settings, or turn your back to the sun.']],
  more: ['Turn it around: give the necklace to the reader’s side of the table, so it captions everyone else.', 'Try the Pi 4’s e-paper screen for finished sentences. It is lovely in sunlight, but far too slow for words as you speak.', 'Design a printed case at your library’s 3D printer.', 'A phone in a lanyard case, running its own captions app, is a good backup and a fair rival. Compare them.'],
  src: [['5-inch screen', 'https://www.waveshare.com/5inch-dsi-lcd.htm'], ['Moonshine Voice', 'https://github.com/moonshine-ai/moonshine'], ['Study of caption line lengths', 'https://a11ybob.com/writing/reviews/69b6e0354ffd2a6144a07e58']]
});

PROJECTS.push({
  id: 'graystream', name: 'Gray photo stream', kind: ['house', 'science'], level: 2, time: 'An afternoon', brain: 'Raspberry Pi 4 or Pi Zero 2 W', art: ['epaperhat', 'camera'],
  gear: ['epaperhat', 'pizero', 'pi4', 'microsd', 'camera'], uses: { pizero: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Send color photos from any phone and watch them turn into a slow, silver-gray slideshow.',
  intro: 'The e-paper screen can only make four grays. You will teach a Pi to squeeze a photo with millions of colors down to those four, and make it still look like your dog. Then photos can stream in from phones or from a camera at the window.',
  learn: ['How a photo becomes a grid of numbers', 'Why your eyes think green is brighter than blue', 'How four grays can look like hundreds'],
  need: ['E-paper kit for Pi', 'Pi Zero 2 W with pins fitted, or a Raspberry Pi 4', 'microSD card'],
  extras: [['microSD card', '$7 to $10', 'So this can run all the time without borrowing a card.']],
  sim: { kind: 'graymix', title: 'Try it: squeeze the color out', say: 'Follow a photo through each stage. Change how much each color counts, and how many grays are left at the end.' },
  diagram: {
    nodes: [
      { id: 'ph', art: 'phone', x: 14, y: 10, w: 160, name: 'Any phone', r: ['Wi-Fi'], min: 72 },
      { id: 'cam', art: 'camera', x: 14, y: 140, w: 160, name: 'Camera, optional', r: ['ribbon'] },
      { id: 'pi', art: 'pi4', x: 262, y: 56, w: 200, name: 'Raspberry Pi', l: ['Wi-Fi', 'CAMERA', 'power'], r: ['40 pins'], min: 82 },
      { id: 'ep', art: 'epaperhat', x: 536, y: 50, w: 170, name: 'E-paper kit', l: ['40 pins'], min: 82 },
      { id: 'psu', art: 'supply', x: 14, y: 254, w: 160, name: 'Pi supply', r: ['USB'] }
    ],
    wires: [['ph.Wi-Fi', 'pi.Wi-Fi', 'air', 'run', { label: 'color photo', dataOnly: true }], ['cam.ribbon', 'pi.CAMERA', 'data', 'window'], ['psu.USB', 'pi.power', 'power', 'run'], ['pi.40 pins', 'ep.40 pins', 'cable', 'run', { label: 'four grays' }]],
    note: 'Color goes in on the left. Four grays come out on the right. The Pi does all the changing in between.'
  },
  steps: [
    { id: 'hw', t: 'Get the screen working', team: true, do: ['Do the first four steps of <a href="#p-frame">Message frame</a>, up to “Test the screen”. It is the same screen and the same helpers.', 'Already built it? Use the same Pi, and stop the message program first.'],
      check: 'The maker’s test shows shapes, and then a picture in shades of gray.' },
    { id: 'numbers', t: 'See what a photo really is', do: ['Open Python by typing <code>python3</code>.', 'Paste in this line. It makes one orange dot and asks how bright it is.', 'Try <code>(0, 0, 255)</code> for blue and <code>(0, 255, 0)</code> for green. They are equally strong. Do they come out equally bright?'], cmd: ['from PIL import Image; print(Image.new("RGB", (1, 1), (255, 120, 0)).convert("L").getpixel((0, 0)))'],
      check: 'Orange gives 147, blue gives 29 and green gives 150.',
      why: 'Every dot in a photo is three numbers: red, green and blue. Your eyes are much more sensitive to green than to blue. So a fair gray counts green as 59 percent, red as 30 and blue as only 11.' },
    { id: 'run', t: 'Start the stream', wires: true, do: ['Leave Python with <code>exit()</code>.', 'Make the file with <code>nano gray_stream.py</code>, paste in the program, and run it.', 'On a phone at home, open <code>http://workbench.local:8000</code>, using your Pi’s name. Choose some photos and send them.'], cmd: ['python3 gray_stream.py'], code: 'gray_stream.py',
      check: 'The screen flickers, and your photo appears in gray. The next one follows three minutes later.',
      read: [['photo.convert("L")', 'Turn three numbers per dot into one. The L stands for luminance, which means brightness.'], ['dither=Image.Dither.FLOYDSTEINBERG', 'If a dot has to be darker than it should be, make its neighbors a little lighter to make up for it.'], ['time.sleep(REST)', 'The screen’s makers ask for three minutes of rest between pictures.']],
      why: 'That second line is the magic. The computer passes its rounding mistakes along to the next dot, so the average stays right. Stand back, and your eyes blend the dots into grays that are not there. Newspapers used the same trick for over a hundred years.' },
    { id: 'pick', t: 'Find photos that work', do: ['Try a close-up face, a wide landscape and something at night.', 'Which one looks best from across the room? Which one turned to mud?', 'In the program, change <code>1.1</code> to <code>1.3</code> to brighten everything.'],
      why: 'Without color, only light against dark is left. Two things with very different colors can have the same brightness, and then one vanishes into the other.' },
    { id: 'window', t: 'Stream from the window', team: true, wires: true, do: ['This step is optional. Use the Pi 4, because the camera’s ribbon fits it without an extra cable.', 'With the power off, connect the camera as in <a href="#p-critter">Critter cam</a>.', 'Run <code>crontab -e</code> and add the line below at the bottom, with your own username. It takes a photo every ten minutes.'], cmd: ['*/10 * * * * rpicam-still -n --width 1600 --height 960 -o /home/yourname/photos/window.jpg'],
      check: 'The frame shows your window, about ten minutes ago. New photos always go to the front of the line.',
      why: 'Point it at your own yard or a bird feeder, not at neighbors or the street.' },
    { id: 'auto', t: 'Start it automatically', do: ['Run <code>crontab -e</code> and add this line at the bottom, with your own username.'], cmd: ['@reboot sleep 30 && python3 /home/yourname/gray_stream.py'] }
  ],
  stuck: [['The picture is only black and white', 'Screens sold before late 2023 need the older driver. Change both <code>epd7in5_V2</code> names to <code>epd7in5_V2_old</code>.'], ['The photo did not arrive', 'Send JPEG or PNG photos. If an iPhone sends another type, choose the photo again from the photo library instead of Files.'], ['Nothing changes for a long time', 'It changes once every three minutes. Look in the terminal to see what it is showing.'], ['“Address already in use”', 'Message frame is still running. Stop it first, because both use door number 8000.']],
  more: ['Make old photos of grandparents look like they were printed for this frame.', 'Write the date in the corner with <code>ImageDraw</code>.', 'Want it faster? The LED panel can show gray video, but it will never look like paper.', 'Send the pictures to the Distiller’s e-paper face, with its helper writing the code.'],
  src: [['E-paper kit guide', 'https://www.waveshare.com/wiki/7.5inch_e-Paper_HAT_Manual'], ['How Pillow turns color to gray', 'https://pillow.readthedocs.io/en/stable/reference/Image.html#PIL.Image.Image.convert'], ['Dithering', 'https://en.wikipedia.org/wiki/Floyd%E2%80%93Steinberg_dithering']]
});
