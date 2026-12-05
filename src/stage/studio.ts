// The studio: one persistent WebGL renderer for the whole page, and the Living Core, the one sculpture that travels
// it. The canvas lies over the page's paper and under all of its text: the dark sections are see-through and show the
// set behind them (the room in the hero and again at night behind Contact, the gallery wall behind Selected Work),
// while the paper sheets (About, Expertise) and the Journey backdrop are real DOM, drawn under the canvas. Each frame
// the set is cut out wherever paper is on screen, except under the sculpture, which therefore hangs over paper and
// room alike. Loaded lazily (this module carries three.js) and only on screens that get WebGL. React never
// re-renders for it: Stage.tsx writes the measured page into `input`, and this loop reads it every frame.
import * as THREE from 'three';
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js';
import { TRAIL_LAYER, createCore, mottle } from './core';
import {
  CHAPTER, EXHIBIT_LIGHT, GALLERY, GHOST, GALLERY_POSE, HERO_START, POSE_KEYS, STAGE, coreAt, exhibitLight, galleryY, mixCore, placeCore,
  resolvePose, wallSpan, type Chapter, type CoreState, type Exhibit, type Placement, type Pose, type Slot,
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
  /** Where the sculpture may go, in page order, measured on every refresh. */
  slots: Slot[];
  /** The paper under the canvas (document pixels): the set is cut out of these, the sculpture is not. */
  papers: Paper[];
};

/** A sheet of paper laid under the canvas. `radius` rounds its top corners; `scale()` is its live horizontal scale
 *  (the sheets widen to full bleed as they arrive), read from GSAP every frame. */
export type Paper = { top: number; bottom: number; left: number; right: number; radius: number; scale: () => number };

/** Layers: 0 the main view, 1 contact-shadow casters, 2 what the polished floor reflects, 3 the sculpture's trails. */
const SHADOW_LAYER = 1;
const MIRROR_LAYER = 2;
const BACK_WALL = -6;
const SLOT_X = 3.2;
const POOLS = 6;
const PAPERS = 3;
/** The sculpture's radius in model units with its blades out, which a slot's `size` (a diameter) is measured against. */
const CORE_EXTENT = 1.2;

/* ---------- environment ---------- */

/** The room as the metal sees it, rendered once into a pre-filtered environment map: graphite walls, a darker floor,
 *  the light slot exactly where it stands in the visible room, and the studio's softboxes off camera. The room's own
 *  floor reflects it as it stands; the sculpture carries it turned with the camera, so its key softbox always sits
 *  high on the left of what the reader sees. */
function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  const owned: { dispose(): void }[] = [];
  const eye = 1.15; // the map is seen from the sculpture's height in the hero, so the room is lowered by that much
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
 *  (the sculpture's metal and ceramic, and the light slot); the glass is left out to save a second transmission pass. */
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

/** How much of this pixel is paper: up to three sheets, each a rectangle with rounded top corners, antialiased over one
 *  device pixel (rectangles in device pixels, from the bottom). */
const PAPER_COVER = /* glsl */ `
    uniform vec4 uRect[${PAPERS}];
    uniform vec2 uRadius[${PAPERS}];
    float cover(vec2 p, vec4 r, vec2 radius) {
      float d = max(max(r.x - p.x, p.x - r.z), max(r.y - p.y, p.y - r.w));
      vec2 c = vec2(clamp(p.x, r.x + radius.x, r.z - radius.x), r.w - radius.y);
      if (radius.x > 0.0 && p.y > c.y) d = max(d, (length((p - c) / radius) - 1.0) * min(radius.x, radius.y));
      return clamp(0.5 - d, 0.0, 1.0);
    }
    float paper() {
      float a = 0.0;
      for (int i = 0; i < ${PAPERS}; i ++) a = max(a, cover(gl_FragCoord.xy, uRect[i], uRadius[i]));
      return a;
    }`;

/** Cuts the set out of the paper on screen: multiplies colour and alpha by (1 − coverage) of up to three sheets, each
 *  a rectangle with rounded top corners, antialiased over one device pixel. The stencil keeps the sculpture. */
const eraserShader = {
  uniforms: {
    uRect: { value: Array.from({ length: PAPERS }, () => new THREE.Vector4(1, 1, 0, 0)) },
    uRadius: { value: Array.from({ length: PAPERS }, () => new THREE.Vector2()) },
  },
  vertexShader: /* glsl */ `
    void main() {
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    ${PAPER_COVER}
    void main() {
      gl_FragColor = vec4(0.0, 0.0, 0.0, paper());
    }`,
};

/** The sculpture receded behind the copy: drawn over its own pixels only (the stencil), it keeps `uKeep` of them and
 *  makes up the rest with what is behind. Over paper that is the paper itself, so colour and alpha both scale down and
 *  the page shows through; over the set it is the set's dark, the way fog takes a distant object. The keep factor is
 *  also the blend constant: dst × keep + src. */
const ghostShader = {
  uniforms: {
    uKeep: { value: 1 },
    uSet: { value: 1 },
    uDark: { value: new THREE.Vector3(16 / 255, 17 / 255, 20 / 255) }, // the set's fog, as displayed
  },
  vertexShader: eraserShader.vertexShader,
  fragmentShader: /* glsl */ `
    ${PAPER_COVER}
    uniform float uKeep;
    uniform float uSet;
    uniform vec3 uDark;
    void main() {
      // With no set drawn, everything behind the canvas is paper.
      float w = (1.0 - uKeep) * (1.0 - max(paper(), 1.0 - uSet));
      gl_FragColor = vec4(uDark * w, w);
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

/** The hero's room: a polished concrete floor, a graphite back wall with a band of vertical fins behind and right of
 *  the sculpture (the copy side of the wall stays plain), and a light slot behind it, so the glass has a bright line
 *  to bend. The slot is lit from a floor recess and fades out by head height, so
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

/** A composition for a still: the set's pose and where the sculpture sits, as fractions of the frame. */
export type Still = { chapter: Chapter; pose: Pose; x: number; y: number; size: number; stage: number; room: boolean };

export type Studio = {
  setActive(active: boolean): void;
  dispose(): void;
  /** Development only: a still of a composition, for the poster images. */
  capture(still: Still, width: number, height: number): string;
};

/** Yield past a frame between heavy setup steps, so the boot never blocks input as one long task. */
const breathe = () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));

const NEUTRAL = new THREE.Color('#f3f1ff');
const TUNGSTEN = new THREE.Color('#ffd9b0');
const DAYLIGHT = new THREE.Color('#cdd6ff'); // the finale's cool rim
const AMBER = new THREE.Color('#ff8a52');
/** The rim's offset from the sculpture, in camera space and in sculpture radii: behind, above and to the right. */
const RIM_OFFSET = new THREE.Vector3(2.4, 2.6, -2.6);
// Formation: the live sculpture first matches the poster it fades in over, then opens and locks back together.
const INTRO_DELAY = 700;
const INTRO_MS = 2400;

/**
 * `period` is the display's measured frame period in ms. Load is judged against it, never more strictly than 60 Hz, so a
 * screen capped at 30 Hz (battery saver) is not mistaken for an overloaded GPU and sent to the lowest resolution.
 */
export async function createStudio(canvas: HTMLCanvasElement, input: StageInput, tier: Tier, period = 1000 / 60): Promise<Studio> {
  const high = tier === 'high';
  // Alpha, so the paper under the canvas shows wherever the set is cut away; a stencil, so the cut spares the sculpture.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: high, alpha: true, powerPreference: 'high-performance', stencil: true });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.transmissionResolutionScale = high ? 1 : 0.6;
  renderer.setClearColor('#101114', 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // updated once per frame, only while the room is on screen

  const scene = new THREE.Scene();
  const fog = new THREE.FogExp2('#101114', 0.032);
  scene.fog = fog;
  const envTarget = studioEnvironment(renderer);
  scene.environment = envTarget.texture;

  await breathe();
  const textureSize = high ? 1024 : 512;
  const room = buildRoom(scene, textureSize);
  const gallery = buildGallery(scene);

  // Lights. Key: the sun of the room, the only shadow caster. Rim: amber in the hero and cool at night; it travels with
  // the sculpture, so it always edges it from behind. Fill: the front softbox in the environment. Wash: a pool on the
  // back wall. Spot: overhead for the finale, and the moving gallery light behind Selected Work.
  const key = new THREE.DirectionalLight('#fff1e0', 2.2);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(high ? 2048 : 1024);
  Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 2, far: 26 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  const rim = new THREE.SpotLight('#cdd6ff', 70, 0, 0.34, 0.7, 2);
  const wash = new THREE.SpotLight('#ffe8d4', 300, 0, 0.42, 1, 2);
  wash.position.set(-0.8, 9, 2.6);
  wash.target.position.set(0.9, 2.2, BACK_WALL);
  const spot = new THREE.SpotLight('#fff2e2', 0, 0, 0.3, 0.65, 2);
  for (const light of [key, rim, wash, spot]) light.layers.enable(MIRROR_LAYER); // the mirror pass is lit too
  scene.add(key, key.target, rim, rim.target, wash, wash.target, spot, spot.target);

  await breathe();
  const core = createCore({ textureSize, segments: high ? 160 : 96, motes: high ? 900 : 480 });
  scene.add(core.root, core.light);
  // The sculpture carries its own environment, turned with the camera every frame: what it reflects depends on how it
  // is turned, never on which set happens to be behind it, so nothing in it jumps when the set is cut.
  for (const m of core.materials) {
    m.envMap = envTarget.texture;
    m.stencilWrite = true;
    m.stencilRef = 1;
    m.stencilFunc = THREE.AlwaysStencilFunc;
    m.stencilZPass = THREE.ReplaceStencilOp;
  }

  // Haze: one faint shaft, the only volumetric element — along the rim light in the hero, straight down the overhead
  // spot in the finale.
  let shaft: THREE.Mesh<THREE.CylinderGeometry, THREE.ShaderMaterial> | null = null;
  if (high) {
    shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 2.4, 10, 48, 1, true),
      new THREE.ShaderMaterial({ ...shaftShader, uniforms: THREE.UniformsUtils.clone(shaftShader.uniforms), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
    );
    room.group.add(shaft);
  }
  const aimShaft = (from: THREE.Vector3, to: THREE.Vector3) => {
    if (!shaft) return;
    shaft.position.copy(from).lerp(to, 0.5);
    shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
  };

  // The paper cut: a full-screen pass drawn after the scene, before the trails.
  const eraserMaterial = new THREE.ShaderMaterial({
    ...eraserShader,
    uniforms: THREE.UniformsUtils.clone(eraserShader.uniforms),
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.ZeroFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    stencilWrite: true, // enables the stencil test; the write mask keeps it read-only
    stencilWriteMask: 0,
    stencilRef: 1,
    stencilFunc: THREE.NotEqualStencilFunc,
  });
  const eraser = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), eraserMaterial);
  eraser.frustumCulled = false;
  const eraseScene = new THREE.Scene();
  eraseScene.add(eraser);
  // The recession: the same full-screen pass, over the sculpture's pixels instead of around them. Its rectangles are the
  // eraser's own (the same uniform objects).
  const ghostMaterial = new THREE.ShaderMaterial({
    ...ghostShader,
    uniforms: { ...THREE.UniformsUtils.clone(ghostShader.uniforms), uRect: eraserMaterial.uniforms.uRect, uRadius: eraserMaterial.uniforms.uRadius },
    depthTest: false,
    depthWrite: false,
    transparent: true,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.ConstantAlphaFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.ConstantAlphaFactor,
    stencilWrite: true,
    stencilWriteMask: 0,
    stencilRef: 1,
    stencilFunc: THREE.EqualStencilFunc,
  });
  const ghost = new THREE.Mesh(eraser.geometry, ghostMaterial);
  ghost.frustumCulled = false;
  const ghostScene = new THREE.Scene();
  ghostScene.add(ghost);
  const flatCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const rects = eraserMaterial.uniforms.uRect.value as THREE.Vector4[];
  const radii = eraserMaterial.uniforms.uRadius.value as THREE.Vector2[];

  await breathe();
  const blur = makeBlur(renderer);
  const shadows = contactShadows(renderer, scene, blur, 5.4, high ? 512 : 256);
  const reflection = floorReflection(renderer, scene, blur, room.floorMaterial, high ? 0.5 : 0.35);

  const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 80);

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

  // One set at a time. A switch happens while paper covers the screen and the set is cut out from under it.
  let shown: Chapter | -1 = -1;
  const show = (chapter: Chapter) => {
    shown = chapter;
    const inGallery = chapter === CHAPTER.gallery;
    room.group.visible = shadows.plane.visible = !inGallery;
    gallery.group.visible = inGallery;
    if (chapter === CHAPTER.finale) aimShaft(new THREE.Vector3(0, 9.6, 0.3), new THREE.Vector3(0, -0.2, 0));
    else aimShaft(new THREE.Vector3(5.2, 8.4, -4.6), new THREE.Vector3(0, 0.6, 0.2));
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

  /** The set and its camera. */
  const place = (pose: Pose, chapter: Chapter, time: number, w: number, h: number) => {
    // A real mouse leans the camera a little and moves the key with it.
    const az = pose.az + pointer.x * 0.07;
    const pol = pose.pol + pointer.y * 0.04;
    look.set(pose.lx, pose.ly, pose.lz);
    camera.position.setFromSphericalCoords(pose.radius, pol, az).add(look);
    camera.lookAt(look);
    camera.fov = pose.fov;
    camera.setViewOffset(w, h, -pose.vx * w, pose.vy * h, w, h);
    camera.updateMatrixWorld();

    key.intensity = pose.key;
    key.color.copy(NEUTRAL).lerp(TUNGSTEN, pose.warm);
    key.position.setFromSphericalCoords(12, Math.PI / 2 - pose.keyEl + pointer.y * 0.05, pose.keyAz + pointer.x * 0.12);
    rim.color.copy(DAYLIGHT).lerp(AMBER, pose.amber);
    wash.intensity = pose.wash;
    scene.environmentIntensity = pose.env;
    scene.environmentRotation.y = pose.envRot;
    fog.density = pose.fog;
    room.setSlot(pose.slot);
    reflection.uniforms.uReflect.value = pose.reflect;

    if (chapter === CHAPTER.gallery) lightGallery(pose);
    else spot.intensity = pose.spot;

    if (shaft) {
      shaft.material.uniforms.uTime.value = time / 1000;
      shaft.material.uniforms.uIntensity.value = pose.haze;
      shaft.material.uniforms.uColor.value.copy(rim.color);
    }
  };

  /* ---------- the sculpture on screen ---------- */
  const at: Placement = { x: 0, y: 0, size: 0, a: 0, b: 0, t: 0, presence: 1, visible: false };
  // How it is seen this frame (see Look in core.ts), and the scroll's push on it: `kick` is a damped spring that follows
  // the scroll's speed (−1 → 1) and settles back to nothing when the page stops; `spin` is how far it has swept the motes.
  const seenAs = { fade: 1, px: 1, spin: 0 };
  const kick = { x: 0, v: 0 };
  const state = {} as CoreState;
  const stateA = {} as CoreState;
  const stateB = {} as CoreState;
  const ray = new THREE.Vector3();
  const forward = new THREE.Vector3();
  const offset = new THREE.Vector3();
  const qLocal = new THREE.Quaternion();
  const qEnv = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const envMatrix = new THREE.Matrix4();
  const envBase = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, -0.35, 0));
  let introStart = -1;

  /** Hang the sculpture at a point of the screen (CSS pixels), `size` across, `depth` in front of the camera. In a room
   *  it is brought nearer when that depth would sink it into the floor: on screen nothing changes but its reflection. */
  const hang = (x: number, y: number, size: number, depth: number, s: CoreState, time: number, rimLux: number, w: number, h: number, fade = 1) => {
    ray.set((x / w) * 2 - 1, 1 - (y / h) * 2, 0.5).unproject(camera).sub(camera.position).normalize();
    camera.getWorldDirection(forward);
    const facing = ray.dot(forward);
    const perDepth = (size / h) * Math.tan((camera.fov * Math.PI) / 360); // world radius per unit of depth
    let along = depth / facing;
    const sink = 1.15 * perDepth * facing - ray.y;
    if (shown !== CHAPTER.gallery && sink > 0) along = Math.min(along, Math.max(0.5, camera.position.y - 0.02) / sink);
    core.root.position.copy(camera.position).addScaledVector(ray, along);
    const scale = (perDepth * along * facing) / CORE_EXTENT;
    core.root.scale.setScalar(scale);
    // Turned relative to the camera, with a little lean toward a real mouse.
    euler.set(s.pitch + pointer.y * 0.05, s.yaw + pointer.x * 0.09, s.roll, 'YXZ');
    core.root.quaternion.copy(camera.quaternion).multiply(qLocal.setFromEuler(euler));
    seenAs.fade = fade;
    seenAs.px = ((size / 2) * renderer.getPixelRatio()) / CORE_EXTENT;
    core.apply(s, time, scale, seenAs);

    // Its environment turns with the camera: in three.js the lookup is rotated by the inverse of this Euler.
    qEnv.copy(camera.quaternion).invert().premultiply(envBase);
    euler.setFromRotationMatrix(envMatrix.makeRotationFromQuaternion(qEnv), 'ZYX');
    for (const m of core.materials) m.envMapRotation.set(-euler.x, -euler.y, -euler.z, 'ZYX');

    // The rim rides with it, a fixed number of radii behind and above, at a constant illuminance on the sculpture.
    offset.copy(RIM_OFFSET).multiplyScalar(scale).applyQuaternion(camera.quaternion);
    core.light.position.copy(core.root.position);
    rim.position.copy(core.root.position).add(offset);
    rim.target.position.copy(core.root.position);
    rim.distance = offset.length() * 2.2;
    rim.intensity = rimLux * offset.lengthSq() * fade;
  };

  const papersCovering = () => {
    // Is the whole screen paper? Then there is no set to draw at all.
    let cursor = 0;
    for (const p of input.papers) {
      const top = p.top - window.scrollY;
      const bottom = p.bottom - window.scrollY;
      if (bottom <= cursor || p.scale() < 0.999 || p.left > 0.5 || p.right < width - 0.5) continue;
      if (top > cursor + 0.5) break;
      cursor = bottom;
    }
    return cursor >= height - 0.5;
  };

  /** Fill the eraser's rectangles for this frame; returns whether any paper is on screen. */
  const cutPaper = () => {
    const scrollY = window.scrollY;
    let any = false;
    for (let i = 0; i < PAPERS; i += 1) {
      const p = input.papers[i];
      const top = p ? p.top - scrollY : 1;
      const bottom = p ? p.bottom - scrollY : 0;
      if (!p || bottom < 0 || top > height) {
        rects[i].set(1, 1, 0, 0);
        radii[i].set(0, 0);
        continue;
      }
      any = true;
      const sx = p.scale();
      const cx = (p.left + p.right) / 2;
      const half = ((p.right - p.left) / 2) * sx + 1; // a pixel's overlap, so no seam of the set shows at the edge
      rects[i].set((cx - half) * dpr, (height - bottom - 1) * dpr, (cx + half) * dpr, (height - top + 1) * dpr);
      radii[i].set(p.radius * sx * dpr, p.radius * dpr);
    }
    return any;
  };

  let setOn = true;
  const showSet = (on: boolean) => {
    if (on === setOn) return;
    setOn = on;
    if (on) show(shown as Chapter);
    else room.group.visible = gallery.group.visible = shadows.plane.visible = false;
  };

  const draw = (cut: boolean, keep = 1) => {
    if (setOn && shown !== CHAPTER.gallery) {
      shadows.update();
      if (current.reflect > 0.01) reflection.update(camera, look);
      renderer.shadowMap.needsUpdate = true;
    }
    renderer.render(scene, camera);
    renderer.autoClear = false;
    if (cut) renderer.render(eraseScene, flatCamera);
    if (core.root.visible && keep < 0.999) {
      ghostMaterial.uniforms.uKeep.value = ghostMaterial.blendAlpha = keep;
      ghostMaterial.uniforms.uSet.value = setOn ? 1 : 0;
      renderer.render(ghostScene, flatCamera);
    }
    if (core.root.visible && (state.trail > 0.002 || state.motes > 0.002)) {
      camera.layers.set(TRAIL_LAYER);
      renderer.render(scene, camera);
      camera.layers.set(0);
    }
    renderer.autoClear = true;
  };

  /** One frame: the set from the eased pose, the sculpture from the exact scroll position. */
  const frame = (time: number) => {
    const scroll = window.scrollY;
    place(current, shown as Chapter, time, width, height);

    placeCore(at, input.slots, scroll, height);
    core.root.visible = at.visible;
    if (at.visible) {
      const a = input.slots[at.a];
      const b = input.slots[at.b];
      coreAt(stateA, a.stage, a.variant);
      coreAt(stateB, b.stage, b.variant);
      mixCore(state, stateA, stateB, at.t);
      // Formation: an offset that adds to the scroll's, rising then settling to nothing; it waits until the canvas has
      // covered the poster, so the two never show different sculptures at once.
      if (introStart < 0) introStart = time;
      const u = Math.min(1, Math.max(0, (time - introStart - INTRO_DELAY) / INTRO_MS));
      const v = u < 0.3 ? u / 0.3 : (1 - u) / 0.7;
      const open = 0.8 * v * v * (3 - 2 * v);
      state.spread += open * 0.5;
      state.layer += open * 0.4;
      state.tiltA += open * 1.1;
      state.tiltB -= open * 1.3;
      state.orbit = Math.min(1, state.orbit + open * 0.9);
      // The scroll's push: it turns a little with the page's speed and swings back when the page stops.
      state.yaw += kick.x * 0.55;
      state.pitch -= kick.x * 0.14;
      state.dial += kick.x * 0.9;
      // In the gallery the set's own rim is off; the sculpture keeps a cool one.
      const rimLux = Math.max(current.rim, 90) / 38;
      const fade = GHOST.strength + (1 - GHOST.strength) * at.presence;
      // Afloat: a slow rise and fall of about a hundredth of its size.
      const y = at.y + at.size * 0.011 * Math.sin(time * 0.00085);
      hang(at.x, y, at.size * (1 - open * 0.08), current.depth, state, time, rimLux, width, height, fade);
    } else {
      state.trail = state.motes = 0;
      rim.intensity = core.light.intensity = 0; // both belong to the sculpture
    }

    showSet(!papersCovering());
    draw(setOn && cutPaper(), at.visible ? seenAs.fade : 1);
  };

  // Compile every program up front with every set visible (in parallel where the driver allows), so neither the
  // first scroll nor the first set change stalls.
  room.group.visible = gallery.group.visible = true;
  place(current, CHAPTER.hero, performance.now(), width, height);
  coreAt(state, STAGE.formation);
  hang(width * 0.7, height * 0.45, height * 0.6, current.depth, state, 0, 10, width, height);
  // The glass's transmission pass draws every opaque object into a render target as well, with programs of their own
  // (linear, untoned); left to the first frame they would link one after another, blocking, for seconds.
  const variants = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  renderer.setRenderTarget(variants);
  const targetPrograms = renderer.compileAsync(scene, camera); // the variants are chosen synchronously, inside this call
  renderer.setRenderTarget(null);
  await Promise.all([renderer.compileAsync(scene, camera), reflection.compile(), targetPrograms]);
  variants.dispose();
  await breathe();
  // compileAsync misses the passes' own programs (contact-shadow depth, mirror, shadow map, eraser, trails); compile
  // them one task at a time here instead of in one long first frame.
  shadows.update();
  await breathe();
  reflection.update(camera, look);
  await breathe();
  renderer.shadowMap.needsUpdate = true;
  state.trail = 1;
  for (let i = 0; i < PAPERS; i += 1) rects[i].set(0, 0, 1, 1);
  draw(true, 0.5);
  await breathe();

  let raf = 0;
  let active = false;
  let snap = true;
  let last = performance.now();
  let sampleStart = last;
  let samples = 0;
  let sampleTime = 0;
  let calm = 0;
  let lastScroll = window.scrollY;

  const render = (time: number) => {
    raf = requestAnimationFrame(render);
    const dt = Math.min(time - last, 100);
    last = time;

    if (input.chapter !== shown) {
      show(input.chapter);
      if (!setOn) room.group.visible = gallery.group.visible = shadows.plane.visible = false;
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
    // The spring the scroll pushes: about 4,000 px/s saturates it; a little under critical damping, so it overshoots
    // once, gently, when the page stops. Never part of where the sculpture rests, only of how it gets there.
    const scrollY = window.scrollY;
    const step = Math.min(dt, 50) / 1000;
    const speed = dt > 0 && !snap ? (scrollY - lastScroll) / dt : 0; // px per ms
    lastScroll = scrollY;
    const w = 11.4; // rad/s: it swings back in about half a second; damping ratio 0.6
    kick.v += (w * w * (Math.max(-1, Math.min(1, speed / 4)) - kick.x) - 2 * 0.6 * w * kick.v) * step;
    kick.x += kick.v * step;
    seenAs.spin += kick.x * step * 0.6;

    frame(time);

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
    cancelAnimationFrame(raf);
    if (active && !document.hidden) {
      last = sampleStart = performance.now();
      samples = sampleTime = 0;
      raf = requestAnimationFrame(render);
    }
  };
  const onVisibility = () => run();
  document.addEventListener('visibilitychange', onVisibility);

  // First frame now, so the canvas can fade in over the poster with real content.
  show(input.chapter);
  resolvePose(current, input, input.exhibits);
  frame(performance.now());

  return {
    setActive(next) {
      if (next === active) return;
      active = next;
      if (active) {
        snap = true;
        kick.x = kick.v = 0;
      }
      run();
    },
    capture(still, w, h) {
      const ratio = renderer.getPixelRatio();
      const before = shown as Chapter;
      const wasOn = setOn;
      show(still.chapter);
      setOn = true;
      if (!still.room) showSet(false);
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      reflection.resize(w, h);
      camera.aspect = w / h;
      place(still.pose, still.chapter, 0, w, h);
      coreAt(state, still.stage);
      state.trail = state.motes = 0;
      core.root.visible = true;
      hang(still.x * w, still.y * h, still.size * h, still.pose.depth, state, 0, Math.max(still.pose.rim, 90) / 38, w, h);
      draw(false);
      const url = canvas.toDataURL('image/webp', 0.86);
      renderer.setPixelRatio(ratio);
      resize();
      show(before);
      setOn = true;
      showSet(wasOn);
      return url;
    },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      shadows.dispose();
      reflection.dispose();
      blur.dispose();
      core.dispose();
      room.dispose();
      gallery.dispose();
      eraser.geometry.dispose();
      eraserMaterial.dispose();
      ghostMaterial.dispose();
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
