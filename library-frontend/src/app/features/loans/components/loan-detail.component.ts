import { DatePipe } from '@angular/common';
import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Loan } from '../models/loan.model';
import { LoanService } from '../services/loan.service';

@Component({
  standalone: true,
  selector: 'app-loan-detail',
  imports: [DatePipe, RouterLink],
  templateUrl: './loan-detail.component.html',
})
export class LoanDetailComponent implements OnInit {
  private readonly service = inject(LoanService);
  private readonly connection = inject(ApiConnectionService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  loan?: Loan;
  errorMessage = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.load();
  }
  private load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMessage = 'No se indicó el préstamo.'; return; }
    this.service.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (loan) => { this.loan = loan; this.errorMessage = ''; },
      error: (error: unknown) => { this.errorMessage = error instanceof Error ? error.message : 'No se encontró el préstamo.'; },
    });
  }
  bookTitle(loan: Loan): string { return typeof loan.bookId === 'string' ? loan.bookId : loan.bookId.title; }
}
