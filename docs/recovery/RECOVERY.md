# Aksa — source recovery notes

The original Expo / React Native source was lost. On 2026-12-03 the published iOS build
(com.joinaksa.mobile 2.0.0, build 72, installed at `/Applications/Aksa.app`) was reverse
engineered to rebuild this project. This folder keeps what is still useful from that work.

## What was recovered

| Part | Where it lives now |
| --- | --- |
| 443 assets (icons, achievements, pets, card styles, welcome photos, Geist fonts, sounds) | `web/public/assets/` (byte-identical) |
| Design tokens (light/dark colors, radii, spacing, type scale, shadows) | `web/src/styles/globals.css` |
| EN + ID translations | `web/src/i18n/en.json`, `id.json` |
| 94 goal ideas | `web/src/data/goal-ideas.json` |
| Original route list (68 expo-router files) | `reference/routes.txt` |
| Icon registry (221 names → Solar icons) | `reference/icon-map.json` |
| Original API endpoints (92) | `reference/api-endpoints.txt` |
| Native Swift extensions (widgets, Screen Time, share, Siri) | not recoverable (FairPlay-encrypted) |

The rebuilt app no longer uses Firebase or aksaspace.com: data is in PostgreSQL (see `../../README.md`).

## Porting the remaining screens

The decompiled JavaScript was not kept (95 MB). Regenerate it when you need to read the
original logic of a screen:

```sh
python3 -m venv /tmp/hermes && /tmp/hermes/bin/pip install hermes-dec
/tmp/hermes/bin/hbc-decompiler /Applications/Aksa.app/Wrapper/Aksa.app/main.jsbundle /tmp/aksa-main.js   # ~40 s
```

Then, for a screen shown as "Segera hadir" (its original component name is in `web/src/routes.tsx`):

```sh
grep -n "Original name: SubscriptionScreen," /tmp/aksa-main.js          # locate it
python3 -I scripts/fn.py /tmp/aksa-main.js SubscriptionScreen 3000 \
  | grep -oE "'[^']{3,}'"                                                # its strings, props, copy
python3 -I scripts/recon_objects.py /tmp/aksa-main.js START END ROOT     # rebuild an object literal as JSON
```

The output is register-level pseudo-JS. Function names survive (`// Original name: X`),
but local variable names, types and JSX do not, so use it as a reference and rebuild the
screen with the existing UI kit.
