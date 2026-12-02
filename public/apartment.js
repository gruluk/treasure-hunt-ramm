// Cartoon 3D apartment built from floorplan.js. Exposes setMarkers(spots) and highlight(roomId).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ROOMS, DOORS, FURNITURE } from './floorplan.js';

const S = 100, CX = 590, CY = 430, T = 0.12, H = 1.1, DOOR = 40, INK = 0x0a0a0a;
const wx = (px) => (px - CX) / S;
const wz = (py) => (py - CY) / S;

export function createApartment(el, { onRoomTap }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); // transparent: floats on the page
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, {
    enableDamping: true, zoomToCursor: true, screenSpacePanning: false, minDistance: 3, maxDistance: 22,
    maxPolarAngle: 1.3, autoRotate: true, autoRotateSpeed: 0.6,
  });
  controls.addEventListener('start', () => (controls.autoRotate = false));
  // Keep the orbit centre over the apartment so zooming/panning can't lose it off-screen
  const bounds = new THREE.Box3(new THREE.Vector3(wx(25), 0, wz(75)), new THREE.Vector3(wx(1150), 0, wz(785)));
  controls.addEventListener('change', () => bounds.clampPoint(controls.target, controls.target));

  scene.add(new THREE.HemisphereLight(0xffffff, 0xffd6ef, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(4, 10, 6);
  scene.add(sun);

  const edgeMat = new THREE.LineBasicMaterial({ color: INK });
  function box(w, h, d, color, x, y, z) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ color }));
    m.position.set(x, y, z);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgeMat));
    scene.add(m);
    return m;
  }

  // Floors (tappable) and walls (with door gaps)
  const floors = [];
  for (const r of ROOMS) {
    const [x0, y0, x1, y1] = r.rect;
    const f = box((x1 - x0) / S, 0.08, (y1 - y0) / S, r.color, wx((x0 + x1) / 2), -0.04, wz((y0 + y1) / 2));
    f.userData.room = r.id;
    floors.push(f);

    const h = r.wall ?? H;
    const edges = { n: [x0, y0, x1, y0], s: [x0, y1, x1, y1], w: [x0, y0, x0, y1], e: [x1, y0, x1, y1] };
    for (const [k, [ax, ay, bx, by]] of Object.entries(edges)) {
      if (r.open?.includes(k)) continue;
      const horiz = ay === by;
      const fixed = horiz ? ay : ax;
      const end = horiz ? bx : by;
      let start = horiz ? ax : ay;
      const gaps = DOORS.map(([dx, dy]) => (horiz ? [dy, dx] : [dx, dy]))
        .filter(([f, t]) => Math.abs(f - fixed) < 15 && t > start && t < end)
        .map(([, t]) => t)
        .sort((a, b) => a - b);
      const seg = (s, e) => {
        if (e - s < 5) return;
        const len = (e - s) / S + T, mid = (s + e) / 2;
        if (horiz) box(len, h, T, '#ffffff', wx(mid), h / 2, wz(fixed));
        else box(T, h, len, '#ffffff', wx(fixed), h / 2, wz(mid));
      };
      for (const t of gaps) { seg(start, t - DOOR); start = t + DOOR; }
      seg(start, end);
    }
  }
  for (const [x0, y0, x1, y1, h, color] of FURNITURE)
    box((x1 - x0) / S, h, (y1 - y0) / S, color, wx((x0 + x1) / 2), h / 2, wz((y0 + y1) / 2));

  // Room labels (drawn once the web font is ready so the canvas uses it)
  document.fonts.ready.then(() => {
    for (const r of ROOMS) {
      if (r.label === false) continue;
      const [x0, y0, x1, y1] = r.rect;
      const s = label(r.name);
      s.position.set(wx((x0 + x1) / 2), 1.5, wz((y0 + y1) / 2));
      scene.add(s);
    }
  });

  // Found-clue markers: bobbing yellow gems
  const markers = new THREE.Group();
  scene.add(markers);
  const gem = new THREE.OctahedronGeometry(0.22);
  const gemEdges = new THREE.EdgesGeometry(gem);
  const gemMat = new THREE.MeshToonMaterial({ color: '#FFD23F' });
  function setMarkers(spots) {
    markers.clear();
    for (const [x, y] of spots) {
      const m = new THREE.Mesh(gem, gemMat);
      m.add(new THREE.LineSegments(gemEdges, edgeMat));
      m.position.set(wx(x), 0.7, wz(y));
      markers.add(m);
    }
  }

  function highlight(id) {
    for (const f of floors) f.material.emissive.set(f.userData.room === id ? 0x664400 : 0x000000);
  }

  // Tap (not drag) on a floor → onRoomTap(roomId | null)
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down;
  renderer.domElement.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    ptr.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const id = ray.intersectObjects(floors, false)[0]?.object.userData.room ?? null;
    highlight(id);
    onRoomTap(id);
  });

  let placed = false;
  new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (!placed) {
      // Narrow (portrait) screens need the camera further back to fit the whole flat
      const dist = 15.5 / Math.min(Math.max(camera.aspect, 0.6), 1.3);
      camera.position.set(0, dist * 0.75, dist * 0.66);
      placed = true;
    }
  }).observe(el);

  renderer.setAnimationLoop((ms) => {
    const t = ms / 1000;
    markers.children.forEach((m, i) => {
      m.rotation.y = t * 2;
      m.position.y = 0.7 + Math.sin(t * 3 + i) * 0.1;
    });
    controls.update();
    renderer.render(scene, camera);
  });

  return { setMarkers, highlight };
}

function label(text) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = '800 40px "Hanken Grotesk", system-ui, sans-serif';
  ctx.font = font;
  c.width = Math.ceil(ctx.measureText(text).width) + 48;
  c.height = 68;
  ctx.font = font; // resizing the canvas resets context state
  ctx.fillStyle = '#0a0a0a';
  ctx.beginPath(); ctx.roundRect(0, 0, c.width, c.height, 34); ctx.fill();
  ctx.fillStyle = '#F8EFE1';
  ctx.beginPath(); ctx.roundRect(4, 4, c.width - 8, c.height - 8, 30); ctx.fill();
  ctx.fillStyle = '#0a0a0a';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, c.width / 2, c.height / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
  s.scale.set((c.width / c.height) * 0.34, 0.34, 1);
  s.renderOrder = 10;
  return s;
}
