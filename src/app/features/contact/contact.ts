import { WhatsAppPipe } from '../../shared/ui/whatsapp.pipe';
import { Component, inject, signal } from '@angular/core';
import { SiteInfo } from '../../core/services/site-info';
import { Roots } from '../../shared/brand/roots';
import { PhoneLinkPipe } from '../../shared/ui/phone-link.pipe';
import { QuoteForm } from '../../shared/ui/quote-form';
import { QuoteSent } from '../../shared/ui/quote-sent';

@Component({
  selector: 'app-contact',
  imports: [WhatsAppPipe, QuoteForm, QuoteSent, Roots, PhoneLinkPipe],
  template: `
    <div class="grid lg:grid-cols-[minmax(0,42%)_1fr]">
      <div class="relative overflow-hidden bg-noir px-5 py-16 text-white sm:px-8 lg:px-20 lg:py-24">
        <app-roots grow="load" class="absolute top-[42%] -right-32 hidden h-[46rem] text-gris lg:block" />
        <div class="relative">
          <h1 class="text-titre">Parlons de votre projet</h1>
          <p class="mt-5 max-w-sm text-gris-nuit">Un besoin précis ou une première question ? Écrivez-nous, nous reviendrons vers vous.</p>
          <dl class="mt-10 space-y-5">
            @if (site().phone; as phone) {
              <div><dt class="font-semibold">Téléphone</dt><dd><a class="text-gris-nuit underline-offset-4 hover:underline" [href]="phone | phoneLink">{{ phone }}</a></dd></div>
              <div><dt class="font-semibold">WhatsApp</dt><dd><a target="_blank" rel="noopener noreferrer" class="text-gris-nuit underline-offset-4 hover:underline" [href]="phone | whatsapp">{{ phone }}</a></dd></div>
            }
            @if (site().email; as email) {
              <div><dt class="font-semibold">E-mail</dt><dd><a class="text-gris-nuit underline-offset-4 hover:underline" [href]="'mailto:' + email">{{ email }}</a></dd></div>
            }
            @if (site().address; as address) {
              <div><dt class="font-semibold">Adresse</dt><dd class="max-w-64 text-gris-nuit">{{ address }}</dd></div>
            }
            @if (site().openingHours; as hours) {
              <div><dt class="font-semibold">Horaires</dt><dd class="text-gris-nuit">{{ hours }}</dd></div>
            }
          </dl>
        </div>
      </div>
      <div class="px-5 py-16 sm:px-8 lg:px-20 lg:py-24">
        <div class="max-w-2xl">
          @if (sentNumber(); as number) {
            <app-quote-sent [number]="number" />
          } @else {
            <h2 class="mb-7 text-xl">Demander un devis</h2>
            <app-quote-form (sent)="sentNumber.set($event)" />
          }
        </div>
      </div>
    </div>
  `,
})
export class Contact {
  protected readonly site = inject(SiteInfo).site;
  protected readonly sentNumber = signal('');
}
