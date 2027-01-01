import {
  Color,
  Material,
  Mesh,
  NeutralToneMapping,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Texture,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const MAX_PIXEL_RATIO = 1.75;

export interface StageHooks {
  resize(width: number, height: number): void;
  /** delta et time en secondes. */
  frame(delta: number, time: number): void;
}

/** Cadre commun des scènes : taille, boucle d'affichage arrêtée hors de l'écran, libération de la mémoire. */
export class Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera();
  readonly renderer: WebGLRenderer;

  private readonly environment: Texture;
  private readonly sizeObserver: ResizeObserver;
  private readonly viewObserver: IntersectionObserver;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly hooks: StageHooks,
  ) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_PIXEL_RATIO));
    this.renderer.toneMapping = NeutralToneMapping;

    const generator = new PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.environment = generator.fromScene(room, 0.04).texture;
    this.scene.environment = this.environment;
    room.dispose();
    generator.dispose();

    this.sizeObserver = new ResizeObserver(() => this.resize());
    this.viewObserver = new IntersectionObserver(([entry]) => this.play(entry.isIntersecting));
  }

  start(): void {
    this.resize();
    this.sizeObserver.observe(this.canvas.parentElement!);
    this.viewObserver.observe(this.canvas);
  }

  destroy(): void {
    this.renderer.setAnimationLoop(null);
    this.sizeObserver.disconnect();
    this.viewObserver.disconnect();
    this.scene.traverse((object) => {
      if (object instanceof Mesh) {
        object.geometry.dispose();
        ([] as Material[]).concat(object.material).forEach((material) => material.dispose());
      }
    });
    this.environment.dispose();
    this.renderer.dispose();
  }

  private play(visible: boolean): void {
    if (!visible) {
      this.renderer.setAnimationLoop(null);
      return;
    }
    let previous: number | undefined;
    this.renderer.setAnimationLoop((now) => {
      // Après une pause, on évite un grand saut dans l'animation.
      const delta = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.05);
      previous = now;
      this.hooks.frame(delta, now / 1000);
      this.renderer.render(this.scene, this.camera);
    });
  }

  private resize(): void {
    const { clientWidth, clientHeight } = this.canvas.parentElement!;
    if (!clientWidth || !clientHeight) {
      return;
    }
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.camera.aspect = clientWidth / clientHeight;
    this.hooks.resize(clientWidth, clientHeight);
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
  }
}

/** Lit une couleur de la charte, telle que réglée dans l'administration. */
export function brandColor(name: 'cuivre' | 'acier' | 'noir' | 'gris'): Color {
  return new Color(getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim());
}
