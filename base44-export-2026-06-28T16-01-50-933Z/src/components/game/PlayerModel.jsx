import * as THREE from "three";

export function createPlayer(color = 0x1565c0, hatColor = 0x4e342e) {
  const player = new THREE.Group();

  // Body
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.4, 0.8, 4, 8),
    new THREE.MeshStandardMaterial({ color, flatShading: true })
  );
  body.position.y = 0.8;
  body.castShadow = true;
  body.name = "body";
  player.add(body);

  // Head
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xffcc80, flatShading: true })
  );
  head.position.y = 1.6;
  head.castShadow = true;
  player.add(head);

  // Hat
  const hatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.08, 12),
    new THREE.MeshStandardMaterial({ color: hatColor, flatShading: true })
  );
  hatBrim.position.y = 1.85;
  player.add(hatBrim);
  const hatTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.35, 0.4, 12),
    new THREE.MeshStandardMaterial({ color: hatColor, flatShading: true })
  );
  hatTop.position.y = 2.05;
  player.add(hatTop);

  return player;
}

export function createHorse(color = 0x8d6e63) {
  const horse = new THREE.Group();
  // Body
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1.2, 0.9),
    new THREE.MeshStandardMaterial({ color, flatShading: true })
  );
  body.position.y = 1.5;
  body.castShadow = true;
  horse.add(body);
  // Head
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.8, 0.5),
    new THREE.MeshStandardMaterial({ color, flatShading: true })
  );
  head.position.set(1.2, 2.2, 0);
  head.rotation.z = 0.4;
  horse.add(head);
  // Legs
  for (const lx of [-0.6, 0.6]) {
    for (const lz of [-0.3, 0.3]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 1.2, 4),
        new THREE.MeshStandardMaterial({ color, flatShading: true })
      );
      leg.position.set(lx, 0.6, lz);
      horse.add(leg);
    }
  }
  horse.visible = false;
  return horse;
}

export function createBoat() {
  const boat = new THREE.Group();
  // Hull
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(3, 0.6, 1.5),
    new THREE.MeshStandardMaterial({ color: 0x5d4037, flatShading: true })
  );
  hull.position.y = 0.3;
  hull.castShadow = true;
  boat.add(hull);
  // Sail
  const sail = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 2.5),
    new THREE.MeshStandardMaterial({ color: 0xfafafa, side: THREE.DoubleSide, flatShading: true })
  );
  sail.position.set(0, 2, 0);
  boat.add(sail);
  // Mast
  const mast = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 3, 4),
    new THREE.MeshStandardMaterial({ color: 0x3e2723 })
  );
  mast.position.set(0, 1.5, 0);
  boat.add(mast);
  boat.visible = false;
  return boat;
}