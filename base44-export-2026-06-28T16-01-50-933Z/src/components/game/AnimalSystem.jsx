import * as THREE from "three";
import { generateSpeciesForContinent, ANIMAL_SHAPES, CONTINENTS } from "@/lib/gameData";

export function createAnimalSystem(scene) {
  const animals = [];
  const allSpecies = {};

  CONTINENTS.forEach(cont => {
    const species = generateSpeciesForContinent(cont.id);
    allSpecies[cont.id] = species;

    // Spawn visible animals (a subset — can't render 10000 at once)
    const spawnCount = 25;
    const shuffled = [...species].sort(() => Math.random() - 0.5).slice(0, spawnCount);
    
    shuffled.forEach(sp => {
      const mesh = createAnimalMesh(sp);
      const angle = Math.random() * Math.PI * 2;
      const dist = 10 + Math.random() * (cont.radius - 15);
      mesh.position.set(
        cont.x + Math.cos(angle) * dist,
        getAnimalY(sp.category),
        cont.z + Math.sin(angle) * dist
      );
      mesh.userData = {
        species: sp,
        startX: mesh.position.x,
        startZ: mesh.position.z,
        phase: Math.random() * Math.PI * 2,
        wanderRadius: 3 + Math.random() * 5,
        discovered: false
      };
      scene.add(mesh);
      animals.push(mesh);
    });
  });

  return { animals, allSpecies };
}

function getAnimalY(category) {
  if (category === "bird") return 3 + Math.random() * 4;
  if (category === "fish") return 0.3;
  if (category === "insect") return 1 + Math.random() * 2;
  return 0.5;
}

function createAnimalMesh(species) {
  const group = new THREE.Group();
  const shape = ANIMAL_SHAPES[species.category];
  const color = species.color;
  const s = species.size;

  if (shape === "quadruped" || shape === "quadruped_large") {
    const bodySize = shape === "quadruped_large" ? s * 1.5 : s;
    // Body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(bodySize * 1.2, bodySize * 0.6, bodySize * 0.7),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    body.castShadow = true;
    group.add(body);
    // Head
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(bodySize * 0.5, bodySize * 0.5, bodySize * 0.5),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    head.position.set(bodySize * 0.7, bodySize * 0.2, 0);
    head.castShadow = true;
    group.add(head);
    // Eyes
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(bodySize * 0.06, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0x111111 })
      );
      eye.position.set(bodySize * 0.9, bodySize * 0.3, side * bodySize * 0.2);
      group.add(eye);
    }
    // Legs
    for (const lx of [-0.4, 0.4]) {
      for (const lz of [-0.25, 0.25]) {
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(bodySize * 0.08, bodySize * 0.08, bodySize * 0.5, 4),
          new THREE.MeshStandardMaterial({ color, flatShading: true })
        );
        leg.position.set(lx * bodySize, -bodySize * 0.4, lz * bodySize);
        group.add(leg);
      }
    }
  } else if (shape === "low_body") {
    // Snake / reptile
    const segments = 5;
    for (let i = 0; i < segments; i++) {
      const segSize = s * (1 - i * 0.12);
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(segSize * 0.3, 6, 6),
        new THREE.MeshStandardMaterial({ color, flatShading: true })
      );
      seg.position.x = -i * s * 0.4;
      seg.castShadow = true;
      group.add(seg);
    }
    // Eyes
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(s * 0.05, 6, 6),
        new THREE.MeshBasicMaterial({ color: 0xffff00 })
      );
      eye.position.set(s * 0.15, s * 0.1, side * s * 0.15);
      group.add(eye);
    }
  } else if (shape === "tiny") {
    // Insect
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.2, 6, 6),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    group.add(body);
    // Wings
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.PlaneGeometry(s * 0.4, s * 0.25),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
      );
      wing.position.set(0, s * 0.1, side * s * 0.2);
      wing.rotation.x = 0.3 * side;
      group.add(wing);
    }
  } else if (shape === "streamlined") {
    // Fish
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.35, 8, 6),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    body.scale.set(1.5, 0.7, 0.7);
    body.castShadow = true;
    group.add(body);
    // Tail
    const tail = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.2, s * 0.4, 4),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    tail.position.x = -s * 0.5;
    tail.rotation.z = Math.PI / 2;
    group.add(tail);
  } else if (shape === "winged") {
    // Bird
    const body = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.25, 6, 6),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    body.castShadow = true;
    group.add(body);
    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(s * 0.15, 6, 6),
      new THREE.MeshStandardMaterial({ color, flatShading: true })
    );
    head.position.set(s * 0.3, s * 0.15, 0);
    group.add(head);
    // Beak
    const beak = new THREE.Mesh(
      new THREE.ConeGeometry(s * 0.05, s * 0.15, 4),
      new THREE.MeshStandardMaterial({ color: 0xff9800, flatShading: true })
    );
    beak.position.set(s * 0.45, s * 0.12, 0);
    beak.rotation.z = -Math.PI / 2;
    group.add(beak);
    // Wings
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(
        new THREE.PlaneGeometry(s * 0.6, s * 0.2),
        new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, flatShading: true })
      );
      wing.position.set(0, 0, side * s * 0.3);
      group.add(wing);
    }
  }

  return group;
}

export function updateAnimals(animals, time, playerPos) {
  animals.forEach(animal => {
    const d = animal.userData;
    const speed = d.species.category === "bird" ? 0.7 : d.species.category === "fish" ? 0.4 : 0.3;

    // Wander
    animal.position.x = d.startX + Math.sin(time * speed + d.phase) * d.wanderRadius;
    animal.position.z = d.startZ + Math.cos(time * speed * 0.7 + d.phase) * d.wanderRadius;

    // Face direction
    const dx = Math.cos(time * speed + d.phase);
    const dz = -Math.sin(time * speed * 0.7 + d.phase);
    animal.rotation.y = Math.atan2(dx, dz);

    // Birds flap
    if (d.species.category === "bird") {
      animal.position.y = d.startY || 4 + Math.sin(time * 2 + d.phase) * 1;
    }
    // Insects flutter
    if (d.species.category === "insect") {
      animal.position.y = 1.5 + Math.sin(time * 3 + d.phase) * 0.5;
    }
  });
}

export function checkAnimalDiscovery(animals, playerPos, radius = 4) {
  const discovered = [];
  animals.forEach(animal => {
    if (animal.userData.discovered) return;
    const dx = animal.position.x - playerPos.x;
    const dz = animal.position.z - playerPos.z;
    if (dx * dx + dz * dz < radius * radius) {
      animal.userData.discovered = true;
      discovered.push(animal.userData.species);
    }
  });
  return discovered;
}