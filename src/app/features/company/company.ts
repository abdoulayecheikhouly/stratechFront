import { Component } from '@angular/core';
import { Roots } from '../../shared/brand/roots';
import { ContactBand } from '../../shared/ui/contact-band';
import { PageBanner } from '../../shared/ui/page-banner';

@Component({
  selector: 'app-company',
  imports: [PageBanner, ContactBand, Roots],
  templateUrl: './company.html',
})
export class Company {
  protected readonly parts = [
    { name: 'Les ramifications', text: 'Les flux redistribués : information, données, énergie et communications.', place: 'lg:left-0 lg:top-[30%]', line: 'left-full w-[calc(50vw-29rem)] max-w-44 min-w-16' },
    { name: 'Les racines', text: 'Les réseaux et les connexions. Elles alimentent, relient et stabilisent l’ensemble.', place: 'lg:left-0 lg:top-[68.3%]', line: 'left-full w-[calc(50vw-29rem)] max-w-44 min-w-16' },
    { name: 'Le tronc central', text: 'Le serveur, le noyau système et le centre de traitement. Toutes les connexions y convergent.', place: 'lg:right-0 lg:top-[47.4%]', line: 'right-full mr-6 w-36' },
  ];
}
