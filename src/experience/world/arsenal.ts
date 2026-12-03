import * as THREE from 'three';
import {
  flowMaterial, glowPoints, glowSprite, instanced, lightShaft, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Arsenal — a geometric energy forge. A field of obsidian hex pillars on a dark metal floor, gold-tipped spires on
 * the horizon, and a reactor core fed by conduits of travelling light, circled by rings and a helix of gold shards.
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
  exposure: 1.15,
  scrim: [8, 14, 20, 0.78, 0],
};

const CORE = new THREE.Vector3(11, 8, -18);

export const createArsenal: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(4096);

  const metal = new THREE.MeshStandardMaterial({ color: '#16222c', roughness: 0.32, metalness: 0.75, flatShading: true });
  const gold = new THREE.MeshStandardMaterial({ color: '#d7b77a', roughness: 0.3, metalness: 0.9, emissive: '#6b4f22', emissiveIntensity: 0.3 });

  // Dark metal floor with a faint engineering grid.
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#0a1118', roughness: 0.35, metalness: 0.7 }),
  );
  floor.position.z = -40;
  group.add(floor);
  const grid = new THREE.GridHelper(160, 40, '#24485a', '#163040');
  (grid.material as THREE.LineBasicMaterial).transparent = true;
  (grid.material as THREE.LineBasicMaterial).opacity = 0.45;
  grid.position.set(0, 0.02, -40);
  group.add(grid);

  // Hex pillar field, taller with distance, leaving a clear corridor for the camera and the core.
  const hex = new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0);
  const pillars: Placement[] = [];
  const caps: Placement[] = [];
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
      pillars.push({ position: [x, 0, z], scale: [width, height, width], rotation: [0, Math.PI / 6, 0] });
      if (random() < 0.16) caps.push({ position: [x, height + 0.02, z], scale: [width * 0.7, 0.05, width * 0.7], rotation: [0, Math.PI / 6, 0] });
    }
  }
  group.add(instanced(hex, metal, pillars));
  group.add(instanced(hex, new THREE.MeshStandardMaterial({ color: '#0b2a36', emissive: '#4fc8f0', emissiveIntensity: 1.6 }), caps));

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
  group.add(glowPoints(tips, '#e8c27f', 5, 0.8));

  // The reactor core.
  const core = new THREE.Group();
  core.position.copy(CORE);
  group.add(core);
  core.add(new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 16), new THREE.MeshBasicMaterial({ color: '#e8fbff' })));
  const lattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.3, 1),
    new THREE.MeshBasicMaterial({ color: '#7fdcff', wireframe: true, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  core.add(lattice);
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.6, 0)),
    new THREE.LineBasicMaterial({ color: '#d7b77a', transparent: true, opacity: 0.85 }),
  );
  core.add(frame);
  const halo = glowSprite('#56c8f2', 17, 0.6);
  core.add(halo);
  const ringMaterial = new THREE.MeshStandardMaterial({ color: '#0d2a36', emissive: '#59c9f0', emissiveIntensity: 1.3 });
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

  // Its pedestal and the column of light that holds it up.
  group.add(instanced(hex, gold, [
    { position: [CORE.x, 0, CORE.z], scale: [3.4, 0.4, 3.4], rotation: [0, Math.PI / 6, 0] },
    { position: [CORE.x, 0.4, CORE.z], scale: [2.6, 0.4, 2.6], rotation: [0, Math.PI / 6, 0] },
  ]));
  const beam = shaftMaterial('#7fdcff', 0.6);
  const column = lightShaft(1.1, 1.8, CORE.y - 0.8, beam);
  column.position.set(CORE.x, CORE.y - 0.8, CORE.z);
  group.add(column);

  // Conduits: light travelling from the field into the core.
  const cyanFlow = flowMaterial('#5fd4ff', 0.9, 0.32);
  const goldFlow = flowMaterial('#f0c27a', 0.8, 0.22);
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
      beam.uniforms.uTime.value = seconds;
    },
  };
};
