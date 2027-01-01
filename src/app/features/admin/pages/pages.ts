import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { firstValueFrom } from 'rxjs';
import { PagePlacement, PublicationStatus, SitePage } from '../../../core/models/site.model';
import { Notify } from '../../../core/services/notify';
import { SiteInfo } from '../../../core/services/site-info';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { Badge } from '../../../shared/ui/badge';
import { Confirm } from '../../../shared/ui/confirm-dialog';
import { LoadError } from '../../../shared/ui/load-error';

const PLACEMENTS: Record<PagePlacement, string> = { MENU: 'Menu', FOOTER: 'Pied de page', HIDDEN: 'Lien direct seulement' };

@Component({
  selector: 'app-pages',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, AdminHeading, Badge, LoadError],
  template: `
    <app-admin-heading title="Pages du site"><button type="button" class="bouton bouton-noir" (click)="edit(null)">Ajouter une page</button></app-admin-heading>
    @if (pages.error()) {
      <app-load-error [error]="pages.error()" (retry)="pages.reload()" />
    }
    <section class="panneau overflow-x-auto">
      <table class="tableau">
        <thead><tr><th>Page</th><th>Adresse</th><th>Emplacement</th><th>Statut</th><th><span class="sr-only">Actions</span></th></tr></thead>
        <tbody>
          @for (page of list(); track page.id) {
            <tr [class.bg-gris-clair]="editing() && page.id === selected()?.id">
              <td data-label="Page" class="titre font-semibold">{{ page.title }}</td>
              <td data-label="Adresse">{{ path(page) }}</td>
              <td data-label="Emplacement">{{ placements[page.placement] }}</td>
              <td data-label="Statut"><app-badge [tone]="page.status === 'PUBLISHED' ? 'acier' : 'gris'">{{ page.status === 'PUBLISHED' ? 'Publiée' : 'Brouillon' }}</app-badge></td>
              <td class="text-right"><button type="button" class="lien" [attr.aria-label]="'Modifier ' + page.title" (click)="edit(page)">Modifier</button></td>
            </tr>
          }
        </tbody>
      </table>
    </section>

    @if (editing()) {
      <form class="panneau mt-6 grid gap-5 sm:grid-cols-2" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h2 class="text-xl sm:col-span-2">{{ selected() ? 'Modifier la page' : 'Nouvelle page' }}</h2>
        <mat-form-field>
          <mat-label>Titre</mat-label>
          <input matInput formControlName="title" required />
          <mat-error>Indiquez le titre de la page.</mat-error>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Ordre</mat-label>
          <input matInput type="number" min="0" formControlName="position" />
        </mat-form-field>
        <mat-form-field>
          <mat-label>Emplacement du lien</mat-label>
          <mat-select formControlName="placement">
            @for (placement of placementList; track placement[0]) {
              <mat-option [value]="placement[0]">{{ placement[1] }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field>
          <mat-label>Statut</mat-label>
          <mat-select formControlName="status">
            <mat-option value="PUBLISHED">Publiée</mat-option>
            <mat-option value="DRAFT">Brouillon</mat-option>
          </mat-select>
        </mat-form-field>
        @if (selected()?.builtIn) {
          <p class="text-sm text-gris sm:col-span-2">Le contenu de cette page fait partie du site. Le statut et l’emplacement agissent sur son lien dans la navigation.</p>
        } @else {
          <mat-form-field class="sm:col-span-2">
            <mat-label>Contenu</mat-label>
            <textarea matInput rows="12" formControlName="content" maxlength="20000"></textarea>
            <mat-hint>Texte simple, une ligne vide entre deux paragraphes</mat-hint>
          </mat-form-field>
        }
        <div class="flex flex-wrap items-center gap-5 sm:col-span-2">
          <button class="bouton bouton-cuivre" [disabled]="saving()">Enregistrer</button>
          <button type="button" class="lien" (click)="editing.set(false)">Fermer</button>
          @if (selected(); as page) {
            @if (!page.builtIn) {
              <button type="button" class="lien text-erreur" (click)="remove(page)">Supprimer</button>
            }
          }
        </div>
      </form>
    }
  `,
})
export class Pages {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(Notify);
  private readonly confirm = inject(Confirm);
  private readonly info = inject(SiteInfo);

  protected readonly pages = httpResource<SitePage[]>(() => '/api/v1/admin/pages');
  protected readonly list = computed(() => (this.pages.hasValue() ? this.pages.value() : []));
  protected readonly selected = signal<SitePage | null>(null);
  protected readonly editing = signal(false);
  protected readonly saving = signal(false);
  protected readonly placements = PLACEMENTS;
  protected readonly placementList = Object.entries(PLACEMENTS);

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    slug: [''],
    content: [''],
    placement: ['FOOTER' as PagePlacement],
    status: ['DRAFT' as PublicationStatus],
    position: [0, Validators.min(0)],
  });

  protected path(page: SitePage): string {
    return SiteInfo.path(page.slug, page.builtIn);
  }

  protected edit(page: SitePage | null): void {
    this.selected.set(page);
    this.form.reset(page ?? { position: this.list().length + 1 });
    this.editing.set(true);
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }
    const page = this.selected();
    const body = this.form.getRawValue();
    this.saving.set(true);
    try {
      await firstValueFrom(
        page ? this.http.put(`/api/v1/admin/pages/${page.id}`, body) : this.http.post('/api/v1/admin/pages', body),
      );
      this.refresh('Page enregistrée.');
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }

  protected async remove(page: SitePage): Promise<void> {
    const confirmed = await this.confirm.ask({
      title: `Supprimer « ${page.title} » ?`,
      text: 'La page et son contenu seront définitivement effacés.',
      action: 'Supprimer la page',
    });
    if (!confirmed) {
      return;
    }
    try {
      await firstValueFrom(this.http.delete(`/api/v1/admin/pages/${page.id}`));
      this.refresh('Page supprimée.');
    } catch (error) {
      this.notify.error(error);
    }
  }

  private refresh(message: string): void {
    this.notify.done(message);
    this.editing.set(false);
    this.pages.reload();
    this.info.reload();
  }
}
