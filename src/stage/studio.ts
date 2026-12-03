// The studio: one persistent WebGL renderer drawing the instrument on a seamless cyclorama, lit like a product
// shot. Loaded lazily (this module carries three.js) and only on screens that get WebGL. React never re-renders
// for it: Stage.tsx writes scroll and pointer values into `input`, and this loop reads them every frame.
import * as THREE from 'three';
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js';
import { createInstrument, PIVOT_Y } from './instrument';

export type Tier = 'high' | 'balanced';

export type StageInput = {
  /** 0 → 1 while the hero scrolls away. */
  hero: number;
  /** 0 → 1 while the contact section arrives and settles. */
  contact: number;
  /** Which composition applies: the contact family once the contact section is on screen. */
  inContact: boolean;
  /** Pointer position, −1 → 1 on each axis (desktop only; stays 0 elsewhere). */
  px: number;
  py: number;
};

type Pose = { az: number; pol: number; radius: number; ty: number; vx: number; vy: number; prism: number; turn: number; caustic: number };

// The object sits to one side of the copy: right of the hero headline, left of the contact column.
// (Stacked layouts never run the studio; they use still renders in the flow.)
const POSES: Record<'heroStart' | 'heroEnd' | 'contactStart' | 'contactEnd', Pose> = {
  heroStart: { az: -0.44, pol: 1.3, radius: 10.2, ty: 1.0, vx: 0.27, vy: -0.03, prism: 0.32, turn: 0.55, caustic: 1 },
  heroEnd: { az: -0.04, pol: 1.13, radius: 7.4, ty: 1.08, vx: 0.18, vy: -0.02, prism: 1.25, turn: 0.95, caustic: 0.5 },
  contactStart: { az: 1.05, pol: 1.38, radius: 13.2, ty: 0.95, vx: -0.27, vy: -0.02, prism: 2.2, turn: -0.1, caustic: 0.3 },
  contactEnd: { az: 0.62, pol: 1.31, radius: 11.2, ty: 1.0, vx: -0.27, vy: 0, prism: 2.75, turn: -0.45, caustic: 0.45 },
};

const KEYS = Object.keys(POSES.heroStart) as (keyof Pose)[];
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function mixPose(out: Pose, a: Pose, b: Pose, t: number) {
  for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

/* ---------- environment ---------- */

/** A studio rendered once into a pre-filtered environment map: four softboxes and a coral bounce card in a black
 *  room. Every reflection on the metal and glass is one of these panels. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const owned: { dispose(): void }[] = [];
  const room = new THREE.Mesh(new THREE.BoxGeometry(30, 18, 30), new THREE.MeshBasicMaterial({ color: '#34353a', side: THREE.BackSide }));
  room.position.y = 7;
  env.add(room);
  owned.push(room.geometry, room.material);
  const panel = (w: number, h: number, color: string, intensity: number, at: [number, number, number], look: [number, number, number] = [0, 1, 0]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(...look);
    env.add(m);
    owned.push(m.geometry, m.material);
  };
  panel(10, 5, '#fff3e6', 9, [-3.5, 7.5, 5]); // key softbox, high front-left
  panel(12, 3.5, '#f4f1ec', 1.6, [1, 2.6, 10]); // broad front fill, behind the camera
  panel(1.4, 9, '#dde5ff', 7, [7, 4, -1.6]); // cool strip, right
  panel(1.2, 8, '#fff0de', 4, [-7, 3.6, -3]); // warm strip, back-left
  panel(9, 2.4, '#ffffff', 3, [0, 7, -9]); // high back light, for the top edges
  panel(3.2, 2.2, '#ff684a', 2, [3.4, 0.9, 6]); // coral bounce card, low front-right
  panel(14, 14, '#ffffff', 0.35, [0, 15.5, 0], [0, 0, 0]); // ceiling
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.03);
  pmrem.dispose();
  owned.forEach((o) => o.dispose());
  return target;
}

/** Seamless backdrop: a floor that curves up into a wall, like photographic paper. */
function cyclorama() {
  const back = -5.6;
  const cove = 3.4;
  const pts: [number, number][] = []; // (z, y), from the top of the wall down to the front of the floor
  pts.push([back, 16], [back, cove]);
  for (let i = 1; i <= 24; i += 1) {
    const a = Math.PI + (i / 24) * (Math.PI / 2);
    pts.push([back + cove + Math.cos(a) * cove, cove + Math.sin(a) * cove]);
  }
  pts.push([14, 0]);
  const lengths = [0];
  for (let i = 1; i < pts.length; i += 1) lengths.push(lengths[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = lengths[lengths.length - 1];
  const rows = 96;
  const g = new THREE.PlaneGeometry(60, 1, 1, rows);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const s = (0.5 - pos.getY(i)) * total;
    let j = 1;
    while (j < lengths.length - 1 && lengths[j] < s) j += 1;
    const t = (s - lengths[j - 1]) / (lengths[j] - lengths[j - 1] || 1);
    const z = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t;
    const y = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t;
    pos.setXYZ(i, pos.getX(i), y, z);
  }
  g.computeVertexNormals();
  return g;
}

/* ---------- light effects ---------- */

const causticShader = {
  uniforms: { uTime: { value: 0 }, uIntensity: { value: 1 }, uSpread: { value: 1 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uIntensity;
    uniform float uSpread;
    varying vec2 vUv;
    // The site's spectrum: coral through warm white to periwinkle — the two accents are its two ends.
    vec3 spectrum(float t) {
      t = clamp(t, 0.0, 1.0) * 4.0;
      vec3 a = vec3(1.0, 0.16, 0.08);
      vec3 b = vec3(1.0, 0.5, 0.2);
      vec3 c = vec3(1.0, 0.9, 0.72);
      vec3 d = vec3(0.45, 0.58, 1.0);
      vec3 e = vec3(0.36, 0.26, 1.0);
      if (t < 1.0) return mix(a, b, t);
      if (t < 2.0) return mix(b, c, t - 1.0);
      if (t < 3.0) return mix(c, d, t - 2.0);
      return mix(d, e, t - 3.0);
    }
    void main() {
      float u = vUv.x;
      float halfWidth = mix(0.1, 0.5, smoothstep(0.0, 1.0, u)) * uSpread;
      float v = (vUv.y - 0.5) / max(halfWidth, 0.001) * 0.5 + 0.5;
      float inside = smoothstep(0.0, 0.16, v) * smoothstep(1.0, 0.84, v);
      float along = smoothstep(0.0, 0.2, u) * (1.0 - smoothstep(0.45, 1.0, u));
      float w = sin(v * 24.0 + sin(u * 5.0 - uTime * 0.5) * 1.7 + uTime * 0.25);
      float filaments = pow(0.5 + 0.5 * w, 8.0) + 0.5 * pow(0.5 + 0.5 * sin(v * 57.0 - u * 8.0 + uTime * 0.6), 14.0);
      vec3 color = spectrum(v) * (0.5 + 1.4 * filaments) * inside * along * uIntensity;
      gl_FragColor = vec4(color, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

const shaftShader = {
  uniforms: { uTime: { value: 0 }, uIntensity: { value: 0.05 }, uColor: { value: new THREE.Color('#c9d3ff') } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      vUv = uv;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vNormal = normalize(normalMatrix * normal);
      vView = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    uniform float uIntensity;
    uniform vec3 uColor;
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vView;
    void main() {
      float edge = pow(abs(dot(vNormal, vView)), 2.5);
      float fall = pow(vUv.y, 1.8);
      float drift = 0.78 + 0.22 * sin(vUv.y * 7.0 - uTime * 0.35 + vUv.x * 6.2832);
      gl_FragColor = vec4(uColor * edge * fall * drift * uIntensity, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

/** Soft contact shadows: the object's depth seen from below the floor, darkened by nearness and blurred twice. */
function contactShadows(renderer: THREE.WebGLRenderer, scene: THREE.Scene, size: number, res: number) {
  const rt = new THREE.WebGLRenderTarget(res, res);
  const rtBlur = new THREE.WebGLRenderTarget(res, res);
  rt.texture.generateMipmaps = rtBlur.texture.generateMipmaps = false;

  const camera = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, 2.4);
  camera.rotation.x = Math.PI / 2;
  camera.layers.set(1);

  const depth = new THREE.MeshDepthMaterial();
  const darkness = { value: 1.25 };
  depth.onBeforeCompile = (shader) => {
    shader.uniforms.darkness = darkness;
    shader.fragmentShader = `uniform float darkness;\n${shader.fragmentShader.replace(
      'gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );',
      'gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * darkness );',
    )}`;
  };
  depth.depthTest = depth.depthWrite = false;

  const hBlur = new THREE.ShaderMaterial(HorizontalBlurShader);
  const vBlur = new THREE.ShaderMaterial(VerticalBlurShader);
  hBlur.depthTest = vBlur.depthTest = false;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hBlur);
  quad.position.z = -0.5;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const planeGeometry = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2);
  const uv = planeGeometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setY(i, 1 - uv.getY(i)); // the camera looks up, so its image is mirrored
  const plane = new THREE.Mesh(planeGeometry, new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, opacity: 0.92, depthWrite: false }));
  plane.position.y = 0.004;
  plane.renderOrder = 1;
  scene.add(plane);

  const clear = new THREE.Color();
  const blur = (amount: number) => {
    quad.material = hBlur;
    hBlur.uniforms.tDiffuse.value = rt.texture;
    hBlur.uniforms.h.value = amount / 256;
    renderer.setRenderTarget(rtBlur);
    renderer.render(quadScene, quadCamera);
    quad.material = vBlur;
    vBlur.uniforms.tDiffuse.value = rtBlur.texture;
    vBlur.uniforms.v.value = amount / 256;
    renderer.setRenderTarget(rt);
    renderer.render(quadScene, quadCamera);
  };

  return {
    update() {
      const background = scene.background;
      const clearAlpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      scene.background = null;
      scene.overrideMaterial = depth;
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      blur(1.6);
      blur(0.6);
      renderer.setRenderTarget(null);
      renderer.setClearColor(clear, clearAlpha);
      scene.background = background;
    },
    dispose() {
      rt.dispose();
      rtBlur.dispose();
      depth.dispose();
      hBlur.dispose();
      vBlur.dispose();
      quad.geometry.dispose();
      planeGeometry.dispose();
      (plane.material as THREE.Material).dispose();
    },
  };
}

/* ---------- the studio ---------- */

export type Studio = {
  setActive(active: boolean): void;
  dispose(): void;
  /** Development only: a still of a composition, for the poster images. */
  capture(kind: 'hero' | 'contact', width: number, height: number): string;
};

/** Yield past a frame between heavy setup steps, so the boot never blocks input as one long task. */
const breathe = () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

export async function createStudio(canvas: HTMLCanvasElement, input: StageInput, tier: Tier): Promise<Studio> {
  const high = tier === 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: high, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.transmissionResolutionScale = high ? 1 : 0.6;
  renderer.setClearColor('#101114', 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101114');
  scene.fog = new THREE.FogExp2('#101114', 0.032);
  const envTarget = studioEnvironment(renderer);
  scene.environment = envTarget.texture;
  scene.environmentIntensity = 0.95;

  // Backdrop.
  await breathe();
  const cycGeometry = cyclorama();
  const cycMaterial = new THREE.MeshStandardMaterial({ color: '#2a2c31', roughness: 0.93, metalness: 0, envMapIntensity: 0.35 });
  scene.add(new THREE.Mesh(cycGeometry, cycMaterial));

  // Lights: warm key, cool rim, and a pool on the backdrop that the glass refracts. Fill comes from the environment.
  const key = new THREE.DirectionalLight('#fff1e0', 2.2);
  key.position.set(-4, 7, 5);
  const rim = new THREE.SpotLight('#cdd6ff', 70, 0, 0.5, 1, 2);
  rim.position.set(4.5, 5.5, -4.2);
  rim.target.position.set(0, 1.2, 0);
  const pool = new THREE.SpotLight('#ffe8d4', 420, 0, 0.42, 1, 2);
  pool.position.set(-0.8, 9, 2.6);
  pool.target.position.set(0.9, 2.2, -5.6);
  scene.add(key, rim, rim.target, pool, pool.target);

  await breathe();
  const instrument = createInstrument({ textureSize: high ? 1024 : 512, segments: high ? 160 : 96 });
  scene.add(instrument.root);

  // Spectrum caustic: the light the prism splits, laid on the floor behind and to its right.
  const causticMaterial = new THREE.ShaderMaterial({
    ...causticShader,
    uniforms: THREE.UniformsUtils.clone(causticShader.uniforms),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const causticGeometry = new THREE.PlaneGeometry(1, 1);
  const caustic = new THREE.Mesh(causticGeometry, causticMaterial);
  const causticAngle = 0.8; // fanned back and to the right, so it stays inside the frame behind the object
  caustic.rotation.set(-Math.PI / 2, 0, causticAngle);
  caustic.scale.set(2.6, 1.5, 1);
  scene.add(caustic);
  const causticDir = new THREE.Vector3(Math.cos(causticAngle), 0, -Math.sin(causticAngle));

  // Haze: one faint shaft along the rim light, the only volumetric element.
  let shaft: THREE.Mesh | null = null;
  if (high) {
    const g = new THREE.CylinderGeometry(0.35, 2.4, 10, 48, 1, true);
    shaft = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({ ...shaftShader, uniforms: THREE.UniformsUtils.clone(shaftShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    const from = new THREE.Vector3(5.2, 8.4, -4.6);
    const to = new THREE.Vector3(0, 0.6, 0.2);
    shaft.position.copy(from).lerp(to, 0.5);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
    scene.add(shaft);
  }

  await breathe();
  const shadows = contactShadows(renderer, scene, 5.4, high ? 512 : 256);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);

  // Resolution: start at the tier's ceiling, step down under sustained load and back up when there is headroom.
  const maxDpr = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25);
  const minDpr = Math.min(maxDpr, 0.75);
  let dpr = maxDpr;
  let width = 1;
  let height = 1;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const target: Pose = { ...POSES.heroStart };
  const current: Pose = { ...target };
  const pointer = { x: 0, y: 0 };
  const look = new THREE.Vector3();

  const resolvePose = (out: Pose, inContact: boolean, hero: number, contact: number) =>
    inContact ? mixPose(out, POSES.contactStart, POSES.contactEnd, easeInOut(contact)) : mixPose(out, POSES.heroStart, POSES.heroEnd, easeInOut(hero));

  const place = (pose: Pose, time: number, w: number, h: number) => {
    const az = pose.az + pointer.x * 0.07;
    const pol = pose.pol + pointer.y * 0.04;
    look.set(0, pose.ty, 0);
    camera.position.set(Math.sin(pol) * Math.sin(az), Math.cos(pol), Math.sin(pol) * Math.cos(az)).multiplyScalar(pose.radius).add(look);
    camera.lookAt(look);
    camera.setViewOffset(w, h, -pose.vx * w, pose.vy * h, w, h);

    const t = time / 1000;
    instrument.pivot.rotation.x = pose.prism + Math.sin(t * 0.33) * 0.05;
    instrument.turntable.rotation.y = pose.turn + Math.sin(t * 0.19) * 0.035;

    // The caustic follows the prism: it slides along the floor and fans wider or narrower as the angle changes.
    const swing = Math.sin(instrument.pivot.rotation.x * 1.6);
    caustic.position.copy(causticDir).multiplyScalar(2.15 + swing * 0.35).setY(0.006);
    caustic.position.x += 0.15;
    causticMaterial.uniforms.uSpread.value = 0.75 + 0.25 * Math.cos(instrument.pivot.rotation.x * 2.1);
    causticMaterial.uniforms.uIntensity.value = pose.caustic * 0.5;
    causticMaterial.uniforms.uTime.value = t;
    if (shaft) (shaft.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
  };

  // Compile every program up front (in parallel where the driver allows), so the first scroll never stalls.
  place(current, performance.now(), width, height);
  await renderer.compileAsync(scene, camera);
  await breathe();

  let frame = 0;
  let active = false;
  let snap = true;
  let last = performance.now();
  let sampleStart = last;
  let samples = 0;
  let sampleTime = 0;
  let calm = 0;

  const render = (time: number) => {
    frame = requestAnimationFrame(render);
    const dt = Math.min(time - last, 100);
    last = time;

    resolvePose(target, input.inContact, input.hero, input.contact);
    // Frame-rate independent easing toward the scroll-driven pose; snap when the stage has just come back on screen.
    const k = snap ? 1 : 1 - Math.exp(-dt / 160);
    snap = false;
    for (const key of KEYS) current[key] += (target[key] - current[key]) * k;
    const kp = 1 - Math.exp(-dt / 450);
    pointer.x += (input.px - pointer.x) * kp;
    pointer.y += (input.py - pointer.y) * kp;

    place(current, time, width, height);
    shadows.update();
    renderer.render(scene, camera);

    if (dt < 100) {
      samples += 1;
      sampleTime += dt;
    }
    if (time - sampleStart > 1000 && samples > 10) {
      const avg = sampleTime / samples;
      if (avg > 21 && dpr > minDpr) {
        dpr = Math.max(minDpr, dpr - 0.15);
        calm = 0;
        resize();
      } else if (avg < 17.5 && dpr < maxDpr) {
        calm += 1;
        if (calm >= 4) {
          dpr = Math.min(maxDpr, dpr + 0.15);
          calm = 0;
          resize();
        }
      } else calm = 0;
      sampleStart = time;
      samples = 0;
      sampleTime = 0;
    }
  };

  const run = () => {
    cancelAnimationFrame(frame);
    if (active && !document.hidden) {
      last = sampleStart = performance.now();
      samples = sampleTime = 0;
      frame = requestAnimationFrame(render);
    }
  };
  const onVisibility = () => run();
  document.addEventListener('visibilitychange', onVisibility);

  // First frame now, so the canvas can fade in over the poster with real content.
  resolvePose(current, input.inContact, input.hero, input.contact);
  place(current, performance.now(), width, height);
  shadows.update();
  renderer.render(scene, camera);

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      if (active) snap = true;
      run();
    },
    capture(kind, w, h) {
      const pose = { ...POSES[kind === 'hero' ? 'heroStart' : 'contactEnd'] };
      if (w === h) {
        pose.vx = 0;
        pose.vy = 0.02;
        pose.radius = kind === 'hero' ? 8.4 : 8.6;
      }
      const ratio = renderer.getPixelRatio();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      place(pose, 0, w, h);
      shadows.update();
      renderer.render(scene, camera);
      const url = canvas.toDataURL('image/webp', 0.86);
      renderer.setPixelRatio(ratio);
      resize();
      return url;
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      shadows.dispose();
      instrument.dispose();
      cycGeometry.dispose();
      cycMaterial.dispose();
      causticGeometry.dispose();
      causticMaterial.dispose();
      if (shaft) {
        shaft.geometry.dispose();
        (shaft.material as THREE.Material).dispose();
      }
      envTarget.dispose();
      renderer.dispose();
    },
  };
}

export { PIVOT_Y };
