import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable, Subject, Subscription, debounceTime, finalize } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { apiErrorMessage } from '../../../core/api-error-message';
import { Genre } from '../models/genre.model';
import { GenreService } from '../services/genre.service';

@Component({
  standalone: true,
  selector: 'app-genre-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './genre-list.component.html',
})
export class GenreListComponent implements OnInit {
  private readonly service = inject(GenreService);
  private readonly connection = inject(ApiConnectionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly searchTerms = new Subject<{ term: string; version: number }>();
  private requestSubscription?: Subscription;
  private searchVersion = 0;
  private pendingOperations = 0;

  readonly genres = toSignal(this.service.genres$, { initialValue: [] as Genre[] });
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  searchTerm = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load(true));
    this.searchTerms.pipe(
      debounceTime(300),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(({ term, version }) => {
      if (version === this.searchVersion) this.runRequest(this.service.search(term));
    });
    this.load();
  }

  load(forceRefresh = false): void {
    if (forceRefresh) this.searchVersion += 1;
    const request = forceRefresh && this.searchTerm.trim()
      ? this.service.search(this.searchTerm)
      : this.service.list(forceRefresh);
    this.runRequest(request);
  }

  search(term: string): void {
    this.searchTerm = term;
    this.searchVersion += 1;
    this.searchTerms.next({ term, version: this.searchVersion });
  }

  relation(value: string | { name?: string; title?: string }): string {
    return typeof value === 'string' ? value : value.name ?? value.title ?? 'Relacionado';
  }

  remove(genre: Genre): void {
    if (!window.confirm(`¿Eliminar el género "${genre.name}"?`)) return;
    this.searchVersion += 1;
    this.runMutation(this.service.delete(genre._id));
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
    const request = this.searchTerm.trim()
      ? this.service.search(this.searchTerm)
      : this.service.list();
    this.runRequest(request);
  }

}
