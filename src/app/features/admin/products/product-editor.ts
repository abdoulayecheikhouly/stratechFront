import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { HasUnsavedChanges } from '../../../core/guards/unsaved-changes.guard';
import { Availability, Category, ProductDetail } from '../../../core/models/catalog.model';
import { PublicationStatus } from '../../../core/models/site.model';
import { Notify } from '../../../core/services/notify';
import { PRODUCT_ICONS, ProductIcon } from '../../../shared/brand/product-icon';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { Icon } from '../../../shared/ui/icon';
import { LoadError } from '../../../shared/ui/load-error';

const MAX_PHOTOS = 8;

@Component({
  selector: 'app-product-editor',
  imports: [ReactiveFormsModule, RouterLink, MatFormFieldModule, MatInputModule, MatSelectModule, AdminHeading, ProductIcon, Icon, LoadError],
  templateUrl: './product-editor.html',
  host: { '(window:beforeunload)': 'warnBeforeUnload($event)' },
})
export class ProductEditor implements HasUnsavedChanges {
  /** Identifiant du produit, ou "nouveau". */
  readonly id = input.required<string>();

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notify = inject(Notify);
  private readonly builder = inject(NonNullableFormBuilder);

  protected readonly form = this.builder.group({
    name: ['', [Validators.required, Validators.maxLength(160)]],
    categoryId: [null as number | null, Validators.required],
    reference: ['', Validators.maxLength(60)],
    description: ['', Validators.maxLength(4000)],
    icon: ['colis'],
    status: ['DRAFT' as PublicationStatus],
    availability: ['IN_STOCK' as Availability],
    price: [null as number | null, Validators.min(0)],
    specs: this.builder.array<ReturnType<ProductEditor['specGroup']>>([]),
  });

  protected readonly isNew = computed(() => this.id() === 'nouveau');
  protected readonly product = httpResource<ProductDetail>(() =>
    this.isNew() ? undefined : `/api/v1/admin/products/${this.id()}`,
  );
  private readonly categories = httpResource<Category[]>(() => '/api/v1/admin/categories');
  protected readonly categoryList = computed(() => (this.categories.hasValue() ? this.categories.value() : []));

  protected readonly images = signal<string[]>([]);
  protected readonly uploading = signal(false);
  protected readonly saving = signal(false);
  protected readonly icons = Object.entries(PRODUCT_ICONS);
  protected readonly maxPhotos = MAX_PHOTOS;

  constructor() {
    effect(() => {
      if (this.product.hasValue()) {
        this.fill(this.product.value());
      }
    });
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  protected warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.form.dirty) {
      event.preventDefault();
    }
  }

  protected addSpec(): void {
    this.form.controls.specs.push(this.specGroup('', ''));
    this.form.markAsDirty();
  }

  protected removeSpec(index: number): void {
    this.form.controls.specs.removeAt(index);
    this.form.markAsDirty();
  }

  protected removeImage(url: string): void {
    this.images.update((images) => images.filter((image) => image !== url));
    this.form.markAsDirty();
  }

  protected async upload(field: HTMLInputElement): Promise<void> {
    const files = [...(field.files ?? [])].slice(0, MAX_PHOTOS - this.images().length);
    field.value = '';
    this.uploading.set(true);
    try {
      for (const file of files) {
        const body = new FormData();
        body.append('file', file);
        const { url } = await firstValueFrom(this.http.post<{ url: string }>('/api/v1/admin/media', body));
        this.images.update((images) => [...images, url]);
        this.form.markAsDirty();
      }
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.uploading.set(false);
    }
  }

  protected async save(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.saving()) {
      return;
    }
    this.saving.set(true);
    const body = { ...this.form.getRawValue(), images: this.images() };
    try {
      const request = this.isNew()
        ? this.http.post<ProductDetail>('/api/v1/admin/products', body)
        : this.http.put<ProductDetail>(`/api/v1/admin/products/${this.id()}`, body);
      await firstValueFrom(request);
      this.form.markAsPristine();
      this.notify.done('Produit enregistré.');
      await this.router.navigate(['/admin/produits']);
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }

  private fill(product: ProductDetail): void {
    this.form.controls.specs.clear();
    product.specs.forEach((spec) => this.form.controls.specs.push(this.specGroup(spec.label, spec.value)));
    this.form.patchValue({
      name: product.name,
      categoryId: product.categoryId,
      reference: product.reference ?? '',
      description: product.description,
      icon: product.icon,
      status: product.status,
      availability: product.availability,
      price: product.price,
    });
    this.images.set(product.images);
    this.form.markAsPristine();
  }

  private specGroup(label: string, value: string) {
    return this.builder.group({
      label: [label, [Validators.required, Validators.maxLength(80)]],
      value: [value, [Validators.required, Validators.maxLength(200)]],
    });
  }
}
