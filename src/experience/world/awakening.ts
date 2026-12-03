import * as THREE from 'three';
import { instanced, lightShaft, seeded, shaftMaterial, type EnvironmentFactory, type Look, type Placement } from './kit';

/** Awakening — a floating citadel above a sea of cloud at first light. */

const look: Look = {
  skyTop: '#09111a',
  skyBottom: '#1b2832',
  glow: '#e2b57c',
  glowDir: [-0.55, 0.32, -0.75],
  glowStrength: 0.42,
  fog: '#556b79',
  fogDensity: 0.012,
  hemiSky: '#D7E4E5',
  hemiGround: '#17242B',
  hemiIntensity: 1.35,
  key: '#F1D6A2',
  keyIntensity: 3.1,
  keyDir: [-9, 15, 10],
  rim: '#83AFC1',
  rimIntensity: 42,
  rimPos: [10, 5, -14],
  rimDistance: 52,
  exposure: 1.12,
  scrim: [10, 18, 24, 0.5, 0],
};

function makeMountainGeometry(seed: number, width: number, depth: number) {
  const columns = 96;
  const rows = 34;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row <= rows; row += 1) {
    const z = -depth * (row / rows);
    for (let column = 0; column <= columns; column += 1) {
      const x = width * (column / columns - 0.5);
      const ridge = Math.sin(x * 0.19 + seed) * 1.7
        + Math.sin(x * 0.43 + seed * 2.1) * 0.72
        + Math.cos(x * 0.075 - seed) * 1.2;
      const distanceFalloff = 1 - row / (rows + 4);
      const height = Math.max(-1.8, ridge * distanceFalloff + 0.8);
      positions.push(x, height, z);
    }
  }

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Puff placements for one cloud bank. */
function cloudBank(z: number, y: number, scale: number, seed: number): Placement[] {
  const bankX = seed % 2 ? -3 : 2;
  return Array.from({ length: 13 }, (_, i) => {
    const radius = 1.5 + ((i * 17 + seed * 11) % 9) * 0.34;
    const x = (i - 6) * 2.8 + Math.sin(i * 1.7 + seed) * 1.4;
    return {
      position: [bankX + x * scale, y + Math.cos(i * 0.8) * 0.65 * scale, z + Math.sin(i * 0.6) * 1.2 * scale],
      scale: [radius * 1.55 * scale, radius * 0.48 * scale, radius * 0.78 * scale],
    };
  });
}

export const createAwakening: EnvironmentFactory = () => {
  const group = new THREE.Group();

  const mountainMaterial = new THREE.MeshStandardMaterial({ color: '#314958', roughness: 1, metalness: 0.02, flatShading: true });
  const farMountain = new THREE.Mesh(makeMountainGeometry(2.2, 112, 54), mountainMaterial);
  farMountain.position.set(0, -1.8, -35);
  group.add(farMountain);

  const nearMountain = new THREE.Mesh(
    makeMountainGeometry(5.7, 90, 36),
    new THREE.MeshStandardMaterial({ color: '#1D3441', roughness: 1, flatShading: true }),
  );
  nearMountain.position.set(0, -3.6, -18);
  group.add(nearMountain);

  // The citadel sits right of centre, clear of the hero copy on the left.
  const island = new THREE.Group();
  island.position.set(5.5, 1.15, -2.4);
  group.add(island);

  const rockGeometry = new THREE.SphereGeometry(5.5, 48, 28);
  const rockPositions = rockGeometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rockPositions.count; i += 1) {
    const x = rockPositions.getX(i);
    const y = rockPositions.getY(i);
    const z = rockPositions.getZ(i);
    const noise = Math.sin(x * 1.7 + z * 0.8) * 0.19 + Math.cos(z * 1.3 - y) * 0.14;
    rockPositions.setY(i, y + noise);
  }
  rockGeometry.computeVertexNormals();
  const rock = new THREE.Mesh(rockGeometry, new THREE.MeshStandardMaterial({ color: '#263B40', roughness: 0.96, metalness: 0.08, flatShading: true }));
  rock.scale.set(1.35, 0.52, 0.9);
  rock.position.y = -1.2;
  island.add(rock);

  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(4.5, 4.1, 0.55, 12, 1),
    new THREE.MeshStandardMaterial({ color: '#6E6757', roughness: 0.83, metalness: 0.12 }),
  );
  platform.position.y = 0.05;
  island.add(platform);

  const keep = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: '#B9A98B', roughness: 0.72, metalness: 0.12 });
  const darkStone = new THREE.MeshStandardMaterial({ color: '#5D625C', roughness: 0.88 });
  const core = new THREE.Mesh(new THREE.BoxGeometry(1.65, 3.5, 1.65), stone);
  core.position.y = 1.95;
  keep.add(core);

  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.5, 4), new THREE.MeshStandardMaterial({ color: '#B58A58', roughness: 0.55, metalness: 0.48 }));
  crown.position.y = 4.35;
  crown.rotation.y = Math.PI / 4;
  keep.add(crown);

  const towerPlacements: Placement[] = [];
  const roofPlacements: Placement[] = [];
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x = Math.cos(angle) * 2.7;
    const z = Math.sin(angle) * 2.7;
    towerPlacements.push({ position: [x, 1.8, z] });
    roofPlacements.push({ position: [x, 3.6, z] });
  }
  keep.add(instanced(new THREE.CylinderGeometry(0.34, 0.48, 2.7, 8), stone, towerPlacements));
  keep.add(instanced(new THREE.ConeGeometry(0.55, 1.05, 8), darkStone, roofPlacements));
  island.add(keep);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.045, 8, 120),
    new THREE.MeshStandardMaterial({ color: '#D7B77A', emissive: '#795A2E', emissiveIntensity: 0.34, metalness: 0.8, roughness: 0.3 }),
  );
  ring.rotation.x = Math.PI / 2.35;
  ring.position.y = 1.8;
  island.add(ring);

  // Three cloud banks, one draw call.
  const clouds = instanced(
    new THREE.SphereGeometry(1, 12, 9),
    new THREE.MeshStandardMaterial({ color: '#A8C3D0', roughness: 1, transparent: true, opacity: 0.19, depthWrite: false }),
    [...cloudBank(-8, -1.8, 1.25, 1), ...cloudBank(-14, 0.1, 0.95, 2), ...cloudBank(3, -3.2, 1.1, 3)],
  );
  group.add(clouds);

  // First light falling through the cloud ceiling onto the citadel.
  const beams = shaftMaterial('#f2d3a0', 0.09);
  [
    { position: [4, 19, -14], radiusTop: 0.9, radiusBottom: 2.6, tilt: 0.34 },
    { position: [10, 19, -12], radiusTop: 0.6, radiusBottom: 2, tilt: 0.3 },
    { position: [-6, 18, -24], radiusTop: 0.8, radiusBottom: 2.4, tilt: 0.38 },
  ].forEach(({ position, radiusTop, radiusBottom, tilt }) => {
    const shaft = lightShaft(radiusTop, radiusBottom, 22, beams);
    shaft.position.set(position[0], position[1], position[2]);
    shaft.rotation.z = -tilt;
    group.add(shaft);
  });

  const starCount = 520;
  const starPositions = new Float32Array(starCount * 3);
  const random = seeded(1729);
  for (let i = 0; i < starCount; i += 1) {
    starPositions[i * 3] = (random() - 0.5) * 105;
    starPositions[i * 3 + 1] = random() * 36 - 2;
    starPositions[i * 3 + 2] = -8 - random() * 58;
  }
  const starGeometry = new THREE.BufferGeometry();
  starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
    color: '#D7E2E2',
    size: 0.075,
    transparent: true,
    opacity: 0.78,
    sizeAttenuation: true,
  }));
  group.add(stars);

  return {
    group,
    look,
    update(local, time) {
      island.rotation.y = Math.sin(local * Math.PI) * 0.09;
      island.position.y = 1.15 + Math.sin(time * 0.00035) * 0.12;
      clouds.position.x = Math.sin(time * 0.000045) * 1.4;
      stars.rotation.y = local * 0.02;
      beams.uniforms.uTime.value = time * 0.001;
    },
  };
};
