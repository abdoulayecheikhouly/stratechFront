import { HttpClient, httpResource } from '@angular/common/http';
import { Component, effect, inject, signal, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { firstValueFrom } from 'rxjs';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { SiteSettings } from '../../../core/models/site.model';
import { Notify } from '../../../core/services/notify';
import { SiteInfo } from '../../../core/services/site-info';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { LoadError } from '../../../shared/ui/load-error';
import { HomeSectionSettings } from './home-section';
import { Users } from './users';

const COLOR = Validators.pattern(/^#[0-9A-Fa-f]{6}$/);

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule, AdminHeading, LoadError, HomeSectionSettings, Users],
  templateUrl: './settings.html',
  host: { '(window:beforeunload)': 'warnBeforeUnload($event)' },
})
export class Settings implements HasUnsavedChanges {
  private readonly http = inject(HttpClient);
  private readonly notify = inject(Notify);
  private readonly info = inject(SiteInfo);

  private readonly homeSection = viewChild.required(HomeSectionSettings);

  protected readonly settings = httpResource<SiteSettings>(() => '/api/v1/admin/settings');
  protected readonly saving = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    siteName: ['', [Validators.required, Validators.maxLength(80)]],
    tagline: [''],
    phone: [''],
    email: ['', Validators.email],
    address: [''],
    openingHours: [''],
    accentColor: ['#DB9A55', COLOR],
    secondaryColor: ['#2C4C5D', COLOR],
    quoteEmail: ['', Validators.email],
    quoteAcknowledgement: [true],
    showPrices: [false],
    seoTitle: [''],
    seoDescription: [''],
    maintenance: [false],
  });
  protected readonly colors = [
    { control: this.form.controls.accentColor, label: 'Couleur d’accent', help: 'Boutons et repères, avec du texte noir' },
    { control: this.form.controls.secondaryColor, label: 'Couleur secondaire', help: 'Grandes sections, avec du texte blanc' },
  ];

  constructor() {
    effect(() => {
      if (this.settings.hasValue()) {
        this.form.reset(this.settings.value());
      }
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty || this.homeSection().hasUnsavedChanges();
  }

  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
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
      const saved = await firstValueFrom(this.http.put<SiteSettings>('/api/v1/admin/settings', this.form.getRawValue()));
      this.form.reset(saved);
      this.info.reload();
      this.notify.done('Réglages enregistrés.');
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }
}
