// The studio: one persistent WebGL renderer for the whole page. It holds two sets that are never on screen together:
// the room around the instrument (hero, and again at night behind Contact) and the gallery wall behind Selected
// Work. Each frame draws only the set the reader is in. Loaded lazily (this module carries three.js) and only on
// screens that get WebGL. React never re-renders for it: Stage.tsx writes scroll and pointer values into `input`,
// and this loop reads them every frame.
import * as THREE from 'three';
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js';
import { createInstrument, mottle } from './instrument';
import {
  CHAPTER, EXHIBIT_LIGHT, FINALE_END, GALLERY, GALLERY_POSE, HERO_START, POSE_KEYS, exhibitLight, galleryY, resolvePose, wallSpan,
  type Chapter, type Exhibit, type Pose,
} from './choreography';

export type Tier = 'high' | 'balanced';

export type StageInput = {
  chapter: Chapter;
  /** 0 → 1 while the hero scrolls away. */
  hero: number;
  /** Viewport heights since Selected Work's top reached the top of the screen. */
  work: number;
  /** 0 → 1 while the contact section arrives and settles. */
  contact: number;
  /** Pointer position, −1 → 1 on each axis (desktop only; stays 0 elsewhere). */
  px: number;
  py: number;
  /** The project plates, measured from the page on every ScrollTrigger refresh. */
  exhibits: Exhibit[];
};

/** Layers: 0 the main view, 1 contact-shadow casters, 2 what the polished floor reflects. */
const SHADOW_LAYER = 1;
const MIRROR_LAYER = 2;
const BACK_WALL = -6;
const SLOT_X = 3.2;
const POOLS = 6;

/* ---------- environment ---------- */

/** The room as the metal sees it, rendered once into a pre-filtered environment map: graphite walls, a darker floor,
 *  the light slot exactly where it stands in the visible room, and the studio's softboxes off camera. Every
 *  reflection on the titanium and glass is one of these surfaces, so what the object shows is what surrounds it. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const owned: { dispose(): void }[] = [];
  const eye = 1.15; // the map is seen from the instrument's height, so the room is lowered by that much
  const add = (geometry: THREE.BufferGeometry, color: string, intensity: number, at: [number, number, number], look?: [number, number, number]) => {
    const m = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
    m.position.set(at[0], at[1] - eye, at[2]);
    if (look) m.lookAt(look[0], look[1] - eye, look[2]);
    env.add(m);
    owned.push(geometry, m.material);
  };
  add(new THREE.BoxGeometry(30, 18, 30), '#2c2d32', 1, [0, 8.5, 0]);
  add(new THREE.PlaneGeometry(30, 30), '#101114', 1, [0, 0.02, 0], [0, 10, 0]); // polished floor
  add(new THREE.PlaneGeometry(30, 18), '#1c1d21', 1, [0, 9, BACK_WALL], [0, 9, 10]); // back wall
  add(new THREE.PlaneGeometry(0.4, 2.4), '#ffe3c8', 7, [SLOT_X, 1.2, BACK_WALL + 0.05], [SLOT_X, 1.2, 10]); // light slot (its lit lower part)
  add(new THREE.PlaneGeometry(10, 5), '#fff3e6', 9, [-3.5, 7.5, 5], [0, 1, 0]); // key softbox, high front-left
  add(new THREE.PlaneGeometry(18, 3.5), '#f4f1ec', 2, [-2, 2.6, 10], [0, 1, 0]); // broad front fill round the camera's side: the soft fill
  add(new THREE.PlaneGeometry(1.4, 9), '#dde5ff', 6, [7, 4, -1.6], [0, 1, 0]); // cool strip, right
  add(new THREE.PlaneGeometry(9, 2.4), '#ffffff', 2.6, [0, 7, -5], [0, 1, 0]); // high back light, for the top edges
  add(new THREE.PlaneGeometry(3.2, 2.2), '#ff684a', 1.8, [3.4, 0.9, 6], [0, 1, 0]); // coral bounce card, low front-right
  add(new THREE.PlaneGeometry(14, 14), '#ffffff', 0.3, [0, 16, 0], [0, 0, 0]); // ceiling
  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.03);
  pmrem.dispose();
  owned.forEach((o) => o.dispose());
  return target;
}

/* ---------- passes ---------- */

/** Two-pass separable blur, shared by the contact shadow and the floor reflection. */
function makeBlur(renderer: THREE.WebGLRenderer) {
  const hBlur = new THREE.ShaderMaterial(HorizontalBlurShader);
  const vBlur = new THREE.ShaderMaterial(VerticalBlurShader);
  hBlur.depthTest = vBlur.depthTest = false;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hBlur);
  quad.position.z = -0.5;
  const scene = new THREE.Scene();
  scene.add(quad);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  return {
    /** Blur `target` in place by `texels` (through `temp`). */
    run(target: THREE.WebGLRenderTarget, temp: THREE.WebGLRenderTarget, texels: number) {
      quad.material = hBlur;
      hBlur.uniforms.tDiffuse.value = target.texture;
      hBlur.uniforms.h.value = texels / target.width;
      renderer.setRenderTarget(temp);
      renderer.render(scene, camera);
      quad.material = vBlur;
      vBlur.uniforms.tDiffuse.value = temp.texture;
      vBlur.uniforms.v.value = texels / target.height;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    },
    dispose() {
      hBlur.dispose();
      vBlur.dispose();
      quad.geometry.dispose();
    },
  };
}
type Blur = ReturnType<typeof makeBlur>;

/** Soft contact shadows: the object's depth seen from below the floor, darkened by nearness and blurred twice. */
function contactShadows(renderer: THREE.WebGLRenderer, scene: THREE.Scene, blur: Blur, size: number, res: number) {
  const rt = new THREE.WebGLRenderTarget(res, res);
  const rtBlur = new THREE.WebGLRenderTarget(res, res);

  const camera = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, 2.4);
  camera.rotation.x = Math.PI / 2;
  camera.layers.set(SHADOW_LAYER);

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

  const planeGeometry = new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2);
  const uv = planeGeometry.attributes.uv;
  for (let i = 0; i < uv.count; i += 1) uv.setY(i, 1 - uv.getY(i)); // the camera looks up, so its image is mirrored
  const plane = new THREE.Mesh(planeGeometry, new THREE.MeshBasicMaterial({ map: rt.texture, transparent: true, opacity: 0.92, depthWrite: false }));
  plane.position.y = 0.004;
  plane.renderOrder = 1;
  scene.add(plane);

  const clear = new THREE.Color();
  return {
    plane,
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
      blur.run(rt, rtBlur, (1.6 * res) / 256);
      blur.run(rt, rtBlur, (0.6 * res) / 256);
      renderer.setRenderTarget(null);
      renderer.setClearColor(clear, clearAlpha);
      scene.background = background;
    },
    dispose() {
      rt.dispose();
      rtBlur.dispose();
      depth.dispose();
      planeGeometry.dispose();
      plane.material.dispose();
    },
  };
}

/** Polished floor: the scene seen from a camera mirrored through the floor, blurred, and projected back onto the
 *  floor in its own shader, where it is weighted by Fresnel and the floor's own roughness. Only layer 2 is mirrored
 *  (the instrument's metal and ceramic, and the light slot); the glass is left out to save a second transmission pass. */
function floorReflection(renderer: THREE.WebGLRenderer, scene: THREE.Scene, blur: Blur, material: THREE.MeshStandardMaterial, scale: number) {
  const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const temp = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  const mirror = new THREE.PerspectiveCamera();
  const matrix = new THREE.Matrix4();
  const bias = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const uniforms = { tReflect: { value: rt.texture }, uMirror: { value: matrix }, uReflect: { value: 0 } };

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `uniform mat4 uMirror;\nvarying vec4 vMirror;\n${shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vMirror = uMirror * modelMatrix * vec4( transformed, 1.0 );',
    )}`;
    shader.fragmentShader = `uniform sampler2D tReflect;\nuniform float uReflect;\nvarying vec4 vMirror;\n${shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float facing = clamp( dot( normal, normalize( vViewPosition ) ), 0.0, 1.0 );
      float fresnel = 0.16 + 0.84 * pow( 1.0 - facing, 4.0 );
      outgoingLight += texture2DProj( tReflect, vMirror ).rgb * uReflect * fresnel * clamp( 1.25 - roughnessFactor, 0.0, 1.0 );
      #include <opaque_fragment>`,
    )}`;
  };
  material.customProgramCacheKey = () => 'floor-mirror';

  const clear = new THREE.Color();
  return {
    uniforms,
    /** Programs drawn into a render target differ from the screen's (no tone mapping, linear output), and so would all
     *  compile, blocking, in the first mirror pass: compile them ahead, in parallel. The transmission pass shares them. */
    compile() {
      mirror.layers.set(MIRROR_LAYER);
      renderer.setRenderTarget(rt);
      const ready = renderer.compileAsync(scene, mirror); // the variants are chosen synchronously, inside this call
      renderer.setRenderTarget(null);
      return ready;
    },
    resize(width: number, height: number) {
      rt.setSize(Math.max(1, Math.round(width * scale)), Math.max(1, Math.round(height * scale)));
      temp.setSize(rt.width, rt.height);
    },
    update(camera: THREE.PerspectiveCamera, look: THREE.Vector3) {
      mirror.copy(camera);
      mirror.layers.set(MIRROR_LAYER);
      mirror.position.set(camera.position.x, -camera.position.y, camera.position.z);
      // Mirrored up vector: the image comes out with screen-x reversed, so the view offset is reversed too.
      mirror.up.set(0, -1, 0);
      mirror.lookAt(look.x, -look.y, look.z);
      if (mirror.view) mirror.view.offsetX = -mirror.view.offsetX;
      mirror.updateProjectionMatrix();
      mirror.updateMatrixWorld();
      matrix.copy(bias).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);

      const background = scene.background;
      const clearAlpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      scene.background = null;
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(scene, mirror);
      blur.run(rt, temp, 2.2);
      blur.run(rt, temp, 0.9);
      renderer.setRenderTarget(null);
      renderer.setClearColor(clear, clearAlpha);
      scene.background = background;
    },
    dispose() {
      rt.dispose();
      temp.dispose();
    },
  };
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

/* ---------- sets ---------- */

/** The room around the instrument: a polished concrete floor, a graphite back wall with a band of vertical fins behind
 *  and right of the object (the copy side of the wall stays plain), and a light slot the prism stands in front of, so
 *  the glass always has a bright line to bend. The slot is lit from a floor recess and fades out by head height, so
 *  nothing bright runs up behind the navigation. */
function buildRoom(scene: THREE.Scene, textureSize: number) {
  const group = new THREE.Group();
  scene.add(group);
  const owned: { dispose(): void }[] = [];

  const floorRough = mottle(textureSize / 2, 41, 140, 34);
  floorRough.repeat.set(26, 13);
  const floorMaterial = new THREE.MeshStandardMaterial({ color: '#141518', roughness: 0.62, roughnessMap: floorRough, envMapIntensity: 0.4 });
  const floorGeometry = new THREE.PlaneGeometry(80, 40).rotateX(-Math.PI / 2).translate(0, 0, 14);
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.receiveShadow = true;

  const wallMaterial = new THREE.MeshStandardMaterial({ color: '#1d1e23', roughness: 0.94 });
  const wallGeometry = new THREE.PlaneGeometry(80, 30);
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.position.set(0, 15, BACK_WALL);
  wall.receiveShadow = true;

  const finGeometry = new THREE.BoxGeometry(0.08, 30, 0.22);
  const finMaterial = new THREE.MeshStandardMaterial({ color: '#1b1c20', roughness: 0.85 });
  const finXs = Array.from({ length: 10 }, (_, i) => 1.6 + i * 1.5).filter((x) => Math.abs(x - SLOT_X) > 0.5);
  const fins = new THREE.InstancedMesh(finGeometry, finMaterial, finXs.length);
  const m4 = new THREE.Matrix4();
  finXs.forEach((x, i) => fins.setMatrixAt(i, m4.makeTranslation(x, 15, BACK_WALL + 0.11)));
  fins.receiveShadow = true;

  const slotColor = new THREE.Color('#ffe3c8');
  const slotMaterial = new THREE.MeshBasicMaterial({ color: slotColor.clone(), vertexColors: true });
  const slotGeometry = new THREE.PlaneGeometry(0.075, 30, 1, 60);
  {
    const p = slotGeometry.attributes.position;
    const fade = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 1) fade.fill(1 - THREE.MathUtils.smoothstep(p.getY(i) + 15, 0.8, 2.3), i * 3, i * 3 + 3);
    slotGeometry.setAttribute('color', new THREE.BufferAttribute(fade, 3));
  }
  const slot = new THREE.Mesh(slotGeometry, slotMaterial);
  slot.position.set(SLOT_X, 15, BACK_WALL + 0.02);
  slot.layers.enable(MIRROR_LAYER);

  group.add(floor, wall, fins, slot);
  owned.push(floorRough, floorMaterial, floorGeometry, wallMaterial, wallGeometry, finGeometry, finMaterial, slotMaterial, slotGeometry, fins);
  return {
    group,
    floorMaterial,
    setSlot: (v: number) => slotMaterial.color.copy(slotColor).multiplyScalar(v * 1.05),
    dispose: () => owned.forEach((o) => o.dispose()),
  };
}

/** The gallery: a dark panelled wall with shallow fins, washed by one light per project. Each wash is drawn in the
 *  wall's shader as a scallop (the arched pool a downlight throws on a wall) placed where that project's plate will
 *  be when the reader reaches it, and tinted to the plate; it is multiplied by the wall's albedo, so joints and
 *  panels read through it. */
function buildGallery(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.x = GALLERY.x;
  scene.add(group);

  const pool = Array.from({ length: POOLS }, () => new THREE.Vector4(0, 0, 1, 1));
  const poolColor = Array.from({ length: POOLS }, () => new THREE.Color(0, 0, 0));
  const wallMaterial = new THREE.MeshStandardMaterial({ color: '#26272c', roughness: 0.95 });
  wallMaterial.onBeforeCompile = (shader) => {
    shader.uniforms.uPool = { value: pool };
    shader.uniforms.uPoolColor = { value: poolColor };
    shader.vertexShader = `varying vec2 vWall;\n${shader.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n  vWall = ( modelMatrix * vec4( transformed, 1.0 ) ).xy;',
    )}`;
    shader.fragmentShader = `uniform vec4 uPool[${POOLS}];\nuniform vec3 uPoolColor[${POOLS}];\nvarying vec2 vWall;\n${shader.fragmentShader
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        // Panel joints every 2.4 units: the only horizontal lines on the wall, so its travel is visible.
        float joint = abs( fract( vWall.y / 2.4 ) - 0.5 ) * 2.4;
        diffuseColor.rgb *= 0.55 + 0.45 * smoothstep( 1.17, 1.19, joint );`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        vec3 wash = vec3( 0.0 );
        for ( int i = 0; i < ${POOLS}; i ++ ) {
          vec2 q = ( vWall - uPool[ i ].xy ) / uPool[ i ].zw;
          float top = 1.22 - 0.32 * q.x * q.x;
          float body = smoothstep( top + 0.2, top - 0.3, q.y ) * exp( -0.42 * max( top - q.y, 0.0 ) );
          float side = exp( -pow( abs( q.x ) / 1.12, 4.0 ) ); // tight sides: the copy beside each plate stays on dark wall
          wash += uPoolColor[ i ] * body * side;
        }
        totalEmissiveRadiance += diffuseColor.rgb * wash;`,
      )}`;
  };
  wallMaterial.customProgramCacheKey = () => 'gallery-wall';
  const wallGeometry = new THREE.PlaneGeometry(60, 60);
  const wall = new THREE.Mesh(wallGeometry, wallMaterial);
  wall.position.y = -12;

  const finGeometry = new THREE.BoxGeometry(0.05, 60, 0.24);
  const finMaterial = new THREE.MeshStandardMaterial({ color: '#1e1f24', roughness: 0.6 });
  const fins = new THREE.InstancedMesh(finGeometry, finMaterial, 21);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 21; i += 1) fins.setMatrixAt(i, m4.makeTranslation(-17.5 + i * 1.75, -12, 0.2));

  group.add(wall, fins);
  return {
    group,
    pool,
    poolColor,
    dispose() {
      wallMaterial.dispose();
      wallGeometry.dispose();
      finMaterial.dispose();
      finGeometry.dispose();
      fins.dispose();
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

const NEUTRAL = new THREE.Color('#f3f1ff');
const TUNGSTEN = new THREE.Color('#ffd9b0');
const DAYLIGHT = new THREE.Color('#cdd6ff'); // the finale's cool rim
const AMBER = new THREE.Color('#ff8a52');

/**
 * `period` is the display's measured frame period in ms. Load is judged against it, never more strictly than 60 Hz, so a
 * screen capped at 30 Hz (battery saver) is not mistaken for an overloaded GPU and sent to the lowest resolution.
 */
export async function createStudio(canvas: HTMLCanvasElement, input: StageInput, tier: Tier, period = 1000 / 60): Promise<Studio> {
  const high = tier === 'high';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: high, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.transmissionResolutionScale = high ? 1 : 0.6;
  renderer.setClearColor('#101114', 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // updated once per frame, only while the instrument is on screen

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#101114');
  const fog = new THREE.FogExp2('#101114', 0.032);
  scene.fog = fog;
  const envTarget = studioEnvironment(renderer);
  scene.environment = envTarget.texture;

  await breathe();
  const textureSize = high ? 1024 : 512;
  const room = buildRoom(scene, textureSize);
  const gallery = buildGallery(scene);

  // Lights. Key: the sun of the room, the only shadow caster. Rim: from behind right, amber in the hero and cool at
  // night. Fill: the front softbox in the environment. Wash: a pool on the back wall behind the object. Spot:
  // overhead for the finale, and the moving gallery light behind Selected Work.
  const key = new THREE.DirectionalLight('#fff1e0', 2.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(high ? 2048 : 1024);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 2, far: 26 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  const rim = new THREE.SpotLight('#cdd6ff', 70, 0, 0.5, 1, 2);
  rim.position.set(4.5, 5.5, -4.2);
  rim.target.position.set(0, 1.2, 0);
  const wash = new THREE.SpotLight('#ffe8d4', 300, 0, 0.42, 1, 2);
  wash.position.set(-0.8, 9, 2.6);
  wash.target.position.set(0.9, 2.2, BACK_WALL);
  const spot = new THREE.SpotLight('#fff2e2', 0, 0, 0.3, 0.65, 2);
  for (const light of [key, rim, wash, spot]) light.layers.enable(MIRROR_LAYER); // the mirror pass is lit too
  scene.add(key, key.target, rim, rim.target, wash, wash.target, spot, spot.target);

  await breathe();
  const instrument = createInstrument({ textureSize, segments: high ? 160 : 96 });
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

  // Haze: one faint shaft, the only volumetric element — along the rim light in the hero, straight down the overhead
  // spot in the finale.
  let shaft: THREE.Mesh<THREE.CylinderGeometry, THREE.ShaderMaterial> | null = null;
  if (high) {
    shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 2.4, 10, 48, 1, true),
      new THREE.ShaderMaterial({ ...shaftShader, uniforms: THREE.UniformsUtils.clone(shaftShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    scene.add(shaft);
  }
  const aimShaft = (from: THREE.Vector3, to: THREE.Vector3) => {
    if (!shaft) return;
    shaft.position.copy(from).lerp(to, 0.5);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
  };

  await breathe();
  const blur = makeBlur(renderer);
  const shadows = contactShadows(renderer, scene, blur, 5.4, high ? 512 : 256);
  const reflection = floorReflection(renderer, scene, blur, room.floorMaterial, high ? 0.5 : 0.35);

  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);

  // Resolution: start at the tier's ceiling, step down under sustained load and back up when there is headroom.
  const maxDpr = Math.min(window.devicePixelRatio || 1, high ? 1.75 : 1.25);
  const minDpr = Math.min(maxDpr, 0.75);
  const budget = Math.max(period, 1000 / 60);
  let dpr = maxDpr;
  let width = 1;
  let height = 1;
  const resize = () => {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    camera.aspect = width / height;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    reflection.resize(width * dpr, height * dpr);
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  // One set on screen at a time. Switching happens while an opaque section covers the canvas.
  let shown: Chapter | -1 = -1;
  const show = (chapter: Chapter) => {
    shown = chapter;
    const inGallery = chapter === CHAPTER.gallery;
    room.group.visible = instrument.root.visible = caustic.visible = shadows.plane.visible = !inGallery;
    gallery.group.visible = inGallery;
    if (shaft) {
      shaft.visible = !inGallery;
      if (chapter === CHAPTER.finale) aimShaft(new THREE.Vector3(0, 9.6, 0.3), new THREE.Vector3(0, -0.2, 0));
      else aimShaft(new THREE.Vector3(5.2, 8.4, -4.6), new THREE.Vector3(0, 0.6, 0.2));
    }
    // The hero's rim is an amber light 45° up behind the object, with a cutoff: it edges the yoke and the glass, its
    // mirror image off the dial and the polished floor passes above the camera, and it is spent before it reaches the
    // floor in front, so nothing glares up under the copy. At night it is the finale's wide, cool light.
    const hero = chapter === CHAPTER.hero;
    if (hero) rim.position.set(3.0, 5.4, -4.0);
    else rim.position.set(4.5, 5.5, -4.2);
    rim.target.position.set(0, hero ? 1.7 : 1.2, 0);
    rim.angle = hero ? 0.36 : 0.5;
    rim.penumbra = hero ? 0.8 : 1;
    rim.distance = hero ? 8 : 0;
    if (!inGallery) {
      spot.position.set(0, 9.5, 0.4);
      spot.target.position.set(0, 0.6, 0);
      spot.angle = 0.3;
      spot.penumbra = 0.65;
      spot.color.set('#fff2e2');
    } else {
      spot.angle = 0.62;
      spot.penumbra = 1;
    }
  };

  const target = { ...HERO_START };
  const current = { ...target };
  const pointer = { x: 0, y: 0 };
  const look = new THREE.Vector3();
  const accent = new THREE.Color();
  const tint = new THREE.Color();
  const spotAt = new THREE.Vector3();

  /** Exhibit washes for this scroll position: each pool sits where its plate is when that plate is centred. */
  const lightGallery = (pose: Pose) => {
    const halfH = wallSpan(pose.fov) / 2;
    const halfW = halfH * camera.aspect;
    // After the last plate the wall empties with the rest of the room (resolvePose fades the spot by the same factor).
    const fade = pose.spot / GALLERY_POSE.spot;
    let total = 0;
    let peak = 0;
    spotAt.set(0, 0, 0);
    accent.setRGB(0, 0, 0);
    for (let i = 0; i < POOLS; i += 1) {
      const e = input.exhibits[i];
      if (!e) {
        gallery.poolColor[i].setRGB(0, 0, 0);
        continue;
      }
      const light = exhibitLight(input.work, e.at) * fade;
      const x = GALLERY.x + e.x * halfW;
      const y = galleryY(e.at);
      gallery.pool[i].set(x, y, e.w * halfW, e.h * halfH);
      tint.set(EXHIBIT_LIGHT[e.id] ?? '#ffffff');
      gallery.poolColor[i].copy(tint).multiplyScalar(light * 12); // the wall's albedo is ~0.02 linear, so the wash must be strong
      spotAt.x += x * light;
      spotAt.y += y * light;
      accent.add(tint.multiplyScalar(light));
      total += light;
      peak = Math.max(peak, light);
    }
    // The one real light in the gallery follows the lit exhibits, so the fins catch their colour.
    if (total > 0) {
      spotAt.multiplyScalar(1 / total);
      accent.multiplyScalar(1 / total);
    } else spotAt.set(GALLERY.x, pose.ly, 0);
    spot.position.set(spotAt.x, spotAt.y + 3.6, 3.2);
    spot.target.position.set(spotAt.x, spotAt.y + 0.4, 0);
    spot.color.copy(accent.getHex() ? accent : NEUTRAL);
    spot.intensity = GALLERY_POSE.spot * peak;
  };

  const place = (pose: Pose, chapter: Chapter, time: number, w: number, h: number) => {
    // A real mouse leans the camera a little, turns the object a few degrees and moves the key with it.
    const az = pose.az + pointer.x * 0.07;
    const pol = pose.pol + pointer.y * 0.04;
    look.set(pose.lx, pose.ly, pose.lz);
    camera.position.setFromSphericalCoords(pose.radius, pol, az).add(look);
    camera.lookAt(look);
    camera.fov = pose.fov;
    camera.setViewOffset(w, h, -pose.vx * w, pose.vy * h, w, h);

    const t = time / 1000;
    instrument.pivot.rotation.x = pose.prism + Math.sin(t * 0.33) * 0.05;
    instrument.turntable.rotation.y = pose.turn + Math.sin(t * 0.19) * 0.035 + pointer.x * 0.06;

    key.intensity = pose.key;
    key.color.copy(NEUTRAL).lerp(TUNGSTEN, pose.warm);
    key.position.setFromSphericalCoords(12, Math.PI / 2 - pose.keyEl + pointer.y * 0.05, pose.keyAz + pointer.x * 0.12);
    rim.intensity = pose.rim;
    rim.color.copy(DAYLIGHT).lerp(AMBER, pose.amber);
    wash.intensity = pose.wash;
    scene.environmentIntensity = pose.env;
    scene.environmentRotation.y = pose.envRot;
    fog.density = pose.fog;
    room.setSlot(pose.slot);
    reflection.uniforms.uReflect.value = pose.reflect;

    if (chapter === CHAPTER.gallery) lightGallery(pose);
    else spot.intensity = pose.spot;

    // The caustic follows the prism: it slides along the floor and fans wider or narrower as the angle changes.
    const swing = Math.sin(instrument.pivot.rotation.x * 1.6);
    caustic.position.copy(causticDir).multiplyScalar(2.15 + swing * 0.35).setY(0.006);
    caustic.position.x += 0.15;
    causticMaterial.uniforms.uSpread.value = 0.75 + 0.25 * Math.cos(instrument.pivot.rotation.x * 2.1);
    causticMaterial.uniforms.uIntensity.value = pose.caustic * 0.5;
    causticMaterial.uniforms.uTime.value = t;
    if (shaft) {
      shaft.material.uniforms.uTime.value = t;
      shaft.material.uniforms.uIntensity.value = pose.haze;
      shaft.material.uniforms.uColor.value.copy(rim.color);
    }
  };

  const draw = () => {
    if (shown !== CHAPTER.gallery) {
      shadows.update();
      reflection.update(camera, look);
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };

  // Compile every program up front with every set visible (in parallel where the driver allows), so neither the
  // first scroll nor the first chapter change stalls.
  room.group.visible = gallery.group.visible = true;
  place(current, CHAPTER.hero, performance.now(), width, height);
  await Promise.all([renderer.compileAsync(scene, camera), reflection.compile()]);
  await breathe();
  // compileAsync misses the passes' own programs (contact-shadow depth, mirror, shadow map); compile them one task
  // at a time here instead of in one long first frame.
  shadows.update();
  await breathe();
  reflection.update(camera, look);
  await breathe();
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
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

    if (input.chapter !== shown) {
      show(input.chapter);
      snap = true; // a new set is a cut, never a glide
    }
    resolvePose(target, input, input.exhibits);
    // Frame-rate independent easing toward the scroll-driven pose; snap when the stage has just come back on screen.
    const k = snap ? 1 : 1 - Math.exp(-dt / 160);
    snap = false;
    for (const key of POSE_KEYS) current[key] += (target[key] - current[key]) * k;
    const kp = 1 - Math.exp(-dt / 450);
    pointer.x += (input.px - pointer.x) * kp;
    pointer.y += (input.py - pointer.y) * kp;

    place(current, shown as Chapter, time, width, height);
    draw();

    if (dt < 100) {
      samples += 1;
      sampleTime += dt;
    }
    if (time - sampleStart > 1000 && samples > 10) {
      const avg = sampleTime / samples;
      if (avg > budget * 1.26 && dpr > minDpr) {
        dpr = Math.max(minDpr, dpr - 0.15);
        calm = 0;
        resize();
      } else if (avg < budget * 1.05 && dpr < maxDpr) {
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
  show(input.chapter);
  resolvePose(current, input, input.exhibits);
  place(current, input.chapter, performance.now(), width, height);
  draw();

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      if (active) snap = true;
      run();
    },
    capture(kind, w, h) {
      const chapter = kind === 'hero' ? CHAPTER.hero : CHAPTER.finale;
      const pose = { ...(kind === 'hero' ? HERO_START : FINALE_END) };
      if (w === h) {
        pose.vx = 0;
        pose.vy = 0.02;
        pose.radius = kind === 'hero' ? 8.6 : 9.2;
      }
      const ratio = renderer.getPixelRatio();
      const before = shown as Chapter;
      show(chapter);
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      reflection.resize(w, h);
      camera.aspect = w / h;
      place(pose, chapter, 0, w, h);
      draw();
      const url = canvas.toDataURL('image/webp', 0.86);
      renderer.setPixelRatio(ratio);
      resize();
      show(before);
      return url;
    },
    dispose() {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      shadows.dispose();
      reflection.dispose();
      blur.dispose();
      instrument.dispose();
      room.dispose();
      gallery.dispose();
      causticGeometry.dispose();
      causticMaterial.dispose();
      if (shaft) {
        shaft.geometry.dispose();
        shaft.material.dispose();
      }
      key.shadow.dispose();
      envTarget.dispose();
      renderer.dispose();
    },
  };
}

