import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ScrollTrigger } from '../lib/motion';
import { SCENES } from './sceneConfig';
import { getSceneProgress, lerp, measureSceneRange, smoothstep } from './progress';
import { getInitialQualityProfile } from './quality';
import type { ProgressRange, SceneDefinition } from './types';
import { ENVIRONMENTS } from './world';
import { createSky, disposeShared, LookState, type Environment } from './world/kit';
import './aether.css';

type LiveScene = {
  def: SceneDefinition;
  env: Environment;
  look: LookState;
  origin: THREE.Vector3;
  range: ProgressRange;
  hazeColor: THREE.Color;
};

/** Built environments, in story order, up to the first one that is not built yet. */
function builtScenes() {
  const built: SceneDefinition[] = [];
  for (const scene of SCENES) {
    if (!ENVIRONMENTS[scene.id]) break;
    built.push(scene);
  }
  return built;
}

export function AetherCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = canvas?.parentElement;
    if (!canvas || !wrapper) return;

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
      renderer.shadowMap.enabled = false;

      const scene = new THREE.Scene();
      const fog = new THREE.FogExp2('#000000', 0.01);
      scene.fog = fog;
      const sky = createSky();
      scene.add(sky.mesh);

      // One fixed light rig for the whole world, re-tuned per environment. Lights are never added or removed, so
      // no material has to recompile at a transition.
      const hemi = new THREE.HemisphereLight('#ffffff', '#000000', 1);
      const key = new THREE.DirectionalLight('#ffffff', 1);
      const rim = new THREE.PointLight('#ffffff', 1, 50, 2);
      scene.add(hemi, key, rim);

      const live: LiveScene[] = builtScenes().map((def) => {
        const origin = new THREE.Vector3(...def.origin);
        const env = ENVIRONMENTS[def.id]!({ scene: def, quality });
        env.group.position.copy(origin);
        scene.add(env.group);
        return {
          def,
          env,
          look: LookState.from(env.look, def.origin),
          origin,
          range: def.progress,
          hazeColor: new THREE.Color(def.transition?.hazeColor ?? '#000000'),
        };
      });
      const lastScene = live[live.length - 1];
      const worldComplete = lastScene.def.id === SCENES[SCENES.length - 1].id;

      const camera = new THREE.PerspectiveCamera(live[0].def.camera.enter.fov, 1, 0.1, 420);

      // Adaptive resolution: the pixel ratio steps down under sustained load and back up when there is headroom.
      const maxDpr = Math.min(window.devicePixelRatio || 1, quality.maxDpr);
      const minDpr = Math.min(maxDpr, 0.8);
      let dpr = maxDpr;
      const resize = () => {
        const width = canvas.clientWidth || window.innerWidth;
        const height = canvas.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      let frame = 0;
      // A lost context (GPU reset, driver crash) would leave a blank opaque layer over the original artwork.
      const onContextLost = () => {
        window.cancelAnimationFrame(frame);
        wrapper.setAttribute('data-failed', 'true');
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

      // Ranges come from where each chapter really sits (re-measured after every refresh, once pins are placed).
      // A flight between environments lasts the one viewport of scroll between two chapters.
      let fadeLength = 0.055;
      const measure = () => {
        const maxScroll = ScrollTrigger.maxScroll(window);
        const viewport = canvas.clientHeight || window.innerHeight;
        live.forEach((item) => { item.range = measureSceneRange(item.def, maxScroll, viewport); });
        if (maxScroll > 0) fadeLength = viewport / maxScroll;
      };
      measure();
      ScrollTrigger.addEventListener('refresh', measure);

      // Compile every environment's shaders now, so no transition stalls on a first-time compile.
      renderer.compile(scene, camera);

      const blended = new LookState();
      const position = new THREE.Vector3();
      const target = new THREE.Vector3();
      const from = new THREE.Vector3();
      const to = new THREE.Vector3();
      const via = new THREE.Vector3();
      const fromTarget = new THREE.Vector3();
      const toTarget = new THREE.Vector3();

      const poseIn = (item: LiveScene, local: number) => {
        const { enter, exit } = item.def.camera;
        position.set(
          lerp(enter.position[0], exit.position[0], local),
          lerp(enter.position[1], exit.position[1], local),
          lerp(enter.position[2], exit.position[2], local),
        ).add(item.origin);
        target.set(
          lerp(enter.target[0], exit.target[0], local),
          lerp(enter.target[1], exit.target[1], local),
          lerp(enter.target[2], exit.target[2], local),
        ).add(item.origin);
        camera.fov = lerp(enter.fov, exit.fov, local);
      };

      let lastTime = performance.now();
      let opacity = -1;
      let scrim = '';
      let sampleStart = lastTime;
      let sampleFrames = 0;
      let sampleTime = 0;
      let calmSamples = 0;

      const render = (time = performance.now()) => {
        frame = window.requestAnimationFrame(render);
        const elapsed = time - lastTime;
        lastTime = time;

        // Same easing at 60, 120 or 144 Hz: 0.055 per 60 Hz frame, scaled by real elapsed time (capped after a stall).
        const frames = Math.min(elapsed / (1000 / 60), 4);
        currentProgress += (targetProgress - currentProgress) * (1 - Math.pow(1 - 0.055, frames));
        const progress = currentProgress;

        // While the world is still being built, the canvas fades out after its last environment.
        const fade = worldComplete ? 0 : smoothstep((progress - lastScene.range.end) / fadeLength);
        const nextOpacity = 1 - fade;
        if (nextOpacity !== opacity) {
          opacity = nextOpacity;
          // Fade the whole layer: its own background would otherwise keep covering the chapter artwork.
          wrapper.style.opacity = String(opacity);
        }
        if (opacity === 0) return;

        // Where are we: inside one environment, or flying from one into the next?
        let current = live.length - 1;
        let next = -1;
        let local = 1;
        let flight = 0;
        for (let i = 0; i < live.length; i += 1) {
          const { range } = live[i];
          const following = live[i + 1];
          if (progress <= range.end || !following) {
            current = i;
            local = smoothstep(getSceneProgress(progress, { progress: range }));
            break;
          }
          if (progress < following.range.start) {
            current = i;
            next = i + 1;
            flight = smoothstep((progress - range.end) / Math.max(following.range.start - range.end, 1e-6));
            break;
          }
        }

        const a = live[current];
        if (next < 0) {
          poseIn(a, local);
          blended.copy(a.look);
        } else {
          const b = live[next];
          poseIn(a, 1);
          from.copy(position);
          fromTarget.copy(target);
          const startFov = camera.fov;
          poseIn(b, 0);
          to.copy(position);
          toTarget.copy(target);
          camera.fov = lerp(startFov, camera.fov, flight);

          // Quadratic Bézier through the transition's control point.
          const transition = a.def.transition;
          if (transition) via.set(...transition.through);
          else via.lerpVectors(from, to, 0.5);
          const u = 1 - flight;
          position.set(0, 0, 0)
            .addScaledVector(from, u * u)
            .addScaledVector(via, 2 * u * flight)
            .addScaledVector(to, flight * flight);
          target.lerpVectors(fromTarget, toTarget, flight);

          // Mid-flight the world thickens into this transition's own haze: cloud, shadow, light or dusk.
          blended.blend(a.look, b.look, flight);
          const veil = Math.sin(flight * Math.PI);
          blended.fogDensity += (transition?.haze ?? 0.04) * veil;
          blended.fog.lerp(a.hazeColor, veil * 0.85);
          blended.skyTop.lerp(a.hazeColor, veil * 0.6);
          blended.skyBottom.lerp(a.hazeColor, veil * 0.75);
        }

        camera.position.copy(position);
        camera.lookAt(target);
        camera.updateProjectionMatrix();

        fog.color.copy(blended.fog);
        fog.density = blended.fogDensity;
        sky.mesh.position.copy(camera.position);
        sky.uniforms.uTop.value.copy(blended.skyTop);
        sky.uniforms.uHorizon.value.copy(blended.fog);
        sky.uniforms.uBottom.value.copy(blended.skyBottom);
        sky.uniforms.uGlow.value.copy(blended.glow);
        sky.uniforms.uGlowDir.value.copy(blended.glowDir);
        sky.uniforms.uGlowStrength.value = blended.glowStrength;
        hemi.color.copy(blended.hemiSky);
        hemi.groundColor.copy(blended.hemiGround);
        hemi.intensity = blended.hemiIntensity;
        key.color.copy(blended.key);
        key.intensity = blended.keyIntensity;
        key.position.copy(blended.keyDir);
        rim.color.copy(blended.rim);
        rim.intensity = blended.rimIntensity;
        rim.position.copy(blended.rimPos);
        rim.distance = blended.rimDistance;
        renderer.toneMappingExposure = blended.exposure;

        const [r, g, b, left, right] = blended.scrim;
        const rgb = `${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)}`;
        const nextScrim = `${rgb}|${left.toFixed(3)}|${right.toFixed(3)}`;
        if (nextScrim !== scrim) {
          scrim = nextScrim;
          wrapper.style.setProperty('--aether-scrim-left', `rgba(${rgb}, ${left.toFixed(3)})`);
          wrapper.style.setProperty('--aether-scrim-right', `rgba(${rgb}, ${right.toFixed(3)})`);
        }

        // Only the environments on screen are drawn and animated.
        for (let i = 0; i < live.length; i += 1) {
          const visible = i === current || i === next;
          live[i].env.group.visible = visible;
          if (visible) live[i].env.update(i === current ? (next < 0 ? local : 1) : 0, time);
        }

        renderer.render(scene, camera);

        // Adaptive resolution, sampled once a second (a stalled frame, e.g. a background tab, is ignored).
        if (elapsed < 250) {
          sampleFrames += 1;
          sampleTime += elapsed;
        }
        if (time - sampleStart > 1000 && sampleFrames > 10) {
          const average = sampleTime / sampleFrames;
          if (average > 22 && dpr > minDpr) {
            dpr = Math.max(minDpr, dpr - 0.15);
            calmSamples = 0;
            resize();
          } else if (average < 17.5 && dpr < maxDpr) {
            calmSamples += 1;
            if (calmSamples >= 4) {
              dpr = Math.min(maxDpr, dpr + 0.15);
              calmSamples = 0;
              resize();
            }
          } else {
            calmSamples = 0;
          }
          sampleStart = time;
          sampleFrames = 0;
          sampleTime = 0;
        }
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
          if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments) {
            object.geometry.dispose();
          }
          if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.LineSegments || object instanceof THREE.Sprite) {
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        disposeShared();
      };
    } catch (error) {
      wrapper.setAttribute('data-failed', 'true');
      if (import.meta.env.DEV) console.warn('AETHER WebGL renderer unavailable; keeping the original scene artwork.', error);
      return;
    }
  }, []);

  return (
    <div className="aether-world" aria-hidden="true">
      <canvas ref={canvasRef} className="aether-world__canvas" />
      <div className="aether-world__scrim" />
      <div className="aether-world__grain" />
    </div>
  );
}
