import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Author } from '../../authors/models/author.model';
import { AuthorService } from '../../authors/services/author.service';
import { Book } from '../../books/models/book.model';
import { BookService } from '../../books/services/book.service';
import { GenreInput } from '../models/genre.model';
import { GenreService } from '../services/genre.service';

@Component({
  standalone: true,
  selector: 'app-genre-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './genre-form.component.html',
})
export class GenreFormComponent implements OnInit {
  private readonly service = inject(GenreService);
  private readonly connection = inject(ApiConnectionService);
  private readonly authorsService = inject(AuthorService);
  private readonly booksService = inject(BookService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  id = '';
  authors: Author[] = [];
  books: Book[] = [];
  form: GenreInput = { name: '', description: '', authorId: '', bookId: '' };
  errorMessage = '';
  saving = false;

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.checkConnection());
    this.authorsService.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (authors) => { this.authors = authors; },
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
    this.booksService.list().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (books) => { this.books = books; },
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
    if (this.id) this.service.get(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (genre) => {
        this.form = {
          name: genre.name,
          description: genre.description,
          authorId: typeof genre.authorId === 'string' ? genre.authorId : genre.authorId._id,
          bookId: typeof genre.bookId === 'string' ? genre.bookId : genre.bookId._id,
        };
      },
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
      next: () => { void this.router.navigateByUrl('/genres'); },
      error: (error: unknown) => { this.errorMessage = this.message(error); this.saving = false; },
    });
  }
  private message(error: unknown): string { return error instanceof Error ? error.message : 'No se pudo guardar el género.'; }
}
