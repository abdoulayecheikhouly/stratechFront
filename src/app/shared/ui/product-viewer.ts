import { Component, input, linkedSignal, signal } from '@angular/core';
import { ProductIcon } from '../brand/product-icon';
import { Spotlight } from '../motion/spotlight.directive';
import { Tilt } from '../motion/tilt.directive';
import { Icon } from './icon';

const STEP = 10;
const MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-STEP, 0],
  ArrowRight: [STEP, 0],
  ArrowUp: [0, -STEP],
  ArrowDown: [0, STEP],
};

const clamp = (value: number): number => Math.min(100, Math.max(0, value));

/**
 * Photos d'un produit. À la souris, la photo s'incline et grossit sous le pointeur.
 * Au doigt ou au clavier, la loupe agrandit la photo, puis on la déplace.
 */
@Component({
  selector: 'app-product-viewer',
  imports: [ProductIcon, Spotlight, Tilt, Icon],
  host: { class: 'block' },
  template: `
    @if (photo(); as url) {
      <div class="relative">
        <div appTilt [tiltMax]="enlarged() ? 0 : 6">
          <div class="tilt-card relative aspect-[4/3] overflow-hidden bg-gris-clair" [class.touch-none]="enlarged()" (pointermove)="drag($event)">
            <img
              [src]="url"
              [alt]="name()"
              draggable="false"
              class="tilt-zoom tilt-zoom-fort size-full object-contain mix-blend-multiply"
              [class.agrandie]="enlarged()"
              [style.transform-origin]="enlarged() ? x() + '% ' + y() + '%' : null"
            />
          </div>
        </div>
        <button
          type="button"
          class="absolute right-3 bottom-3 grid size-12 place-items-center rounded bg-cuivre text-noir"
          [attr.aria-pressed]="enlarged()"
          aria-label="Agrandir la photo"
          (click)="toggle()"
          (keydown)="move($event)"
        >
          <app-icon [name]="enlarged() ? 'fermer' : 'recherche'" />
        </button>
      </div>
    } @else {
      <div appTilt [tiltMax]="6">
        <div appSpotlight class="tilt-card relative grid aspect-[4/3] place-items-center overflow-hidden" [class]="tone()">
          <app-product-icon [name]="icon()" class="tilt-front size-1/2" />
        </div>
      </div>
    }

    @if (images().length > 1) {
      <ul class="mt-4 grid grid-cols-4 gap-4">
        @for (url of images(); track url; let index = $index) {
          <li>
            <button
              type="button"
              class="block aspect-[4/3] w-full overflow-hidden border-2 bg-gris-clair"
              [class]="url === photo() ? 'border-acier' : 'border-transparent hover:border-trait'"
              [attr.aria-pressed]="url === photo()"
              [attr.aria-label]="'Photo ' + (index + 1)"
              (click)="show(url)"
            >
              <img [src]="url" alt="" class="size-full object-contain mix-blend-multiply" />
            </button>
          </li>
        }
      </ul>
    }
  `,
})
export class ProductViewer {
  readonly images = input.required<string[]>();
  readonly name = input.required<string>();
  readonly icon = input.required<string>();
  readonly tone = input.required<string>();

  protected readonly photo = linkedSignal<string | undefined>(() => this.images()[0]);
  protected readonly enlarged = signal(false);
  protected readonly x = signal(50);
  protected readonly y = signal(50);

  protected show(url: string): void {
    this.photo.set(url);
    this.enlarged.set(false);
  }

  protected toggle(): void {
    this.x.set(50);
    this.y.set(50);
    this.enlarged.update((value) => !value);
  }

  /** La souris vise un point ; le doigt, lui, tire la photo dans son sens. */
  protected drag(event: PointerEvent): void {
    if (!this.enlarged()) {
      return;
    }
    const frame = event.currentTarget as HTMLElement;
    if (event.pointerType === 'touch') {
      this.x.update((value) => clamp(value - (event.movementX / frame.clientWidth) * 80));
      this.y.update((value) => clamp(value - (event.movementY / frame.clientHeight) * 80));
      return;
    }
    const box = frame.getBoundingClientRect();
    this.x.set(clamp(((event.clientX - box.left) / box.width) * 100));
    this.y.set(clamp(((event.clientY - box.top) / box.height) * 100));
  }

  protected move(event: KeyboardEvent): void {
    const step = MOVES[event.key];
    if (this.enlarged() && step) {
      event.preventDefault();
      this.x.update((value) => clamp(value + step[0]));
      this.y.update((value) => clamp(value + step[1]));
    } else if (event.key === 'Escape') {
      this.enlarged.set(false);
    }
  }
}
