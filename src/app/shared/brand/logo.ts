import { Component } from '@angular/core';
import { ROOTS_PATH, WORD_STRA, WORD_TECH } from './brand-paths';

/** Version sur fond noir. La charte fixe une largeur minimale de 80 px. */
@Component({
  selector: 'app-logo',
  template: `
    <svg viewBox="0 0 1146 456" width="130" height="52" role="img" aria-label="STRATECH">
      <path [attr.d]="roots" fill="#6f6f6e" transform="scale(0.72)" />
      @for (path of stra; track path) {
        <path [attr.d]="path" fill="#fff" />
      }
      @for (path of tech; track path) {
        <path [attr.d]="path" fill="#6f6f6e" />
      }
    </svg>
  `,
})
export class Logo {
  protected readonly roots = ROOTS_PATH;
  protected readonly stra = WORD_STRA;
  protected readonly tech = WORD_TECH;
}
