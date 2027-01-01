import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, input, numberAttribute } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AVAILABILITY_LABELS, Category, Paged, ProductSummary } from '../../../core/models/catalog.model';
import { PublicationStatus } from '../../../core/models/site.model';
import { Notify } from '../../../core/services/notify';
import { ProductIcon } from '../../../shared/brand/product-icon';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { Badge } from '../../../shared/ui/badge';
import { Confirm } from '../../../shared/ui/confirm-dialog';
import { LoadError } from '../../../shared/ui/load-error';
import { Pagination } from '../../../shared/ui/pagination';
import { productTone } from '../../../shared/ui/product-card';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, ProductIcon, AdminHeading, Badge, LoadError, Pagination],
  template: `
    <app-admin-heading title="Produits"><a routerLink="nouveau" class="bouton bouton-noir">Ajouter un produit</a></app-admin-heading>
    <section class="panneau">
      <div class="grid gap-4 sm:grid-cols-3">
        <mat-form-field>
          <mat-label>Rechercher</mat-label>
          <input #term matInput type="search" placeholder="Nom ou référence" [value]="q() ?? ''" (change)="filter({ q: term.value.trim() || null })" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Catégorie</mat-label>
          <mat-select [value]="categorie() ?? ''" (selectionChange)="filter({ categorie: $event.value || null })">
            <mat-option value="">Toutes</mat-option>
            @for (category of categoryList(); track category.id) {
              <mat-option [value]="category.slug">{{ category.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Statut</mat-label>
          <mat-select [value]="statut() ?? ''" (selectionChange)="filter({ statut: $event.value || null })">
            <mat-option value="">Tous</mat-option>
            <mat-option value="PUBLISHED">Publié</mat-option>
            <mat-option value="DRAFT">Brouillon</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      @if (products.error()) {
        <app-load-error class="mt-6 block" [error]="products.error()" (retry)="products.reload()" />
      } @else if (result(); as found) {
        @if (found.content.length) {
          <div class="mt-4 overflow-x-auto">
            <table class="tableau">
              <thead><tr><th>Produit</th><th>Catégorie</th><th>Disponibilité</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr></thead>
              <tbody>
                @for (product of found.content; track product.id) {
                  <tr>
                    <td data-label="Produit" class="titre">
                      <a class="flex items-center gap-3 sm:min-w-56 font-semibold hover:underline" [routerLink]="[product.id]">
                        <span class="grid size-11 shrink-0 place-items-center overflow-hidden rounded" [class]="tone(product.id)">
                          @if (product.image; as image) {
                            <img [src]="image" alt="" class="size-full object-cover" />
                          } @else {
                            <app-product-icon [name]="product.icon" class="size-6" />
                          }
                        </span>
                        {{ product.name }}
                      </a>
                    </td>
                    <td data-label="Catégorie">{{ product.categoryName }}</td>
                    <td data-label="Disponibilité"><app-badge [tone]="product.availability === 'IN_STOCK' ? 'acier' : 'cuivre'">{{ availability[product.availability] }}</app-badge></td>
                    <td data-label="Statut"><app-badge [tone]="product.status === 'PUBLISHED' ? 'acier' : 'gris'">{{ product.status === 'PUBLISHED' ? 'Publié' : 'Brouillon' }}</app-badge></td>
                    <td class="text-right whitespace-nowrap">
                      <a class="lien mr-4" [routerLink]="[product.id]" [attr.aria-label]="'Modifier ' + product.name">Modifier</a>
                      <button type="button" class="lien text-erreur" [attr.aria-label]="'Supprimer ' + product.name" (click)="remove(product)">Supprimer</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="mt-5 flex flex-wrap items-center justify-between gap-4">
            <p class="text-sm text-gris">{{ found.content.length }} affichés sur {{ found.totalElements }}</p>
            <app-pagination [current]="page()" [total]="found.totalPages" />
          </div>
        } @else {
          <p class="mt-6 text-gris">Aucun produit ne correspond. Modifiez les filtres ou ajoutez un produit.</p>
        }
      }
    </section>
  `,
})
export class ProductList {
  readonly q = input<string>();
  readonly categorie = input<string>();
  readonly statut = input<PublicationStatus>();
  readonly page = input(1, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 1)) });

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notify = inject(Notify);
  private readonly confirm = inject(Confirm);

  private readonly categories = httpResource<Category[]>(() => '/api/v1/admin/categories');
  protected readonly categoryList = computed(() => (this.categories.hasValue() ? this.categories.value() : []));
  protected readonly products = httpResource<Paged<ProductSummary>>(() => ({
    url: '/api/v1/admin/products',
    params: {
      q: this.q() ?? '',
      category: this.categorie() ?? '',
      ...(this.statut() ? { status: this.statut()! } : {}),
      page: this.page() - 1,
    },
  }));
  protected readonly result = computed(() => (this.products.hasValue() ? this.products.value() : undefined));

  protected readonly availability = AVAILABILITY_LABELS;
  protected readonly tone = productTone;

  protected filter(params: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams: { ...params, page: null }, queryParamsHandling: 'merge' });
  }

  protected async remove(product: ProductSummary): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Supprimer « ${product.name} » ?`,
      text: 'Le produit disparaît du catalogue. Les demandes de devis déjà reçues gardent son nom.',
      action: 'Supprimer le produit',
    });
    if (!confirmed) {
      return;
    }
    try {
      await firstValueFrom(this.http.delete(`/api/v1/admin/products/${product.id}`));
      this.notify.done('Produit supprimé.');
      this.products.reload();
    } catch (error) {
      this.notify.error(error);
    }
  }
}
