import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { collectionData, itemData } from '../../../core/api-response.model';
import { Author, AuthorInput } from '../models/author.model';
import { AuthorRepository } from '../repositories/author.repository';

@Injectable({ providedIn: 'root' })
export class AuthorService {
  private readonly repository = inject(AuthorRepository);
  private readonly connection = inject(ApiConnectionService);
  private readonly state = new BehaviorSubject<Author[]>([]);
  private loaded = false;
  private listRequest?: Observable<Author[]>;
  readonly authors$ = this.state.asObservable();

  list(forceRefresh = false): Observable<Author[]> {
    if (this.listRequest) return this.listRequest;
    if (this.loaded && !forceRefresh) return of(this.state.value);
    const request = this.connection.track(this.repository.getAll()).pipe(
      map(collectionData),
      tap((authors) => {
        this.state.next(authors);
        this.loaded = true;
      }),
      finalize(() => { this.listRequest = undefined; }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.listRequest = request;
    return request;
  }
  get(id: string): Observable<Author> { return this.connection.track(this.repository.getById(id)).pipe(map(itemData)); }
  search(term: string): Observable<Author[]> {
    const value = term.trim();
    return value
      ? this.connection.track(this.repository.search(value)).pipe(map(collectionData), tap((authors) => {
        this.state.next(authors);
        this.loaded = false;
      }))
      : this.list();
  }
  save(input: AuthorInput, id?: string): Observable<Author> {
    if (!input.name.trim() || !input.nationality.trim()) return throwError(() => new Error('El nombre y la nacionalidad son obligatorios.'));
    const request = id ? this.repository.update(id, input) : this.repository.create(input);
    return this.connection.track(request).pipe(map(itemData), tap((author) => this.upsert(author)));
  }
  delete(id: string): Observable<unknown> {
    return this.connection.track(this.repository.delete(id)).pipe(tap(() => this.state.next(this.state.value.filter((author) => author._id !== id))));
  }
  private upsert(author: Author): void {
    this.state.next([author, ...this.state.value.filter((item) => item._id !== author._id)]);
  }
}
