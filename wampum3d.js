import * as THREE from "three";

const canvas = document.getElementById("wampum-canvas");
if (!canvas) throw new Error("wampum-canvas not found");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const key = new THREE.DirectionalLight(0xffa860, 1.8);
key.position.set(4, 6, 6);
scene.add(key);
const rim = new THREE.DirectionalLight(0x8040ff, 0.7);
rim.position.set(-5, -2, -4);
scene.add(rim);
const cursor_light = new THREE.PointLight(0xd97331, 0, 8);
scene.add(cursor_light);

const matWhite  = new THREE.MeshStandardMaterial({ color: 0xece8de, roughness: 0.22, metalness: 0.4 });
const matPurple = new THREE.MeshStandardMaterial({ color: 0x3a2048, roughness: 0.22, metalness: 0.4 });

const LETTER_MAP = {
  S: ["01110","10000","01110","00001","11110"],
  A: ["01110","10001","11111","10001","10001"],
  R: ["11110","10001","11110","10010","10001"],
  E: ["11111","10000","11110","10000","11111"],
  N: ["10001","11001","10101","10011","10001"],
  H: ["10001","10001","11111","10001","10001"],
};
const WORD = "SARENHES";
const letterW = 5, letterGap = 1;
const totalCols = WORD.length * letterW + (WORD.length - 1) * letterGap;
const padRows = 3;
const wRows = 5 + padRows * 2;
const wCols = totalCols + 4;
const beadSpacing = 0.2;

function isPurple(r, c) {
  if (r === 0 || r === wRows - 1) return true;
  if (r < padRows || r >= wRows - padRows) {
    return (r === 1 || r === wRows - 2) && c % 4 === 0;
  }
  const letterRow = r - padRows;
  const cc = c - 2;
  if (cc < 0 || cc >= totalCols) return false;
  const letterIdx = Math.floor(cc / (letterW + letterGap));
  const within = cc % (letterW + letterGap);
  if (within >= letterW) return false;
  return LETTER_MAP[WORD[letterIdx]]?.[letterRow]?.[within] === "1";
}

const beadGeom = new THREE.SphereGeometry(0.082, 14, 14);
const wampumGroup = new THREE.Group();
const beads = [];

for (let r = 0; r < wRows; r++) {
  for (let c = 0; c < wCols; c++) {
    const bead = new THREE.Mesh(beadGeom, isPurple(r, c) ? matPurple : matWhite);
    const x = (c - wCols / 2 + 0.5) * beadSpacing;
    const y = -(r - wRows / 2 + 0.5) * beadSpacing;
    const bend = Math.sin((c / (wCols - 1)) * Math.PI) * 0.28;
    bead.position.set(x, y, bend);
    bead.userData.baseX = x;
    bead.userData.baseY = y;
    bead.userData.baseZ = bend;
    bead.userData.phase = (r + c) * 0.18;
    wampumGroup.add(bead);
    beads.push(bead);
  }
}

const beltW = wCols * beadSpacing;
const beltH = wRows * beadSpacing;
scene.add(wampumGroup);

// Camera distance adapts so full belt always fits horizontally
function calcCameraZ(aspect) {
  const scaledW = beltW * wampumGroup.scale.x;
  const halfFovRad = (camera.fov / 2) * Math.PI / 180;
  return (scaledW / 2 * 1.18) / (Math.tan(halfFovRad) * aspect);
}

function resize() {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight || 1;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;

  // Scale so belt fills the height comfortably
  const targetH = (h / w) * beltW * 0.7;
  const s = Math.min(targetH / beltH, (w / 400) * 0.9, 1.4);
  wampumGroup.scale.setScalar(Math.max(0.5, s));

  camera.position.z = calcCameraZ(camera.aspect);
  camera.updateProjectionMatrix();
}
resize();
window.addEventListener("resize", resize);

// Mouse tracking (normalized -1..1 within the canvas)
const mouse = { nx: 0, ny: 0, tx: 0, ty: 0, inside: false };

canvas.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.tx = ((e.clientX - r.left) / r.width  - 0.5) * 2;
  mouse.ty = -((e.clientY - r.top)  / r.height - 0.5) * 2;
  mouse.inside = true;
});
canvas.addEventListener("pointerleave", () => { mouse.inside = false; });

function applyTouch(t) {
  const r = canvas.getBoundingClientRect();
  mouse.tx = ((t.clientX - r.left) / r.width  - 0.5) * 2;
  mouse.ty = -((t.clientY - r.top)  / r.height - 0.5) * 2;
  mouse.inside = true;
}
canvas.addEventListener("touchstart", (e) => {
  if (e.touches.length === 1) applyTouch(e.touches[0]);
}, { passive: true });
canvas.addEventListener("touchmove", (e) => {
  if (e.touches.length === 1) applyTouch(e.touches[0]);
}, { passive: true });
canvas.addEventListener("touchend",    () => { mouse.inside = false; }, { passive: true });
canvas.addEventListener("touchcancel", () => { mouse.inside = false; }, { passive: true });

// Only animate when visible
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => { canvas.dataset.visible = e.isIntersecting ? "1" : "0"; });
}, { threshold: 0.01 });
io.observe(canvas);

let elapsed = 0;
let last = performance.now();
// Smooth mouse lerp
let smoothNX = 0, smoothNY = 0;

function animate(now) {
  requestAnimationFrame(animate);
  if (canvas.dataset.visible !== "1") { last = now; return; }
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  elapsed += dt;

  // Smooth mouse
  const speed = mouse.inside ? 0.07 : 0.03;
  smoothNX += (mouse.tx - smoothNX) * speed;
  smoothNY += (mouse.ty - smoothNY) * speed;

  // Tilt group with cursor
  wampumGroup.rotation.y = Math.sin(elapsed * 0.25) * 0.12 + smoothNX * 0.35;
  wampumGroup.rotation.x = smoothNY * 0.18;

  // Cursor world position (approx, at z=0 plane before group rotation)
  const halfFovRad = (camera.fov / 2) * Math.PI / 180;
  const tanHalf = Math.tan(halfFovRad);
  const cz = camera.position.z;
  const worldMX = smoothNX * tanHalf * cz * camera.aspect;
  const worldMY = smoothNY * tanHalf * cz;
  const cursorRadius = 1.4;

  // Move cursor light
  cursor_light.position.set(worldMX, worldMY, 1.5);
  cursor_light.intensity = mouse.inside ? 3 : 0;

  const sc = wampumGroup.scale.x;

  beads.forEach(b => {
    const ph = b.userData.phase;

    // Distance from cursor in world space (account for group scale)
    const bwx = b.userData.baseX * sc;
    const bwy = b.userData.baseY * sc;
    const dx = bwx - worldMX;
    const dy = bwy - worldMY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const influence = mouse.inside ? Math.max(0, 1 - dist / cursorRadius) : 0;

    // Cursor lifts beads toward camera
    const lift = influence * 0.55;
    const wave = Math.sin(elapsed * 1.4 + ph) * 0.022;

    b.position.y = b.userData.baseY + wave;
    b.position.z = b.userData.baseZ + lift + Math.sin(elapsed * 1.1 + ph * 0.7) * 0.014;

    // Subtle scale pulse on hover
    const s = 1 + influence * 0.45;
    b.scale.setScalar(s);
  });

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
