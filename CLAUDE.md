# Skattejakten — QR treasure hunt in the apartment

A mobile-first web game for a date: she scans QR codes (printed on a Brother label printer) hidden around the
apartment. Each code unlocks the next riddle. A cartoon 3D model of the apartment shows a gem where each found clue was.

No build step, no dependencies. `npm start` → http://localhost:3000. Hosted on Railway, which auto-deploys every
push to `main` of github.com/gruluk/treasure-hunt-ramm. Live: https://treasure-hunt-production-369628ec.up.railway.app

## Files

| File | What |
|---|---|
| `public/hunt.js` | **The hunt content — the only file you normally edit.** Intro, first riddle, clues, finale, UI text. |
| `public/floorplan.js` | Rooms/doors/furniture in pixel coords of `docs/floorplan.png` (1175×824). Drives the 3D model. |
| `public/apartment.js` | three.js scene (from CDN via importmap). |
| `public/app.js` | Game flow + progress (localStorage on her phone). |
| `public/print.html` | Hider's page: one QR per clue + where to hide it + PNG download for the label printer. |
| `docs/floorplan.png` | The real floor plan. Use it to pick `spot` coordinates. |
| `check.js` | `npm run check` validates hunt.js. Run it after every edit. |

## How the hunt works

1. She opens `/` (or scans the START QR) → intro → **Start** → shows `firstRiddle` (leads to clue #1).
2. She finds clue #1's QR → it opens `/c/<id>` → optional `question` must be answered → shows `message`
   and that clue's `riddle`, which leads to clue #2. And so on.
3. The last clue has no `riddle`; it shows a button to the `finale`.
4. Clues must be found in order. Scanning ahead shows a "too early" message.

## Adding / editing clues (in `public/hunt.js`)

```js
{
  id: 'kald-7k2p',          // in the QR URL /c/<id>. lowercase, digits, dashes. Add a random suffix so it can't be guessed.
  room: 'kjokken',          // room id from floorplan.js
  spot: [600, 140],         // [x, y] pixel in docs/floorplan.png where it's hidden (gem on the 3D map). Must be inside the room.
  hide: 'In the fridge',    // instructions for the hider; only shown on /print.html
  title: 'Cold start!',     // heading when found
  message: '…',             // text when found
  question: { prompt: '…', answers: ['a', 'b'] },  // optional; answers are matched case-insensitive, trimmed
  riddle: '…',              // leads to the NEXT clue. Omit on the last clue.
}
```

Room ids: `stue` (living + dining), `kjokken`, `bad` (small bathroom by the kitchen), `bad2` (big bathroom off the hall),
`entre` (hallway), `soverom1` (bedroom by the balcony), `garderobe` (closet under soverom1), `soverom2`, `soverom3`,
`balkong1` (by the living room), `balkong2` (by soverom1).

Text fields are inserted as HTML, so `<b>` and `<br>` work. No emoji anywhere (owner preference).

**Changing an `id` changes the QR code** — reprint that label. Everything currently in hunt.js is `PLACEHOLDER`
content; `npm run check` counts what's left.

## After editing

1. `npm run check`
2. Deploy: commit and `git push` to `main` — Railway builds it automatically (takes ~1 min).
3. Print QR codes from `https://<railway-domain>/print.html` (only after deploying — the QR encodes the site's own URL).
4. Test on a phone, then reset progress with `/?reset`.

## Design

Playful neo-brutalist style matching heltramm.no: pink `#FF5FC5` background, cream cards, thick black borders, hard
offset shadows, Hanken Grotesk 900, accents yellow `#FFD23F`, orange `#FF6B1A`, blue `#84D8EE`. Mobile first.
