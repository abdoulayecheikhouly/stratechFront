import { Component, input } from '@angular/core';

@Component({
  selector: 'app-admin-heading',
  template: `
    <div class="mb-7 flex min-h-13 flex-wrap items-center justify-between gap-4">
      <h1 class="text-[2rem] leading-tight tracking-tight">{{ title() }}</h1>
      <ng-content />
    </div>
  `,
})
export class AdminHeading {
  readonly title = input.required<string>();
}
