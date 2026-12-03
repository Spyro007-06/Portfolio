import * as THREE from 'three';
import type { Vec3 } from '../types';
import {
  cloudSea, getGlowTexture, glowPoints, instanced, lightShaft, mountainRange, rockIsland, scaled, seeded, shaftMaterial,
  type EnvironmentFactory, type Look, type Placement,
} from './kit';

/**
 * Awakening — a monumental citadel crowning a floating island above an ocean of cloud, at first light. An archipelago
 * of lesser islands, ruins and a distant sister citadel recede into the dawn; three ranges of peaks break the cloud on
 * the horizon. Warm sun from the right, cool sky fill from the left, antique gold on every crown.
 *
 * Local space: the cloud ocean lies at y ≈ -4. The citadel stands at CITADEL, right of the hero copy (which is left).
 */

const look: Look = {
  skyTop: '#08121f',
  skyBottom: '#2a3946',
  glow: '#f2b77a',
  glowDir: [0.55, 0.1, -1],
  glowStrength: 0.5,
  fog: '#4b6677',
  fogDensity: 0.0052,
  hemiSky: '#b9d0dc',
  hemiGround: '#1b2731',
  hemiIntensity: 0.85,
  key: '#ffd39c',
  keyIntensity: 3.6,
  keyDir: [12, 9, -6],
  rim: '#7cc3d9',
  rimIntensity: 70,
  rimPos: [0, 16, 8],
  rimDistance: 60,
  exposure: 1.04,
  envIntensity: 0.4,
  scrim: [9, 17, 26, 0.55, 0],
};

const CITADEL = new THREE.Vector3(12, 6, -8);

/** A beam's rotation that points its local +z from `from` to `to`, plus its length. */
const beamHelper = new THREE.Object3D();
function beam(from: Vec3, to: Vec3, thickness: number): Placement {
  const start = new THREE.Vector3(...from);
  const end = new THREE.Vector3(...to);
  beamHelper.position.copy(start).lerp(end, 0.5);
  beamHelper.lookAt(end);
  const { x, y, z } = beamHelper.rotation;
  return { position: beamHelper.position.toArray() as Vec3, rotation: [x, y, z], scale: [thickness, thickness, start.distanceTo(end)] };
}

export const createAwakening: EnvironmentFactory = ({ quality }) => {
  const group = new THREE.Group();
  const random = seeded(1337);

  const paleStone = new THREE.MeshStandardMaterial({ color: '#b2a691', roughness: 0.8 });
  const marble = new THREE.MeshStandardMaterial({ color: '#d9cfbd', roughness: 0.45 });
  const slate = new THREE.MeshStandardMaterial({ color: '#27313d', roughness: 0.55, metalness: 0.25 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d7b06a', roughness: 0.28, metalness: 1, emissive: '#3a270b', emissiveIntensity: 0.4 });
  const lamplight = new THREE.MeshStandardMaterial({ color: '#24180a', emissive: '#ffc070', emissiveIntensity: 1.8 });
  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.93, flatShading: true });
  const islandShape = rockIsland(7, { top: '#8f9283', rock: '#8d8476', deep: '#353a45' });

  // ── Background: three ranges of peaks breaking the cloud, stepping back into the dawn haze.
  [
    { z: -150, height: 30, low: '#1d2a36', high: '#6d7d87', seed: 11 },
    { z: -215, height: 50, low: '#22303c', high: '#8b8f8b', seed: 23 },
    { z: -290, height: 74, low: '#27333f', high: '#a29683', seed: 37 },
  ].forEach((range) => {
    const mesh = mountainRange(range.seed, { width: 640, depth: 70, height: range.height, low: range.low, high: range.high, segments: scaled(180, quality) });
    mesh.position.set(0, -12, range.z);
    group.add(mesh);
  });

  // ── The ocean of cloud: a dense lower deck and a thinner, faster upper layer that drifts across it.
  const lowerDeck = cloudSea({ size: 1100, scale: 0.034, lit: '#f2dcc2', shade: '#344b5e', opacity: 0.97, sun: [0.55, -1], cover: 0.24 });
  lowerDeck.mesh.position.y = -4;
  const upperDeck = cloudSea({ size: 900, scale: 0.06, lit: '#fbe8d2', shade: '#5f7688', opacity: 0.45, sun: [0.55, -1], cover: 0.52 });
  upperDeck.mesh.position.y = -1.2;
  group.add(lowerDeck.mesh, upperDeck.mesh);

  // Soft cloud banks gathered around the islands' roots, so they rise out of the cloud instead of floating over it.
  const bankMaterial = new THREE.SpriteMaterial({ map: getGlowTexture(), color: '#c9d3d9', transparent: true, opacity: 0.42, depthWrite: false });
  ([[12, -3, -8, 34], [-15, 1, -44, 20], [31, -3, -26, 16], [-38, -2, -96, 30], [28, 4, -72, 22]] as const).forEach(([x, y, z, size]) => {
    const bank = new THREE.Sprite(bankMaterial);
    bank.position.set(x, y, z);
    bank.scale.set(size * 1.6, size * 0.55, 1);
    group.add(bank);
  });

  // ── The archipelago: islands at every depth, each carrying a ruin or a far silhouette.
  const archipelago = new THREE.Group();
  group.add(archipelago);
  archipelago.add(instanced(islandShape, rock, [
    { position: [-15, 11, -44], scale: [5, 4.2, 5], rotation: [0, 1.2, 0] },
    { position: [31, 2, -26], scale: [4, 3.6, 4], rotation: [0, 2.1, 0] },
    { position: [28, 17, -72], scale: [6.5, 5, 6.5], rotation: [0, 0.7, 0] },
    { position: [-38, 5, -96], scale: [8, 6.4, 8], rotation: [0, 2.6, 0] },
    { position: [96, 9, -228], scale: [15, 11, 15], rotation: [0, 0.2, 0] },
    { position: [60, 9, -150], scale: [9, 7, 9], rotation: [0, 1.8, 0] },
    { position: [19, 3, 21], scale: [2.3, 2, 2.3], rotation: [0.08, 0.9, -0.05] },
  ]));

  // Towers share one geometry (base at y = 0, unit height); roofs share another (base at y = 0, unit height).
  const towerShape = new THREE.CylinderGeometry(0.82, 0.95, 1, 8).translate(0, 0.5, 0);
  const roofShape = new THREE.ConeGeometry(1.18, 1, 8).translate(0, 0.5, 0);
  const columnShape = new THREE.CylinderGeometry(0.2, 0.24, 1, 10).translate(0, 0.5, 0);
  const ruinTowers: Placement[] = [
    { position: [-15.5, 11, -44], scale: [1.1, 6.5, 1.1] },
    { position: [27, 17, -71], scale: [0.9, 4, 0.9] },
    { position: [93, 9, -228], scale: [1.6, 30, 1.6] },
    { position: [102, 9, -224], scale: [1.3, 21, 1.3] },
    { position: [88, 9, -232], scale: [1.1, 15, 1.1] },
    { position: [59, 9, -150], scale: [1.2, 12, 1.2] },
    { position: [63, 9, -146], scale: [0.9, 7, 0.9] },
  ];
  archipelago.add(instanced(towerShape, paleStone, ruinTowers));
  // The first ruin stands broken, without its roof.
  archipelago.add(instanced(roofShape, slate, ruinTowers.slice(1).map(({ position, scale }) => {
    const [w, h] = scale as Vec3;
    return { position: [position[0], position[1] + h, position[2]] as Vec3, scale: [w * 1.25, w * 3.2, w * 1.25] as Vec3 };
  })));
  // A small temple of six columns on the far right island, and a broken arch on the left one.
  const temple: Placement[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    temple.push({ position: [29.5 + Math.cos(angle) * 2.2, 17, -73 + Math.sin(angle) * 2.2], scale: [1, i === 4 ? 1.6 : 3, 1] });
  }
  archipelago.add(instanced(columnShape, marble, temple));
  const arch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.45, 6, 28, Math.PI * 0.82), paleStone);
  arch.position.set(-38, 5.1, -96);
  arch.rotation.set(0, 0.5, 0.1);
  archipelago.add(arch);

  // A slender bridge from the citadel's island to its nearest neighbour.
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5, 6.6, -14),
    new THREE.Vector3(-3, 10.4, -27),
    new THREE.Vector3(-11, 11.4, -40),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 48, 0.34, 4, false), paleStone));

  // ── The citadel: stepped terraces, a ring colonnade, four towers and a gilded dome over a lantern spire.
  const citadel = new THREE.Group();
  citadel.position.copy(CITADEL);
  group.add(citadel);
  const island = new THREE.Mesh(islandShape, rock);
  island.scale.set(10, 7.5, 10);
  island.rotation.y = 0.4;
  citadel.add(island);

  const tier = new THREE.CylinderGeometry(1, 1.03, 1, 8);
  citadel.add(instanced(tier, paleStone, [
    { position: [0, 0.45, 0], scale: [7.4, 1.1, 7.4] },
    { position: [0, 1.6, 0], scale: [5.4, 1.2, 5.4], rotation: [0, Math.PI / 8, 0] },
    { position: [0, 2.7, 0], scale: [3.4, 1, 3.4] },
  ]));
  // Gold trim on each terrace edge.
  [[1.0, 7.45], [2.2, 5.45], [3.2, 3.45]].forEach(([y, radius]) => {
    const trim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 6, 64), gold);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = y;
    citadel.add(trim);
  });

  // The ring colonnade and its entablature.
  const colonnade: Placement[] = [];
  const colonnadeCount = 18;
  for (let i = 0; i < colonnadeCount; i += 1) {
    const angle = (i / colonnadeCount) * Math.PI * 2;
    colonnade.push({ position: [Math.cos(angle) * 4.65, 2.2, Math.sin(angle) * 4.65], scale: [1, 3.3, 1] });
  }
  citadel.add(instanced(columnShape, marble, colonnade));
  const entablature = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.32, 6, 72), paleStone);
  entablature.rotation.x = Math.PI / 2;
  entablature.scale.z = 0.7;
  entablature.position.y = 5.65;
  citadel.add(entablature);

  // The keep, its cornice, dome, lantern and spire.
  const keep = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.3, 10.4, 8).translate(0, 5.2, 0), marble);
  keep.position.y = 3.2;
  citadel.add(keep);
  const cornice = new THREE.Mesh(new THREE.TorusGeometry(2.12, 0.16, 6, 48), gold);
  cornice.rotation.x = Math.PI / 2;
  cornice.position.y = 13.6;
  citadel.add(cornice);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.15, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), gold);
  dome.scale.y = 1.3;
  dome.position.y = 13.6;
  citadel.add(dome);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.5, 8).translate(0, 0.75, 0), marble);
  lantern.position.y = 16.3;
  citadel.add(lantern);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.36, 3.6, 8).translate(0, 1.8, 0), gold);
  spire.position.y = 17.8;
  citadel.add(spire);

  // Four towers of differing heights on the lowest terrace, tied to the keep by flying beams.
  const towers: Placement[] = [];
  const roofs: Placement[] = [];
  const crowns: Vec3[] = [[0, 21.8, 0]];
  const beams: Placement[] = [];
  const windows: Placement[] = [];
  [7.6, 9.4, 6.6, 8.4].forEach((height, i) => {
    const angle = Math.PI / 4 + (i * Math.PI) / 2 + 0.2;
    const x = Math.cos(angle) * 6.1;
    const z = Math.sin(angle) * 6.1;
    towers.push({ position: [x, 1, z], scale: [1, height, 1] });
    roofs.push({ position: [x, 1 + height, z], scale: [1, 3, 1] });
    crowns.push([x, 1 + height + 3.3, z]);
    beams.push(beam([x * 0.86, height * 0.72, z * 0.86], [Math.cos(angle) * 2.1, height * 0.72 + 2.6, Math.sin(angle) * 2.1], 0.32));
    windows.push({ position: [x * 1.14, 1 + height * 0.7, z * 1.14], rotation: [0, -angle + Math.PI / 2, 0], scale: [0.26, 0.85, 0.08] });
  });
  citadel.add(instanced(towerShape, paleStone, towers));
  citadel.add(instanced(roofShape, slate, roofs));
  citadel.add(instanced(new THREE.BoxGeometry(1, 1, 1), paleStone, beams));
  // Lit windows in three rows around the keep: the citadel is inhabited.
  for (let row = 0; row < 3; row += 1) {
    for (let face = 0; face < 8; face += 1) {
      if ((row + face) % 3 === 0) continue;
      const angle = (face / 8) * Math.PI * 2 + Math.PI / 8;
      const radius = 2.17 - row * 0.09;
      windows.push({ position: [Math.cos(angle) * radius, 6 + row * 2.6, Math.sin(angle) * radius], rotation: [0, -angle + Math.PI / 2, 0], scale: [0.28, 1, 0.08] });
    }
  }
  citadel.add(instanced(new THREE.BoxGeometry(1, 1, 1), lamplight, windows));
  citadel.add(glowPoints(crowns, '#ffd28a', 1.6, 0.8));

  // ── Floating fragments: broken shards of the island drifting around it.
  const fragments = new THREE.Group();
  fragments.position.copy(CITADEL);
  group.add(fragments);
  const shardCount = scaled(16, quality);
  fragments.add(instanced(islandShape, rock, Array.from({ length: shardCount }, () => {
    const angle = random() * Math.PI * 2;
    const radius = 10.5 + random() * 6;
    const size = 0.3 + Math.pow(random(), 2) * 0.8;
    return {
      position: [Math.cos(angle) * radius, -4 + random() * 9, Math.sin(angle) * radius] as Vec3,
      rotation: [(random() - 0.5) * 2.4, random() * Math.PI, (random() - 0.5) * 2.4] as Vec3,
      scale: [size, size * (0.4 + random() * 0.5), size * (0.6 + random() * 0.5)] as Vec3,
    };
  })));

  // ── First light: broad shafts falling from the sun's side through the gaps in the cloud.
  const shaft = shaftMaterial('#ffd9a6', 0.08);
  ([[30, 46, -36, 5, 10], [18, 44, -22, 3, 7], [44, 40, -58, 6, 12], [6, 42, -48, 2.5, 6]] as const).forEach(([x, y, z, top, bottom]) => {
    const mesh = lightShaft(top, bottom, 60, shaft);
    mesh.position.set(x, y, z);
    mesh.rotation.set(-0.22, 0, -0.5);
    group.add(mesh);
  });

  // Motes of dust and pollen catching the sun around the citadel.
  const moteCount = scaled(160, quality);
  const motes = glowPoints(Array.from({ length: moteCount }, () => [
    (random() - 0.5) * 44,
    random() * 20 - 6,
    (random() - 0.5) * 40,
  ] as Vec3), '#ffe0ad', 0.3, 0.55);
  motes.position.copy(CITADEL);
  group.add(motes);

  return {
    group,
    look,
    update(local, time) {
      const seconds = time * 0.001;
      lowerDeck.uniforms.uTime.value = seconds;
      upperDeck.uniforms.uTime.value = seconds * 1.6;
      shaft.uniforms.uTime.value = seconds;
      // The sun climbs a little as the camera approaches: the shafts strengthen and breathe.
      shaft.uniforms.uOpacity.value = 0.07 + local * 0.04 + Math.sin(seconds * 0.21) * 0.012;
      citadel.position.y = CITADEL.y + Math.sin(seconds * 0.32) * 0.16;
      archipelago.position.y = Math.sin(seconds * 0.24 + 1.3) * 0.35;
      fragments.rotation.y = seconds * 0.012;
      fragments.position.y = CITADEL.y + Math.sin(seconds * 0.4) * 0.25;
      motes.rotation.y = -seconds * 0.006;
    },
  };
};
