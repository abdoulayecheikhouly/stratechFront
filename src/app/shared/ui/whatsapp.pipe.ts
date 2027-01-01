import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'whatsapp' })
export class WhatsAppPipe implements PipeTransform {
  transform(phone: string, product?: string, quantity = 1): string {
    const text = product
      ? `Bonjour STRATECH, pouvez-vous confirmer le prix et la disponibilité de « ${product} » pour une quantité de ${quantity} ?`
      : 'Bonjour STRATECH, je souhaite obtenir un renseignement.';
    return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
  }
}
