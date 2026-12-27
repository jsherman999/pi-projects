// Big builds.
PROJECTS.push({
  id: 'pidog', name: 'PiDog: build and first tricks', kind: ['robots'], level: 3, time: 'A weekend', brain: 'Raspberry Pi 4', art: ['pidog'],
  gear: ['pidog', 'pi4', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi', team: true,
  one: 'Assemble a robot dog from a box of parts and teach it a show.',
  intro: 'PiDog has 12 motors: two in each leg, three in the neck and one in the tail. Building it takes patience and small screws. Then a short program makes it stretch, bark, sit and do push-ups.',
  learn: ['How twelve motors work as a team', 'Why every motor must start from zero', 'How a trick is only a list of poses'],
  need: ['PiDog V2 kit', 'Raspberry Pi 4 and a microSD card'],
  extras: [['USB-C charger, 5V 3A', '$8 to $10', 'Charges the dog’s battery. The same one powers the Pi 4 in other projects.']],
  caution: 'SunFounder says PiDog is not intended for children under 14, because of small parts, a lithium battery and strong little motors. With younger kids, an adult should do the building while they sort parts, read out the steps and write the show.',
  sim: { kind: 'gait', title: 'Try it: move the legs', say: 'Each leg has two motors. Change the walk and watch the angles they are told to hold.' },
  diagram: {
    nodes: [
      { id: 'bat', art: 'battery', x: 14, y: 20, w: 170, name: 'Battery', r: ['power'] },
      { id: 'pi', art: 'pi4', x: 14, y: 170, w: 170, name: 'Raspberry Pi 4', r: ['power', '40 pins'] },
      { id: 'hat', art: 'robothat', x: 266, y: 70, w: 200, name: 'Robot HAT', l: ['battery', '5V out', 'Pi pins'], r: ['motors', 'senses', 'sound'] },
      { id: 'srv', art: 'servos', x: 540, y: 6, w: 166, name: '12 servo motors', l: ['pulses'] },
      { id: 'sen', art: 'dogsenses', x: 540, y: 122, w: 166, name: 'Senses', l: ['signals'] },
      { id: 'spk', art: 'speaker', x: 540, y: 238, w: 166, name: 'Speaker, lights', l: ['signals'] }
    ],
    wires: [['bat.power', 'hat.battery', 'power', 'wire'], ['hat.5V out', 'pi.power', 'power', 'wire'], ['pi.40 pins', 'hat.Pi pins', 'data', 'wire', { both: true }], ['hat.motors', 'srv.pulses', 'cable', 'wire'], ['sen.signals', 'hat.senses', 'data2', 'wire'], ['hat.sound', 'spk.signals', 'data3', 'wire']],
    note: 'The Pi decides. The Robot HAT does the heavy work of feeding and timing twelve motors.'
  },
  steps: [
    { id: 'plan', t: 'Get organized', team: true, do: ['Clear a big table and open SunFounder’s assembly guide. Use theirs for every screw.', 'Sort screws by size into labeled cups.', 'Charge the battery. A red light means charging, and no light means full.'], link: ['https://docs.sunfounder.com/projects/pidog/en/latest/', 'SunFounder’s PiDog guide'] },
    { id: 'os', t: 'Set up the Pi first', do: ['Make a card with <a href="#setup-pi">Set up a Raspberry Pi card</a>. Use the 64-bit system.', 'Paste these in one at a time. The third takes a while.', 'After the last one, answer yes to restart.'],
      cmd: ['sudo apt install -y git python3-pip python3-setuptools python3-smbus', 'cd ~ && git clone -b 2.5.x https://github.com/sunfounder/robot-hat.git --depth 1 && cd robot-hat && sudo python3 install.py', 'cd ~ && git clone https://github.com/sunfounder/vilib.git && cd vilib && sudo python3 install.py', 'cd ~ && git clone https://github.com/sunfounder/pidog.git --depth 1 && cd pidog && sudo pip3 install . --break', 'cd ~/robot-hat && sudo bash i2samp.sh'],
      why: 'Testing the brain before the body is locked around it saves a lot of unscrewing.' },
    { id: 'zero', t: 'Set every motor to zero', team: true, do: ['Before you attach a motor’s arm, plug the motor into the Robot HAT.', 'Press the board’s <b>Zero</b> button, so the motor turns to its middle.', 'Attach the arm at exactly the angle in the picture, then add the screw.', 'Never twist an arm by hand while the motor has power.'],
      why: 'A motor knows its own angle, but not how you attached the leg. If one leg goes on crooked, it stays crooked in every trick. Zero gives all twelve the same starting point.' },
    { id: 'wire', t: 'Build the body and connect it', team: true, wires: true, do: ['Follow the guide: legs, body, head, then tail.', 'Label each motor cable with tape as you go.', 'Plug each one into the numbered socket the guide gives.', 'Tuck the cables where moving legs cannot pinch them.'],
      check: 'All legs match when you look from the front and from the side.' },
    { id: 'wake', t: 'Wake it up', do: ['Put the dog on the floor, not on a table.', 'Keep fingers clear of the joints.', 'Run the first example.'], cmd: ['cd ~/pidog/examples && sudo python3 1_wake_up.py'],
      check: 'It stretches, shakes its head and wags its tail.' },
    { id: 'show', t: 'Write a show', do: ['Go home with <code>cd ~</code>, make the file with <code>nano first_tricks.py</code>, and paste in the program.', 'Run it with <code>sudo python3 first_tricks.py</code>.', 'Rearrange the tricks and add your own. Some names to use: sit, stand, lie, trot, forward, backward, turn_left, turn_right, stretch, push_up, doze_off, shake_head, head_bark, wag_tail.'], code: 'first_tricks.py',
      check: 'The dog performs your list in order, then lies down.',
      read: [['dog.wait_all_done()', 'Finish this trick before you start the next. Take it out and see the chaos.'], ['dog.close()', 'This sits under <code>finally</code>. Whatever happens, relax the motors at the end.']],
      why: 'Animators work the same way. They set a few key poses, and the computer fills in the movement between them.' }
  ],
  stuck: [['One leg is off by a little', 'Run the calibration program in the guide and nudge that motor.'], ['It falls over when it walks', 'Charge the battery, and try a carpet. Shiny floors are hard for robots too.'], ['No sound', 'Run <code>i2samp.sh</code> again and restart. Run your program with <code>sudo</code>.']],
  more: ['Set the show to music.', 'Give it a personality next, in <a href="#p-puppy">Puppy brain</a>.', 'Try the ball-tracking example. It uses the camera to follow a red ball.'],
  src: [['SunFounder PiDog guide', 'https://docs.sunfounder.com/projects/pidog/en/latest/'], ['PiDog code', 'https://github.com/sunfounder/pidog']]
});

PROJECTS.push({
  id: 'puppy', name: 'Puppy brain', kind: ['robots', 'science'], level: 3, time: 'An afternoon', brain: 'Raspberry Pi 4 in the PiDog', art: ['dogsenses', 'pidog'],
  gear: ['pidog', 'pi4', 'microsd'], uses: { pi4: 1, sd: 1 }, setup: 'pi',
  one: 'Give the dog moods, so it reacts to you instead of following a script.',
  intro: 'In the first PiDog project, you wrote every move. Now you write rules. The dog rests until someone comes near, gets curious, loves being stroked and backs away if you crowd it. You will not know exactly what it does next, even though you wrote it.',
  learn: ['What a state machine is', 'Why the order of rules matters', 'How game characters seem alive'],
  need: ['A finished PiDog'],
  extras: [],
  sim: { kind: 'moods', title: 'Try it: meet the puppy', say: 'Move your hand closer, or stroke its head. See which rule wins and which mood it switches to.' },
  diagram: {
    nodes: [
      { id: 'sen', art: 'dogsenses', x: 14, y: 40, w: 176, name: 'Senses', r: ['distance', 'touch'] },
      { id: 'pr', art: 'program', x: 270, y: 30, w: 180, name: 'Rules and mood', l: ['distance', 'touch'], r: ['pose', 'color', 'sound'] },
      { id: 'srv', art: 'servos', x: 540, y: 4, w: 166, name: '12 servo motors', l: ['pose'] },
      { id: 'spk', art: 'speaker', x: 540, y: 124, w: 166, name: 'Lights, speaker', l: ['color', 'sound'] }
    ],
    wires: [['sen.distance', 'pr.distance', 'data', 'read'], ['sen.touch', 'pr.touch', 'data2', 'read'], ['pr.pose', 'srv.pose', 'data3', 'act'], ['pr.color', 'spk.color', 'data', 'act'], ['pr.sound', 'spk.sound', 'data2', 'act']],
    note: 'This drawing shows only information. The power wiring is the same as in the first PiDog project.'
  },
  steps: [
    { id: 'paper', t: 'Draw it on paper first', do: ['Draw four circles: resting, curious, happy, nervous.', 'Draw arrows between them. On each arrow, write what makes it happen.', 'Pretend to be the dog while someone else moves a hand. Does your drawing cover everything?'],
      why: 'This is a state machine. The dog is always in exactly one state, and arrows are the only way out. Vending machines, traffic lights and video game enemies all work this way.' },
    { id: 'read', t: 'Listen to the senses', wires: true, do: ['Connect to the dog’s Pi and paste in the lines below to try the distance sensor by itself.', 'Move your hand and watch the numbers. Press Ctrl and C to stop.'], cmd: ['sudo python3 -c "from pidog import Pidog; import time; d = Pidog()\nwhile True: print(round(d.ultrasonic.read_distance()), d.dual_touch.read()); time.sleep(0.3)"'],
      check: 'You see distances in centimeters, then N for “no touch”. Stroke the head from front to back and it says LS.' },
    { id: 'act', t: 'Load the brain', wires: true, do: ['Make the file with <code>nano puppy_brain.py</code> and paste in the program.', 'Run it with <code>sudo python3 puppy_brain.py</code>.', 'Walk up slowly. Stroke its head. Get too close.'], code: 'puppy_brain.py',
      check: 'The terminal prints each change, such as <code>resting -> curious</code>.',
      read: [['return "happy"', 'The stroking rule comes first, so stroking beats everything else.'], ['return mood', 'If no rule matches, stay as you are.']] },
    { id: 'order', t: 'Break it on purpose', do: ['In <code>choose</code>, move the “nervous” rule above the “happy” rule.', 'Now stroke its head with your hand close to its nose. What changed?', 'Put it back, or keep it if you like a grumpier dog.'],
      why: 'The first rule that matches wins. Many surprising bugs are only two good rules in the wrong order.' },
    { id: 'own', t: 'Add a mood of your own', do: ['Write a new function, such as <code>sleepy</code>, with a pose, a color and a sound.', 'Add it to the <code>DO</code> list.', 'Add a rule that leads to it, and make sure a rule leads out again.'] }
  ],
  stuck: [['It flips quickly between two moods', 'Your hand is right at the border. Use one number to enter a mood and a slightly bigger one to leave it.'], ['The distance is sometimes negative', 'That means the echo never came back. The rules ignore anything below zero.']],
  more: ['Add a rule for loud sounds, using the dog’s ears.', 'Make a mood wear off slowly.', 'SunFounder’s guide shows how to join the dog to a talking AI. That needs an account, so do it with an adult.'],
  src: [['SunFounder PiDog guide', 'https://docs.sunfounder.com/projects/pidog/en/latest/']]
});

PROJECTS.push({
  id: 'distiller', name: 'Code with the Distiller', kind: ['science', 'house'], level: 2, time: 'Setup takes about an hour', brain: 'Distiller', art: ['distiller'],
  gear: ['distiller'], uses: {}, team: true,
  one: 'Describe a program in plain words, watch it being written, then test it like a boss.',
  intro: 'The Distiller runs an AI coding helper. You say what you want, and it plans, writes and tries the program. Your job is harder than it sounds: asking clearly, checking the result, and saying exactly what is wrong.',
  learn: ['How to ask for exactly what you want', 'What the lights say the helper is doing', 'Why you always test what an AI makes'],
  need: ['Distiller and its own charger', 'A phone or computer', 'Home Wi-Fi'],
  extras: [['An account with an AI company', 'often a monthly fee or pay per use', 'The Distiller’s helper needs one. An adult sets it up and watches the cost.']],
  caution: 'An adult sets this up and stays nearby. The helper can run commands and spend money on AI use. Never type passwords, addresses or school names into a request.',
  sim: { kind: 'agent', title: 'Try it: send a request', say: 'Pick a request and watch the loop: think, use a tool, check, fix. The light colors match the real ones.' },
  diagram: {
    nodes: [
      { id: 'me', art: 'laptop', x: 14, y: 30, w: 172, name: 'You, in a browser', r: ['request'] },
      { id: 'ch', art: 'supply', x: 14, y: 166, w: 172, name: 'Its own charger', r: ['USB-C'] },
      { id: 'd', art: 'distiller', x: 268, y: 60, w: 184, name: 'Distiller', l: ['Wi-Fi', 'power'], r: ['internet'] },
      { id: 'ai', art: 'cloud', x: 540, y: 74, w: 166, name: 'AI model', l: ['question'] }
    ],
    wires: [['ch.USB-C', 'd.power', 'power', 'on'], ['me.request', 'd.Wi-Fi', 'air', 'wifi', { both: true, label: 'your words' }], ['d.internet', 'ai.question', 'air', 'account', { both: true, label: 'plan, code' }]],
    note: 'The AI model runs far away in a data center. The Distiller is the hands. It keeps the files and runs the programs.'
  },
  steps: [
    { id: 'on', t: 'Power it up', wires: true, do: ['Use the charger that came with it, in the first USB-C port on the left.', 'Wait for the loading screen to finish.'], check: 'The screen shows a QR code and says it is in setup mode.' },
    { id: 'wifi', t: 'Join it to your Wi-Fi', team: true, wires: true, do: ['Scan the QR code with a phone. The phone joins a small network made by the Distiller.', 'A page opens. An adult picks your home Wi-Fi and types its password.', 'The Distiller restarts and shows a new QR code. Scan that one to open its own page.'],
      why: 'It has no keyboard, so for a minute it pretends to be a Wi-Fi router. That gives you a way in to tell it about the real one.' },
    { id: 'account', t: 'Connect the AI', team: true, wires: true, do: ['On the Distiller’s page, an adult signs in to the AI service.', 'Set a spending limit in that account.', 'Update the Distiller with the line below, in its terminal.', 'Change its default password. The guide shows where.'], cmd: ['sudo distiller-update check && sudo distiller-update apply'], link: ['https://docs.pamir.ai/', 'Pamir’s guide'] },
    { id: 'ask', t: 'Write a clear request', do: ['Start small. Copy this one, or write your own with the same four parts.', 'What it is, what it must do, what it must not do, and how you will know it works.'],
      cmd: ['Make a web page with a quiz about animals. Ask 5 questions, one at a time, with 3 answers each. Show the score at the end. Keep everything in one file, and do not use anything from the internet. When it is done, tell me how to open it.'],
      why: 'The helper has never met you and cannot guess what you are picturing. “Make a game” could mean a million things. Every detail you add removes thousands of wrong ones.' },
    { id: 'watch', t: 'Watch the light', do: ['<b>Yellow</b>: it heard you.', '<b>Blue</b>: it is using a tool, or waiting for permission.', '<b>Green</b>: that tool is finished.', 'If it asks permission, read what it wants to do, out loud, before anyone says yes.'] },
    { id: 'test', t: 'Be a tough tester', do: ['Play the quiz and choose wrong answers on purpose.', 'Look up two of its “facts”. Is it right?', 'Describe one problem exactly: what you did, what happened, and what should have happened.'],
      why: 'An AI helper writes what is likely to be right, and it sounds just as sure when it is wrong. The person who checks is the one in charge.' },
    { id: 'read', t: 'Ask it to teach you', do: ['Ask: “Explain this program to me one part at a time, and quiz me.”', 'Then change one thing yourself, without the helper.'] }
  ],
  stuck: [['The setup page does not open', 'While your phone is on the Distiller’s network, open <code>http://192.168.4.1:8080</code>.'], ['It goes in circles', 'Stop it. Start again with a smaller request.'], ['The guide looks different', 'Pamir’s newest pages may describe a newer model. Look for the word Distiller.']],
  more: ['Ask it for a program that draws on its own e-paper screen.', 'Have it help you with a feature for LED Snake, then read the code together.', 'Two people write requests for the same game. Compare the results.'],
  src: [['Distiller setup guide', 'https://pamirai-b9ad34fc.mintlify.app/Onboarding'], ['Pamir', 'https://docs.pamir.ai/']]
});

PROJECTS.push({
  id: 'mission', name: 'Mission control', kind: ['house', 'science'], level: 3, time: 'A weekend', brain: 'Three brains', art: ['broker', 'dht', 'esp32matrix'],
  gear: ['pi5', 'snapino', 'esp32matrix', 'sensorkit', 'raphael'], uses: { pi5: 1, sd: 1, snapino: 1, esp32matrix: 1 }, setup: 'arduino', team: true,
  one: 'Join your gadgets so they talk to each other, and the whole house becomes one project.',
  intro: 'So far each project has worked alone. Now the Snapino measures the room, the home base computer passes the news around, and the ESP32 light square glows blue, green, orange or red to match the temperature. Anything you build later can join in.',
  learn: ['How smart homes pass messages', 'Why gadgets talk through a middleman', 'How three small programs make one big system'],
  need: ['Home base computer', 'Snapino and USB cable', 'ESP32 light square', 'DHT11 temperature sensor and photoresistor, from the 37-sensor kit', 'Breadboard and jumper wires, from the Raphael kit'],
  extras: [],
  sim: { kind: 'mqtt', title: 'Try it: send the news', say: 'Change a sensor and follow its message. Listeners only get the topics they asked for.' },
  diagram: {
    nodes: [
      { id: 'dht', art: 'dht', x: 14, y: 10, w: 160, name: 'DHT11', r: ['+', 'S', '−'] },
      { id: 'ldr', art: 'photocell', x: 14, y: 140, w: 160, name: 'Photoresistor', r: ['+', 'S', '−'] },
      { id: 'uno', art: 'snapino', x: 256, y: 46, w: 200, name: 'Snapino', l: ['5V', '7', 'A0', 'GND'], r: ['USB'] },
      { id: 'pi', art: 'freenove', x: 536, y: 30, w: 170, name: 'Home base', l: ['USB', 'Wi-Fi'] },
      { id: 'esp', art: 'esp32matrix', x: 256, y: 224, w: 200, name: 'ESP32 light square', r: ['Wi-Fi'] }
    ],
    wires: [
      ['uno.5V', 'dht.+', 'power', 'sense'], ['dht.S', 'uno.7', 'data', 'sense'], ['dht.−', 'uno.GND', 'ground', 'sense'],
      ['uno.5V', 'ldr.+', 'power', 'sense'], ['ldr.S', 'uno.A0', 'data2', 'sense'], ['ldr.−', 'uno.GND', 'ground', 'sense'],
      ['uno.USB', 'pi.USB', 'cable', 'send', { label: 'readings' , both: true }], ['pi.Wi-Fi', 'esp.Wi-Fi', 'air', 'glow', { label: 'house/color' }]
    ],
    note: SHARE_NOTE
  },
  steps: [
    { id: 'sense', t: 'Build the reporter', wires: true, do: ['Unplug the Snapino. Run its 5V and GND to the breadboard’s + and − lines.', 'DHT11: + to 5V, − to GND, <b>S</b> to pin 7.', 'Photoresistor: + to 5V, − to GND, <b>S</b> to A0.', 'Install <b>DHT sensor library</b> by Adafruit in the Library Manager. Say yes to its extras.', 'Upload the program.'], code: 'reporter.ino',
      check: 'Every three seconds the Serial Monitor shows three numbers: temperature, humidity, light.' },
    { id: 'post', t: 'Open the post office', team: true, do: ['On the home base computer, run these one at a time.', 'The third line asks for a password. Make up a new one just for this. You will need it twice more.'],
      cmd: ['sudo apt install -y mosquitto mosquitto-clients python3-paho-mqtt python3-serial', 'printf "listener 1883\\nallow_anonymous false\\npassword_file /etc/mosquitto/passwd\\n" | sudo tee /etc/mosquitto/conf.d/house.conf', 'sudo mosquitto_passwd -c /etc/mosquitto/passwd workbench', 'sudo chown mosquitto: /etc/mosquitto/passwd && sudo systemctl restart mosquitto'],
      why: 'The post office is a program called a broker. Senders give it a message with a topic written on top, like <code>house/temperature</code>. It passes a copy to everyone who asked for that topic. Senders never need to know who is listening. This system is called MQTT.' },
    { id: 'send', t: 'Start sending', team: true, wires: true, do: ['Plug the Snapino into the home base computer and close the Arduino app.', 'Make the file with <code>nano mission_control.py</code> and paste in the program.', 'An adult types the first line with the new password inside the quotes. Then run the second.'], cmd: ['export HOUSE_PASSWORD="your house password"', 'python3 mission_control.py'], code: 'mission_control.py',
      check: 'The terminal lists messages such as <code>house/temperature: 71</code>.',
      read: [['house.publish("house/temperature", ...)', 'Hand a message to the post office.'], ['client.subscribe("house/#")', 'Ask for a copy of everything that starts with “house/”.']] },
    { id: 'glow', t: 'Add a listener', team: true, wires: true, do: ['Find the home base’s address by typing <code>hostname -I</code> on it. Use the first number.', 'In the Arduino app, install <b>PubSubClient</b>.', 'Paste in this program. An adult fills in the four settings at the top.', 'Upload it to the ESP32 light square, then move the square to another room.'], code: 'house_light.ino',
      check: 'Hold the DHT11 in your hand. A few seconds later, the square in the other room changes color.' },
    { id: 'spy', t: 'Listen in', do: ['Open another terminal on the home base and run this line, with your password.', 'Try <code>mosquitto_pub</code> with the same settings, <code>-t house/color</code> and <code>-m "60,0,60"</code> to paint the light purple by hand.'], cmd: ['mosquitto_sub -h localhost -u workbench -P "your house password" -t "house/#" -v'],
      why: 'Now you can see why the middleman helps. You added a new listener and a new sender without touching any of the old programs.' },
    { id: 'grow', t: 'Invite your other projects', do: ['Pick a project you have already built.', 'Decide which topic it should listen to, or what news it should send.', 'Draw the new map on paper and stick it on the wall.'] }
  ],
  stuck: [['“Not authorized”', 'The password in one of the places does not match. Check for a missing quote mark.'], ['The light square never connects', 'It needs 2.4 GHz Wi-Fi and the home base’s current address.'], ['Readings never arrive', 'Only one program can use the Snapino’s USB port. Close the Serial Monitor.']],
  more: ['Turn on a Kasa plug when <code>house/light</code> says the room is dark.', 'Show the numbers on the pixel wall.', 'Have PiDog bark when <code>house/door</code> says “open”.'],
  src: [['Mosquitto', 'https://mosquitto.org/documentation/'], ['Python MQTT library', 'https://github.com/eclipse-paho/paho.mqtt.python'], ['PubSubClient', 'https://github.com/knolleary/pubsubclient']]
});
