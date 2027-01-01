import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { Confirm } from '../../shared/ui/confirm-dialog';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChanges: CanDeactivateFn<HasUnsavedChanges> = (component) =>
  !component.hasUnsavedChanges() ||
  inject(Confirm).ask({
    title: 'Quitter sans enregistrer ?',
    text: 'Vos modifications sur cette page seront perdues.',
    action: 'Quitter la page',
  });
