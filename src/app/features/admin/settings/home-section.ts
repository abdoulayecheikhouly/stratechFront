import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormArray, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { firstValueFrom } from 'rxjs';
import { Category } from '../../../core/models/catalog.model';
import { HomeCard, HomeSection } from '../../../core/models/site.model';
import { Notify } from '../../../core/services/notify';
import { SiteInfo } from '../../../core/services/site-info';
import { LoadError } from '../../../shared/ui/load-error';

const MAX_CARDS = 6;

@Component({
  selector: 'app-home-section-settings',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, LoadError],
  template: `
    <form class="panneau" aria-labelledby="blocs-accueil" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <h2 id="blocs-accueil" class="text-xl">Blocs de l’accueil</h2>
      <p class="mt-1 text-sm text-gris">Chaque bloc montre une image et mène à une catégorie du catalogue.</p>
      @if (section.error()) {
        <app-load-error class="mt-4 block" [error]="section.error()" (retry)="section.reload()" />
      } @else {
        <mat-form-field class="mt-5 w-full">
          <mat-label>Titre de la section</mat-label>
          <input matInput formControlName="title" maxlength="100" required />
          <mat-error>Indiquez le titre de la section.</mat-error>
        </mat-form-field>

        <ol formArrayName="cards">
          @for (card of cards.controls; track card; let index = $index; let first = $first; let last = $last) {
            <li [formGroupName]="index" class="grid gap-5 border-t border-trait py-6 md:grid-cols-[14rem_1fr]">
              <div>
                <div class="grid aspect-[3/2] place-items-center overflow-hidden rounded bg-gris-clair text-sm text-gris">
                  @if (card.controls.image.value; as image) {
                    <img [src]="image" alt="" class="size-full object-cover" />
                  } @else {
                    Motif STRATECH
                  }
                </div>
                <div class="mt-1 flex flex-wrap items-center gap-x-5 text-sm">
                  <label class="lien flex min-h-11 cursor-pointer items-center focus-within:outline-3 focus-within:outline-cuivre">
                    {{ uploading() === index ? 'Envoi…' : card.controls.image.value ? 'Changer l’image' : 'Ajouter une image' }}
                    <input #file type="file" class="sr-only" accept="image/jpeg,image/png,image/webp" [attr.aria-label]="'Image du bloc ' + (index + 1)" [disabled]="uploading() !== null" (change)="upload(file, index)" />
                  </label>
                  @if (card.controls.image.value) {
                    <button type="button" class="lien min-h-11" [attr.aria-label]="'Retirer l’image du bloc ' + (index + 1)" (click)="setImage(index, null)">Retirer</button>
                  }
                </div>
              </div>
              <div class="grid min-w-0 content-start gap-4">
                <mat-form-field><mat-label>Titre</mat-label><input matInput formControlName="title" maxlength="80" required /><mat-error>Indiquez le titre du bloc.</mat-error></mat-form-field>
                <mat-form-field><mat-label>Texte</mat-label><textarea matInput rows="2" formControlName="text" maxlength="200"></textarea></mat-form-field>
                <mat-form-field>
                  <mat-label>Catégorie ouverte au clic</mat-label>
                  <mat-select formControlName="categoryId">
                    <mat-option [value]="null">Tout le catalogue</mat-option>
                    @for (category of categoryList(); track category.id) {
                      <mat-option [value]="category.id">{{ category.name }}{{ category.published ? '' : ' (masquée)' }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
                <div class="flex flex-wrap gap-x-5 text-sm">
                  @if (!first) {
                    <button type="button" class="lien min-h-11" [attr.aria-label]="'Monter le bloc ' + (index + 1)" (click)="move(index, -1)">Monter</button>
                  }
                  @if (!last) {
                    <button type="button" class="lien min-h-11" [attr.aria-label]="'Descendre le bloc ' + (index + 1)" (click)="move(index, 1)">Descendre</button>
                  }
                  <button type="button" class="lien min-h-11 text-erreur" [attr.aria-label]="'Supprimer le bloc ' + (index + 1)" (click)="remove(index)">Supprimer</button>
                </div>
              </div>
            </li>
          } @empty {
            <li class="border-t border-trait py-6 text-gris">Aucun bloc : la section n’apparaît pas sur l’accueil.</li>
          }
        </ol>

        <div class="flex flex-wrap items-center gap-5 border-t border-trait pt-5">
          <button class="bouton bouton-cuivre" [disabled]="saving() || uploading() !== null || !section.hasValue()">{{ saving() ? 'Enregistrement…' : 'Enregistrer les blocs' }}</button>
          @if (cards.length < maxCards) {
            <button type="button" class="lien min-h-11" (click)="add()">Ajouter un bloc</button>
          }
        </div>
      }
    </form>
  `,
})
export class HomeSectionSettings {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(Notify);
  private readonly info = inject(SiteInfo);
  private readonly builder = inject(NonNullableFormBuilder);

  protected readonly section = httpResource<HomeSection>(() => '/api/v1/admin/settings/home');
  private readonly categories = httpResource<Category[]>(() => '/api/v1/admin/categories');
  protected readonly categoryList = computed(() => (this.categories.hasValue() ? this.categories.value() : []));
  protected readonly saving = signal(false);
  protected readonly uploading = signal<number | null>(null);
  protected readonly maxCards = MAX_CARDS;

  protected readonly form = this.builder.group({
    title: ['', Validators.required],
    cards: new FormArray<ReturnType<HomeSectionSettings['cardGroup']>>([]),
  });
  protected readonly cards = this.form.controls.cards;

  constructor() {
    effect(() => {
      if (this.section.hasValue()) {
        this.fill(this.section.value());
      }
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  protected add(): void {
    this.cards.push(this.cardGroup({ title: '', text: '', image: null, categoryId: null }));
    this.form.markAsDirty();
  }

  protected remove(index: number): void {
    this.cards.removeAt(index);
    this.form.markAsDirty();
  }

  protected move(index: number, step: 1 | -1): void {
    const card = this.cards.at(index);
    this.cards.removeAt(index);
    this.cards.insert(index + step, card);
    this.form.markAsDirty();
  }

  protected setImage(index: number, image: string | null): void {
    this.cards.at(index).controls.image.setValue(image);
    this.form.markAsDirty();
  }

  protected async upload(field: HTMLInputElement, index: number): Promise<void> {
    const file = field.files?.[0];
    if (!file) {
      return;
    }
    const card = this.cards.at(index);
    const body = new FormData();
    body.append('file', file);
    field.value = '';
    this.uploading.set(index);
    try {
      const { url } = await firstValueFrom(this.http.post<{ url: string }>('/api/v1/admin/media', body));
      // Le bloc a pu être déplacé pendant l'envoi : on écrit dans le bloc, pas à sa position.
      card.controls.image.setValue(url);
      this.form.markAsDirty();
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.uploading.set(null);
    }
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.notify.done('Corrigez les champs signalés, puis enregistrez.');
      return;
    }
    this.saving.set(true);
    try {
      this.fill(await firstValueFrom(this.http.put<HomeSection>('/api/v1/admin/settings/home', this.form.getRawValue())));
      this.info.reload();
      this.notify.done('Blocs de l’accueil enregistrés.');
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }

  private fill({ title, cards }: HomeSection): void {
    this.form.controls.title.setValue(title);
    this.cards.clear();
    cards.forEach((card) => this.cards.push(this.cardGroup(card)));
    this.form.markAsPristine();
    this.form.markAsUntouched();
  }

  private cardGroup(card: HomeCard) {
    return this.builder.group({
      title: [card.title, Validators.required],
      text: [card.text],
      image: [card.image],
      categoryId: [card.categoryId],
    });
  }
}
