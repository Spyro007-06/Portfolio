import * as THREE from 'three';
import type { Vec3 } from '../types';
import {
  glowPoints, glowSprite, instanced, lightPool, lightShaft, mergeMeshes, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Identity — a monumental colonnaded hall. Fluted columns on moulded bases, pilasters and a gilded frieze on the
 * walls, a coffered ceiling set with gold rosettes, and an inlaid marble floor that catches one shaft of daylight
 * falling through the oculus onto a banded black monolith. Beyond the apse arch, a stair climbs into cold light:
 * the doorway the camera leaves through.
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
  envIntensity: 0.32,
  scrim: [18, 14, 10, 0, 0.6],
};

const HALL_LENGTH = 84;
const HALL_CENTER_Z = -20;
// The oculus and monolith sit left of the aisle: this chapter's copy is on the right.
const OCULUS = { x: -3, z: -8, radius: 3.5 };

/** Inlaid marble: pale slabs, dark lozenges where four slabs meet, thin brass lines, faint veining. One tile. */
function marbleFloorTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');
  if (context) {
    const random = seeded(77);
    context.fillStyle = '#b9ab92';
    context.fillRect(0, 0, size, size);
    // Two slabs per tile, each subtly different.
    ['#c2b59c', '#b3a58b'].forEach((tone, i) => {
      context.fillStyle = tone;
      context.fillRect(i * (size / 2), i * (size / 2), size / 2, size / 2);
    });
    context.globalAlpha = 0.18;
    context.strokeStyle = '#6f6455';
    for (let i = 0; i < 26; i += 1) {
      context.lineWidth = 0.6 + random() * 1.6;
      context.beginPath();
      context.moveTo(random() * size, random() * size);
      context.bezierCurveTo(random() * size, random() * size, random() * size, random() * size, random() * size, random() * size);
      context.stroke();
    }
    context.globalAlpha = 1;
    // A dark marble lozenge at the corner where four tiles meet, edged in brass.
    const lozenge = (cx: number, cy: number, r: number) => {
      context.beginPath();
      context.moveTo(cx, cy - r);
      context.lineTo(cx + r, cy);
      context.lineTo(cx, cy + r);
      context.lineTo(cx - r, cy);
      context.closePath();
    };
    for (const [cx, cy] of [[0, 0], [size, 0], [0, size], [size, size]]) {
      lozenge(cx, cy, size * 0.17);
      context.fillStyle = '#2a2420';
      context.fill();
      context.lineWidth = 4;
      context.strokeStyle = '#b08a4f';
      context.stroke();
    }
    context.strokeStyle = '#a5824c';
    context.lineWidth = 3;
    context.strokeRect(1.5, 1.5, size - 3, size - 3);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

/** A column shaft: twenty flutes and a slight entasis (the swell a third of the way up). */
function flutedShaft(height: number) {
  const geometry = new THREE.CylinderGeometry(0.72, 0.82, height, 80, 12);
  const position = geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const radius = Math.hypot(x, z);
    if (radius < 0.01) continue;
    const angle = Math.atan2(z, x);
    const t = y / height + 0.5;
    const flute = 1 - 0.05 * Math.pow(0.5 + 0.5 * Math.cos(angle * 20), 2);
    const entasis = 1 + 0.025 * Math.sin(Math.PI * Math.min(1, t * 1.4));
    position.setX(i, x * flute * entasis);
    position.setZ(i, z * flute * entasis);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export const createIdentity: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(1861);

  const stone = new THREE.MeshStandardMaterial({ color: '#b9a98b', roughness: 0.74, metalness: 0.06 });
  const darkStone = new THREE.MeshStandardMaterial({ color: '#4a4139', roughness: 0.9 });
  const gold = new THREE.MeshStandardMaterial({ color: '#c9a064', roughness: 0.35, metalness: 0.85, emissive: '#5a3d18', emissiveIntensity: 0.25 });
  const box = new THREE.BoxGeometry(1, 1, 1);

  // Polished inlaid marble with a long oxblood runner and gold inlay bands between the columns.
  const floorTexture = marbleFloorTexture();
  floorTexture.repeat.set(27 / 6.75, (HALL_LENGTH + 4) / 6.75);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(27, HALL_LENGTH + 4).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: floorTexture, color: '#7d7263', roughness: 0.24, metalness: 0.08 }),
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
  const mouldings: Placement[] = [];
  for (const z of columnZ) {
    for (const x of [-8.5, 8.5]) {
      bases.push({ position: [x, 0.45, z], scale: [2, 0.9, 2] });
      shafts.push({ position: [x, 7.4, z] });
      echini.push({ position: [x, 14.2, z] });
      abaci.push({ position: [x, 14.75, z], scale: [2.2, 0.5, 2.2] });
      // Torus and scotia at the foot, a necking ring under the capital.
      mouldings.push({ position: [x, 1.02, z], rotation: [Math.PI / 2, 0, 0], scale: [1.08, 1.08, 1.2] });
      mouldings.push({ position: [x, 1.3, z], rotation: [Math.PI / 2, 0, 0], scale: [0.98, 0.98, 0.8] });
      mouldings.push({ position: [x, 13.75, z], rotation: [Math.PI / 2, 0, 0], scale: [0.86, 0.86, 0.6] });
    }
    inlays.push({ position: [0, 0.02, z - 3], scale: [17, 0.02, 0.16] });
  }
  // Every plain stone block in the hall (bases, abaci, entablature, plinth, door posts) shares one draw call.
  const stoneBlocks: Placement[] = [...bases, ...abaci];
  group.add(instanced(flutedShaft(13), new THREE.MeshStandardMaterial({ color: '#c8b99c', roughness: 0.6, metalness: 0.04 }), shafts));
  group.add(instanced(new THREE.CylinderGeometry(1.05, 0.72, 0.6, 24), stone, echini));
  group.add(instanced(new THREE.TorusGeometry(0.82, 0.13, 8, 32), stone, mouldings));
  group.add(instanced(box, gold, inlays));

  // Entablature, outer walls with pilasters and a gilded frieze, wall niches and banners.
  stoneBlocks.push(
    { position: [-8.5, 15.85, HALL_CENTER_Z], scale: [2.6, 1.7, HALL_LENGTH] },
    { position: [8.5, 15.85, HALL_CENTER_Z], scale: [2.6, 1.7, HALL_LENGTH] },
  );
  columnZ.forEach((z) => {
    for (const side of [-1, 1]) stoneBlocks.push({ position: [side * 12.85, 9.5, z], scale: [0.5, 19, 1.4] });
  });
  const frieze: Placement[] = [-1, 1].map((side) => ({ position: [side * 12.75, 13.4, HALL_CENTER_Z] as Vec3, scale: [0.12, 0.5, HALL_LENGTH] as Vec3 }));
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
  // A gold rosette sunk in each coffer, except where the oculus opens.
  const rosettes: Placement[] = [];
  for (let z = 19.5; z >= -59.5; z -= 3) {
    for (let x = -10.5; x <= 10.5; x += 3) {
      if (Math.hypot(x - OCULUS.x, z - OCULUS.z) < OCULUS.radius + 1.4) continue;
      rosettes.push({ position: [x, 18.92, z] });
    }
  }
  group.add(instanced(new THREE.CylinderGeometry(0.34, 0.22, 0.12, 12), gold, rosettes));
  const oculusRing = new THREE.Mesh(new THREE.TorusGeometry(OCULUS.radius, 0.32, 10, 64));
  oculusRing.rotation.x = Math.PI / 2;
  oculusRing.position.set(OCULUS.x, 18.7, OCULUS.z);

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

  // The monolith on its stepped plinth: polished black marble bound by three gold bands, circled by two slow halos.
  stoneBlocks.push(
    { position: [OCULUS.x, 0.25, OCULUS.z], scale: [5.4, 0.5, 5.4] },
    { position: [OCULUS.x, 0.75, OCULUS.z], scale: [4.2, 0.5, 4.2] },
    { position: [OCULUS.x, 1.25, OCULUS.z], scale: [3, 0.5, 3] },
  );
  const monolith = new THREE.Mesh(
    new THREE.CylinderGeometry(0.85, 1.2, 7, 4),
    new THREE.MeshStandardMaterial({ color: '#15130f', roughness: 0.14, metalness: 0.4 }),
  );
  const bands = [2.3, 5.1, 7.6].map((y) => {
    // The monolith tapers from 1.2 at its foot (y = 1.5) to 0.85 at its head (y = 8.5).
    const radius = 1.2 - ((y - 1.5) / 7) * 0.35 + 0.04;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.12, 4));
    band.rotation.y = Math.PI / 4;
    band.position.set(OCULUS.x, y, OCULUS.z);
    return band;
  });
  group.add(mergeMeshes([oculusRing, ...bands], gold));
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
  stoneBlocks.push(
    { position: [-7.4, 4, -61], scale: [1.3, 8, 1.3] },
    { position: [7.4, 4, -61], scale: [1.3, 8, 1.3] },
  );
  group.add(instanced(box, stone, stoneBlocks));
  group.add(instanced(box, gold, frieze));
  // Beyond the arch, a broad stair climbs away into cold light.
  group.add(instanced(box, darkStone, Array.from({ length: 14 }, (_, i) => ({
    position: [0, 0.35 + i * 0.7, -66 - i * 1.6] as Vec3,
    scale: [11, 0.7, 1.6] as Vec3,
  }))));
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
