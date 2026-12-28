# Valpen repair guide

A free, open source repair guide for the Volvo Valp family, at [valpen.hornbaek.org](https://valpen.hornbaek.org).

Pick your vehicle, see it in 3D, and follow fixes step by step on the model. Every step links to the owner, club or manual it came from.

Covered: L3314 (Valpen), C303 (Tgb 11), C304 (Tgb 13) and C306 (Tgb 20).

## Help out

You don't need to write code. [Open an issue](https://github.com/Hornbaek/valpen/issues/new/choose) with a problem you had and what solved it, or tell us how a guide worked on your vehicle. See [CONTRIBUTING.md](CONTRIBUTING.md) for how to write a guide yourself.

## Run it

```
npm install
npm run dev
```

| Where | What |
|---|---|
| `content/guides/` | One JSON file per fix |
| `content/versions.json` | The vehicles in the picker |
| `public/models/<version>/` | The 3D model and its parts list |
| `src/` | The website |
| `docs/FORMAT.md` | How guides and models are structured |

`npm run check` checks all guides. `npm run build` does that and builds the site into `dist/`. Pushes to `main` are deployed by Cloudflare, configured in `wrangler.jsonc`.

## Safety

This project is not connected to Volvo. Guides can be wrong. Check safety-critical work, such as brakes, steering and wheels, against a workshop manual.

## License

Code: [MIT](LICENSE). Guides and 3D models: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The sources that guides link to belong to their authors.
