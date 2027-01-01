import { afterNextRender, Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Roots } from '../../shared/brand/roots';
import { Motion } from '../../shared/motion/motion';
import { SplitHeading } from '../../shared/motion/split-heading.directive';
import { canRender3d } from '../../shared/three/can-render-3d';
import type { RootsScene } from './roots-scene';

/** Chaque extrémité du symbole mène à un métier. Coordonnées en unités du tracé (361,6 × 633,1). */
const NODES = [
  { label: 'Communication d’entreprise', fragment: 'conseil', x: 121, y: 78 },
  { label: 'Ingénierie informatique', fragment: 'infrastructure', x: 30, y: 187 },
  { label: 'Sécurité et réseaux', fragment: 'infrastructure', x: 5, y: 261 },
  { label: 'Support et maintenance', fragment: 'infrastructure', x: 2, y: 341 },
  { label: 'Développement web', fragment: 'logiciels', x: 23, y: 432 },
  { label: 'Intégration d’ERP', fragment: 'logiciels', x: 54, y: 492 },
  { label: 'Matériel informatique', fragment: 'equipements', x: 115, y: 553 },
].map(({ x, y, ...node }) => ({ ...node, left: `${(x / 361.6) * 100}%`, top: `${(y / 633.1) * 100}%` }));

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Roots, SplitHeading],
  template: `
    <section #section class="sur-noir relative overflow-hidden bg-noir text-white">
      @if (in3d()) {
        <canvas #canvas class="pointer-events-none absolute inset-0 size-full" aria-hidden="true"></canvas>
      }
      <div class="conteneur relative z-10 pt-16 pb-10 lg:flex lg:min-h-[min(54rem,calc(100dvh-6rem))] lg:items-center lg:py-20">
        <div class="lg:w-1/2">
          <h1 class="text-accroche" appSplitHeading>La technologie prend racine.</h1>
          <p class="mt-7 max-w-xl font-serif text-chapo text-gris-nuit">
            STRATECH conçoit, installe et maintient les systèmes qui relient votre entreprise : réseaux, logiciels,
            équipements et support.
          </p>
          <div class="mt-10 flex flex-wrap gap-4">
            <a routerLink="/contact" class="bouton bouton-cuivre">Demander un devis</a>
            <a routerLink="/solutions" class="bouton bouton-contour">Voir nos solutions</a>
          </div>
        </div>
      </div>

      <div class="relative z-10 ml-auto h-96 w-max translate-x-px lg:absolute lg:inset-y-8 lg:right-0 lg:h-auto">
        <div #box class="relative aspect-[361.6/633.1] h-full text-gris">
          @if (!in3d()) {
            <app-roots grow="load" class="h-full" />
          }
          <ul class="hidden text-white xl:block">
            @for (node of nodes; track node.label; let index = $index) {
              <li class="absolute" [style.left]="node.left" [style.top]="node.top" data-node data-intro>
                <span data-label class="block">
                  <a
                    routerLink="/solutions"
                    [fragment]="node.fragment"
                    class="group absolute right-0 flex translate-x-2 -translate-y-1/2 items-center gap-5 py-2 whitespace-nowrap hover:text-cuivre"
                    (pointerenter)="scene?.highlight(index)"
                    (pointerleave)="scene?.highlight(null)"
                    (focus)="scene?.highlight(index)"
                    (blur)="scene?.highlight(null)"
                  >
                    {{ node.label }}
                    <span class="size-4 rounded-full bg-cuivre transition-transform group-hover:scale-150"></span>
                  </a>
                </span>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class Hero {
  protected readonly nodes = NODES;
  protected readonly in3d = signal(canRender3d());
  protected scene?: RootsScene;

  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly box = viewChild.required<ElementRef<HTMLElement>>('box');
  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    const motion = inject(Motion);

    afterNextRender(() => {
      void this.start3d();
      const list = this.box().nativeElement.querySelector('ul')!;
      void motion.run(list, this.destroyRef, ({ gsap }) => {
        gsap.fromTo(
          '[data-node]',
          { autoAlpha: 0, x: 16 },
          { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.08, delay: 1.5, ease: 'power2.out' },
        );
      });
    });
  }

  private async start3d(): Promise<void> {
    const canvas = this.canvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    try {
      const { createRootsScene } = await import('./roots-scene');
      if (this.destroyRef.destroyed) {
        return;
      }
      const box = this.box().nativeElement;
      const scene = createRootsScene({
        canvas,
        section: this.section().nativeElement,
        box,
        labels: [...box.querySelectorAll<HTMLElement>('[data-label]')],
      });
      this.scene = scene;
      this.destroyRef.onDestroy(() => scene.destroy());
    } catch {
      // Scène impossible à charger ou à créer : on affiche le symbole en SVG.
      this.in3d.set(false);
    }
  }
}
