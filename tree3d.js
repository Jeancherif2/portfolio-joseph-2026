// tree3d.js — Fractal "high-crown" tree inspired by the Wendat word "Sarenhes"
// Scroll-linked growth & rotation, ember particles, cinematic mood.
// Uses Three.js r150 (pinned via unpkg) — loaded by index.html before this file.

(function () {
  const container = document.getElementById('hero-canvas');
  if (!container || !window.THREE) return;

  const THREE = window.THREE;
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0806, 0.02);

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 200);
  camera.position.set(0, 8, 22);
  camera.lookAt(0, 8, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  // --- Lighting (warm ember + cool rim) ---
  const ambient = new THREE.AmbientLight(0x2b1d13, 0.6);
  scene.add(ambient);

  const key = new THREE.DirectionalLight(0xd97331, 2.2);
  key.position.set(-8, 14, 6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xf5ede0, 0.7);
  rim.position.set(10, 6, -8);
  scene.add(rim);

  const bottomGlow = new THREE.PointLight(0xb85a1e, 2.5, 30, 1.4);
  bottomGlow.position.set(0, 0, 2);
  scene.add(bottomGlow);

  // --- Tree root group (everything under here can rotate) ---
  const treeRoot = new THREE.Group();
  scene.add(treeRoot);

  // Material — matte, slightly warm dark
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x1a0f08,
    roughness: 0.92,
    metalness: 0.05,
    flatShading: false,
  });

  const crownMat = new THREE.MeshStandardMaterial({
    color: 0x2b1d13,
    roughness: 0.88,
    metalness: 0.08,
    emissive: 0x3a1f0a,
    emissiveIntensity: 0.15,
  });

  // --- Build a fractal tree (l-system style, iterative) ---
  // Branches grow upward, with 4 splits producing a WIDE HIGH CROWN.
  const branches = [];

  function addBranch(start, dir, length, radius, depth, maxDepth) {
    const end = start.clone().add(dir.clone().multiplyScalar(length));
    // Branch geometry (cylinder)
    const geo = new THREE.CylinderGeometry(radius * 0.62, radius, length, 10, 1, false);
    // Translate so base is at origin-y, then orient to dir
    geo.translate(0, length / 2, 0);
    const mesh = new THREE.Mesh(geo, depth < 2 ? trunkMat : crownMat);
    // Orient from +Y to dir
    const up = new THREE.Vector3(0, 1, 0);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
    mesh.quaternion.copy(q);
    mesh.position.copy(start);

    // Scroll-reveal scale (we'll animate with scrollProgress)
    mesh.userData.depth = depth;
    mesh.userData.startY = start.y;
    mesh.scale.set(0.001, 0.001, 0.001);
    branches.push(mesh);
    treeRoot.add(mesh);

    if (depth >= maxDepth) {
      // terminal — add ember tip
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(radius * 1.2, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xd97331, transparent: true, opacity: 0.9 })
      );
      tip.position.copy(end);
      tip.userData.depth = depth + 1;
      tip.userData.ember = true;
      tip.scale.set(0.001, 0.001, 0.001);
      branches.push(tip);
      treeRoot.add(tip);
      return;
    }

    // Split: 2-4 children branches
    const splits = depth === 0 ? 1 : (depth === 1 ? 3 : (Math.random() < 0.55 ? 3 : 2));
    for (let i = 0; i < splits; i++) {
      // Angle offset grows wider the higher up to produce the "high crown" effect
      const spread = 0.4 + depth * 0.25; // crown widens
      const phi = (i / splits) * Math.PI * 2 + Math.random() * 0.6;
      const theta = spread + Math.random() * 0.35 * spread;

      // Compute new direction: bend from parent dir
      const side = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
      const nd = dir.clone().multiplyScalar(Math.cos(theta))
        .add(side.multiplyScalar(Math.sin(theta)))
        .normalize();

      // crown tilts back upward after depth 2 (forms wide umbrella)
      if (depth >= 2) {
        nd.y = Math.max(nd.y, 0.3); nd.normalize();
      }

      const nextLen = length * (0.62 + Math.random() * 0.15);
      const nextRad = radius * 0.62;
      addBranch(end, nd, nextLen, nextRad, depth + 1, maxDepth);
    }
  }

  // Seed trunk
  addBranch(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), 5.2, 0.38, 0, 5);

  // Sort by Y so reveal grows upward
  branches.sort((a, b) => a.userData.startY - b.userData.startY);

  // --- Ground disc (ritual circle) ---
  const groundGeo = new THREE.RingGeometry(6, 11, 120);
  const groundMat = new THREE.MeshBasicMaterial({
    color: 0xd97331, transparent: true, opacity: 0.08, side: THREE.DoubleSide
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  scene.add(ground);

  const groundInner = new THREE.Mesh(
    new THREE.RingGeometry(2.5, 3, 80),
    new THREE.MeshBasicMaterial({ color: 0xd97331, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
  );
  groundInner.rotation.x = -Math.PI / 2;
  scene.add(groundInner);

  // --- Ember particles ---
  const embers = [];
  const emberGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xd97331, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 120; i++) {
    const p = new THREE.Mesh(emberGeo, emberMat.clone());
    const r = 2 + Math.random() * 10;
    const a = Math.random() * Math.PI * 2;
    p.position.set(Math.cos(a) * r, Math.random() * 18, Math.sin(a) * r);
    p.userData.speed = 0.006 + Math.random() * 0.015;
    p.userData.phase = Math.random() * Math.PI * 2;
    p.userData.swing = 0.3 + Math.random() * 0.9;
    p.userData.startY = p.position.y;
    p.material.opacity = 0.15 + Math.random() * 0.7;
    scene.add(p);
    embers.push(p);
  }

  // --- Starfield dust far back ---
  const dustGeo = new THREE.BufferGeometry();
  const dustCount = 600;
  const positions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 80;
    positions[i * 3 + 1] = Math.random() * 40 - 5;
    positions[i * 3 + 2] = -20 - Math.random() * 40;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.06, color: 0xf5ede0, transparent: true, opacity: 0.35, sizeAttenuation: true
  }));
  scene.add(dust);

  // --- Mouse parallax ---
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / window.innerWidth - 0.5) * 2;
    mouse.ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // --- Scroll progress (0..1 within hero) ---
  let scrollProgress = 0;
  let heroHeight = window.innerHeight;
  function updateScroll() {
    heroHeight = document.getElementById('hero')?.offsetHeight || window.innerHeight;
    const sy = window.scrollY;
    scrollProgress = Math.min(1.2, Math.max(0, sy / heroHeight));
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  // --- Resize ---
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  // --- Growth animation on load ---
  const START_TIME = performance.now();
  const GROWTH_DURATION = 2800; // ms

  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  // --- Render loop ---
  function animate(t) {
    const elapsed = t - START_TIME;

    // Grow branches sequentially based on their depth/Y
    const totalBranches = branches.length;
    branches.forEach((b, i) => {
      const delay = (i / totalBranches) * GROWTH_DURATION * 0.6;
      const localT = Math.max(0, Math.min(1, (elapsed - delay) / (GROWTH_DURATION * 0.5)));
      const s = easeOutCubic(localT);
      const target = b.userData.ember ? s * 1 : s;
      b.scale.set(target, target, target);
    });

    // Tree rotation — slow idle + scroll
    const scrollRot = scrollProgress * Math.PI * 0.8;
    treeRoot.rotation.y = t * 0.00015 + scrollRot;
    treeRoot.rotation.x = scrollProgress * -0.15;
    treeRoot.position.y = -scrollProgress * 4;

    // Camera parallax
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    camera.position.x = mouse.x * 1.6;
    camera.position.y = 8 - mouse.y * 1.2 - scrollProgress * 2;
    camera.lookAt(0, 8 - scrollProgress * 3, 0);

    // Ember float
    embers.forEach((p) => {
      p.position.y += p.userData.speed;
      p.position.x += Math.sin(t * 0.001 + p.userData.phase) * 0.004 * p.userData.swing;
      if (p.position.y > 20) { p.position.y = -2; }
      // Fade near top
      const yy = p.position.y;
      p.material.opacity = Math.max(0, Math.min(0.9, 1 - Math.abs(yy - 10) / 12)) * 0.85;
    });

    // Ground pulse
    ground.material.opacity = 0.05 + Math.abs(Math.sin(t * 0.0008)) * 0.06;
    groundInner.material.opacity = 0.2 + Math.abs(Math.sin(t * 0.0015)) * 0.12;

    // Dust slow drift
    dust.rotation.y = t * 0.00003;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  // Expose tree-kind switching for tweaks
  window.__setHero3D = function (kind) {
    // kinds: 'tree' | 'drum' | 'sphere'
    treeRoot.visible = kind === 'tree';
    if (!window.__altObjects) {
      // Drum
      const drumGroup = new THREE.Group();
      const drumBody = new THREE.Mesh(
        new THREE.CylinderGeometry(3.5, 3.2, 4.5, 48, 1, false),
        new THREE.MeshStandardMaterial({ color: 0x2b1d13, roughness: 0.9, emissive: 0x3a1f0a, emissiveIntensity: 0.12 })
      );
      drumBody.position.y = 4.5;
      drumGroup.add(drumBody);
      const drumSkin = new THREE.Mesh(
        new THREE.CircleGeometry(3.5, 48),
        new THREE.MeshStandardMaterial({ color: 0xd97331, roughness: 0.7, emissive: 0x8a3a14, emissiveIntensity: 0.4 })
      );
      drumSkin.rotation.x = -Math.PI / 2; drumSkin.position.y = 6.76;
      drumGroup.add(drumSkin);
      // rope wrap
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const rope = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.06, 4.5, 6),
          new THREE.MeshStandardMaterial({ color: 0xf5ede0, roughness: 0.8 })
        );
        rope.position.set(Math.cos(a) * 3.35, 4.5, Math.sin(a) * 3.35);
        drumGroup.add(rope);
      }
      drumGroup.visible = false;
      scene.add(drumGroup);
      // Sphere (wireframe sonar)
      const sphereGroup = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.IcosahedronGeometry(3.2, 2),
        new THREE.MeshStandardMaterial({ color: 0xd97331, roughness: 0.4, emissive: 0x8a3a14, emissiveIntensity: 0.3, wireframe: true })
      );
      core.position.y = 7;
      sphereGroup.add(core);
      const shell = new THREE.Mesh(
        new THREE.IcosahedronGeometry(4.6, 1),
        new THREE.MeshBasicMaterial({ color: 0xf5ede0, wireframe: true, transparent: true, opacity: 0.2 })
      );
      shell.position.y = 7;
      sphereGroup.add(shell);
      sphereGroup.visible = false;
      scene.add(sphereGroup);
      window.__altObjects = { drum: drumGroup, sphere: sphereGroup };
      // Tie into animation loop
      setInterval(() => {
        drumGroup.rotation.y += 0.004;
        sphereGroup.rotation.y -= 0.005;
        sphereGroup.rotation.x += 0.002;
        drumGroup.position.y = Math.sin(performance.now() * 0.001) * 0.2;
      }, 16);
    }
    const alt = window.__altObjects;
    if (alt) {
      alt.drum.visible = kind === 'drum';
      alt.sphere.visible = kind === 'sphere';
    }
  };
})();
