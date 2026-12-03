import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ScrollTrigger } from '../lib/motion';
import { SCENE_BY_ID } from './sceneConfig';
import { getSceneProgress, lerp, measureSceneRange, smoothstep } from './progress';
import { getInitialQualityProfile } from './quality';
import './aether.css';

type WorldRefs = {
  island: THREE.Group;
  clouds: THREE.Group;
  stars: THREE.Points;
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

function createCloudBank(parent: THREE.Group, z: number, y: number, scale: number, seed: number) {
  const bank = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: '#A8C3D0',
    roughness: 1,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
  });
  for (let i = 0; i < 13; i += 1) {
    const radius = 1.5 + ((i * 17 + seed * 11) % 9) * 0.34;
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius, 12, 9), material);
    puff.position.set((i - 6) * 2.8 + Math.sin(i * 1.7 + seed) * 1.4, Math.cos(i * 0.8) * 0.65, Math.sin(i * 0.6) * 1.2);
    puff.scale.set(1.55, 0.48, 0.78);
    bank.add(puff);
  }
  bank.position.set(seed % 2 ? -3 : 2, y, z);
  bank.scale.setScalar(scale);
  parent.add(bank);
}

function createAwakeningWorld(scene: THREE.Scene): WorldRefs {
  const world = new THREE.Group();
  scene.add(world);

  const mountainMaterial = new THREE.MeshStandardMaterial({
    color: '#314958',
    roughness: 1,
    metalness: 0.02,
    flatShading: true,
  });
  const farMountain = new THREE.Mesh(makeMountainGeometry(2.2, 112, 54), mountainMaterial);
  farMountain.position.set(0, -1.8, -35);
  world.add(farMountain);

  const nearMountain = new THREE.Mesh(makeMountainGeometry(5.7, 90, 36), new THREE.MeshStandardMaterial({
    color: '#1D3441',
    roughness: 1,
    flatShading: true,
  }));
  nearMountain.position.set(0, -3.6, -18);
  world.add(nearMountain);

  const island = new THREE.Group();
  island.position.set(0, 1.15, -2.4);
  world.add(island);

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
  const rock = new THREE.Mesh(rockGeometry, new THREE.MeshStandardMaterial({
    color: '#263B40',
    roughness: 0.96,
    metalness: 0.08,
    flatShading: true,
  }));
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

  const crown = new THREE.Mesh(new THREE.ConeGeometry(1.28, 1.5, 4), new THREE.MeshStandardMaterial({
    color: '#B58A58',
    roughness: 0.55,
    metalness: 0.48,
  }));
  crown.position.y = 4.35;
  crown.rotation.y = Math.PI / 4;
  keep.add(crown);

  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tower = new THREE.Group();
    tower.position.set(Math.cos(angle) * 2.7, 0.45, Math.sin(angle) * 2.7);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.48, 2.7, 8), stone);
    shaft.position.y = 1.35;
    tower.add(shaft);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.05, 8), darkStone);
    roof.position.y = 3.15;
    tower.add(roof);
    keep.add(tower);
  }
  island.add(keep);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.045, 8, 120),
    new THREE.MeshStandardMaterial({ color: '#D7B77A', emissive: '#795A2E', emissiveIntensity: 0.34, metalness: 0.8, roughness: 0.3 }),
  );
  ring.rotation.x = Math.PI / 2.35;
  ring.position.y = 1.8;
  island.add(ring);

  const clouds = new THREE.Group();
  scene.add(clouds);
  createCloudBank(clouds, -8, -1.8, 1.25, 1);
  createCloudBank(clouds, -14, 0.1, 0.95, 2);
  createCloudBank(clouds, 3, -3.2, 1.1, 3);

  const starCount = 520;
  const starPositions = new Float32Array(starCount * 3);
  let random = 1729;
  const nextRandom = () => {
    random = (random * 16807) % 2147483647;
    return (random - 1) / 2147483646;
  };
  for (let i = 0; i < starCount; i += 1) {
    starPositions[i * 3] = (nextRandom() - 0.5) * 105;
    starPositions[i * 3 + 1] = nextRandom() * 36 - 2;
    starPositions[i * 3 + 2] = -8 - nextRandom() * 58;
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
  scene.add(stars);

  return { island, clouds, stars };
}

export function AetherCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let renderer: THREE.WebGLRenderer;
    try {
      const quality = getInitialQualityProfile({
        isMobile: window.matchMedia('(max-width: 767.98px)').matches,
        prefersReducedMotion: reducedMotion,
        hardwareConcurrency: navigator.hardwareConcurrency,
      });
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: quality.tier === 'high',
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.12;
      renderer.shadowMap.enabled = false;

      const awakening = SCENE_BY_ID.awakening;
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(awakening.palette.background);
      scene.fog = new THREE.FogExp2(awakening.palette.atmosphere, 0.012);

      const camera = new THREE.PerspectiveCamera(awakening.camera.enter.fov, window.innerWidth / window.innerHeight, 0.1, 180);
      camera.position.set(...awakening.camera.enter.position);
      camera.lookAt(...awakening.camera.enter.target);

      scene.add(new THREE.HemisphereLight('#D7E4E5', '#17242B', 1.35));
      const sun = new THREE.DirectionalLight('#F1D6A2', 3.1);
      sun.position.set(-9, 15, 10);
      scene.add(sun);
      const rim = new THREE.PointLight('#83AFC1', 42, 52, 2);
      rim.position.set(10, 5, -14);
      scene.add(rim);

      const world = createAwakeningWorld(scene);
      // Size from the canvas's own box: innerWidth includes the scrollbar and stretched the image horizontally.
      const resize = () => {
        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.maxDpr));
        renderer.setSize(width, height, false);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      // A lost context (GPU reset, driver crash) would leave a blank opaque layer over the original artwork.
      const onContextLost = () => {
        window.cancelAnimationFrame(frame);
        canvas.parentElement?.setAttribute('data-failed', 'true');
      };
      canvas.addEventListener('webglcontextlost', onContextLost);

      let targetProgress = 0;
      let currentProgress = 0;
      const trigger = ScrollTrigger.create({
        trigger: document.documentElement,
        start: 0,
        end: () => ScrollTrigger.maxScroll(window) || 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => { targetProgress = self.progress; },
      });

      // The scene's range comes from where #home really sits (re-measured after every refresh, once pins are
      // placed); the fade-out lasts one viewport height, as the next chapter scrolls in.
      let range = awakening.progress;
      let fadeLength = 0.055;
      const measure = () => {
        const maxScroll = ScrollTrigger.maxScroll(window);
        const viewport = canvas.clientHeight || window.innerHeight;
        range = measureSceneRange(awakening, maxScroll, viewport);
        if (maxScroll > 0) fadeLength = viewport / maxScroll;
      };
      measure();
      ScrollTrigger.addEventListener('refresh', measure);

      let frame = 0;
      let lastTime = performance.now();
      let opacity = -1;
      const render = (time = performance.now()) => {
        frame = window.requestAnimationFrame(render);
        // Same easing at 60, 120 or 144 Hz: 0.055 per 60 Hz frame, scaled by real elapsed time (capped after a stall).
        const frames = Math.min((time - lastTime) / (1000 / 60), 4);
        lastTime = time;
        currentProgress += (targetProgress - currentProgress) * (1 - Math.pow(1 - 0.055, frames));

        const fadeAfterAwakening = smoothstep((currentProgress - range.end) / fadeLength);
        const nextOpacity = 1 - fadeAfterAwakening;
        if (nextOpacity !== opacity) {
          opacity = nextOpacity;
          canvas.style.opacity = String(opacity);
        }
        // Fully faded out: skip the GPU work for the rest of the page.
        if (opacity === 0) return;

        const local = smoothstep(getSceneProgress(currentProgress, { progress: range }));
        const drift = smoothstep(currentProgress);
        const enter = awakening.camera.enter;
        const exit = awakening.camera.exit;

        camera.position.set(
          lerp(enter.position[0], exit.position[0], local),
          lerp(enter.position[1], exit.position[1], local),
          lerp(enter.position[2], exit.position[2], local),
        );
        camera.fov = lerp(enter.fov, exit.fov, local);
        camera.updateProjectionMatrix();
        camera.lookAt(
          lerp(enter.target[0], exit.target[0], local),
          lerp(enter.target[1], exit.target[1], local),
          lerp(enter.target[2], exit.target[2], local),
        );

        world.island.rotation.y = Math.sin(drift * Math.PI) * 0.09;
        world.island.position.y = 1.15 + Math.sin(time * 0.00035) * 0.12;
        world.clouds.position.x = Math.sin(time * 0.000045) * 1.4;
        world.stars.rotation.y = drift * 0.035;
        renderer.render(scene, camera);
      };
      render();

      return () => {
        window.cancelAnimationFrame(frame);
        window.removeEventListener('resize', resize);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        ScrollTrigger.removeEventListener('refresh', measure);
        trigger.kill();
        renderer.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
      };
    } catch (error) {
      canvas.parentElement?.setAttribute('data-failed', 'true');
      if (import.meta.env.DEV) console.warn('AETHER WebGL renderer unavailable; keeping the original scene artwork.', error);
      return;
    }
  }, []);

  return (
    <div className="aether-world" aria-hidden="true">
      <canvas ref={canvasRef} className="aether-world__canvas" />
      <div className="aether-world__grain" />
    </div>
  );
}
