import { afterNextRender, Component, DestroyRef, ElementRef, inject, input, output, viewChild } from '@angular/core';
import { Motion } from '../../shared/motion/motion';

/** Affiche la pile en 3D et la fait avancer avec les sections [data-step] de l'élément donné. */
@Component({
  selector: 'app-layers-stage',
  host: { class: 'block overflow-hidden bg-noir', 'aria-hidden': 'true' },
  template: `<canvas #canvas class="block size-full"></canvas>`,
})
export class LayersStage {
  readonly steps = input.required<HTMLElement>();
  readonly failed = output<void>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  constructor() {
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(async () => {
      try {
        const { createLayersScene } = await import('./layers-scene');
        if (destroyRef.destroyed) {
          return;
        }
        const scene = createLayersScene(this.canvas().nativeElement);
        destroyRef.onDestroy(() => scene.destroy());

        const sections = [...this.steps().querySelectorAll<HTMLElement>('[data-step]')];
        await motion.run(this.steps(), destroyRef, ({ ScrollTrigger }) => {
          sections.slice(1).forEach((section, index) => {
            ScrollTrigger.create({
              trigger: section,
              start: 'top 85%',
              end: 'top 25%',
              onUpdate: ({ progress }) => scene.setProgress(index + progress),
              onRefresh: ({ progress }) => progress > 0 && scene.setProgress(index + progress),
            });
          });
        });
      } catch {
        this.failed.emit();
      }
    });
  }
}
