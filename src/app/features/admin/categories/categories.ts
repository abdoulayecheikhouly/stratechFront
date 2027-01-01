import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { firstValueFrom } from 'rxjs';
import { Category } from '../../../core/models/catalog.model';
import { Notify } from '../../../core/services/notify';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { Badge } from '../../../shared/ui/badge';
import { Confirm } from '../../../shared/ui/confirm-dialog';
import { LoadError } from '../../../shared/ui/load-error';

@Component({
  selector: 'app-categories',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatSlideToggleModule, AdminHeading, Badge, LoadError],
  template: `
    <app-admin-heading title="Catégories"><button type="button" class="bouton bouton-noir" (click)="edit(null)">Ajouter une catégorie</button></app-admin-heading>
    @if (categories.error()) {
      <app-load-error [error]="categories.error()" (retry)="categories.reload()" />
    }
    <div class="grid items-start gap-6 xl:grid-cols-[1fr_22rem]">
      <section class="panneau overflow-x-auto" aria-labelledby="liste">
        <h2 id="liste" class="text-xl">Ordre d’affichage sur le site</h2>
        <table class="tableau mt-4">
          <thead><tr><th>Ordre</th><th>Catégorie</th><th>Produits</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr></thead>
          <tbody>
            @for (category of list(); track category.id) {
              <tr [class.bg-gris-clair]="category.id === selected()?.id">
                <td data-label="Ordre">{{ category.position }}</td>
                <td data-label="Catégorie" class="titre font-semibold">{{ category.name }}</td>
                <td data-label="Produits">{{ category.productCount }}</td>
                <td data-label="Statut"><app-badge [tone]="category.published ? 'acier' : 'gris'">{{ category.published ? 'Publiée' : 'Masquée' }}</app-badge></td>
                <td class="text-right"><button type="button" class="lien" [attr.aria-label]="'Modifier ' + category.name" (click)="edit(category)">Modifier</button></td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <form class="panneau grid gap-5" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2 class="text-xl">{{ selected() ? 'Modifier la catégorie' : 'Nouvelle catégorie' }}</h2>
        <mat-form-field>
          <mat-label>Nom</mat-label>
          <input matInput formControlName="name" required />
          <mat-error>Indiquez le nom de la catégorie.</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Adresse de la page</mat-label>
          <input matInput formControlName="slug" />
          <mat-hint>Vide : créée à partir du nom</mat-hint>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Catégorie parente</mat-label>
          <mat-select formControlName="parentId">
            <mat-option [value]="null">Aucune</mat-option>
            @for (category of parents(); track category.id) {
              <mat-option [value]="category.id">{{ category.name }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Ordre d’affichage</mat-label>
          <input matInput type="number" min="0" formControlName="position" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Description</mat-label>
          <textarea matInput rows="3" formControlName="description" maxlength="500"></textarea>
        </mat-form-field>
        <mat-slide-toggle formControlName="published">Afficher sur le site</mat-slide-toggle>
        <div class="flex flex-wrap items-center gap-5">
          <button class="bouton bouton-cuivre" [disabled]="saving()">Enregistrer</button>
          @if (selected(); as category) {
            <button type="button" class="lien text-erreur" (click)="remove(category)">Supprimer</button>
          }
        </div>
      </form>
    </div>
  `,
})
export class Categories {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(Notify);
  private readonly confirm = inject(Confirm);

  protected readonly categories = httpResource<Category[]>(() => '/api/v1/admin/categories');
  protected readonly list = computed(() => (this.categories.hasValue() ? this.categories.value() : []));
  protected readonly selected = signal<Category | null>(null);
  protected readonly parents = computed(() => this.list().filter((category) => category.id !== this.selected()?.id));
  protected readonly saving = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    slug: [''],
    description: [''],
    parentId: [null as number | null],
    position: [0, Validators.min(0)],
    published: [true],
  });

  constructor() {
    effect(() => {
      if (this.categories.hasValue() && !this.selected() && this.form.pristine) {
        this.edit(null);
      }
    });
  }

  protected edit(category: Category | null): void {
    this.selected.set(category);
    this.form.reset(
      category
        ? { ...category, description: category.description ?? '' }
        : { position: Math.max(0, ...this.list().map((item) => item.position)) + 1 },
    );
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const current = this.selected();
    const body = this.form.getRawValue();
    this.saving.set(true);
    try {
      const saved = await firstValueFrom(
        current
          ? this.http.put<Category>(`/api/v1/admin/categories/${current.id}`, body)
          : this.http.post<Category>('/api/v1/admin/categories', body),
      );
      this.notify.done('Catégorie enregistrée.');
      this.categories.reload();
      this.edit(saved);
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }

  protected async remove(category: Category): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Supprimer « ${category.name} » ?`,
      text: 'Cette action est définitive. La catégorie doit être vide.',
      action: 'Supprimer la catégorie',
    });
    if (!confirmed) {
      return;
    }
    try {
      await firstValueFrom(this.http.delete(`/api/v1/admin/categories/${category.id}`));
      this.notify.done('Catégorie supprimée.');
      this.categories.reload();
      this.edit(null);
    } catch (error) {
      this.notify.error(error);
    }
  }
}
