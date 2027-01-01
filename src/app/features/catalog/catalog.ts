import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { problemMessage } from '../../core/http/problem';
import { Availability, AVAILABILITY_LABELS, Category, Paged, ProductSummary } from '../../core/models/catalog.model';
import { ContactBand } from '../../shared/ui/contact-band';
import { Icon } from '../../shared/ui/icon';
import { PageBanner } from '../../shared/ui/page-banner';
import { Pagination } from '../../shared/ui/pagination';
import { ProductCard } from '../../shared/ui/product-card';

/** Tous les filtres sont dans l'URL : une recherche se partage et se retrouve avec le bouton Précédent. */
@Component({
  selector: 'app-catalog',
  imports: [RouterLink, PageBanner, ProductCard, Pagination, ContactBand, Icon],
  templateUrl: './catalog.html',
})
export class Catalog {
  readonly categorie = input<string>();
  readonly q = input<string>();
  readonly disponibilite = input<Availability>();
  readonly tri = input<string>();
  readonly page = input(1, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 1)) });

  private readonly router = inject(Router);

  protected readonly categories = httpResource<Category[]>(() => '/api/v1/categories', { defaultValue: [] });
  protected readonly products = httpResource<Paged<ProductSummary>>(() => ({
    url: '/api/v1/products',
    params: {
      q: this.q() ?? '',
      category: this.categorie() ?? '',
      ...(this.disponibilite() ? { availability: this.disponibilite()! } : {}),
      sort: this.tri() === 'recents' ? 'NEWEST' : 'NAME',
      page: this.page() - 1,
    },
  }));

  protected readonly title = computed(
    () => this.categoryList().find((category) => category.slug === this.categorie())?.name ?? 'Tous les produits',
  );
  protected readonly categoryList = computed(() => (this.categories.hasValue() ? this.categories.value() : []));
  protected readonly result = computed(() => (this.products.hasValue() ? this.products.value() : undefined));
  protected readonly error = computed(() => (this.products.error() ? problemMessage(this.products.error()) : ''));
  protected readonly filtered = computed(() => !!(this.q() || this.categorie() || this.disponibilite()));

  protected readonly availabilities = Object.entries(AVAILABILITY_LABELS);

  protected filter(params: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams: { ...params, page: null }, queryParamsHandling: 'merge' });
  }

  protected search(event: Event, term: string): void {
    event.preventDefault();
    this.filter({ q: term.trim() || null });
  }
}
