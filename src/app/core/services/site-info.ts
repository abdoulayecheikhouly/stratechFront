import { DOCUMENT } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { computed, effect, inject, Injectable } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { Site } from '../models/site.model';

/** Valeurs affichées avant la réponse de l'API, ou si elle est injoignable. */
const FALLBACK: Site = {
  siteName: 'STRATECH',
  tagline: 'Rooted in connectivity',
  phone: '+221 76 284 72 45',
  email: 'contact@stratech.com',
  address: '',
  openingHours: '',
  accentColor: '#DB9A55',
  secondaryColor: '#2C4C5D',
  showPrices: false,
  seoTitle: 'STRATECH : réseaux, logiciels et équipements',
  seoDescription: 'STRATECH conçoit, installe et maintient les systèmes qui relient votre entreprise.',
  maintenance: false,
  menu: [
    { title: 'Accueil', slug: 'accueil', builtIn: true },
    { title: 'Solutions', slug: 'solutions', builtIn: true },
    { title: 'Produits', slug: 'produits', builtIn: true },
    { title: 'Entreprise', slug: 'entreprise', builtIn: true },
  ],
  footer: [],
};

@Injectable({ providedIn: 'root' })
export class SiteInfo {
  private readonly resource = httpResource<Site>(() => '/api/v1/site');
  private readonly root = inject(DOCUMENT).documentElement;
  private readonly meta = inject(Meta);

  readonly site = computed(() => (this.resource.hasValue() ? this.resource.value() : FALLBACK));

  constructor() {
    effect(() => {
      const site = this.site();
      this.root.style.setProperty('--color-cuivre', site.accentColor);
      this.root.style.setProperty('--color-acier', site.secondaryColor);
      this.meta.updateTag({ name: 'description', content: site.seoDescription });
    });
  }

  reload(): void {
    this.resource.reload();
  }

  static path(slug: string, builtIn: boolean): string {
    if (!builtIn) {
      return `/pages/${slug}`;
    }
    return slug === 'accueil' ? '/' : `/${slug}`;
  }
}
