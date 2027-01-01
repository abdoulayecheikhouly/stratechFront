import { Component, input } from '@angular/core';

export type BadgeTone = 'acier' | 'cuivre' | 'gris';

const TONES: Record<BadgeTone, string> = {
  acier: 'bg-acier text-white',
  cuivre: 'bg-cuivre text-noir',
  gris: 'bg-trait text-noir',
};

@Component({
  selector: 'app-badge',
  template: `<span class="inline-block rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap" [class]="tones[tone()]"><ng-content /></span>`,
})
export class Badge {
  readonly tone = input<BadgeTone>('acier');
  protected readonly tones = TONES;
}
