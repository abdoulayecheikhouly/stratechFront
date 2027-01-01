import { Component, input } from '@angular/core';
import { Roots } from '../brand/roots';
import { SplitHeading } from '../motion/split-heading.directive';

@Component({
  selector: 'app-page-banner',
  imports: [Roots, SplitHeading],
  template: `
    <header class="sur-noir relative overflow-hidden text-white" [class]="tone() === 'acier' ? 'bg-acier' : 'bg-noir'">
      @if (roots()) {
        <app-roots grow="load" class="absolute -top-1/4 -right-24 hidden h-[150%] sm:block sm:opacity-30 lg:right-0 lg:h-[165%] lg:opacity-100" [class]="tone() === 'acier' ? 'text-cuivre' : 'text-gris'" />
      }
      <div class="conteneur relative flex flex-wrap items-end justify-between gap-8 py-18 lg:py-26">
        <div class="max-w-4xl">
          <h1 class="text-accroche" appSplitHeading>{{ title() }}</h1>
          <p class="mt-6 max-w-2xl font-serif text-chapo" [class.text-gris-nuit]="tone() === 'noir'">{{ intro() }}</p>
        </div>
        <ng-content />
      </div>
    </header>
  `,
})
export class PageBanner {
  readonly title = input.required<string>();
  readonly intro = input.required<string>();
  readonly tone = input<'noir' | 'acier'>('noir');
  readonly roots = input(true);
}
