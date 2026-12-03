import * as THREE from 'three';
import type { Vec3 } from '../types';
import {
  glowPoints, glowSprite, instanced, lightPool, lightShaft, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Chronicles — a monumental library rotunda at dusk. Seven tiers of shelves behind corbelled balconies around a
 * well, a spiral stair, reading desks and torchères on a flagstone floor, warm lamps on every tier, an armillary
 * astrolabe turning at the centre, and cold skylight (with dust in it) falling through an open dome — the opening the
 * camera rises through into Ascension.
 *
 * Local space: the rotunda is centred on (0, y, CENTER_Z) with radius RADIUS; its doorway faces +z.
 */

const look: Look = {
  skyTop: '#0b0d18',
  skyBottom: '#0e0f17',
  glow: '#9fb4e6',
  glowDir: [0, 1, 0],
  glowStrength: 0.6,
  fog: '#1a1824',
  fogDensity: 0.016,
  hemiSky: '#8f88b8',
  hemiGround: '#1a120c',
  hemiIntensity: 0.5,
  key: '#f0c890',
  keyIntensity: 1.9,
  keyDir: [-3, 8, 4],
  rim: '#8796c9',
  rimIntensity: 160,
  rimPos: [0, 46, -6],
  rimDistance: 70,
  exposure: 1.12,
  scrim: [14, 13, 22, 0.62, 0.3],
};

const CENTER_Z = -6;
const RADIUS = 20;
const TIERS = 7;
const TIER_HEIGHT = 5.6;
const TOP = TIERS * TIER_HEIGHT;
const OCULUS_RADIUS = 10;
const BOOK_COLORS = ['#5a1f1b', '#7a2e22', '#3e2a1c', '#2a3a2c', '#1f2a40', '#6b4a24', '#8a6a3a', '#3b1e2e', '#4a3020', '#2e2a3e'];

/** Flagstones: a 4 × 4 tile of slabs with dark joints and per-slab tone, white so it multiplies the material. */
function flagstoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const context = canvas.getContext('2d');
  if (context) {
    const random = seeded(31);
    context.fillStyle = '#5c544c';
    context.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 4; column += 1) {
        const tone = 196 + Math.floor(random() * 59);
        context.fillStyle = `rgb(${tone}, ${tone - 6}, ${tone - 14})`;
        context.fillRect(column * 64 + 2, row * 64 + 2, 60, 60);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  return texture;
}

/** Yaw that turns a box's local x axis along the wall's tangent at angle θ (so its depth faces the centre). */
const tangentYaw = (angle: number) => -angle - Math.PI / 2;
const onCircle = (angle: number, radius: number, y: number): [number, number, number] =>
  [Math.cos(angle) * radius, y, CENTER_Z + Math.sin(angle) * radius];

export const createChronicles: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(2718);

  const wood = new THREE.MeshStandardMaterial({ color: '#3a2618', roughness: 0.72, metalness: 0.05 });
  const darkWood = new THREE.MeshStandardMaterial({ color: '#21150e', roughness: 0.85 });
  const brass = new THREE.MeshStandardMaterial({ color: '#c9a064', roughness: 0.32, metalness: 0.88, emissive: '#4a3214', emissiveIntensity: 0.3 });
  const box = new THREE.BoxGeometry(1, 1, 1);

  const bays = 22;
  const bayAngle = (Math.PI * 2) / bays;
  const bayWidth = 2 * RADIUS * Math.sin(bayAngle / 2);
  const isDoorway = (angle: number, tier: number) => tier < 2 && Math.abs(Math.atan2(Math.sin(angle - Math.PI / 2), Math.cos(angle - Math.PI / 2))) < 0.42;

  // Shelving: uprights between bays, three shelf boards per tier per bay, and books on every shelf.
  const uprights: Placement[] = [];
  const boards: Placement[] = [];
  const books: Placement[] = [];
  const booksPerShelf = scaled(15, quality);
  for (let bay = 0; bay < bays; bay += 1) {
    const edge = bay * bayAngle;
    uprights.push({ position: onCircle(edge, RADIUS - 0.3, TOP / 2), rotation: [0, tangentYaw(edge), 0], scale: [0.55, TOP, 1.6] });
    const angle = edge + bayAngle / 2;
    for (let tier = 0; tier < TIERS; tier += 1) {
      if (isDoorway(angle, tier)) continue;
      for (let row = 0; row < 3; row += 1) {
        const shelfY = tier * TIER_HEIGHT + 0.35 + row * 1.72;
        boards.push({ position: onCircle(angle, RADIUS - 0.55, shelfY), rotation: [0, tangentYaw(angle), 0], scale: [bayWidth * 0.94, 0.12, 1.25] });
        let offset = -bayWidth * 0.44;
        for (let i = 0; i < booksPerShelf && offset < bayWidth * 0.44; i += 1) {
          const width = 0.16 + random() * 0.17;
          const height = 1.05 + random() * 0.45;
          const lean = random() < 0.06 ? (random() - 0.5) * 0.5 : 0;
          const tangent = offset + width / 2;
          const [x, , z] = onCircle(angle, RADIUS - 0.62, 0);
          books.push({
            position: [x - Math.sin(angle) * tangent, shelfY + 0.06 + height / 2, z + Math.cos(angle) * tangent],
            rotation: [0, tangentYaw(angle), lean],
            scale: [width, height, 0.8 + random() * 0.25],
            color: new THREE.Color(BOOK_COLORS[Math.floor(random() * BOOK_COLORS.length)]).multiplyScalar(0.75 + random() * 0.5),
          });
          offset += width + (random() < 0.08 ? 0.3 : 0.015);
        }
      }
    }
  }
  group.add(instanced(box, wood, boards));
  group.add(instanced(box, new THREE.MeshStandardMaterial({ roughness: 0.78 }), books));

  // Wall behind the shelves, and the doorway the camera enters through.
  const wall = new THREE.Mesh(
    // three.js measures cylinder angles from +z, so the gap centred on 0 is the doorway.
    new THREE.CylinderGeometry(RADIUS + 0.4, RADIUS + 0.4, TOP, 64, 1, true, 0.42, Math.PI * 2 - 0.84),
    new THREE.MeshStandardMaterial({ color: '#17110d', roughness: 1, side: THREE.DoubleSide }),
  );
  wall.position.set(0, TOP / 2, CENTER_Z);
  group.add(wall);

  // Balconies on every upper tier: a floor ring, a brass rail and turned balusters.
  const balconyFloors: Placement[] = [];
  const rails: Placement[] = [];
  const balusters: Placement[] = [];
  const balusterCount = scaled(72, quality);
  const fascias: Placement[] = [];
  for (let tier = 1; tier < TIERS; tier += 1) {
    const y = tier * TIER_HEIGHT;
    balconyFloors.push({ position: [0, y - 0.15, CENTER_Z] });
    rails.push({ position: [0, y + 1.1, CENTER_Z] }, { position: [0, y - 0.78, CENTER_Z] });
    fascias.push({ position: [0, y - 0.46, CENTER_Z] });
    // A carved bracket under the balcony at every upright, sharing the uprights' draw call.
    for (let bay = 0; bay < bays; bay += 1) {
      uprights.push({ position: onCircle(bay * bayAngle, RADIUS - 1.9, y - 1.05), rotation: [0, tangentYaw(bay * bayAngle), 0], scale: [0.32, 1, 2.3] });
    }
    for (let i = 0; i < balusterCount; i += 1) {
      const angle = (i / balusterCount) * Math.PI * 2;
      balusters.push({ position: onCircle(angle, RADIUS - 3.15, y + 0.5) });
    }
  }
  group.add(instanced(new THREE.RingGeometry(RADIUS - 3.2, RADIUS, 96, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2b1c12', roughness: 0.8, side: THREE.DoubleSide }), balconyFloors));
  group.add(instanced(new THREE.TorusGeometry(RADIUS - 3.15, 0.07, 6, 160).rotateX(Math.PI / 2), brass, rails));
  group.add(instanced(new THREE.CylinderGeometry(0.06, 0.09, 1.1, 6), darkWood, balusters));
  group.add(instanced(
    new THREE.CylinderGeometry(RADIUS - 3.2, RADIUS - 3.2, 0.62, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: '#2c1c12', roughness: 0.55, metalness: 0.05, side: THREE.BackSide }),
    fascias,
  ));

  // Floor: dark parquet with a brass compass rose.
  const floor = new THREE.Mesh(new THREE.CircleGeometry(RADIUS + 0.5, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#4a3e35', map: flagstoneTexture(), roughness: 0.36, metalness: 0.05 }));
  floor.position.set(0, 0, CENTER_Z);
  group.add(floor);
  group.add(instanced(new THREE.TorusGeometry(1, 0.012, 4, 128).rotateX(Math.PI / 2), brass, [
    { position: [0, 0.02, CENTER_Z], scale: [6, 6, 6] },
    { position: [0, 0.02, CENTER_Z], scale: [9.5, 6, 9.5] },
  ]));
  const brassBars: Placement[] = [0, 1, 2, 3].map((i) => ({
    position: [0, 0.02, CENTER_Z],
    rotation: [0, (i * Math.PI) / 4, 0],
    scale: [i % 2 ? 12 : 19, 0.02, 0.12],
  }));

  // Reading desks around the compass rose, clear of the doorway and the stair, each with a lamp; and torchères
  // standing at the foot of the balconies. Their lights join the lamps' single draw.
  const floorLights: Vec3[] = [];
  [-1.9, -1.2, -0.5, 0.2, 2.75, 3.45].forEach((angle) => {
    const yaw = tangentYaw(angle);
    uprights.push({ position: onCircle(angle, 11.5, 1.45), rotation: [0, yaw, 0], scale: [2.8, 0.12, 1.3] });
    [-1, 1].forEach((side) => {
      const [x, , z] = onCircle(angle, 11.5, 0);
      uprights.push({ position: [x - Math.sin(angle) * side * 1.1, 0.7, z + Math.cos(angle) * side * 1.1], rotation: [0, yaw, 0], scale: [0.4, 1.4, 1.1] });
    });
    floorLights.push(onCircle(angle + 0.06, 11.3, 2.15));
  });
  [0.39, 2.75, 3.53, 4.32, 5.11, 5.89].forEach((angle) => {
    brassBars.push({ position: onCircle(angle, 15, 2.1), scale: [0.12, 4.2, 0.12] });
    floorLights.push(onCircle(angle, 15, 4.35));
  });
  group.add(instanced(box, brass, brassBars));
  group.add(instanced(box, darkWood, uprights));

  // A spiral stair winding up the side of the well.
  const stairCenter = new THREE.Vector3(-9, 0, CENTER_Z - 9);
  const steps = scaled(96, quality);
  group.add(instanced(box, wood, Array.from({ length: steps }, (_, i) => {
    const angle = i * 0.42;
    return {
      position: [stairCenter.x + Math.cos(angle) * 1.6, (i / steps) * TOP, stairCenter.z + Math.sin(angle) * 1.6] as const,
      rotation: [0, -angle, 0] as const,
      scale: [3, 0.16, 0.85] as const,
    };
  })));
  const newel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, TOP, 12), darkWood);
  newel.position.set(stairCenter.x, TOP / 2, stairCenter.z);
  group.add(newel);

  // Lamps hanging at every tier.
  const lamps: [number, number, number][] = [];
  for (let tier = 0; tier < TIERS; tier += 1) {
    for (let bay = tier % 2; bay < bays; bay += 2) {
      const angle = bay * bayAngle + bayAngle / 2;
      if (!isDoorway(angle, tier)) lamps.push(onCircle(angle, RADIUS - 2.7, tier * TIER_HEIGHT + 4.6));
    }
  }
  const lampGlow = glowPoints([...lamps, ...floorLights], '#ffb066', 3.4, 1);
  // Warm pools on the flagstones under every desk lamp and torchère: one instanced draw.
  const warmPool = lightPool('#ffa860', 7, 0.3);
  group.add(instanced(warmPool.geometry, warmPool.material, floorLights.map(([x, , z]) => ({ position: [x, 0.05, z] }))));
  group.add(lampGlow);

  // The dome: a cornice, ribs rising to an open oculus, and the cold skylight falling through it.
  const cornice = new THREE.Mesh(new THREE.TorusGeometry(RADIUS - 0.4, 0.55, 8, 128).rotateX(Math.PI / 2), brass);
  cornice.position.set(0, TOP + 0.3, CENTER_Z);
  group.add(cornice);
  const ribs: Placement[] = [];
  const rib = new THREE.Object3D();
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const start = new THREE.Vector3(...onCircle(angle, RADIUS - 0.4, TOP + 0.4));
    const end = new THREE.Vector3(...onCircle(angle, OCULUS_RADIUS, TOP + 12));
    rib.position.copy(start).lerp(end, 0.5);
    rib.lookAt(end);
    ribs.push({ position: rib.position.toArray(), rotation: [rib.rotation.x, rib.rotation.y, rib.rotation.z], scale: [0.45, 0.7, start.distanceTo(end)] });
  }
  group.add(instanced(box, darkWood, ribs));
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(OCULUS_RADIUS, 0.4, 8, 96).rotateX(Math.PI / 2), brass);
  oculusRing.position.set(0, TOP + 12, CENTER_Z);
  group.add(oculusRing);

  const skylight = shaftMaterial('#a9bde8', 0.42);
  const skylightShaft = lightShaft(OCULUS_RADIUS - 2.5, OCULUS_RADIUS + 1, TOP + 30, skylight);
  skylightShaft.position.set(0, TOP + 30, CENTER_Z);
  group.add(skylightShaft);
  const dustRandom = seeded(99);
  const dust = glowPoints(Array.from({ length: scaled(260, quality) }, () => {
    const angle = dustRandom() * Math.PI * 2;
    const radius = Math.sqrt(dustRandom()) * (OCULUS_RADIUS - 2.5);
    return onCircle(angle, radius, 0.5 + dustRandom() * (TOP + 8));
  }), '#d8e2f6', 0.2, 0.55);
  group.add(dust);
  const pool = lightPool('#9fb4e6', 26, 0.35);
  pool.position.set(0, 0.04, CENTER_Z);
  group.add(pool);

  // The armillary astrolabe, floating in the well beneath the oculus.
  const astrolabe = new THREE.Group();
  astrolabe.position.set(0, 19, CENTER_Z);
  // Kept modest: it turns in the well beside the Journey copy, never behind it.
  astrolabe.scale.setScalar(0.5);
  group.add(astrolabe);
  const orb = new THREE.SphereGeometry(0.26, 16, 8);
  const orbMaterial = new THREE.MeshStandardMaterial({ color: '#e8c48a', roughness: 0.25, metalness: 0.9, emissive: '#6a4410', emissiveIntensity: 0.6 });
  const armillary = [3.4, 4.2, 5].map((radius) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 8, 160), brass);
    astrolabe.add(ring);
    return ring;
  });
  armillary.forEach((ring, i) => {
    const bead = new THREE.Mesh(orb, orbMaterial);
    const angle = i * 2.1;
    bead.position.set(Math.cos(angle) * (3.4 + i * 0.8), Math.sin(angle) * (3.4 + i * 0.8), 0);
    ring.add(bead);
  });
  const ecliptic = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.16, 6, 160), brass);
  ecliptic.rotation.x = Math.PI / 2 - 0.41;
  astrolabe.add(ecliptic);
  astrolabe.add(new THREE.Mesh(new THREE.SphereGeometry(0.75, 32, 16), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })));
  const meridian = new THREE.Mesh(new THREE.TorusGeometry(5.95, 0.1, 8, 192), brass);
  astrolabe.add(meridian);
  const ticks: Placement[] = Array.from({ length: 72 }, (_, i) => {
    const angle = (i / 72) * Math.PI * 2;
    const long = i % 6 === 0 ? 1.8 : 1;
    return { position: [Math.cos(angle) * (5.95 - 0.22 * long), Math.sin(angle) * (5.95 - 0.22 * long), 0], rotation: [0, 0, angle], scale: [0.36 * long, 0.04, 0.06] };
  });
  astrolabe.add(instanced(box, brass, ticks));
  astrolabe.add(glowSprite('#ffb066', 9, 0.5));

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      armillary[0].rotation.set(seconds * 0.11, 0, 0.3);
      armillary[1].rotation.set(0.9, seconds * 0.08, 0);
      armillary[2].rotation.set(Math.PI / 2, 0, seconds * 0.05);
      astrolabe.rotation.y = seconds * 0.04 + local * 0.8;
      skylight.uniforms.uTime.value = seconds;
      (lampGlow.material as THREE.PointsMaterial).opacity = 0.84 + Math.sin(seconds * 2.3) * 0.04 + Math.sin(seconds * 5.1) * 0.03;
    },
  };
};
