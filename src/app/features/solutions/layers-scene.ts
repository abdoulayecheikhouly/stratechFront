import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  Material,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PlaneGeometry,
  PointLight,
  ShadowMaterial,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createRootsGeometry } from '../../shared/three/roots-geometry';
import { brandColor, Stage } from '../../shared/three/stage';

const PLATE = 4.4;
const THICKNESS = 0.24;
const GAP = 1.95;
const DROP = 6;

export interface LayersScene {
  /** Avancement de 0 (première couche posée) à 3 (pile complète). */
  setProgress(progress: number): void;
  destroy(): void;
}

/** Les quatre familles de solutions, empilées l'une sur l'autre au fil de la lecture. */
export function createLayersScene(canvas: HTMLCanvasElement): LayersScene {
  const copper = brandColor('cuivre');
  const steel = brandColor('acier');
  const paint = (color: Color | number, roughness = 0.5, metalness = 0.15) =>
    new MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: 0.6 });
  const materials = {
    steel: paint(steel),
    steelLight: paint(steel.clone().lerp(new Color(0xffffff), 0.35)),
    copper: paint(copper, 0.35, 0.45),
    dark: paint(0x1d2225, 0.42, 0.4),
    grey: paint(0x7d8183, 0.5, 0.3),
    white: paint(0xdfe2e3, 0.65, 0),
    light: new MeshStandardMaterial({ color: copper, emissive: copper, emissiveIntensity: 1.5 }),
  };

  const stage = new Stage(canvas, { resize, frame });
  stage.renderer.shadowMap.enabled = true;
  stage.renderer.shadowMap.type = PCFShadowMap;

  const world = new Group();
  stage.scene.add(world);

  const box = (w: number, h: number, d: number, material: Material, x = 0, y = 0, z = 0, radius = 0.04) => {
    const mesh = new Mesh(radius ? new RoundedBoxGeometry(w, h, d, 3, radius) : new BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };
  const rod = (radius: number, length: number, material: Material, x: number, y: number, z: number) => {
    const mesh = new Mesh(new CylinderGeometry(radius, radius, length, 16), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    return mesh;
  };
  const cable = (...points: [number, number][]) => {
    const curve = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0.05, z)));
    return new Mesh(new TubeGeometry(curve, 32, 0.035, 8), materials.copper);
  };

  // Chaque couche : un plateau, puis des objets posés dessus (y = 0 à la surface).
  const layer = (plate: Material, ...objects: (Mesh | Group)[]) => {
    const group = new Group();
    group.add(box(PLATE, THICKNESS, PLATE, plate, 0, -THICKNESS / 2, 0, 0.09), ...objects);
    return group;
  };

  const rack = (x: number, z: number, height: number) => {
    const group = new Group();
    group.add(box(0.72, height, 0.72, materials.dark, 0, height / 2));
    for (let y = 0.2; y < height - 0.08; y += 0.2) {
      group.add(box(0.5, 0.035, 0.02, y > height - 0.3 ? materials.light : materials.grey, 0, y, 0.365, 0));
      group.add(box(0.02, 0.035, 0.5, materials.grey, 0.365, y, 0, 0));
    }
    group.position.set(x, 0, z);
    return group;
  };

  const windowPanel = (x: number, z: number, w: number, h: number, bar: Material) => {
    const group = new Group();
    group.add(
      box(w, h, 0.09, materials.white, 0, h / 2 + 0.06),
      box(w, 0.17, 0.1, bar, 0, h - 0.025, 0.006, 0.03),
      box(w * 0.55, 0.06, 0.02, materials.grey, -w * 0.14, h * 0.62, 0.05, 0),
      box(w * 0.72, 0.06, 0.02, materials.grey, -w * 0.055, h * 0.46, 0.05, 0),
      box(w * 0.3, 0.13, 0.02, materials.copper, -w * 0.265, h * 0.25, 0.05, 0),
    );
    group.position.set(x, 0, z);
    return group;
  };

  const screen = (w: number, h: number) => {
    const group = new Group();
    group.add(box(w, h, 0.07, materials.dark), box(w * 0.9, h * 0.84, 0.01, materials.steelLight, 0, 0, 0.037, 0));
    return group;
  };
  const monitor = new Group();
  const monitorScreen = screen(1.75, 1.05);
  monitorScreen.position.y = 0.86;
  monitor.add(monitorScreen, box(0.14, 0.4, 0.08, materials.grey, 0, 0.2), box(0.7, 0.05, 0.4, materials.grey, 0, 0.03));
  monitor.position.set(-0.75, 0, -0.75);
  monitor.rotation.y = 0.15;

  const laptop = new Group();
  const lid = screen(1.35, 0.85);
  lid.position.set(0, 0.45, -0.58);
  lid.rotation.x = -0.28;
  laptop.add(box(1.35, 0.07, 0.9, materials.grey, 0, 0.04), box(1.1, 0.01, 0.45, materials.dark, 0, 0.08, -0.12, 0), lid);
  laptop.position.set(0.15, 0, 1.25);
  laptop.rotation.y = 0.3;

  const camera = new Group();
  const head = new Group();
  const lens = rod(0.13, 0.08, materials.dark, 0, 0, 0.5);
  const ring = rod(0.075, 0.09, materials.light, 0, 0, 0.5);
  lens.rotation.x = ring.rotation.x = Math.PI / 2;
  head.add(box(0.36, 0.34, 0.92, materials.grey), box(0.44, 0.05, 1.1, materials.dark, 0, 0.2, 0.06), lens, ring);
  head.position.set(0, 1.12, 0.12);
  head.rotation.x = 0.2;
  camera.add(rod(0.055, 1, materials.dark, 0, 0.5, 0), rod(0.24, 0.05, materials.dark, 0, 0.03, 0), head);
  camera.position.set(1.45, 0, -0.5);
  camera.rotation.y = 0.15;

  const symbol = new Mesh(createRootsGeometry(), materials.copper);
  symbol.scale.setScalar(2.7 / 633.1);
  symbol.position.set(0.35, 1.53, -0.5);
  symbol.rotation.y = 0.95;
  symbol.castShadow = true;

  const layers = [
    layer(
      materials.steel,
      rack(-1.35, -1.2, 1.3),
      rack(-0.45, -1.2, 1.3),
      rack(1.3, -1.1, 0.9),
      rack(-1.3, 1, 0.7),
      cable([-0.45, -0.8], [-0.3, 0.2], [0.5, 0.5], [1.3, 0.2], [1.3, -0.7]),
      cable([-1.3, 1.3], [-1, 1.75], [-0.2, 1.75], [0.5, 1.25]),
      cable([-1.35, -0.8], [-1.55, 0], [-1.3, 0.62]),
      box(0.95, 0.2, 0.6, materials.dark, 0.95, 0.1, 1.15),
      box(0.7, 0.04, 0.02, materials.light, 0.95, 0.1, 1.455, 0),
    ),
    layer(
      materials.grey,
      windowPanel(-0.85, -1.25, 2, 1.3, materials.steel),
      windowPanel(1, -0.1, 1.7, 1.1, materials.dark),
      windowPanel(-0.75, 1.15, 1.6, 0.95, materials.steel),
    ),
    layer(materials.white, monitor, laptop, camera),
    layer(materials.steelLight, symbol),
  ];
  world.add(...layers);

  // Piliers de cuivre : chaque couche s'appuie sur la précédente.
  const pillars = layers.slice(1).map((_, index) => {
    const group = new Group();
    const corner = PLATE / 2 - 0.25;
    for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      group.add(rod(0.045, GAP - THICKNESS, materials.copper, x * corner, (GAP - THICKNESS) / 2, z * corner));
    }
    group.position.y = index * GAP;
    world.add(group);
    return group;
  });

  const ground = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.55 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -THICKNESS;
  ground.receiveShadow = true;
  stage.scene.add(ground);

  const sun = new DirectionalLight(0xffffff, 2.6);
  sun.position.set(5, 13, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 9, bottom: -6, near: 1, far: 30 });
  const glow = new PointLight(copper, 40);
  glow.position.set(-5, 2, 4);
  stage.scene.add(sun, glow);

  const pointer = { x: 0, y: 0 };
  const view = { angle: -0.9, height: 0, distance: 15 };
  let target = 0;
  let current = -1;
  let zoom = 1;

  function resize(width: number, height: number): void {
    stage.camera.fov = 26;
    stage.camera.near = 1;
    stage.camera.far = 80;
    // Une colonne étroite éloigne la caméra pour garder le plateau entier à l'image.
    zoom = Math.max(1, 0.82 / (width / height));
  }

  function frame(delta: number): void {
    const ease = 1 - Math.exp(-delta * 4.5);
    current += (target - current) * ease;
    layers.forEach((group, index) => {
      // Une couche descend pendant la seconde moitié de la transition qui mène à elle.
      const landed = smooth((current - index + 0.85) / 0.8);
      group.visible = landed > 0;
      group.position.y = index * GAP + (1 - landed) * DROP;
      group.rotation.y = (1 - landed) * 0.7;
      if (index) {
        const raised = smooth((current - index + 0.45) / 0.45);
        pillars[index - 1].visible = raised > 0;
        pillars[index - 1].scale.y = Math.max(raised, 0.001);
      }
    });

    const shown = Math.max(current, 0);
    view.angle += (0.62 + shown * 0.16 + pointer.x * 0.18 - view.angle) * ease;
    view.height += (shown * 1.3 + 0.3 - view.height) * ease;
    view.distance += ((16.5 + shown * 2.8) * zoom - view.distance) * ease;
    const elevation = 0.5 - pointer.y * 0.07;
    stage.camera.position.set(
      Math.sin(view.angle) * Math.cos(elevation) * view.distance,
      view.height + Math.sin(elevation) * view.distance,
      Math.cos(view.angle) * Math.cos(elevation) * view.distance,
    );
    stage.camera.lookAt(0, view.height, 0);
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
    setProgress: (progress) => (target = progress),
    destroy: () => {
      removeEventListener('pointermove', follow);
      stage.destroy();
      Object.values(materials).forEach((material) => material.dispose());
    },
  };
}

function smooth(value: number): number {
  const t = Math.min(Math.max(value, 0), 1);
  return t * t * (3 - 2 * t);
}
