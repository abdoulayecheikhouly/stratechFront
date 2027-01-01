import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SiteInfo } from '../../core/services/site-info';
import { Roots } from '../../shared/brand/roots';
import { Tilt } from '../../shared/motion/tilt.directive';
import { ContactBand } from '../../shared/ui/contact-band';
import { ServiceItem, ServiceList } from '../../shared/ui/service-list';
import { ConnectionSteps } from './connection-steps';
import { Hero } from './hero';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Hero, ServiceList, ConnectionSteps, Roots, ContactBand, Tilt],
  templateUrl: './home.html',
})
export class Home {
  protected readonly site = inject(SiteInfo).site;

  protected readonly services: ServiceItem[] = [
    { name: 'Ingénierie informatique', text: 'Étude, conception et installation de systèmes informatiques adaptés à votre activité.' },
    { name: 'Support et maintenance', text: 'Assistance aux utilisateurs, entretien du parc et amélioration continue.' },
    { name: 'Développement web et applicatif', text: 'Sites internet, applications mobiles et outils métier sur mesure.' },
    { name: 'Intégration d’ERP', text: 'Mise en place et gestion de votre logiciel de gestion intégré.' },
    { name: 'Sécurité et réseaux', text: 'Réseaux d’entreprise, protection des accès et télésurveillance.' },
    { name: 'Communication d’entreprise', text: 'Télécommunications, multimédia et supports de communication.' },
    { name: 'Matériel informatique', text: 'Fourniture d’ordinateurs, d’accessoires, de logiciels et de matériel de conférence.' },
  ];

  /** Motifs utilisés quand un bloc n'a pas d'image. */
  protected readonly patterns = [
    { tone: 'bg-noir text-gris', roots: 'top-[-20%] left-[30%] h-[185%]' },
    { tone: 'bg-acier text-cuivre', roots: 'top-[-68%] left-[5%] h-[228%]' },
    { tone: 'bg-cuivre text-noir', roots: 'top-[7%] left-[42%] h-[135%]' },
  ];
}
