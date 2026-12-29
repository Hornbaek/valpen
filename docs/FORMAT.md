# Data formats

`npm run check` enforces the guide rules. The build stops on errors.

## Guides: `content/guides/<id>.json`

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Same as the file name, in kebab-case. It is part of the web address, so don't change it later. |
| `title`, `summary` | yes | The problem in an owner's words, and what solved it |
| `versions` | yes | Ids from `content/versions.json` |
| `system` | yes | `brakes`, `engine`, `axles` and so on. Groups the list. |
| `symptoms` | yes | What the owner notices. The first one shows in the list, and all are searchable. |
| `difficulty` | yes | 1 easy, 2 basic tools, 3 some experience, 4 experienced, 5 workshop job |
| `status` | yes | `draft` not checked, `sourced` every step has a source, `verified` done on a real vehicle from this text |
| `safety` | | Warning for the whole job |
| `tools` | | List of names |
| `supplies` | | List of `{ name, partNumber, source }` |
| `steps` | yes | See below |
| `sources` | yes | List of `{ id, title, author, url, kind, date, accessed, supports }`. A printed manual can have `reference` instead of `url`. |

A step:

```json
{
  "title": "Take off the drum",
  "text": "Plain text. A line break starts a new paragraph.",
  "warning": "Optional",
  "parts": { "focus": ["brakes.shoes"], "remove": ["axle.front.hub.left.drum"], "open": [] },
  "specs": [{ "label": "What it is", "value": "Number and unit", "source": "s1" }],
  "sources": ["s1"]
}
```

`focus` lights parts up. `remove` lights them up and pulls them off, and they stay off in later steps. `open` moves parts aside for that step. All take part ids or prefixes: `axle.front.hub.left` means that part and everything whose id starts with `axle.front.hub.left.`.

## Models: `public/models/<version>/`

`model.glb`: metres, +X forward, +Y up, +Z the vehicle's right, ground at Y = 0. Under 25 MB, which is Cloudflare's limit for one file. The build gzips it, because Cloudflare does not. Every part, fasteners included, is its own node, with its part id in the node's `extras.id`. Shared parts have the same id in every version.

`parts.json`: `{ version, name, facts, counts, parts }`, where `parts` has one entry per part or assembly. The files are built by `node model/build.mjs`, so change the model in `model/` and not here.

| Field | Meaning |
|---|---|
| `id` | Hierarchical, with dots: `axle.front.hub.left.drum`, `axle.front.hub.left.drum.bolt.03` |
| `name`, `system`, `parent`, `qtyGroup` | Shown in the parts list |
| `kind` | `assembly` (no shape of its own), `part` or `fastener` |
| `fastener` | `{ type, head, modelledDiameterMm, modelledLengthMm, verified }`. The modelled size is for drawing only until `verified` is true. `head` is the text to show; it holds the printed size when there is one. |
| `explode` | `[x, y, z]`, this entry's own offset in metres when the vehicle is taken apart. The offsets of its parents are added to it. |
| `basis` | `sourced`, `derived` or `approximate`. Shown on the site, so be honest. |
| `partNo` | Volvo part number, when the parts catalogue lists the part |
| `source` | What the shape is based on |

Set `"model": true` in `content/versions.json` when both files are in place.
