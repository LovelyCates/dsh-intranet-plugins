# Rhythm · Pomodoro & Hydration

A floating pomodoro companion for the Harness Web UI: it nudges you to drink
mid-focus, stand up between rounds, and credits each round to the task you are
moving forward.

## Install from the market

1. Enable **Custom plugin markets** in **Plugins → Experimental plugins** and restart Harness.
2. Open **Plugins → Discover → Add index source**.
3. Add:

   `https://unpkg.com/desk-rhythm-dsh@1.0.0/market/index.json`

4. Install **Rhythm · Pomodoro & Hydration** from the market.

The market index is included in the npm package; `unpkg` serves it over HTTPS.

## What it does

- Focus / short-break / long-break rhythm with rounds.
- One glass of water after **every completed focus round**, together with the stand-up reminder.
- One active task at a time, tomato credit per completed focus round.
- Daily water / stand / pomodoro stats, reset daily.
- Floating capsule entry; drag it anywhere in the Harness window.

## Publishing

The package is already validated against plugin market index format 1. To
publish it:

```sh
cd desk-rhythm-market
npm login
./publish.sh
```

`publish.sh` regenerates and validates `market/index.json`, publishes the
package, and prints the HTTPS index URL:

`https://unpkg.com/desk-rhythm-dsh@1.0.0/market/index.json`

DSH has no official central market; Discover reads HTTPS indexes. Add that URL
in **Plugins → Discover → Add index source** after restarting Harness once, so
the custom plugin markets bundle is mounted.

## Local development

This package is a DSH bundle. Install it from a local directory with
`plugin_manager install_bundle`; the package id is `desk-rhythm-dsh`, the
bundle row id is `desk-rhythm`.

## License

MIT
