import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, Subscription, finalize } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { apiErrorMessage } from '../../../core/api-error-message';
import { Loan } from '../models/loan.model';
import { LoanService } from '../services/loan.service';

@Component({
  standalone: true,
  selector: 'app-loan-list',
  imports: [DatePipe, FormsModule, RouterLink],
  templateUrl: './loan-list.component.html',
})
export class LoanListComponent implements OnInit {
  private readonly service = inject(LoanService);
  private readonly connection = inject(ApiConnectionService);
  private readonly destroyRef = inject(DestroyRef);
  private requestSubscription?: Subscription;
  private pendingOperations = 0;

  readonly loans = toSignal(this.service.loans$, { initialValue: [] as Loan[] });
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  searchTerm = '';

  get filteredLoans(): Loan[] {
    const term = this.searchTerm.trim().toLocaleLowerCase();
    return this.loans().filter((loan) => loan.userName.toLocaleLowerCase().includes(term));
  }

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load(true));
    this.load();
  }

  load(forceRefresh = false): void {
    this.runRequest(this.service.list(forceRefresh));
  }

  bookId(loan: Loan): string {
    return typeof loan.bookId === 'string' ? loan.bookId : loan.bookId.title;
  }

  returnLoan(loan: Loan): void {
    if (!window.confirm(`¿Registrar devolución para ${loan.userName}?`)) return;
    this.runMutation(this.service.returnLoan(loan._id));
  }

  remove(loan: Loan): void {
    if (!window.confirm(`¿Eliminar el préstamo de ${loan.userName}?`)) return;
    this.runMutation(this.service.delete(loan._id));
  }

  private runRequest<T>(request: Observable<T>): void {
    this.requestSubscription?.unsubscribe();
    this.startOperation();
    this.requestSubscription = request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.finishOperation()),
    ).subscribe({
      next: () => this.errorMessage.set(''),
      error: (error: unknown) => this.errorMessage.set(apiErrorMessage(error)),
    });
  }

  private runMutation<T>(request: Observable<T>): void {
    this.requestSubscription?.unsubscribe();
    this.startOperation();
    request.pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.finishOperation()),
    ).subscribe({
      next: () => {
        this.errorMessage.set('');
        this.requestSubscription?.unsubscribe();
        this.load();
      },
      error: (error: unknown) => this.errorMessage.set(apiErrorMessage(error)),
    });
  }

  private startOperation(): void {
    this.pendingOperations += 1;
    this.loading.set(true);
  }

  private finishOperation(): void {
    this.pendingOperations -= 1;
    this.loading.set(this.pendingOperations > 0);
  }

}
