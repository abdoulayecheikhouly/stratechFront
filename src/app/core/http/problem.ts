import { HttpErrorResponse } from '@angular/common/http';

/** Traduit une erreur HTTP en phrase utile. Le backend répond au format RFC 9457 (detail, errors). */
export function problemMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'L’action n’a pas abouti. Réessayez.';
  }
  if (error.status === 0 || error.status === 504) {
    return 'Le serveur ne répond pas. Vérifiez votre connexion, puis réessayez.';
  }
  if (error.status === 429) {
    return 'Trop d’essais rapprochés. Attendez une minute, puis réessayez.';
  }
  return error.error?.detail ?? 'L’action n’a pas abouti. Réessayez.';
}

export function fieldErrors(error: unknown): Record<string, string> {
  return error instanceof HttpErrorResponse ? (error.error?.errors ?? {}) : {};
}
