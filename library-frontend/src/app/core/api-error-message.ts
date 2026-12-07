import { HttpErrorResponse } from '@angular/common/http';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function apiErrorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    const body: unknown = error.error;
    if (typeof body === 'string' && body.trim()) return body.trim();

    if (isRecord(body) && typeof body['message'] === 'string' && body['message'].trim()) {
      return body['message'].trim();
    }

    if (error.status === 0) {
      return 'No se pudo conectar con la API. Comprueba tu conexión e inténtalo de nuevo.';
    }

    const statusText = error.statusText.trim();
    return statusText
      ? `La API respondió con el error ${error.status}: ${statusText}.`
      : `La API respondió con el error ${error.status}.`;
  }

  if (error instanceof Error && error.message.trim()) return error.message.trim();
  if (typeof error === 'string' && error.trim()) return error.trim();
  return 'No se pudo completar la operación.';
}
