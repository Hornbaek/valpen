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
| `axle.mjs` | Axles, portal gears, hubs, brakes, wheels, springs |
| `engine.mjs` | B30 engine, cooling, fuel, exhaust |
| `driveline.mjs` | Clutch, gearbox, transfer case, propeller shafts |
| `chassis.mjs` | Frame, steering, brake hydraulics, vacuum, electrical |
| `body.mjs` | Cab, hardtop, doors, interior, lamps, load bed |
| `sources.mjs` | Where the figures come from |
| `lib.mjs` | Shapes, fasteners and the parts register |

## How exact it is

Read `basis` on each part:

- `sourced`: the main dimension or count comes from the named source.
- `derived`: follows from a sourced figure, while the shape is modelled by eye.
- `approximate`: modelled by eye. Do not take measurements from it.

Overall size, wheelbase, track, tyre size, ground clearance, gear ratios, bore, stroke and some part counts are sourced. Shapes are not measured from a real vehicle or from drawings. No fastener has a confirmed size: `modelledDiameterMm` is only what was drawn, and the site must not present it as a specification.

The C304 and C306 reuse the C303 parts. Their rear suspension is drawn as two separate sprung axles, which is not confirmed.

## Correcting a part

Change the shape or figure, set `basis` and `source`, run the build and open a pull request. Keep existing ids: the repair guides point at them. A photo with a ruler next to the part, or a page number in the Volvo manual, is the best source.
