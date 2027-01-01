import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/** La page courante vit dans l'URL (?page=2) : le bouton Précédent du navigateur fonctionne. */
@Component({
  selector: 'app-pagination',
  imports: [RouterLink],
  template: `
    @if (total() > 1) {
      <nav aria-label="Pagination" class="flex flex-wrap gap-2">
        @for (number of numbers(); track number) {
          <a
            class="grid size-11 place-items-center rounded border font-semibold"
            [class]="number === current() ? 'border-noir bg-noir text-white' : 'border-trait bg-white hover:border-noir'"
            [routerLink]="[]"
            [queryParams]="{ page: number === 1 ? null : number }"
            queryParamsHandling="merge"
            [attr.aria-current]="number === current() ? 'page' : null"
            [attr.aria-label]="'Page ' + number"
            >{{ number }}</a
          >
        }
      </nav>
    }
  `,
})
export class Pagination {
  readonly current = input.required<number>();
  readonly total = input.required<number>();

  protected readonly numbers = computed(() => {
    const start = Math.max(1, Math.min(this.current() - 3, this.total() - 6));
    return Array.from({ length: Math.min(7, this.total()) }, (_, index) => start + index);
  });
}
