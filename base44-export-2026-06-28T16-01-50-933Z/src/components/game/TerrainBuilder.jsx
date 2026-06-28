import * as THREE from "three";
import { CONTINENTS, CONTINENT_FEATURES, TERRAIN_FEATURES } from "@/lib/gameData";

export function buildContinent(scene, continent, collidables) {
  const { x, z, radius, biome, groundColor, color } = continent;

  // Ground
  const groundGeo = new THREE.CircleGeometry(radius, 64);
  const groundMat = new THREE.MeshStandardMaterial({ color: groundColor, flatShading: true });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(x, 0, z);
  ground.receiveShadow = true;
  scene.add(ground);

  // Biome-specific decoration
  if (biome === "tropical_rainforest") buildTropical(scene, x, z, radius, collidables);
  else if (biome === "arctic_tundra") buildArctic(scene, x, z, radius, collidables);
  else if (biome === "desert") buildDesert(scene, x, z, radius, collidables);
  else if (biome === "ocean_islands") buildIslands(scene, x, z, radius, collidables);
  else if (biome === "mountains") buildMountains(scene, x, z, radius, collidables);
  else if (biome === "temperate_forest") buildTemperate(scene, x, z, radius, collidables);
  else if (biome === "volcanic") buildVolcanic(scene, x, z, radius, collidables);

  // Add terrain features
  const features = CONTINENT_FEATURES[continent.id] || [];
  features.forEach((feat, i) => {
    const angle = (i / features.length) * Math.PI * 2;
    const dist = radius * 0.4 + Math.random() * radius * 0.3;
    const fx = x + Math.cos(angle) * dist;
    const fz = z + Math.sin(angle) * dist;
    buildFeature(scene, feat, fx, fz, collidables);
  });

  // Continent name marker
  addLabel(scene, continent.name, x, 15, z);
}

function addLabel(scene, text, x, y, z) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.roundRect(0, 0, 512, 128, 20);
  ctx.fill();
  ctx.fillStyle = "#34d399";
  ctx.font = "bold 48px Arial";
  ctx.textAlign = "center";
  ctx.fillText(text, 256, 78);
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
  const sprite = new THREE.Sprite(mat);
  sprite.position.set(x, y, z);
  sprite.scale.set(20, 5, 1);
  scene.add(sprite);
}

function buildTropical(scene, cx, cz, r, col) {
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const x = cx + Math.cos(a) * d;
    const z = cz + Math.sin(a) * d;
    addTree(scene, x, z, 0x1b5e20, 0x5d4037, col);
  }
  // Vines / ferns
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * (r - 5);
    addBush(scene, cx + Math.cos(a) * d, cz + Math.sin(a) * d, 0x2e7d32);
  }
}

function buildArctic(scene, cx, cz, r, col) {
  // Ice formations
  for (let i = 0; i < 25; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const geo = new THREE.ConeGeometry(1 + Math.random() * 2, 3 + Math.random() * 4, 5);
    const mat = new THREE.MeshStandardMaterial({ color: 0xb3e5fc, transparent: true, opacity: 0.8, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx + Math.cos(a) * d, 1.5, cz + Math.sin(a) * d);
    mesh.castShadow = true;
    scene.add(mesh);
    col.push({ x: mesh.position.x, z: mesh.position.z, r: 1.5 });
  }
  // Snow mounds
  for (let i = 0; i < 15; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * (r - 5);
    const geo = new THREE.SphereGeometry(2 + Math.random() * 2, 6, 5);
    const mat = new THREE.MeshStandardMaterial({ color: 0xeceff1, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx + Math.cos(a) * d, 0.5, cz + Math.sin(a) * d);
    scene.add(mesh);
  }
}

function buildDesert(scene, cx, cz, r, col) {
  // Dunes
  for (let i = 0; i < 15; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 10 + Math.random() * (r - 15);
    const geo = new THREE.SphereGeometry(5 + Math.random() * 8, 8, 6);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf9a825, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx + Math.cos(a) * d, -2, cz + Math.sin(a) * d);
    mesh.scale.y = 0.3;
    scene.add(mesh);
  }
  // Cacti
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const x = cx + Math.cos(a) * d;
    const z = cz + Math.sin(a) * d;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 3, 6),
      new THREE.MeshStandardMaterial({ color: 0x2e7d32, flatShading: true })
    );
    trunk.position.set(x, 1.5, z);
    trunk.castShadow = true;
    scene.add(trunk);
    col.push({ x, z, r: 0.6 });
  }
}

function buildIslands(scene, cx, cz, r, col) {
  // Water base
  const waterGeo = new THREE.CircleGeometry(r, 48);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x0288d1, transparent: true, opacity: 0.7, metalness: 0.3, roughness: 0.2 });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.rotation.x = -Math.PI / 2;
  water.position.set(cx, 0.1, cz);
  scene.add(water);

  // Islands (200+)
  for (let i = 0; i < 50; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const ix = cx + Math.cos(a) * d;
    const iz = cz + Math.sin(a) * d;
    const size = 2 + Math.random() * 5;
    const geo = new THREE.CylinderGeometry(size, size * 1.2, 1, 8);
    const mat = new THREE.MeshStandardMaterial({ color: 0xf5deb3, flatShading: true });
    const island = new THREE.Mesh(geo, mat);
    island.position.set(ix, 0.3, iz);
    scene.add(island);
    // Palm tree on island
    if (Math.random() > 0.3) addTree(scene, ix, iz, 0x2e7d32, 0x8d6e63, col, 0.7);
  }
}

function buildMountains(scene, cx, cz, r, col) {
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const h = 8 + Math.random() * 15;
    const w = 4 + Math.random() * 6;
    const geo = new THREE.ConeGeometry(w, h, 6);
    const mat = new THREE.MeshStandardMaterial({ color: 0x78909c, flatShading: true });
    const mt = new THREE.Mesh(geo, mat);
    const mx = cx + Math.cos(a) * d;
    const mz = cz + Math.sin(a) * d;
    mt.position.set(mx, h / 2, mz);
    mt.castShadow = true;
    scene.add(mt);
    // Snow cap
    const capGeo = new THREE.ConeGeometry(w * 0.4, h * 0.25, 6);
    const capMat = new THREE.MeshStandardMaterial({ color: 0xeceff1, flatShading: true });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.set(mx, h * 0.88, mz);
    scene.add(cap);
    col.push({ x: mx, z: mz, r: w });
  }
}

function buildTemperate(scene, cx, cz, r, col) {
  const treeColors = [0x33691e, 0x558b2f, 0x689f38, 0xff8f00, 0xf57f17, 0xd84315];
  for (let i = 0; i < 35; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 5 + Math.random() * (r - 10);
    const x = cx + Math.cos(a) * d;
    const z = cz + Math.sin(a) * d;
    addTree(scene, x, z, treeColors[i % treeColors.length], 0x5d4037, col);
  }
  // Meadow flowers
  for (let i = 0; i < 30; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = Math.random() * (r - 5);
    const colors = [0xf44336, 0xffeb3b, 0x9c27b0, 0x2196f3, 0xff9800];
    const geo = new THREE.SphereGeometry(0.3, 6, 6);
    const mat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], flatShading: true });
    const flower = new THREE.Mesh(geo, mat);
    flower.position.set(cx + Math.cos(a) * d, 0.3, cz + Math.sin(a) * d);
    scene.add(flower);
  }
}

function buildVolcanic(scene, cx, cz, r, col) {
  // Main volcano
  const vGeo = new THREE.ConeGeometry(12, 20, 8);
  const vMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, flatShading: true });
  const volcano = new THREE.Mesh(vGeo, vMat);
  volcano.position.set(cx, 10, cz);
  volcano.castShadow = true;
  scene.add(volcano);
  col.push({ x: cx, z: cz, r: 10 });

  // Lava glow
  const lavaGeo = new THREE.CircleGeometry(3, 16);
  const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff5722 });
  const lava = new THREE.Mesh(lavaGeo, lavaMat);
  lava.rotation.x = -Math.PI / 2;
  lava.position.set(cx, 20.1, cz);
  scene.add(lava);

  // Obsidian rocks
  for (let i = 0; i < 20; i++) {
    const a = Math.random() * Math.PI * 2;
    const d = 15 + Math.random() * (r - 20);
    const geo = new THREE.DodecahedronGeometry(1 + Math.random() * 2, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, flatShading: true, metalness: 0.6 });
    const rock = new THREE.Mesh(geo, mat);
    rock.position.set(cx + Math.cos(a) * d, 0.5, cz + Math.sin(a) * d);
    rock.castShadow = true;
    scene.add(rock);
    col.push({ x: rock.position.x, z: rock.position.z, r: 1.5 });
  }
}

function buildFeature(scene, type, x, z, col) {
  const info = TERRAIN_FEATURES[type];
  if (type === "mountain") {
    const h = 10 + Math.random() * 8;
    const geo = new THREE.ConeGeometry(5, h, 6);
    const mat = new THREE.MeshStandardMaterial({ color: info.color, flatShading: true });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, h / 2, z);
    m.castShadow = true;
    scene.add(m);
    col.push({ x, z, r: 4 });
  } else if (type === "cave") {
    const geo = new THREE.SphereGeometry(4, 8, 8, 0, Math.PI);
    const mat = new THREE.MeshStandardMaterial({ color: info.color, flatShading: true, side: THREE.DoubleSide });
    const cave = new THREE.Mesh(geo, mat);
    cave.position.set(x, 0, z);
    cave.rotation.x = Math.PI;
    scene.add(cave);
    // Dark interior
    const innerGeo = new THREE.SphereGeometry(3.5, 8, 8, 0, Math.PI);
    const innerMat = new THREE.MeshBasicMaterial({ color: 0x0a0a0a, side: THREE.BackSide });
    const inner = new THREE.Mesh(innerGeo, innerMat);
    inner.position.set(x, 0, z);
    inner.rotation.x = Math.PI;
    scene.add(inner);
  } else if (type === "waterfall") {
    // Cliff
    const cliffGeo = new THREE.BoxGeometry(6, 10, 3);
    const cliffMat = new THREE.MeshStandardMaterial({ color: 0x78909c, flatShading: true });
    const cliff = new THREE.Mesh(cliffGeo, cliffMat);
    cliff.position.set(x, 5, z);
    cliff.castShadow = true;
    scene.add(cliff);
    col.push({ x, z, r: 3 });
    // Water stream
    const waterGeo = new THREE.PlaneGeometry(2, 10);
    const waterMat = new THREE.MeshStandardMaterial({ color: info.color, transparent: true, opacity: 0.7, side: THREE.DoubleSide });
    const waterfall = new THREE.Mesh(waterGeo, waterMat);
    waterfall.position.set(x, 5, z + 1.6);
    scene.add(waterfall);
  } else if (type === "river") {
    for (let i = 0; i < 15; i++) {
      const rGeo = new THREE.PlaneGeometry(3, 5);
      const rMat = new THREE.MeshStandardMaterial({ color: info.color, transparent: true, opacity: 0.65 });
      const seg = new THREE.Mesh(rGeo, rMat);
      seg.rotation.x = -Math.PI / 2;
      seg.position.set(x + i * 4.5 - 30, 0.15, z + Math.sin(i * 0.8) * 5);
      scene.add(seg);
    }
  } else if (type === "valley") {
    const vGeo = new THREE.PlaneGeometry(20, 20);
    const vMat = new THREE.MeshStandardMaterial({ color: info.color, flatShading: true });
    const valley = new THREE.Mesh(vGeo, vMat);
    valley.rotation.x = -Math.PI / 2;
    valley.position.set(x, -1, z);
    scene.add(valley);
  } else if (type === "tunnel") {
    const tGeo = new THREE.CylinderGeometry(2.5, 2.5, 15, 8, 1, true);
    const tMat = new THREE.MeshStandardMaterial({ color: info.color, flatShading: true, side: THREE.DoubleSide });
    const tunnel = new THREE.Mesh(tGeo, tMat);
    tunnel.rotation.z = Math.PI / 2;
    tunnel.position.set(x, 2.5, z);
    scene.add(tunnel);
  } else if (type === "volcano") {
    const geo = new THREE.ConeGeometry(6, 12, 7);
    const mat = new THREE.MeshStandardMaterial({ color: info.color, flatShading: true });
    const v = new THREE.Mesh(geo, mat);
    v.position.set(x, 6, z);
    v.castShadow = true;
    scene.add(v);
    col.push({ x, z, r: 5 });
  } else if (type === "glacier") {
    const geo = new THREE.BoxGeometry(10, 4, 8);
    const mat = new THREE.MeshStandardMaterial({ color: info.color, transparent: true, opacity: 0.75, flatShading: true });
    const g = new THREE.Mesh(geo, mat);
    g.position.set(x, 2, z);
    g.castShadow = true;
    scene.add(g);
    col.push({ x, z, r: 5 });
  } else if (type === "oasis") {
    const wGeo = new THREE.CircleGeometry(5, 24);
    const wMat = new THREE.MeshStandardMaterial({ color: info.color, transparent: true, opacity: 0.7 });
    const w = new THREE.Mesh(wGeo, wMat);
    w.rotation.x = -Math.PI / 2;
    w.position.set(x, 0.12, z);
    scene.add(w);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      addTree(scene, x + Math.cos(a) * 6, z + Math.sin(a) * 6, 0x2e7d32, 0x8d6e63, col, 0.8);
    }
  } else if (type === "reef") {
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.random() * 5;
      const geo = new THREE.DodecahedronGeometry(0.8 + Math.random(), 0);
      const colors = [0xef6c00, 0xe91e63, 0x9c27b0, 0xffeb3b];
      const mat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], flatShading: true });
      const coral = new THREE.Mesh(geo, mat);
      coral.position.set(x + Math.cos(a) * d, 0.3, z + Math.sin(a) * d);
      scene.add(coral);
    }
  }
}

function addTree(scene, x, z, leafColor, trunkColor, col, scale = 1) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.25 * scale, 0.35 * scale, 3 * scale, 6),
    new THREE.MeshStandardMaterial({ color: trunkColor, flatShading: true })
  );
  trunk.position.y = 1.5 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  for (let i = 0; i < 3; i++) {
    const r = (2 - i * 0.5) * scale;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(r, 2 * scale, 7),
      new THREE.MeshStandardMaterial({ color: leafColor, flatShading: true })
    );
    leaf.position.y = (3 + i * 1.2) * scale;
    leaf.castShadow = true;
    group.add(leaf);
  }
  group.position.set(x, 0, z);
  scene.add(group);
  col.push({ x, z, r: 0.8 * scale });
}

function addBush(scene, x, z, color) {
  const geo = new THREE.SphereGeometry(0.6 + Math.random() * 0.5, 6, 5);
  const mat = new THREE.MeshStandardMaterial({ color, flatShading: true });
  const bush = new THREE.Mesh(geo, mat);
  bush.position.set(x, 0.4, z);
  bush.castShadow = true;
  scene.add(bush);
}