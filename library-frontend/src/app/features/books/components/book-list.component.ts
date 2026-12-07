import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, Subject, Subscription, debounceTime, finalize } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { apiErrorMessage } from '../../../core/api-error-message';
import { Author } from '../../authors/models/author.model';
import { AuthorService } from '../../authors/services/author.service';
import { Book } from '../models/book.model';
import { BookService } from '../services/book.service';

@Component({
  standalone: true,
  selector: 'app-book-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './book-list.component.html',
})
export class BookListComponent implements OnInit {
  private readonly service = inject(BookService);
  private readonly connection = inject(ApiConnectionService);
  private readonly authorsService = inject(AuthorService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerms = new Subject<{ term: string; version: number }>();
  private requestSubscription?: Subscription;
  private searchVersion = 0;
  private pendingOperations = 0;

  readonly books = toSignal(this.service.books$, { initialValue: [] as Book[] });
  readonly authors = toSignal(this.authorsService.authors$, { initialValue: [] as Author[] });
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  searchTerm = '';
  selectedAuthorId = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.reload(true));
    this.searchTerms.pipe(
      debounceTime(300),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(({ term, version }) => {
      if (version === this.searchVersion) this.runRequest(this.service.search(term));
    });
    this.reload();
  }

  reload(forceRefresh = false): void {
    this.load(forceRefresh);
    this.authorsService.list().pipe(
      takeUntilDestroyed(this.destroyRef),
    ).subscribe({
      error: (error: unknown) => this.errorMessage.set(apiErrorMessage(error)),
    });
  }

  load(forceRefresh = false): void {
    if (forceRefresh) this.searchVersion += 1;
    const request = forceRefresh && this.selectedAuthorId
      ? this.service.byAuthor(this.selectedAuthorId)
      : forceRefresh && this.searchTerm.trim()
        ? this.service.search(this.searchTerm)
        : this.service.list(forceRefresh);
    this.runRequest(request);
  }

  search(term: string): void {
    this.searchTerm = term;
    this.selectedAuthorId = '';
    this.searchVersion += 1;
    this.searchTerms.next({ term, version: this.searchVersion });
  }

  filterByAuthor(authorId: string): void {
    this.searchVersion += 1;
    this.selectedAuthorId = authorId;
    this.searchTerm = '';
    this.runRequest(authorId ? this.service.byAuthor(authorId) : this.service.list());
  }

  authorId(book: Book): string {
    return typeof book.authorId === 'string' ? book.authorId : book.authorId.name;
  }

  remove(book: Book): void {
    if (!window.confirm(`¿Eliminar el libro "${book.title}"?`)) return;
    this.searchVersion += 1;
    this.runMutation(this.service.delete(book._id));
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
        this.searchVersion += 1;
        this.refreshCurrentQuery();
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

  private refreshCurrentQuery(): void {
    const request = this.selectedAuthorId
      ? this.service.byAuthor(this.selectedAuthorId)
      : this.searchTerm.trim()
        ? this.service.search(this.searchTerm)
        : this.service.list();
    this.runRequest(request);
  }

}
