import { afterNextRender, Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Roots } from '../../shared/brand/roots';
import { Motion } from '../../shared/motion/motion';
import { SplitHeading } from '../../shared/motion/split-heading.directive';

/** Chaque extrémité du symbole mène à un métier. Coordonnées en unités du tracé (361,6 × 633,1). */
const NODES = [
  { label: 'Communication d’entreprise', fragment: 'conseil', x: 115, y: 75 },
  { label: 'Ingénierie informatique', fragment: 'infrastructure', x: 28, y: 190 },
  { label: 'Sécurité et réseaux', fragment: 'infrastructure', x: 5, y: 261 },
  { label: 'Support et maintenance', fragment: 'infrastructure', x: 1, y: 342 },
  { label: 'Développement web', fragment: 'logiciels', x: 23, y: 432 },
  { label: 'Intégration d’ERP', fragment: 'logiciels', x: 54, y: 492 },
  { label: 'Matériel informatique', fragment: 'equipements', x: 113, y: 557 },
].map(({ x, y, ...node }) => ({ ...node, left: `${(x / 361.6) * 100}%`, top: `${(y / 633.1) * 100}%` }));

@Component({
  selector: 'app-hero',
  imports: [RouterLink, Roots, SplitHeading],
  template: `
    <section class="sur-noir relative overflow-hidden bg-noir text-white">
      <div class="conteneur relative z-10 pt-16 pb-10 lg:flex lg:min-h-[min(54rem,calc(100dvh-6rem))] lg:items-center lg:py-20">
        <div class="lg:w-[46%] xl:w-1/2">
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

      <div class="relative ml-auto h-96 w-max translate-x-px lg:absolute lg:inset-y-8 lg:right-0 lg:h-auto">
        <div class="relative h-full text-gris">
          <app-roots grow="load" class="h-full" />
          <ul class="hidden text-white lg:block">
            @for (node of nodes; track node.label) {
              <li class="absolute" [style.left]="node.left" [style.top]="node.top" data-node data-intro>
                <a [routerLink]="'/solutions'" [fragment]="node.fragment" class="group absolute right-0 flex translate-x-2 -translate-y-1/2 items-center gap-4 py-2 whitespace-nowrap hover:text-cuivre">
                  {{ node.label }}
                  <span class="size-4 rounded-full bg-cuivre transition-transform group-hover:scale-150"></span>
                </a>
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

  constructor() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const motion = inject(Motion);
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const list = host.querySelector('ul');
      if (!list) {
        return;
      }
      void motion.run(list, destroyRef, ({ gsap }) => {
        gsap.fromTo(
          '[data-node]',
          { autoAlpha: 0, x: 16 },
          { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.08, delay: 1.3, ease: 'power2.out' },
        );
      });
    });
  }
}
