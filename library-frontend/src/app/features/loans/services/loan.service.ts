import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { collectionData, itemData } from '../../../core/api-response.model';
import { Loan, LoanInput } from '../models/loan.model';
import { LoanRepository } from '../repositories/loan.repository';

@Injectable({ providedIn: 'root' })
export class LoanService {
  private readonly repository = inject(LoanRepository);
  private readonly connection = inject(ApiConnectionService);
  private readonly state = new BehaviorSubject<Loan[]>([]);
  private loaded = false;
  private listRequest?: Observable<Loan[]>;
  readonly loans$ = this.state.asObservable();

  list(forceRefresh = false): Observable<Loan[]> {
    if (this.listRequest) return this.listRequest;
    if (this.loaded && !forceRefresh) return of(this.state.value);
    const request = this.connection.track(this.repository.getAll()).pipe(
      map(collectionData),
      tap((loans) => {
        this.state.next(loans);
        this.loaded = true;
      }),
      finalize(() => { this.listRequest = undefined; }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.listRequest = request;
    return request;
  }
  get(id: string): Observable<Loan> { return this.connection.track(this.repository.getById(id)).pipe(map(itemData)); }
  save(input: LoanInput): Observable<Loan> {
    if (!input.userName.trim() || !input.bookId) return throwError(() => new Error('El nombre del lector y el libro son obligatorios.'));
    return this.connection.track(this.repository.create(input)).pipe(map(itemData), tap((loan) => this.state.next([loan, ...this.state.value])));
  }
  returnLoan(id: string): Observable<Loan> {
    return this.connection.track(this.repository.returnLoan(id)).pipe(map(itemData), tap((loan) => this.upsert(loan)));
  }
  delete(id: string): Observable<unknown> {
    return this.connection.track(this.repository.delete(id)).pipe(tap(() => this.state.next(this.state.value.filter((loan) => loan._id !== id))));
  }
  private upsert(loan: Loan): void {
    this.state.next([loan, ...this.state.value.filter((item) => item._id !== loan._id)]);
  }
}
