import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Author } from '../../authors/models/author.model';
import { AuthorService } from '../../authors/services/author.service';
import { BookInput } from '../models/book.model';
import { BookService } from '../services/book.service';

@Component({
  standalone: true,
  selector: 'app-book-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './book-form.component.html',
})
export class BookFormComponent implements OnInit {
  private readonly service = inject(BookService);
  private readonly connection = inject(ApiConnectionService);
  private readonly authorsService = inject(AuthorService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  id = '';
  authors: Author[] = [];
  form: BookInput = { title: '', json: '', authorId: '', year: undefined, available: true };
  errorMessage = '';
  saving = false;

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.checkConnection());
    this.authorsService.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (authors) => { this.authors = authors; },
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
    if (this.id) this.service.get(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (book) => { this.form = { title: book.title, json: book.json, authorId: typeof book.authorId === 'string' ? book.authorId : book.authorId._id, year: book.year, available: book.available }; },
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
    this.service.save(this.form, this.id || undefined).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { void this.router.navigateByUrl('/books'); },
      error: (error: unknown) => { this.errorMessage = this.message(error); this.saving = false; },
    });
  }
  private message(error: unknown): string { return error instanceof Error ? error.message : 'No se pudo guardar el libro.'; }
}
