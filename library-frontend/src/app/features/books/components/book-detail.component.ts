import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Book } from '../models/book.model';
import { BookService } from '../services/book.service';

@Component({
  standalone: true,
  selector: 'app-book-detail',
  imports: [RouterLink],
  templateUrl: './book-detail.component.html',
})
export class BookDetailComponent implements OnInit {
  private readonly service = inject(BookService);
  private readonly connection = inject(ApiConnectionService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  book?: Book;
  errorMessage = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.load();
  }
  private load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMessage = 'No se indicó el libro.'; return; }
    this.service.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (book) => { this.book = book; this.errorMessage = ''; },
      error: (error: unknown) => { this.errorMessage = error instanceof Error ? error.message : 'No se encontró el libro.'; },
    });
  }
}
