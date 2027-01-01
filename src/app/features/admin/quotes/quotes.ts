import { DatePipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, linkedSignal, numberAttribute, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { Paged } from '../../../core/models/catalog.model';
import { Quote, QUOTE_STATUS_LABELS, QuoteStatus } from '../../../core/models/quote.model';
import { Notify } from '../../../core/services/notify';
import { AdminHeading } from '../../../shared/ui/admin-heading';
import { LoadError } from '../../../shared/ui/load-error';
import { Pagination } from '../../../shared/ui/pagination';
import { QuoteStatusBadge } from './quote-status-badge';

@Component({
  selector: 'app-quotes',
  imports: [ReactiveFormsModule, DatePipe, MatFormFieldModule, MatInputModule, MatSelectModule, AdminHeading, LoadError, Pagination, QuoteStatusBadge],
  templateUrl: './quotes.html',
})
export class Quotes {
  readonly q = input<string>();
  readonly statut = input<QuoteStatus>();
  readonly page = input(1, { transform: (value: unknown) => Math.max(1, numberAttribute(value, 1)) });

  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notify = inject(Notify);

  protected readonly quotes = httpResource<Paged<Quote>>(() => ({
    url: '/api/v1/admin/quotes',
    params: { q: this.q() ?? '', ...(this.statut() ? { status: this.statut()! } : {}), page: this.page() - 1 },
  }));
  protected readonly result = computed(() => (this.quotes.hasValue() ? this.quotes.value() : undefined));
  protected readonly selected = linkedSignal<Paged<Quote> | undefined, Quote | undefined>({
    source: this.result,
    computation: (result, previous) =>
      result ? (result.content.find((quote) => quote.id === previous?.value?.id) ?? result.content[0]) : previous?.value,
  });
  protected readonly mailto = computed(() => {
    const quote = this.selected();
    return quote ? `mailto:${quote.email}?subject=${encodeURIComponent(`Votre demande ${quote.number}`)}` : '';
  });

  protected readonly statuses = Object.entries(QUOTE_STATUS_LABELS);
  protected readonly saving = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    status: ['NEW' as QuoteStatus],
    internalNote: [''],
  });

  constructor() {
    effect(() => {
      const quote = this.selected();
      if (quote) {
        this.form.reset({ status: quote.status, internalNote: quote.internalNote });
      }
    });
  }

  protected filter(params: Record<string, string | null>): void {
    void this.router.navigate([], { queryParams: { ...params, page: null }, queryParamsHandling: 'merge' });
  }

  protected summary(quote: Quote): string {
    return quote.items.length ? quote.items.map((item) => item.productName).join(', ') : quote.topic || 'Message';
  }

  protected async save(quote: Quote): Promise<void> {
    this.saving.set(true);
    try {
      await firstValueFrom(this.http.put(`/api/v1/admin/quotes/${quote.id}`, this.form.getRawValue()));
      this.notify.done('Demande mise à jour.');
      this.quotes.reload();
    } catch (error) {
      this.notify.error(error);
    } finally {
      this.saving.set(false);
    }
  }
}
