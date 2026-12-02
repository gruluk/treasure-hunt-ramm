import hunt from './hunt.js';
import { ROOMS } from './floorplan.js';
import { createApartment } from './apartment.js';

const { clues, ui } = hunt;
const t = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
const norm = (s) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

// Progress lives in this phone's browser. Visit /?reset to start over.
const KEY = 'skattejakt';
let state = { started: false, found: [] };
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
if (new URLSearchParams(location.search).has('reset')) state = { started: false, found: [] };
const found = new Set(state.found);
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ started: state.started, found: [...found] })); } catch {}
};
// Index of the first clue not yet found (= clues.length when done)
const progress = () => { const i = clues.findIndex((c) => !found.has(c.id)); return i === -1 ? clues.length : i; };

const card = document.getElementById('card');
const dots = document.getElementById('dots');
const toast = document.getElementById('toast');
document.title = hunt.title;
document.getElementById('title').textContent = hunt.title;
document.getElementById('maphint').textContent = ui.mapHint;

let toastTimer;
const apt = createApartment(document.getElementById('scene'), {
  onRoomTap(id) {
    clearTimeout(toastTimer);
    if (!id) return toast.classList.remove('show');
    const n = clues.filter((c) => c.room === id && found.has(c.id)).length;
    toast.textContent = `${ROOMS.find((r) => r.id === id).name} · ${n ? t(ui.foundHere, { n }) : ui.nothingHere}`;
    toast.classList.add('show');
    toastTimer = setTimeout(() => { toast.classList.remove('show'); apt.highlight(null); }, 2500);
  },
});

function refresh() {
  dots.innerHTML = clues.map((c) => `<span class="dot${found.has(c.id) ? ' on' : ''}"></span>`).join('');
  apt.setMarkers(clues.filter((c) => found.has(c.id) && c.spot).map((c) => c.spot));
}

function show(html) {
  card.innerHTML = html;
  card.classList.remove('pop');
  void card.offsetWidth; // restart the pop-in animation
  card.classList.add('pop');
}

const celebrate = () =>
  window.confetti?.({ particleCount: 140, spread: 90, origin: { y: 0.75 }, colors: ['#FF5FC5', '#FFD23F', '#FF6B1A', '#84D8EE', '#F8EFE1'] });

function introView() {
  show(`<p class="eyebrow">✦ ${ui.welcome}</p><h1>${hunt.title}</h1><p>${hunt.intro}</p>
    <button class="btn" id="go">${ui.start}</button>`);
  card.querySelector('#go').onclick = () => { state.started = true; save(); riddleView(); };
}

function riddleView() {
  const n = progress();
  if (n === clues.length) return finaleView();
  show(`<p class="eyebrow">${t(ui.clueOf, { n: n + 1, total: clues.length })}</p><h2>${ui.nextRiddle}</h2>
    <p class="riddle">${n === 0 ? hunt.firstRiddle : clues[n - 1].riddle}</p><p class="muted">${ui.scanHint}</p>${scanBtn}`);
}

function finaleView() {
  show(`<p class="eyebrow">✦ ${ui.done}</p><h1>${hunt.finale.title}</h1><p class="riddle">${hunt.finale.text}</p>`);
  celebrate();
}

function goHome() { history.replaceState(null, '', '/'); riddleView(); }

function clueView(id) {
  const i = clues.findIndex((c) => c.id === id);
  const c = clues[i];
  if (!c) {
    show(`<h2>${ui.unknown}</h2><button class="btn" id="home">${ui.backHome}</button>`);
  } else if (i > progress()) {
    show(`<h2>${ui.tooEarly}</h2><p>${ui.tooEarlyText}</p><button class="btn" id="home">${ui.backHome}</button>`);
  } else if (!found.has(c.id) && c.question) {
    return askView(c, i);
  } else {
    return foundView(c, i);
  }
  card.querySelector('#home').onclick = goHome;
}

function askView(c, i) {
  show(`<p class="eyebrow">${t(ui.found, { n: i + 1 })}</p><h2>${ui.answerFirst}</h2><p class="riddle">${c.question.prompt}</p>
    <form id="f"><input name="a" autocomplete="off" autocapitalize="off" placeholder="${ui.answerPlaceholder}" required>
    <button class="btn">${ui.submit}</button><p class="wrong" hidden>${ui.wrong}</p></form>`);
  const f = card.querySelector('#f');
  f.onsubmit = (e) => {
    e.preventDefault();
    if (c.question.answers.some((a) => norm(a) === norm(f.a.value))) return foundView(c, i);
    f.querySelector('.wrong').hidden = false;
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  };
}

function foundView(c, i) {
  const fresh = !found.has(c.id);
  found.add(c.id);
  state.started = true;
  save();
  refresh();
  apt.highlight(c.room);
  history.replaceState(null, '', '/');
  const last = i === clues.length - 1;
  show(`<p class="eyebrow">${t(ui.found, { n: i + 1 })}</p><h2>${c.title ?? ''}</h2><p>${c.message ?? ''}</p>
    ${last ? `<button class="btn" id="fin">${ui.toFinale}</button>`
           : `<div class="next"><p class="eyebrow">${ui.nextRiddle}</p><p class="riddle">${c.riddle}</p></div>
              <p class="muted">${ui.scanHint}</p>${scanBtn}`}`);
  if (last) card.querySelector('#fin').onclick = finaleView;
  if (fresh) celebrate();
}

// In-app QR scanner: camera → jsQR → clueView. Needs HTTPS (or localhost).
const scanBtn = `<button class="btn scanbtn" data-scan>${ui.scan}</button>`;
const scanner = document.getElementById('scanner');
const video = scanner.querySelector('video');
const scanMsg = document.getElementById('scanmsg');
document.getElementById('scanclose').textContent = ui.close;
document.getElementById('scanclose').onclick = closeScanner;
card.addEventListener('click', (e) => e.target.closest('[data-scan]') && openScanner());
let stream;

async function openScanner() {
  scanner.hidden = false;
  scanMsg.textContent = ui.scanTitle;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
  } catch {
    scanMsg.textContent = ui.cameraError;
    return;
  }
  if (scanner.hidden) return closeScanner(); // closed while waiting for permission
  video.srcObject = stream;
  await video.play().catch(() => {});
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  const tick = () => {
    if (!stream) return;
    if (video.videoWidth) {
      const k = Math.min(1, 640 / video.videoWidth); // downscale: faster decode, still plenty for a QR
      cv.width = video.videoWidth * k;
      cv.height = video.videoHeight * k;
      ctx.drawImage(video, 0, 0, cv.width, cv.height);
      const code = window.jsQR?.(ctx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height);
      if (code?.data) {
        const url = (() => { try { return new URL(code.data, location.href); } catch {} })();
        if (url?.origin === location.origin) {
          closeScanner();
          const m = url.pathname.match(/^\/c\/([^/]+)/);
          return m ? clueView(decodeURIComponent(m[1])) : goHome();
        }
        scanMsg.textContent = ui.notOurCode;
      }
    }
    setTimeout(tick, 120);
  };
  tick();
}

function closeScanner() {
  stream?.getTracks().forEach((tr) => tr.stop());
  stream = null;
  video.srcObject = null;
  scanner.hidden = true;
}

refresh();
const m = location.pathname.match(/^\/c\/([^/]+)/);
if (m) clueView(decodeURIComponent(m[1]));
else if (state.started || found.size) riddleView();
else introView();
