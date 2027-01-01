import { Component, input } from '@angular/core';

export interface ServiceItem {
  name: string;
  text: string;
}

@Component({
  selector: 'app-service-list',
  host: { class: 'block' },
  template: `
    <ul>
      @for (item of items(); track item.name) {
        <li class="grid gap-x-10 gap-y-2 border-t border-trait py-6 md:grid-cols-[5fr_6fr]">
          <h3 class="text-xl leading-snug">{{ item.name }}</h3>
          <p class="text-gris">{{ item.text }}</p>
        </li>
      }
    </ul>
  `,
})
export class ServiceList {
  readonly items = input.required<ServiceItem[]>();
}
