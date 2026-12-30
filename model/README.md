# The 3D models

The vehicles are built by code, so anyone can correct a part with a pull request.

```
node model/build.mjs                      # writes public/models/<version>/
node model/build.mjs public/models c303-tgb11
```

To see your change without the site: `npm i --no-save puppeteer-core`, then `node model/preview/shoot.mjs <folder> <version> '[["name",{},[5,2,-5],[0,1,0]]]'` saves a picture. It expects Chrome at `/usr/bin/google-chrome`.

| File | Holds |
|---|---|
| `vehicle.mjs` | The versions and what each is made of |
| `axle.mjs` | Axles, portal gears, hubs, brakes, wheels, springs, 6x6 rear bogie |
| `engine.mjs` | B30 engine, cooling, fuel, exhaust |
| `driveline.mjs` | Clutch, gearbox, transfer case, propeller shafts |
| `chassis.mjs` | Frame, steering, brake hydraulics, vacuum, electrical |
| `body.mjs` | Cab, hardtop, doors, interior, lamps, load bed |
| `catalogue-rules.mjs` | Part numbers and bolt counts from the parts catalogue |
| `catalogue.mjs` | Applies those rules and checks them |
| `sources.mjs` | Where the figures come from |
| `lib.mjs` | Shapes, fasteners and the parts register |

## How exact it is

Read `basis` on each part:

- `sourced`: the main dimension or count comes from the named source.
- `derived`: follows from a sourced figure, or the part itself is listed in the Volvo parts catalogue. The shape is still modelled by eye.
- `approximate`: modelled by eye. Do not take measurements from it.

Overall size, wheelbase, track, tyre size, ground clearance, gear ratios, bore, stroke and some part counts are sourced. Shapes are not measured from a real vehicle or from drawings. A fastener size is confirmed only when `verified` is true; otherwise `modelledDiameterMm` is only what was drawn, and the site must not present it as a specification.

### Checked against the Volvo parts catalogue

The [Volvo C3-series parts catalogue](https://www.c303.de/c303-en/parts-lists.htm) decides which parts exist, how many there are and how they fit together. It covers groups 21 to 26 (engine, oil, fuel, exhaust, cooling), 27, 31 to 38 (throttle and electrical), 41 and 43 (clutch, gearbox, transfer case), 45, 46, 48 (propeller shafts, axles, power take-off), 51, 52, 55 (brakes), 61, 64 (steering), 71 to 73, 77 (frame, suspension, wheels) and 81 to 89 (body, doors, windows, seats, heater, equipment).

The later groups keep their numbers in `catalogue-rules.mjs`. The build stops when a rule matches no part, or when the number of bolts in a joint differs from the number in the rule. The catalogue gives no shapes in millimetres, so shape and position stay modelled by eye.

Not checked: the C306 load bed, bows and canvas (no page found), the rear drawbar, side reflectors, number plate, roof rack, trim panels in the roof, winch and other optional equipment. The L3314 is not modelled.

Left out on purpose: the optional water seal kit for the brake drums (page 51-345), and the Malaysian brake valves (page 52-353).

Left-hand drive and 24 volt numbers are used where the catalogue lists more than one.

### Known doubts

Corrections with a photo are welcome.

- Running gear: which end of the track rod carries the steering rod joint, the height of the C303 rear reaction rods, the mounting angle of the brake boosters, the leaf count of the 6x6 rear spring, and the straight frame rails, which curve over the axles on the real vehicle.
- Engine bay: the path of the exhaust and where the tailpipe ends, the shape of the fan bracket, which radiator (2 or 3 inch) a given vehicle has, and which valves the odd and even numbers belong to.
- Driveline: the gear lever and link rods, which transfer case gear is high and which is low, and the fork order in the five-speed gearbox.
- Positions placed by eye: batteries, vacuum tank, handbrake lever, washer bottle, relays, rear heater, drive control panel, folding seats, spare wheel and body mounts. The floor cover over the gearbox is a guess.
- How the 40 roof screws (38 on the 6x6) are spread over the joints, and which body mount takes which screw length.

## Correcting a part

Change the shape or figure, set `basis` and `source` (or `cat: ['page', 'part number']`, or a line in `catalogue-rules.mjs`, for the parts catalogue), run the build and open a pull request. Keep existing ids: the repair guides point at them. A photo with a ruler next to the part, or a page number in the Volvo manual, is the best source.
