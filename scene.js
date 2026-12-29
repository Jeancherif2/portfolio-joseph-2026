/* =============================================================
   Three.js scene — Sarenhes — CINEMATIC REBUILD
   - Gigantic central tree that FILLS the hero
   - 400 particles orbiting (embers / stars)
   - 8 concentric rings pulsing to the beat
   - Scroll morphs the tree: branches spread, crown scatters
   - Mouse: full orbital control + lens shift
   ============================================================= */

import * as THREE from "three";
import { GLTFLoader } from "https://unpkg.com/three@0.161.0/examples/jsm/loaders/GLTFLoader.js";

const canvas = document.getElementById("three-canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x000000, 0);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0908, 0.04);

const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 0.5, 12);

// ==== Lighting ====
scene.add(new THREE.AmbientLight(0xffffff, 0.15));
const key = new THREE.DirectionalLight(0xffa860, 1.8);
key.position.set(5, 6, 6);
scene.add(key);
const rim = new THREE.DirectionalLight(0xff3a20, 0.8);
rim.position.set(-6, 2, -4);
scene.add(rim);
const fill = new THREE.PointLight(0xffddaa, 1.2, 18);
fill.position.set(0, 1, 3);
scene.add(fill);
const bottom = new THREE.PointLight(0x441a0a, 0.9, 14);
bottom.position.set(0, -3, 2);
scene.add(bottom);

// ==== Materials (shared) ====
const matOcre = new THREE.MeshStandardMaterial({
  color: 0xd97331, roughness: 0.25, metalness: 0.4,
  emissive: 0x2a0a00, emissiveIntensity: 0.8
});

// ==== Root group ====
const root = new THREE.Group();
scene.add(root);

// ============ SUB-GROUPS ============

// --- TREE: GLB model ---
const treeGroup = new THREE.Group();
root.add(treeGroup);

new GLTFLoader().load("assets/joseph-glb-first.glb", (gltf) => {
  const model = gltf.scene;
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z);
  const s = 5 / maxDim;
  model.scale.setScalar(s);
  model.position.copy(center.multiplyScalar(-s));
  treeGroup.add(model);
});

// --- CONCENTRIC RINGS on the ground (8 pulsing rings) ---
const ringsGroup = new THREE.Group();
const rings = [];
for (let i = 0; i < 8; i++) {
  const r = 1.5 + i * 0.7;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(r, r + 0.02, 96),
    new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0xd97331 : 0xa84230,
      transparent: true,
      opacity: 0.5 - i * 0.05,
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = -2.48;
  ringsGroup.add(ring);
  rings.push(ring);
}
root.add(ringsGroup);

// --- PARTICLES: embers floating around the tree ---
const particleCount = 500;
const pGeom = new THREE.BufferGeometry();
const pPos = new Float32Array(particleCount * 3);
const pVel = new Float32Array(particleCount * 3);
const pBase = new Float32Array(particleCount);
for (let i = 0; i < particleCount; i++) {
  const r = 2 + Math.random() * 4;
  const theta = Math.random() * Math.PI * 2;
  const y = -2 + Math.random() * 5;
  pPos[i * 3] = Math.cos(theta) * r;
  pPos[i * 3 + 1] = y;
  pPos[i * 3 + 2] = Math.sin(theta) * r;
  pVel[i * 3] = (Math.random() - 0.5) * 0.002;
  pVel[i * 3 + 1] = 0.003 + Math.random() * 0.005;
  pVel[i * 3 + 2] = (Math.random() - 0.5) * 0.002;
  pBase[i] = Math.random();
}
pGeom.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xffb060,
  size: 0.045,
  transparent: true,
  opacity: 0.85,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const particles = new THREE.Points(pGeom, pMat);
root.add(particles);


// ============ STATE ============
const state = {
  mouseX: 0, mouseY: 0,
  targetX: 0, targetY: 0,
  scrollPct: 0,
  intensity: 1.0,
  accent: new THREE.Color(0xd97331),
  entryProgress: 0, // 0 → 1 over the first ~2s
};

window.__scene = {
  setVariant() {},
  setIntensity(v) { state.intensity = v; },
  setAccent(hex) {
    state.accent.set(hex);
    matOcre.color.set(hex);
    matOcre.emissive.set(hex).multiplyScalar(0.15);
    pMat.color.set(hex).lerp(new THREE.Color(0xffffff), 0.3);
    key.color.set(hex).lerp(new THREE.Color(0xffffff), 0.2);
    rings.forEach((r, i) => {
      if (i % 2 === 0) r.material.color.set(hex);
    });
  },
};

// ============ INTERACTION ============
window.addEventListener("pointermove", (e) => {
  state.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
  state.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
});

// Mobile touch — browser cancels pointermove on scroll, so we listen directly
window.addEventListener("touchmove", (e) => {
  if (e.touches.length !== 1) return;
  const t = e.touches[0];
  state.targetX = (t.clientX / window.innerWidth - 0.5) * 2;
  state.targetY = (t.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

window.addEventListener("touchstart", (e) => {
  if (e.touches.length !== 1) return;
  const t = e.touches[0];
  state.targetX = (t.clientX / window.innerWidth - 0.5) * 2;
  state.targetY = (t.clientY / window.innerHeight - 0.5) * 2;
}, { passive: true });

function updateScroll() {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  state.scrollPct = h > 0 ? window.scrollY / h : 0;
}
window.addEventListener("scroll", updateScroll, { passive: true });
updateScroll();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  applyResponsiveScale();
});

// ============ ANIMATE ============
const clock = new THREE.Clock();
let elapsed = 0;

function animate() {
  const dt = Math.min(0.05, clock.getDelta());
  elapsed += dt;

  // Entry animation (first 2.5s)
  state.entryProgress = Math.min(1, state.entryProgress + dt / 2.5);
  const ep = easeOutExpo(state.entryProgress);

  // ease pointer — faster on touch
  const easeFactor = window.matchMedia("(pointer: coarse)").matches ? 0.12 : 0.05;
  state.mouseX += (state.targetX - state.mouseX) * easeFactor;
  state.mouseY += (state.targetY - state.mouseY) * easeFactor;

  // ENTRY: tree grows from below
  const entryScale = 0.2 + ep * 0.8;
  if (state.entryProgress < 1) treeGroup.scale.setScalar(entryScale);

  // Scroll + tree animation
  const pct = state.scrollPct;
  treeGroup.rotation.y += dt * 0.1;
  rings.forEach((r, i) => {
    const phase = elapsed * 1.5 - i * 0.3;
    const pulse = (Math.sin(phase) + 1) * 0.5;
    r.scale.setScalar(1 + pulse * 0.08);
    r.material.opacity = Math.max(0, (0.55 - i * 0.05) * (0.3 + pulse * 0.7));
  });
  for (let i = 0; i < particleCount; i++) {
    pPos[i * 3] += pVel[i * 3];
    pPos[i * 3 + 1] += pVel[i * 3 + 1] * (0.7 + pBase[i] * 0.6);
    pPos[i * 3 + 2] += pVel[i * 3 + 2];
    if (pPos[i * 3 + 1] > 3.5) {
      const r = 2 + Math.random() * 4;
      const theta = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(theta) * r;
      pPos[i * 3 + 1] = -2.3;
      pPos[i * 3 + 2] = Math.sin(theta) * r;
    }
  }
  pGeom.attributes.position.needsUpdate = true;

  // Mouse parallax
  const idle = state.intensity;
  treeGroup.rotation.y += (state.mouseX * 0.8 * idle - treeGroup.rotation.y % (Math.PI * 2)) * 0.02;
  // Tilt
  root.rotation.x = state.mouseY * 0.15 * idle + Math.sin(elapsed * 0.3) * 0.03;
  root.position.x = state.mouseX * 0.4 * idle;

  // Scroll camera
  camera.position.z = 12 + pct * 8 - ep * 2;
  camera.position.y = 0.5 + pct * -2 + (1 - ep) * 1.5;
  camera.position.x = Math.sin(pct * Math.PI * 1.5) * 1.2;
  camera.lookAt(0, pct * -1, 0);

  // Entry: whole root scales in
  root.scale.setScalar(THREE.MathUtils.lerp(0.3, 1 - pct * 0.3, ep));
  root.rotation.z = pct * 0.15;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();

function easeOutExpo(t) {
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}
