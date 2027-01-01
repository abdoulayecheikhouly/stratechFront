import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input } from '@angular/core';
import { TitleStrategy } from '@angular/router';
import { SitePage } from '../../core/models/site.model';
import { SiteTitleStrategy } from '../../core/services/site-title-strategy';
import { NotFound } from '../not-found/not-found';

/** Pages écrites dans l'administration (mentions légales, confidentialité…), en texte simple. */
@Component({
  selector: 'app-content-page',
  imports: [NotFound],
  template: `
    @if (page(); as page) {
      <article class="conteneur min-h-[60dvh] py-16 lg:py-24">
        <h1 class="text-titre">{{ page.title }}</h1>
        <div class="mt-8 max-w-[68ch] leading-relaxed whitespace-pre-line">{{ page.content }}</div>
      </article>
    } @else if (resource.error()) {
      <app-not-found />
    } @else {
      <div class="conteneur min-h-[60dvh] py-24" role="status">Chargement de la page…</div>
    }
  `,
})
export class ContentPage {
  readonly slug = input.required<string>();
  protected readonly resource = httpResource<SitePage>(() => `/api/v1/pages/${encodeURIComponent(this.slug())}`);
  protected readonly page = computed(() => (this.resource.hasValue() ? this.resource.value() : undefined));

  constructor() {
    const title = inject(TitleStrategy) as SiteTitleStrategy;
    effect(() => {
      const page = this.page();
      if (page) {
        title.set(page.title);
      }
    });
  }
}
