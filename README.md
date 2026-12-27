# Family workbench

A web page that turns a table full of Raspberry Pis, sensors, screens and robot parts into 27 projects a kid can build with an adult nearby.

Each project explains the idea with a simulation you can play with, shows how power and messages move through the wires, then walks through the build one step at a time.

![The home page: every part drawn on a blue mat, with the robot dog selected](docs/screenshots/home.jpg)

## Open it

**Use it online: https://jsherman999.github.io/pi-projects/**

Or download this repository and double-click `index.html`. There is nothing to install. An internet connection is only used for the fonts and for links to other sites.

Finished steps are remembered in your browser and are not sent anywhere.

## What is inside

**Projects sorted by size.** Each one says how long it takes and what you would need to buy. Steps that need an adult's hands are marked "Team up".

![A list of projects with their time and cost](docs/screenshots/projects.jpg)

**One step at a time.** The drawing lights up only the wires for that step. Programs have a copy button, and a short note says what is happening and why.

![Step 2 of the Secret box project, with the card reader's wires highlighted](docs/screenshots/step-by-step.jpg)

**Live captions.** Speech becomes big text on a screen or an LED panel, with no internet needed once it is set up. The simulation shows why captions change their mind halfway through a sentence.

![Yellow caption text reading "Their dog ate the flour" while the sentence is still being spoken](docs/screenshots/live-captions.jpg)

**Caption necklace.** A small screen worn around the neck shows your words as you say them. The simulation lets you be the reader and compare still lines, scrolling text and one word at a time.

![A person wearing a screen that shows four lines of captions](docs/screenshots/caption-necklace.jpg)

**Gray photo stream.** Color photos sent from a phone become a slow slideshow in four grays on e-paper.

![A landscape photo shown in color, in brightness only, and in four grays](docs/screenshots/gray-photos.jpg)

There is also a guide to the 37 sensors in the kit, a planner that shows which parts run short if several projects stay built, a shopping list and a safety page.

## The projects

### Start here

| Project | What it does | Time | To buy |
| --- | --- | --- | --- |
| Night light that thinks | A light that measures the dark and decides how bright to be. | About 45 minutes | Nothing |
| Tilt marble | A glowing marble that rolls downhill when you tilt the board. | About 45 minutes | Nothing |
| Sonar theremin | Play music by waving your hand in the air. | About an hour | Nothing |

### Next steps

| Project | What it does | Time | To buy |
| --- | --- | --- | --- |
| Home base computer | Build the glowing desktop computer you will use for everything else. | An afternoon | Nothing |
| Safe cracker | Turn the dial, listen for the odd click, and crack three secret numbers. | About 90 minutes | Nothing |
| LED Snake arcade | The classic snake game on a wall of 256 lights. | An afternoon | 2 small extras |
| Robot radar | A sweeping sensor that draws a map of whatever is in front of it. | An afternoon | 1 small extra |
| Pixel wall | A bright 4,096-light screen, running a universe with only four rules. | An afternoon | Nothing |
| Critter cam | A camera that waits, and takes a photo only when something moves. | About 2 hours | 2 small extras |
| Secret box | Tap the right card and the latch swings open. Tap the wrong one and it blinks red. | An afternoon | 2 small extras |
| Magic lamp | Walk into the room and a real lamp turns on by itself. | About 90 minutes | 1 small extra |
| Weather paper | A paper-like screen by the door that says whether you need a raincoat. | An afternoon | 1 small extra |
| Message frame | Type a note on your phone and it appears on a frame in the kitchen. | An afternoon | 2 small extras |
| Live captions | Talk near a microphone and your words appear in big letters, about half a second later. | An afternoon | 1 small extra |
| Gray photo stream | Send color photos from any phone and watch them turn into a slow, silver-gray slideshow. | An afternoon | 1 small extra |
| Code with the Distiller | Describe a program in plain words, watch it being written, then test it like a boss. | Setup takes about an hour | 1 small extra |

### Big builds

| Project | What it does | Time | To buy |
| --- | --- | --- | --- |
| Caption necklace | Wear a small screen that shows your words as you say them. | A weekend | 4 small extras |
| PiDog: build and first tricks | Assemble a robot dog from a box of parts and teach it a show. | A weekend | 1 small extra |
| Puppy brain | Give the dog moods, so it reacts to you instead of following a script. | An afternoon | Nothing |
| Mission control | Join your gadgets so they talk to each other, and the whole house becomes one project. | A weekend | Nothing |

### Dream builds

| Project | What it does | Time | To buy |
| --- | --- | --- | --- |
| Plane spotter | Catch radio messages straight from the planes overhead and draw them on your LED panel. | One weekend | $40 to $75 |
| Bird listener | A microphone outside that names every bird it hears, day and night. | One afternoon, then all year | $15 to $90 |
| Giant pixel wall | Join four LED panels into one 16,384-light picture for the family room. | Two weekends | $130 to $170 |
| Off-grid messengers | Text each other with no cell service, no Wi-Fi and no monthly bill. | One weekend | $75 to $160 |
| Night-sky camera | A camera that watches the whole sky all night, and catches meteors while you sleep. | Two weekends | $100 to $150 |
| Robot that maps your house | A rover that measures walls with a spinning laser, draws a floor plan and drives itself around it. | A month of weekends | $240 to $420 |
| Robot arm that learns by watching | Show it a job fifty times by moving its twin, and it learns to do the job alone. | A month of weekends | $300 to $500 |

"Small extras" are things like a power supply or a USB microphone, mostly under $15. The caption necklace also needs a small screen and a power bank. Prices were checked in December 2026.

## Before you build

- The programs have been checked for mistakes, and some were run against stand-ins for the hardware. They have not been run on the real boards yet, so expect to adjust a pin or a setting.
- Captions make mistakes. Do not rely on them for medical, legal or emergency conversations.
- Read the Safety page together first.

## Changing it

| Path | What it holds |
| --- | --- |
| `index.html`, `css/`, `js/` | The page. Plain HTML, CSS and JavaScript with no build step. |
| `js/projects-*.js` | The text, steps and wiring for each project. |
| `js/sims.js`, `js/sims-more.js` | The simulations. |
| `code/` | The Arduino and Python programs shown in the projects. |
| `tools/` | Two small Node scripts, below. |

After you edit anything in `code/`, copy it into the page:

```bash
node tools/bundle-code.mjs
```

Then check that every step, wire, part and program still matches:

```bash
node tools/check.mjs
```
