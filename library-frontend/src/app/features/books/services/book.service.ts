import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { collectionData, itemData } from '../../../core/api-response.model';
import { Book, BookInput } from '../models/book.model';
import { BookRepository } from '../repositories/book.repository';

@Injectable({ providedIn: 'root' })
export class BookService {
  private readonly repository = inject(BookRepository);
  private readonly connection = inject(ApiConnectionService);
  private readonly state = new BehaviorSubject<Book[]>([]);
  private loaded = false;
  private listRequest?: Observable<Book[]>;
  readonly books$ = this.state.asObservable();

  list(forceRefresh = false): Observable<Book[]> {
    if (this.listRequest) return this.listRequest;
    if (this.loaded && !forceRefresh) return of(this.state.value);
    const request = this.connection.track(this.repository.getAll()).pipe(
      map(collectionData),
      tap((books) => {
        this.state.next(books);
        this.loaded = true;
      }),
      finalize(() => { this.listRequest = undefined; }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.listRequest = request;
    return request;
  }
  get(id: string): Observable<Book> { return this.connection.track(this.repository.getById(id)).pipe(map(itemData)); }
  search(term: string): Observable<Book[]> {
    const value = term.trim();
    return value
      ? this.connection.track(this.repository.search(value)).pipe(map(collectionData), tap((books) => {
        this.state.next(books);
        this.loaded = false;
      }))
      : this.list();
  }
  byAuthor(authorId: string): Observable<Book[]> {
    if (!authorId.trim()) return throwError(() => new Error('Selecciona un autor para filtrar los libros.'));
    return this.connection.track(this.repository.getByAuthor(authorId)).pipe(
      map(collectionData),
      tap((books) => {
        this.state.next(books);
        this.loaded = false;
      }),
    );
  }
  save(input: BookInput, id?: string): Observable<Book> {
    if (!input.title.trim() || !input.json.trim() || !input.authorId) return throwError(() => new Error('Título, descripción y autor son obligatorios.'));
    const request = id ? this.repository.update(id, input) : this.repository.create(input);
    return this.connection.track(request).pipe(map(itemData), tap((book) => this.upsert(book)));
  }
  delete(id: string): Observable<unknown> {
    return this.connection.track(this.repository.delete(id)).pipe(tap(() => this.state.next(this.state.value.filter((book) => book._id !== id))));
  }
  private upsert(book: Book): void {
    this.state.next([book, ...this.state.value.filter((item) => item._id !== book._id)]);
  }
}
