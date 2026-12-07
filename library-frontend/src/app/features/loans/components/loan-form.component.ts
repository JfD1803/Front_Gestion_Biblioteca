import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Book } from '../../books/models/book.model';
import { BookService } from '../../books/services/book.service';
import { LoanInput } from '../models/loan.model';
import { LoanService } from '../services/loan.service';

@Component({
  standalone: true,
  selector: 'app-loan-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './loan-form.component.html',
})
export class LoanFormComponent implements OnInit {
  private readonly service = inject(LoanService);
  private readonly connection = inject(ApiConnectionService);
  private readonly booksService = inject(BookService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  books: Book[] = [];
  form: LoanInput = { userName: '', bookId: '' };
  errorMessage = '';
  saving = false;

  get availableBooks(): Book[] { return this.books.filter((book) => book.available); }
  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.checkConnection());
    this.booksService.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (books) => { this.books = books; },
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
  }
  private checkConnection(): void {
    this.service.list(true).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
  }
  submit(): void {
    this.saving = true;
    this.service.save(this.form).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { void this.router.navigateByUrl('/loans'); },
      error: (error: unknown) => { this.errorMessage = this.message(error); this.saving = false; },
    });
  }
  private message(error: unknown): string { return error instanceof Error ? error.message : 'No se pudo registrar el préstamo.'; }
}
