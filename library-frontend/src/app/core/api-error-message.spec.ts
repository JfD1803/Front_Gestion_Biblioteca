import { HttpErrorResponse } from '@angular/common/http';
import { apiErrorMessage } from './api-error-message';

describe('apiErrorMessage', () => {
  it('prefers the backend message from an HTTP error response', () => {
    const error = new HttpErrorResponse({
      status: 400,
      error: { success: false, message: 'El nombre del autor es obligatorio.' },
    });

    expect(apiErrorMessage(error)).toBe('El nombre del autor es obligatorio.');
  });

  it('returns a readable message for a network failure', () => {
    const error = new HttpErrorResponse({ status: 0 });

    expect(apiErrorMessage(error)).toContain('No se pudo conectar con la API');
  });
});
