// ✦ THE TREASURE HUNT ✦ — this is the only file you need to edit. See CLAUDE.md.
// Everything below is PLACEHOLDER content to show the format.

export default {
  title: 'Skattejakten',
  intro:
    'Noen har gjemt en skatt her i leiligheten… Løs gåtene, finn QR-kodene og skann dem med kameraet. Hver kode låser opp neste ledetråd.',

  // Shown after pressing Start: leads to clue #1
  firstRiddle: 'PLACEHOLDER: Jeg er kald inni, men varm i hjertet. Se etter meg der maten bor.',

  // Shown when the last clue is found
  finale: {
    title: 'Du fant skatten!',
    text: 'PLACEHOLDER: Gratulerer, skattejeger! Premien venter på deg …',
  },

  // In order. Scanning clue N's QR code marks it found and shows its `riddle`, which leads to clue N+1.
  clues: [
    {
      id: 'kald-7k2p', // used in the QR url: /c/kald-7k2p — keep it unguessable-ish
      room: 'kjokken', // a room id from floorplan.js
      spot: [600, 140], // pixel position in docs/floorplan.png — where the gem appears on the 3D map once found
      hide: 'PLACEHOLDER: I kjøleskapet, øverste hylle', // note for whoever hides the QR (only shown on /print.html)
      title: 'Kald start!',
      message: 'PLACEHOLDER: Du fant den første ledetråden. Godt jobba!',
      question: { prompt: 'PLACEHOLDER: Hva heter festivalen? (svar: helt ramm)', answers: ['helt ramm', 'heltramm'] }, // optional
      riddle: 'PLACEHOLDER: Der du vasker deg ren, men aldri lager mat.',
    },
    {
      id: 'saape-3m9x',
      room: 'bad2',
      spot: [570, 455],
      hide: 'PLACEHOLDER: Under såpen ved vasken på det store badet',
      title: 'Skinnende!',
      message: 'PLACEHOLDER: Ledetråd nummer to!',
      riddle: 'PLACEHOLDER: Siste stopp: der drømmene bor.',
    },
    {
      id: 'drom-8q4z',
      room: 'soverom1',
      spot: [900, 225],
      hide: 'PLACEHOLDER: Under puten i soverommet ved balkongen',
      title: 'Siste ledetråd!',
      message: 'PLACEHOLDER: Du klarte det!',
    },
  ],

  // Interface text. {n} / {total} are filled in automatically.
  ui: {
    welcome: 'Velkommen',
    start: 'Start jakten ✦',
    clueOf: 'Ledetråd {n} av {total}',
    nextRiddle: 'Neste gåte',
    scanHint: 'Fant du QR-koden? Skann den her:',
    scan: 'Skann QR-kode',
    scanTitle: 'Rett kameraet mot QR-koden',
    cameraError: 'Fikk ikke tilgang til kameraet. Gi tilgang i nettleseren, eller bruk kamera-appen.',
    notOurCode: 'Det er ikke en av våre QR-koder',
    close: 'Lukk',
    found: 'Du fant ledetråd {n}!',
    answerFirst: 'Men først …',
    answerPlaceholder: 'Ditt svar',
    submit: 'Lås opp',
    wrong: 'Nope! Prøv igjen',
    tooEarly: 'Oi, litt for tidlig!',
    tooEarlyText: 'Du har hoppet over en ledetråd. Finn den først!',
    unknown: 'Hmm, denne koden kjenner jeg ikke',
    backHome: 'Til gåten',
    toFinale: 'Se skatten ✦',
    done: 'Ferdig!',
    nothingHere: 'ingenting funnet her ennå',
    foundHere: '{n} funnet her',
    mapHint: 'Dra for å snu · knip for å zoome · trykk på et rom',
  },
};
