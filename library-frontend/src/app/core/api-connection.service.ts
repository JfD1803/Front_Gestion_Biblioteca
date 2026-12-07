import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, Subject, BehaviorSubject, TimeoutError, defer, finalize, tap, timeout } from 'rxjs';
import { apiErrorMessage } from './api-error-message';

export type ApiConnectionState = 'connecting' | 'connected' | 'error';

export interface ApiConnectionStatus {
  state: ApiConnectionState;
  loading: boolean;
  slow: boolean;
  message: string;
}

export const INITIAL_API_CONNECTION_STATUS: ApiConnectionStatus = {
  state: 'connecting',
  loading: false,
  slow: false,
  message: 'El estado de conexión se actualizará al consultar la API.',
};

const API_REQUEST_TIMEOUT_MS = 90_000;

@Injectable({ providedIn: 'root' })
export class ApiConnectionService {
  private readonly statusSubject = new BehaviorSubject<ApiConnectionStatus>(INITIAL_API_CONNECTION_STATUS);
  private readonly retrySubject = new Subject<void>();
  private pendingRequests = 0;
  private slowRequests = 0;
  private state: ApiConnectionState = 'connecting';
  private lastErrorMessage = '';

  readonly status$ = this.statusSubject.asObservable();
  readonly retryRequests$ = this.retrySubject.asObservable();

  track<T>(request: Observable<T>): Observable<T> {
    return defer(() => {
      this.pendingRequests += 1;
      this.state = 'connecting';
      this.publish();

      let isSlow = false;
      const slowTimer = setTimeout(() => {
        isSlow = true;
        this.slowRequests += 1;
        this.publish();
      }, 3000);

      return request.pipe(
        timeout({ first: API_REQUEST_TIMEOUT_MS }),
        tap({
          next: () => {
            this.state = 'connected';
            this.lastErrorMessage = '';
            this.publish();
          },
          error: (error: unknown) => {
            this.state = error instanceof HttpErrorResponse || error instanceof TimeoutError ? 'error' : 'connected';
            this.lastErrorMessage = error instanceof TimeoutError
              ? 'La API no respondió en 90 segundos. Puede estar iniciándose; reintenta la consulta.'
              : error instanceof HttpErrorResponse
                ? apiErrorMessage(error)
                : '';
            this.publish();
          },
        }),
        finalize(() => {
          clearTimeout(slowTimer);
          this.pendingRequests -= 1;
          if (isSlow) this.slowRequests -= 1;
          this.publish();
        }),
      );
    });
  }

  retry(): void {
    if (this.statusSubject.value.state === 'error' && this.pendingRequests === 0) {
      this.retrySubject.next();
    }
  }

  private publish(): void {
    const loading = this.pendingRequests > 0;
    const slow = this.slowRequests > 0;
    const message = slow
      ? 'La API está tardando en responder; puede estar iniciándose. Espera un momento.'
      : this.state === 'error'
        ? this.lastErrorMessage
        : loading
          ? this.state === 'connected'
            ? 'API conectada; cargando datos...'
            : 'Conectando con la API...'
          : this.state === 'connected'
            ? 'Conexión con la API establecida.'
            : INITIAL_API_CONNECTION_STATUS.message;

    this.statusSubject.next({ state: this.state, loading, slow, message });
  }
}
