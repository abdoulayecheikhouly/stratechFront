import {
  AdditiveBlending,
  CatmullRomCurve3,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PointLight,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
} from 'three';
import { createRootsGeometry, ROOTS_PIVOT } from '../../shared/three/roots-geometry';
import { brandColor, Stage } from '../../shared/three/stage';

/** Axe de chaque branche, de son extrémité au tronc, dans l'ordre des métiers affichés. */
const BRANCHES: [number, number][][] = [
  [[121, 78], [134, 110], [160, 155], [200, 200], [245, 235], [290, 275], [318, 300]],
  [[30, 187], [75, 228], [135, 262], [200, 285], [260, 299], [318, 302]],
  [[5, 261], [50, 275], [95, 298], [150, 340], [215, 337], [270, 322], [318, 308]],
  [[2, 341], [50, 354], [100, 358], [150, 350], [215, 337], [270, 322], [318, 308]],
  [[23, 432], [60, 415], [88, 390], [108, 366], [150, 350], [215, 337], [270, 322], [318, 308]],
  [[54, 492], [90, 465], [130, 446], [175, 430], [218, 412], [262, 380], [292, 342], [318, 310]],
  [[115, 553], [128, 515], [150, 470], [185, 432], [225, 408], [265, 382], [295, 345], [318, 312]],
];
const TRAIL = 9;
const FULL_RADIUS = 480;
const GROWTH_SECONDS = 2.4;
const CAMERA_DISTANCE = 1500;
const REST_ANGLE = 0.34;

export interface RootsSceneOptions {
  canvas: HTMLCanvasElement;
  section: HTMLElement;
  /** Élément HTML qui réserve la place du symbole. */
  box: HTMLElement;
  /** Étiquettes HTML, déplacées pour rester accrochées aux extrémités. */
  labels: HTMLElement[];
}

export interface RootsScene {
  highlight(branch: number | null): void;
  destroy(): void;
}

/**
 * Le symbole en volume : il pousse depuis le tronc, suit légèrement le pointeur, et des impulsions de cuivre
 * portent l'information de chaque métier vers le centre. Une unité de la scène vaut un pixel à l'écran.
 */
export function createRootsScene({ canvas, section, box, labels }: RootsSceneOptions): RootsScene {
  const copper = brandColor('cuivre');
  const growth = { value: 0 };
  const pointer = { x: 0, y: 0 };
  const pose = { x: 0, y: REST_ANGLE + 0.5 };
  let highlighted: number | null = null;
  let elapsed = 0;

  const stage = new Stage(canvas, { resize, frame });
  const roots = new Group();
  stage.scene.add(roots);

  const material = new MeshStandardMaterial({ color: 0x5d6062, metalness: 0.72, roughness: 0.36, envMapIntensity: 0.8 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms['uGrowth'] = growth;
    shader.uniforms['uCopper'] = { value: copper };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRoot;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRoot = position.xy;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vRoot;\nuniform float uGrowth;\nuniform vec3 uCopper;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (length(vRoot) > uGrowth) discard;')
      // Front de croissance incandescent.
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\ntotalEmissiveRadiance += uCopper * 1.6 * smoothstep(uGrowth - 46.0, uGrowth, length(vRoot));',
      );
  };
  roots.add(new Mesh(createRootsGeometry(), material));

  const key = new DirectionalLight(0xffffff, 1.7);
  key.position.set(-500, 700, 900);
  const rim = new PointLight(copper);
  stage.scene.add(key, rim);

  const curves = BRANCHES.map(
    (points) => new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x - ROOTS_PIVOT.x, ROOTS_PIVOT.y - y, 15))),
  );
  const sphere = new SphereGeometry(1, 20, 14);
  const pulses = new InstancedMesh(sphere, new MeshBasicMaterial({ color: copper, toneMapped: false }), curves.length * TRAIL);
  const halos = new InstancedMesh(
    sphere,
    // Lumière diffuse : forte au centre de la sphère, nulle sur son contour.
    new ShaderMaterial({
      uniforms: { uCopper: { value: copper } },
      vertexShader: `
        varying vec3 vFacing;
        void main() {
          vFacing = normalize(normalMatrix * mat3(instanceMatrix) * normal);
          gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        varying vec3 vFacing;
        uniform vec3 uCopper;
        void main() {
          gl_FragColor = vec4(uCopper, 0.55 * pow(max(normalize(vFacing).z, 0.0), 3.0));
          #include <colorspace_fragment>
        }`,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    }),
    curves.length * TRAIL,
  );
  pulses.frustumCulled = halos.frustumCulled = false;
  roots.add(pulses, halos);

  // Points d'ancrage des étiquettes, un peu au-delà de l'extrémité de chaque branche.
  const tips = curves.map((curve) => curve.getPoint(0).addScaledVector(curve.getTangent(0), -16).setZ(0));
  const rest: { x: number; y: number }[] = [];
  const matrix = new Matrix4();
  const position = new Vector3();
  let width = 1;
  let height = 1;

  function resize(newWidth: number, newHeight: number): void {
    width = newWidth;
    height = newHeight;
    const frameBox = section.getBoundingClientRect();
    const target = box.getBoundingClientRect();
    const scale = target.height / 633.1;
    stage.camera.fov = (2 * Math.atan(height / 2 / CAMERA_DISTANCE) * 180) / Math.PI;
    stage.camera.position.z = CAMERA_DISTANCE;
    stage.camera.near = 100;
    stage.camera.far = 4000;
    roots.scale.setScalar(scale);
    // L'intensité suit l'échelle : même éclairage sur téléphone et sur grand écran.
    rim.intensity = 7e5 * scale * scale;
    roots.position.set(
      target.left - frameBox.left + ROOTS_PIVOT.x * scale - width / 2,
      height / 2 - (target.top - frameBox.top + ROOTS_PIVOT.y * scale),
      0,
    );
    rim.position.copy(roots.position).add(new Vector3(-60, -230, 230).multiplyScalar(scale));
    BRANCHES.forEach((_, index) => {
      rest[index] = { x: roots.position.x + tips[index].x * scale, y: roots.position.y + tips[index].y * scale };
    });
  }

  function frame(delta: number, time: number): void {
    // Sur téléphone, le symbole est sous le texte : il pousse quand on l'atteint.
    if (elapsed > 0 || box.getBoundingClientRect().top < innerHeight * 0.8) {
      elapsed += delta;
    }
    const progress = Math.min(elapsed / GROWTH_SECONDS, 1);
    // À la fin, le rayon dépasse largement le symbole pour éteindre le front incandescent.
    growth.value = FULL_RADIUS * (1 - (1 - progress) ** 2.2) + (progress === 1 ? 60 : 0);

    const scrolled = Math.min(Math.max(-section.getBoundingClientRect().top / section.offsetHeight, 0), 1);
    const ease = 1 - Math.exp(-delta * 3.2);
    pose.y += (REST_ANGLE + pointer.x * 0.2 + Math.sin(time * 0.45) * 0.035 + scrolled * 0.75 - pose.y) * ease;
    pose.x += (pointer.y * 0.14 + Math.cos(time * 0.35) * 0.02 - scrolled * 0.3 - pose.x) * ease;
    roots.rotation.set(pose.x, pose.y, 0);

    placePulses(time, progress);
    roots.updateMatrixWorld();
    stage.camera.updateMatrixWorld();
    labels.forEach((label, index) => {
      position.copy(tips[index]).applyMatrix4(roots.matrixWorld).project(stage.camera);
      const x = (position.x * width) / 2 - rest[index].x;
      const y = (position.y * height) / 2 - rest[index].y;
      label.style.transform = `translate(${x.toFixed(1)}px, ${(-y).toFixed(1)}px)`;
    });
  }

  function placePulses(time: number, progress: number): void {
    curves.forEach((curve, branch) => {
      const active = highlighted === branch;
      // Chaque branche a son rythme ; celle que l'on survole s'accélère.
      const phase = (time * (active ? 0.75 : 0.2 + branch * 0.012) + branch * 0.37) % 1.35;
      for (let i = 0; i < TRAIL; i++) {
        const at = phase - i * 0.014;
        const shown = progress === 1 && at > 0 && at < 1;
        const size = shown ? (active ? 9 : 6.5) * (1 - i / TRAIL) * Math.min(1, at * 12, (1 - at) * 12) : 0;
        curve.getPoint(Math.min(Math.max(at, 0), 1), position);
        matrix.makeScale(size, size, size).setPosition(position);
        pulses.setMatrixAt(branch * TRAIL + i, matrix);
        // Un seul halo, sur la tête de l'impulsion : superposés, ils vireraient au jaune.
        const halo = i === 0 ? size * 4.5 : 0;
        matrix.makeScale(halo, halo, halo).setPosition(position);
        halos.setMatrixAt(branch * TRAIL + i, matrix);
      }
    });
    pulses.instanceMatrix.needsUpdate = halos.instanceMatrix.needsUpdate = true;
  }

  const follow = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') {
      pointer.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.y = (event.clientY / innerHeight) * 2 - 1;
    }
  };
  addEventListener('pointermove', follow, { passive: true });
  stage.start();

  return {
    highlight: (branch) => (highlighted = branch),
    destroy: () => {
      removeEventListener('pointermove', follow);
      pulses.dispose();
      halos.dispose();
      stage.destroy();
    },
  };
}
