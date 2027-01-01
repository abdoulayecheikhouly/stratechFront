import { SiteInfo } from '../../core/services/site-info';
import { WhatsAppPipe } from '../../shared/ui/whatsapp.pipe';
import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { problemMessage } from '../../core/http/problem';
import { AVAILABILITY_LABELS, ProductDetail } from '../../core/models/catalog.model';
import { Notify } from '../../core/services/notify';
import { QuoteCart } from '../../core/services/quote-cart';
import { SiteTitleStrategy } from '../../core/services/site-title-strategy';
import { ProductIcon } from '../../shared/brand/product-icon';
import { Spotlight } from '../../shared/motion/spotlight.directive';
import { Badge } from '../../shared/ui/badge';
import { ContactBand } from '../../shared/ui/contact-band';
import { PricePipe } from '../../shared/ui/price.pipe';
import { ProductCard, productTone } from '../../shared/ui/product-card';
import { QuantityInput } from '../../shared/ui/quantity-input';
import { TitleStrategy } from '@angular/router';

@Component({
  selector: 'app-product-page',
  imports: [WhatsAppPipe, RouterLink, ProductIcon, Spotlight, Badge, PricePipe, ProductCard, QuantityInput, ContactBand],
  templateUrl: './product-page.html',
})
export class ProductPage {
  protected readonly site = inject(SiteInfo).site;
  readonly slug = input.required<string>();

  private readonly cart = inject(QuoteCart);
  private readonly notify = inject(Notify);
  private readonly router = inject(Router);

  protected readonly resource = httpResource<ProductDetail>(() => `/api/v1/products/${encodeURIComponent(this.slug())}`);
  protected readonly product = computed(() => (this.resource.hasValue() ? this.resource.value() : undefined));
  protected readonly error = computed(() => (this.resource.error() ? problemMessage(this.resource.error()) : ''));
  protected readonly photo = linkedSignal(() => this.product()?.images[0]);
  protected readonly quantity = linkedSignal({ source: this.slug, computation: () => 1 });

  protected readonly availability = AVAILABILITY_LABELS;
  protected readonly tone = productTone;

  constructor() {
    const title = inject(TitleStrategy) as SiteTitleStrategy;
    effect(() => {
      const product = this.product();
      if (product) {
        title.set(product.name);
      }
    });
  }

  protected async add(product: ProductDetail): Promise<void> {
    this.cart.add(product, this.quantity());
    if (await this.notify.offer(`${product.name} ajouté au devis.`, 'Voir ma demande')) {
      void this.router.navigate(['/devis']);
    }
  }
}
