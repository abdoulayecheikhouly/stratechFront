import { Component, computed, input } from '@angular/core';

/** Illustrations affichées tant qu'un produit n'a pas de photo. */
export const PRODUCT_ICONS: Record<string, { label: string; path: string }> = {
  portable: {
    label: 'Ordinateur portable',
    path: 'M20 16V7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9m16 0H4m16 0 1.28 2.55a1 1 0 0 1-.9 1.45H3.62a1 1 0 0 1-.9-1.45L4 16',
  },
  ecran: { label: 'Écran', path: 'M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 21h8M12 17v4' },
  imprimante: {
    label: 'Imprimante',
    path: 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 9V3h12v6M6 14h12v8H6z',
  },
  commutateur: {
    label: 'Commutateur réseau',
    path: 'M4 8h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 11v2M9 11v2M12 11v2M16 12h2',
  },
  serveur: {
    label: 'Serveur',
    path: 'M4 3h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 13h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zM6 7h1M6 17h1',
  },
  camera: {
    label: 'Caméra',
    path: 'M5 5h9a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM16 7.5 21 6v5l-5-1.5M9 12v4a2 2 0 0 1-2 2H3M3 15v6',
  },
  lecteur: {
    label: 'Lecteur de badge',
    path: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM9 6h6M10 11v.5M14 11v.5M10 15v.5M14 15v.5',
  },
  projecteur: {
    label: 'Vidéoprojecteur',
    path: 'M4 7h16a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM18 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6 11h3M6 17v2M18 17v2',
  },
  micro: {
    label: 'Microphone',
    path: 'M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v1a7 7 0 0 1-14 0v-1M12 18v4M8 22h8',
  },
  logiciel: {
    label: 'Logiciel',
    path: 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 9h18M7 12.5l2.5 2L7 16.5M13 16.5h4',
  },
  colis: { label: 'Colis', path: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9' },
};

@Component({
  selector: 'app-product-icon',
  host: { class: 'block', 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 24 24" class="size-full" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
      <path [attr.d]="path()" />
    </svg>
  `,
})
export class ProductIcon {
  readonly name = input.required<string>();
  protected readonly path = computed(() => (PRODUCT_ICONS[this.name()] ?? PRODUCT_ICONS['colis']).path);
}
