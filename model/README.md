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
| `sources.mjs` | Where the figures come from |
| `lib.mjs` | Shapes, fasteners and the parts register |

## How exact it is

Read `basis` on each part:

- `sourced`: the main dimension or count comes from the named source.
- `derived`: follows from a sourced figure, or the part itself is listed in the Volvo parts catalogue. The shape is still modelled by eye.
- `approximate`: modelled by eye. Do not take measurements from it.

Overall size, wheelbase, track, tyre size, ground clearance, gear ratios, bore, stroke and some part counts are sourced. Shapes are not measured from a real vehicle or from drawings. A fastener size is confirmed only when `verified` is true; otherwise `modelledDiameterMm` is only what was drawn, and the site must not present it as a specification.

### Checked against the Volvo parts catalogue

The [Volvo C3-series parts catalogue](https://www.c303.de/c303-en/parts-lists.htm) decides which parts exist, how many there are and how they fit together in these groups: 45 propeller shafts, 46 axles, 48 power take-off (6x6), 51 wheel brakes, 55 handbrake, 61 and 64 steering, 71 frame and front bumper, 72 and 73 suspension, 77 wheels, and the hot start valve on page 23-103. Group 52 (master cylinder, boosters) has part numbers but keeps its simplified insides.

Not checked yet: engine, cooling, fuel, electrical system, clutch, gearbox, transfer case, tow hitch, body, interior and load bed.

Left out on purpose: the optional water seal kit for the brake drums (page 51-345), and the Malaysian brake valves (page 52-353).

Known doubts: the end of the track rod that carries the steering rod joint, the height of the C303 rear reaction rods, the mounting angle of the brake boosters, the leaf count of the 6x6 rear spring, and the straight frame rails, which curve over the axles on the real vehicle. Left-hand drive numbers are used where the catalogue lists both.

### Checked against photos

The front of the cab seen from the side (slope and foot of the windscreen, the shelf in front of it, the front edge of the doors and roof) was read off profile photos on [c303.de](https://www.c303.de/c303-en/what-c303.htm). Expect it to be off by up to about 2 cm. The dashboard and the brake fluid reservoirs were moved to fit behind it, not checked.

## Correcting a part

Change the shape or figure, set `basis` and `source` (or `cat: ['page', 'part number']` for the parts catalogue), run the build and open a pull request. Keep existing ids: the repair guides point at them. A photo with a ruler next to the part, or a page number in the Volvo manual, is the best source.
