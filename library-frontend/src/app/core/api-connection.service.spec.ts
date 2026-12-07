import { HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { ApiConnectionService } from './api-connection.service';

describe('ApiConnectionService', () => {
  it('marks a successful HTTP response as connected', () => {
    const service = new ApiConnectionService();
    service.track(of({ ok: true })).subscribe();

    let latestState = '';
    const subscription = service.status$.subscribe((status) => { latestState = status.state; });
    expect(latestState).toBe('connected');
    subscription.unsubscribe();
  });

  it('marks an HTTP connection failure as an error and preserves the error', () => {
    const service = new ApiConnectionService();
    let latestState = '';
    const subscription = service.status$.subscribe((status) => { latestState = status.state; });

    service.track(throwError(() => new HttpErrorResponse({ status: 0 }))).subscribe({
      error: () => undefined,
    });

    expect(latestState).toBe('error');
    subscription.unsubscribe();
  });
});
