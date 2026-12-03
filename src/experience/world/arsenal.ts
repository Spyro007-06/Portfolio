import * as THREE from 'three';
import type { Vec3 } from '../types';
import {
  beam, flowMaterial, glowPoints, glowSprite, instanced, lightShaft, mergeMeshes, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Arsenal — a geometric energy forge. A field of stepped, collared hex pillars in brushed graphite, crossed by
 * catwalks; gold-tipped spires and masts on the horizon; and an engineered reactor: a core held in a gunmetal
 * containment cradle on struts above a finned, stepped pedestal, fed by conduits of travelling light, circled by
 * rings and a helix of gold shards. Cyan is kept for energy only; everything built is metal.
 *
 * Local space: the core hangs at CORE, right of the Skills copy (which sits on the left).
 */

const look: Look = {
  skyTop: '#04070c',
  skyBottom: '#0a121a',
  glow: '#3d8fb0',
  glowDir: [0.3, 0.12, -1],
  glowStrength: 0.45,
  fog: '#0c1a24',
  fogDensity: 0.019,
  hemiSky: '#6f95ab',
  hemiGround: '#05080b',
  hemiIntensity: 0.55,
  key: '#a8dcf2',
  keyIntensity: 1.3,
  keyDir: [4, 10, 6],
  rim: '#D7B77A',
  rimIntensity: 120,
  rimPos: [-6, 9, -14],
  rimDistance: 50,
  exposure: 1.06,
  envIntensity: 0.55,
  scrim: [8, 14, 20, 0.78, 0],
};

const CORE = new THREE.Vector3(11, 8, -18);

export const createArsenal: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(4096);

  const metal = new THREE.MeshStandardMaterial({ color: '#16222c', roughness: 0.32, metalness: 0.75, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: '#d7b77a', roughness: 0.3, metalness: 0.9, emissive: '#6b4f22', emissiveIntensity: 0.3 });
  const gunmetal = new THREE.MeshStandardMaterial({ color: '#3a4651', roughness: 0.34, metalness: 1 });
  // Pillars take their tone per instance (brushed graphite to blued steel), so the field never reads as one block.
  const pillarMetal = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.38, metalness: 0.85, flatShading: true });
  const box = new THREE.BoxGeometry(1, 1, 1);
  const machinery: Placement[] = [];

  // Dark metal floor with a faint engineering grid.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#0a1118', roughness: 0.35, metalness: 0.7 }),
  );
  floor.position.z = -40;
  group.add(floor);
  const grid = new THREE.GridHelper(160, 40, '#24485a', '#163040');
  (grid.material as THREE.LineBasicMaterial).transparent = true;
  (grid.material as THREE.LineBasicMaterial).opacity = 0.22;
  grid.position.set(0, 0.02, -40);
  group.add(grid);

  // Hex pillar field, taller with distance, leaving a clear corridor for the camera and the core. Some pillars step
  // in to a narrower upper tier; some carry a collar; a few tall ones are tied together by catwalks.
  const hex = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const pillars: Placement[] = [];
  const caps: Placement[] = [];
  const tall: Vec3[] = [];
  const tones = ['#1a2530', '#202d39', '#16202a', '#26333f', '#1d2a2f'];
  const spacing = 3.4;
  const reach = Math.round(scaled(20, quality));
  for (let q = -reach; q <= reach; q += 1) {
    for (let r = -reach; r <= reach; r += 1) {
      const x = spacing * (q + r / 2);
      const z = spacing * r * 0.866 - 30;
      const distance = Math.hypot(x - 2, z + 10);
      const inCorridor = (Math.abs(x - 2) < 9 && z > -10) || Math.hypot(x - CORE.x, z - CORE.z) < 13;
      if (inCorridor || distance > 72 || random() < 0.18) continue;
      const height = 0.5 + Math.pow(random(), 3) * 9 + Math.max(0, distance - 14) * 0.16;
      const width = 0.82 + random() * 0.12;
      const color = tones[Math.floor(random() * tones.length)];
      const turn: Vec3 = [0, Math.PI / 6, 0];
      pillars.push({ position: [x, 0, z], scale: [width, height, width], rotation: turn, color });
      let top = height;
      if (height > 2.5 && random() < 0.35) {
        const upper = 0.6 + random() * height * 0.35;
        pillars.push({ position: [x, height, z], scale: [width * 0.68, upper, width * 0.68], rotation: turn, color });
        top += upper;
      }
      if (height > 3 && random() < 0.3) {
        pillars.push({ position: [x, height * (0.45 + random() * 0.3), z], scale: [width * 1.07, 0.14, width * 1.07], rotation: turn, color: '#3b4854' });
      }
      if (top > 8 && distance < 40) tall.push([x, top, z]);
      if (random() < 0.12) caps.push({ position: [x, top + 0.02, z], scale: [width * 0.5, 0.05, width * 0.5], rotation: turn });
    }
  }
  group.add(instanced(hex, pillarMetal, pillars));
  group.add(instanced(hex, new THREE.MeshStandardMaterial({ color: '#0b2a36', emissive: '#6fcfe8', emissiveIntensity: 0.9 }), caps));
  // Catwalks between neighbouring tall pillars, just under their tops.
  const catwalkLights: Vec3[] = [];
  for (let i = 0; i < tall.length; i += 1) {
    const [x, y, z] = tall[i];
    const other = tall.find(([ox, , oz], j) => j > i && Math.hypot(ox - x, oz - z) > 4 && Math.hypot(ox - x, oz - z) < 9);
    if (!other) continue;
    const height = Math.min(y, other[1]) - 1.2;
    machinery.push(beam([x, height, z], [other[0], height, other[2]], 0.7, 0.12));
    catwalkLights.push([(x + other[0]) / 2, height - 0.15, (z + other[2]) / 2]);
  }

  // Spires on the horizon, each tipped with a gold light.
  const spires: Placement[] = [];
  const tips: [number, number, number][] = [];
  for (let i = 0; i < 11; i += 1) {
    const x = -70 + i * 14 + (random() - 0.5) * 6;
    const z = -78 - random() * 34;
    const height = 34 + random() * 46;
    spires.push({ position: [x, 0, z], scale: [3 + random() * 2, height, 3 + random() * 2], rotation: [0, random() * Math.PI, 0] });
    tips.push([x, height + 1.2, z]);
  }
  group.add(instanced(new THREE.CylinderGeometry(0, 1, 1, 4).translate(0, 0.5, 0), metal, spires));
  // Masts rising from the spire tips, each lit at the top.
  group.add(instanced(new THREE.CylinderGeometry(0.06, 0.12, 1, 6).translate(0, 0.5, 0), gunmetal, tips.map(([x, y, z]) => ({ position: [x, y - 1.6, z] as Vec3, scale: [1, 7, 1] as Vec3 }))));
  group.add(glowPoints(tips.map(([x, y, z]) => [x, y + 5.6, z] as Vec3).concat(catwalkLights), '#e8c27f', 3.2, 0.75));

  // The reactor core.
  const core = new THREE.Group();
  core.position.copy(CORE);
  group.add(core);
  core.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 16), new THREE.MeshBasicMaterial({ color: '#e8fbff' })));
  const lattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.3, 1),
    new THREE.MeshBasicMaterial({ color: '#7fdcff', wireframe: true, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  core.add(lattice);
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.6, 0)),
    new THREE.LineBasicMaterial({ color: '#d7b77a', transparent: true, opacity: 0.85 }),
  );
  core.add(frame);
  const halo = glowSprite('#56c8f2', 17, 0.42);
  core.add(halo);
  const ringMaterial = new THREE.MeshStandardMaterial({ color: '#0d2a36', emissive: '#59c9f0', emissiveIntensity: 0.8 });
  const rings = [3.9, 4.6, 5.3].map((radius, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 8, 160), i === 1 ? gold : ringMaterial);
    core.add(ring);
    return ring;
  });

  // A helix of gold shards orbiting the core.
  const shardCount = scaled(96, quality);
  const shards = instanced(new THREE.OctahedronGeometry(0.3, 0), gold, Array.from({ length: shardCount }, (_, i) => {
    const turn = (i / shardCount) * Math.PI * 6;
    const radius = 6.6 + Math.sin(i * 0.7) * 0.7;
    return {
      position: [Math.cos(turn) * radius, (i / shardCount - 0.5) * 7, Math.sin(turn) * radius] as const,
      rotation: [random() * Math.PI, random() * Math.PI, 0] as const,
      scale: [0.35 + random() * 0.3, 0.7 + random() * 0.9, 0.35 + random() * 0.3] as const,
    };
  }));
  core.add(shards);

  // The containment cradle: six gunmetal arcs standing around the core like the ribs of a gyroscope.
  group.add(instanced(new THREE.TorusGeometry(4.5, 0.1, 6, 56, Math.PI), gunmetal, Array.from({ length: 6 }, (_, i) => ({
    position: [CORE.x, CORE.y, CORE.z] as Vec3,
    rotation: [0, (i / 6) * Math.PI, Math.PI / 2] as Vec3,
  }))));

  // The stepped pedestal: graphite tiers, a gold top, cooling fins round its foot, struts up to the cradle.
  group.add(instanced(hex, gunmetal, [
    { position: [CORE.x, 0, CORE.z], scale: [4.8, 0.3, 4.8], rotation: [0, Math.PI / 6, 0] },
    { position: [CORE.x, 0.3, CORE.z], scale: [3.6, 0.35, 3.6], rotation: [0, Math.PI / 6, 0] },
  ]));
  group.add(instanced(hex, gold, [
    { position: [CORE.x, 0.65, CORE.z], scale: [2.6, 0.3, 2.6], rotation: [0, Math.PI / 6, 0] },
  ]));
  for (let i = 0; i < 24; i += 1) {
    const angle = (i / 24) * Math.PI * 2;
    machinery.push({ position: [CORE.x + Math.cos(angle) * 4.2, 1.05, CORE.z + Math.sin(angle) * 4.2], rotation: [0, -angle, 0], scale: [1.1, 1.5, 0.08] });
  }
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    machinery.push(beam(
      [CORE.x + Math.cos(angle) * 4, 0.6, CORE.z + Math.sin(angle) * 4],
      [CORE.x + Math.cos(angle) * 3.1, CORE.y - 3.3, CORE.z + Math.sin(angle) * 3.1],
      0.26,
    ));
  }
  // Concentric field rings inlaid in the floor around the pedestal.
  group.add(mergeMeshes([7, 9.5, 12.5].map((radius) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.04, 4, 120));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(CORE.x, 0.03, CORE.z);
    return ring;
  }), new THREE.MeshStandardMaterial({ color: '#0d2a36', emissive: '#4fb8dc', emissiveIntensity: 0.55 })));
  const columnLight = shaftMaterial('#7fdcff', 0.6);
  const column = lightShaft(1.1, 1.8, CORE.y - 0.8, columnLight);
  column.position.set(CORE.x, CORE.y - 0.8, CORE.z);
  group.add(column);

  // Conduits: light travelling from the field into the core.
  const cyanFlow = flowMaterial('#5fd4ff', 0.7, 0.32);
  const goldFlow = flowMaterial('#f0c27a', 0.65, 0.22);
  [
    [-14, -30], [22, -26], [-6, -48], [28, -4], [-22, -10], [12, -52],
  ].forEach(([x, z], i) => {
    const start = new THREE.Vector3(x, 0.15, z);
    const curve = new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3(x * 0.7 + CORE.x * 0.3, 0.6, z * 0.7 + CORE.z * 0.3),
      new THREE.Vector3((x + CORE.x) / 2, 3 + i * 0.5, (z + CORE.z) / 2),
      CORE.clone().add(new THREE.Vector3(Math.sign(x - CORE.x) * 1.6, -0.4, 0)),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 96, i % 3 === 0 ? 0.11 : 0.07, 8, false), i % 3 === 0 ? goldFlow : cyanFlow));
  });

  // Floating monolithic slabs at the edge of the core's field.
  const slabs = instanced(new THREE.BoxGeometry(0.5, 7, 3.2), metal, [
    { position: [-9, 2, -5], rotation: [0.1, 0.5, 0.06] },
    { position: [9, 3, -4], rotation: [-0.08, -0.7, 0.1] },
    { position: [-5, 4, -11], rotation: [0.05, 1.1, -0.1] },
    { position: [7, 1, -12], rotation: [0.12, -1.3, 0.04] },
  ]);
  // Catwalks, fins and struts share one instanced draw.
  group.add(instanced(box, gunmetal, machinery));

  const slabRing = new THREE.Group();
  slabRing.position.copy(CORE).setY(5);
  slabRing.add(slabs);
  group.add(slabRing);

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      lattice.rotation.set(seconds * 0.21, seconds * 0.17, 0);
      frame.rotation.set(-seconds * 0.07, seconds * 0.11, 0);
      rings[0].rotation.set(Math.PI / 2 + Math.sin(seconds * 0.3) * 0.3, seconds * 0.4, 0);
      rings[1].rotation.set(Math.PI / 3, -seconds * 0.25, seconds * 0.1);
      rings[2].rotation.set(Math.PI / 1.6, seconds * 0.16, -seconds * 0.05);
      shards.rotation.y = seconds * 0.09 + local * 0.6;
      slabRing.rotation.y = seconds * 0.025;
      slabRing.position.y = 5 + Math.sin(seconds * 0.5) * 0.4;
      halo.scale.setScalar(16 + Math.sin(seconds * 1.7) * 1.2);
      cyanFlow.uniforms.uTime.value = seconds;
      goldFlow.uniforms.uTime.value = seconds;
      columnLight.uniforms.uTime.value = seconds;
    },
  };
};
