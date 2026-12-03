import * as THREE from 'three';
import {
  glowPoints, glowSprite, instanced, lightPool, lightShaft, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Identity — a monumental colonnaded hall. Warm stone, a coffered ceiling, and one shaft of daylight through an
 * oculus onto a dark monolith. The far apse arch is the doorway the camera leaves through.
 *
 * Local space: the hall runs from z = +22 (open end) to z = -62 (apse), x = ±13.5, ceiling at y = 19.
 */

const look: Look = {
  skyTop: '#0c0a08',
  skyBottom: '#100d0a',
  glow: '#f0c88a',
  glowDir: [0.1, 1, -0.1],
  glowStrength: 0.5,
  fog: '#241d17',
  fogDensity: 0.02,
  hemiSky: '#c9b79a',
  hemiGround: '#140f0b',
  hemiIntensity: 0.55,
  key: '#ffd9a0',
  keyIntensity: 2.2,
  keyDir: [0.15, 1, 0.1],
  rim: '#c47a48',
  rimIntensity: 140,
  rimPos: [0, 10, -48],
  rimDistance: 70,
  exposure: 1.08,
  scrim: [18, 14, 10, 0, 0.6],
};

const HALL_LENGTH = 84;
const HALL_CENTER_Z = -20;
// The oculus and monolith sit left of the aisle: this chapter's copy is on the right.
const OCULUS = { x: -3, z: -8, radius: 3.5 };

export const createIdentity: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(1861);

  const stone = new THREE.MeshStandardMaterial({ color: '#b9a98b', roughness: 0.74, metalness: 0.06 });
  const darkStone = new THREE.MeshStandardMaterial({ color: '#4a4139', roughness: 0.9 });
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a064', roughness: 0.35, metalness: 0.85, emissive: '#5a3d18', emissiveIntensity: 0.25 });
  const box = new THREE.BoxGeometry(1, 1, 1);

  // Polished floor with a long oxblood runner and gold inlay bands between the columns.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(27, HALL_LENGTH + 4).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#3b342c', roughness: 0.3, metalness: 0.2 }),
  );
  floor.position.set(0, 0, HALL_CENTER_Z);
  group.add(floor);
  const runner = new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: '#4a1f1a', roughness: 0.55 }));
  runner.scale.set(5, 0.03, HALL_LENGTH - 4);
  runner.position.set(0, 0.015, HALL_CENTER_Z);
  group.add(runner);

  // Colonnades: twelve columns a side, each a base, a faceted shaft, an echinus and an abacus.
  const columnZ = Array.from({ length: 12 }, (_, i) => 12 - i * 6);
  const bases: Placement[] = [];
  const shafts: Placement[] = [];
  const echini: Placement[] = [];
  const abaci: Placement[] = [];
  const inlays: Placement[] = [];
  for (const z of columnZ) {
    for (const x of [-8.5, 8.5]) {
      bases.push({ position: [x, 0.45, z], scale: [2, 0.9, 2] });
      shafts.push({ position: [x, 7.4, z] });
      echini.push({ position: [x, 14.2, z] });
      abaci.push({ position: [x, 14.75, z], scale: [2.2, 0.5, 2.2] });
    }
    inlays.push({ position: [0, 0.02, z - 3], scale: [17, 0.02, 0.16] });
  }
  group.add(instanced(box, stone, bases));
  group.add(instanced(new THREE.CylinderGeometry(0.72, 0.82, 13, 20), new THREE.MeshStandardMaterial({ color: '#c2b294', roughness: 0.68, metalness: 0.05, flatShading: true }), shafts));
  group.add(instanced(new THREE.CylinderGeometry(1.05, 0.72, 0.6, 20), stone, echini));
  group.add(instanced(box, stone, abaci));
  group.add(instanced(box, gold, inlays));

  // Entablature, outer walls, wall niches and banners.
  group.add(instanced(box, stone, [
    { position: [-8.5, 15.85, HALL_CENTER_Z], scale: [2.6, 1.7, HALL_LENGTH] },
    { position: [8.5, 15.85, HALL_CENTER_Z], scale: [2.6, 1.7, HALL_LENGTH] },
  ]));
  group.add(instanced(box, darkStone, [
    { position: [-13.5, 9.5, HALL_CENTER_Z], scale: [1, 19, HALL_LENGTH] },
    { position: [13.5, 9.5, HALL_CENTER_Z], scale: [1, 19, HALL_LENGTH] },
  ]));
  const niches: Placement[] = [];
  const banners: Placement[] = [];
  columnZ.forEach((z, i) => {
    for (const side of [-1, 1]) {
      if (i % 2 === 0) niches.push({ position: [side * 12.95, 4.6, z - 3], scale: [0.2, 7.5, 3.2] });
      else banners.push({ position: [side * 12.9, 10, z - 3], rotation: [0, side * -Math.PI / 2, 0] });
    }
  });
  group.add(instanced(box, new THREE.MeshStandardMaterial({ color: '#1c1713', roughness: 1 }), niches));
  group.add(instanced(
    new THREE.PlaneGeometry(2.4, 9.5),
    new THREE.MeshStandardMaterial({ color: '#6a271e', roughness: 0.92, side: THREE.DoubleSide }),
    banners,
  ));

  // Coffered ceiling with an oculus cut through it.
  const ceilingShape = new THREE.Shape();
  ceilingShape.moveTo(-13.5, HALL_CENTER_Z - HALL_LENGTH / 2);
  ceilingShape.lineTo(13.5, HALL_CENTER_Z - HALL_LENGTH / 2);
  ceilingShape.lineTo(13.5, HALL_CENTER_Z + HALL_LENGTH / 2);
  ceilingShape.lineTo(-13.5, HALL_CENTER_Z + HALL_LENGTH / 2);
  ceilingShape.closePath();
  const oculusHole = new THREE.Path();
  oculusHole.absarc(OCULUS.x, OCULUS.z, OCULUS.radius, 0, Math.PI * 2, false);
  ceilingShape.holes.push(oculusHole);
  const ceiling = new THREE.Mesh(
    new THREE.ShapeGeometry(ceilingShape, 48).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#2b241e', roughness: 0.95, side: THREE.DoubleSide }),
  );
  ceiling.position.y = 19;
  group.add(ceiling);
  const ribs: Placement[] = [];
  for (let z = 21; z >= -61; z -= 3) ribs.push({ position: [0, 18.6, z], scale: [26, 0.8, 0.45] });
  for (let x = -12; x <= 12; x += 3) ribs.push({ position: [x, 18.6, HALL_CENTER_Z], scale: [0.45, 0.8, HALL_LENGTH] });
  group.add(instanced(box, darkStone, ribs));
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(OCULUS.radius, 0.32, 10, 64), gold);
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.set(OCULUS.x, 18.7, OCULUS.z);
  group.add(oculusRing);

  // Daylight through the oculus: the shaft, its pool on the floor and the dust caught in it.
  const daylight = shaftMaterial('#ffdcaa', 0.7);
  const shaft = lightShaft(OCULUS.radius - 0.2, OCULUS.radius + 1.3, 19, daylight);
  shaft.position.set(OCULUS.x, 19, OCULUS.z);
  shaft.rotation.z = 0.05;
  group.add(shaft);
  const pool = lightPool('#ffcf8a', 14, 0.8);
  pool.position.set(OCULUS.x + 0.4, 0.04, OCULUS.z);
  group.add(pool);
  const dustCount = scaled(180, quality);
  const dust = glowPoints(
    Array.from({ length: dustCount }, () => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * OCULUS.radius;
      return [Math.cos(angle) * radius, random() * 18, Math.sin(angle) * radius] as const;
    }),
    '#ffe2b0',
    0.14,
    0.55,
  );
  dust.position.set(OCULUS.x, 0, OCULUS.z);
  group.add(dust);

  // The monolith on its stepped plinth, circled by two slow gold halos.
  group.add(instanced(box, stone, [
    { position: [OCULUS.x, 0.25, OCULUS.z], scale: [5.4, 0.5, 5.4] },
    { position: [OCULUS.x, 0.75, OCULUS.z], scale: [4.2, 0.5, 4.2] },
    { position: [OCULUS.x, 1.25, OCULUS.z], scale: [3, 0.5, 3] },
  ]));
  const monolith = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.2, 7, 4),
    new THREE.MeshStandardMaterial({ color: '#1f1c19', roughness: 0.22, metalness: 0.35 }),
  );
  monolith.rotation.y = Math.PI / 4;
  monolith.position.set(OCULUS.x, 5, OCULUS.z);
  group.add(monolith);
  const halos = new THREE.Group();
  halos.position.set(OCULUS.x, 6, OCULUS.z);
  const haloGeometry = new THREE.TorusGeometry(2.3, 0.035, 8, 120);
  const haloA = new THREE.Mesh(haloGeometry, gold);
  const haloB = new THREE.Mesh(haloGeometry, gold);
  haloB.scale.setScalar(1.3);
  halos.add(haloA, haloB);
  group.add(halos);

  // Braziers down the aisle.
  const brazierSpots = [4, -16, -36].flatMap((z) => [[-4.5, z], [4.5, z]] as const);
  group.add(instanced(new THREE.CylinderGeometry(0.2, 0.32, 1.3, 12), darkStone, brazierSpots.map(([x, z]) => ({ position: [x, 0.65, z] }))));
  group.add(instanced(new THREE.CylinderGeometry(0.62, 0.3, 0.45, 16), gold, brazierSpots.map(([x, z]) => ({ position: [x, 1.5, z] }))));
  const flames = glowPoints(brazierSpots.map(([x, z]) => [x, 1.95, z] as const), '#ff9a4a', 2.6, 0.85);
  group.add(flames);

  // The apse: a wall with one great arched doorway, and a cold glow beyond it where the journey continues.
  const apseShape = new THREE.Shape();
  apseShape.moveTo(-13.5, -1);
  apseShape.lineTo(13.5, -1);
  apseShape.lineTo(13.5, 19);
  apseShape.lineTo(-13.5, 19);
  apseShape.closePath();
  const doorway = new THREE.Path();
  doorway.moveTo(-6.2, 0);
  doorway.lineTo(6.2, 0);
  doorway.lineTo(6.2, 8);
  doorway.absarc(0, 8, 6.2, 0, Math.PI, false);
  doorway.lineTo(-6.2, 0);
  apseShape.holes.push(doorway);
  const apse = new THREE.Mesh(new THREE.ExtrudeGeometry(apseShape, { depth: 1.6, bevelEnabled: false, curveSegments: 32 }), darkStone);
  apse.position.set(0, 0, -62.8);
  group.add(apse);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(6.9, 0.55, 12, 64, Math.PI), gold);
  arch.position.set(0, 8, -61);
  group.add(arch);
  group.add(instanced(box, stone, [
    { position: [-7.4, 4, -61], scale: [1.3, 8, 1.3] },
    { position: [7.4, 4, -61], scale: [1.3, 8, 1.3] },
  ]));
  const beyond = glowSprite('#4f9fc0', 34, 0.35);
  beyond.position.set(0, 7, -92);
  group.add(beyond);

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      daylight.uniforms.uTime.value = seconds;
      haloA.rotation.set(Math.PI / 2.4 + Math.sin(seconds * 0.2) * 0.08, seconds * 0.12, 0);
      haloB.rotation.set(Math.PI / 1.8, -seconds * 0.08, Math.sin(seconds * 0.15) * 0.12);
      dust.rotation.y = seconds * 0.02;
      dust.position.y = (seconds * 0.12) % 1 - 0.5;
      const flicker = 0.78 + Math.sin(seconds * 7.1) * 0.08 + Math.sin(seconds * 12.7) * 0.06;
      (flames.material as THREE.PointsMaterial).opacity = flicker;
      // The shaft brightens a touch as the camera walks into it.
      daylight.uniforms.uOpacity.value = 0.62 + local * 0.16;
    },
  };
};
