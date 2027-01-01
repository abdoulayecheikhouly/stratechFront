import { Component, input } from '@angular/core';
import { QUOTE_STATUS_LABELS, QuoteStatus } from '../../../core/models/quote.model';
import { Badge, BadgeTone } from '../../../shared/ui/badge';

const TONES: Record<QuoteStatus, BadgeTone> = { NEW: 'cuivre', IN_PROGRESS: 'acier', DONE: 'gris' };

@Component({
  selector: 'app-quote-status-badge',
  imports: [Badge],
  template: `<app-badge [tone]="tones[status()]">{{ labels[status()] }}</app-badge>`,
})
export class QuoteStatusBadge {
  readonly status = input.required<QuoteStatus>();
  protected readonly tones = TONES;
  protected readonly labels = QUOTE_STATUS_LABELS;
}
