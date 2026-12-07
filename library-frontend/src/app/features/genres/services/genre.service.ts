import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, finalize, map, of, shareReplay, tap, throwError } from 'rxjs';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { collectionData, itemData } from '../../../core/api-response.model';
import { Genre, GenreInput } from '../models/genre.model';
import { GenreRepository } from '../repositories/genre.repository';

@Injectable({ providedIn: 'root' })
export class GenreService {
  private readonly repository = inject(GenreRepository);
  private readonly connection = inject(ApiConnectionService);
  private readonly state = new BehaviorSubject<Genre[]>([]);
  private loaded = false;
  private listRequest?: Observable<Genre[]>;
  readonly genres$ = this.state.asObservable();

  list(forceRefresh = false): Observable<Genre[]> {
    if (this.listRequest) return this.listRequest;
    if (this.loaded && !forceRefresh) return of(this.state.value);
    const request = this.connection.track(this.repository.getAll()).pipe(
      map(collectionData),
      tap((genres) => {
        this.state.next(genres);
        this.loaded = true;
      }),
      finalize(() => { this.listRequest = undefined; }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.listRequest = request;
    return request;
  }
  get(id: string): Observable<Genre> { return this.connection.track(this.repository.getById(id)).pipe(map(itemData)); }
  search(term: string): Observable<Genre[]> {
    const value = term.trim();
    return value
      ? this.connection.track(this.repository.search(value)).pipe(map(collectionData), tap((genres) => {
        this.state.next(genres);
        this.loaded = false;
      }))
      : this.list();
  }
  save(input: GenreInput, id?: string): Observable<Genre> {
    if (!input.name.trim() || !input.description.trim() || !input.authorId || !input.bookId) {
      return throwError(() => new Error('Nombre, descripción, autor y libro son obligatorios.'));
    }
    const request = id ? this.repository.update(id, input) : this.repository.create(input);
    return this.connection.track(request).pipe(map(itemData), tap((genre) => this.upsert(genre)));
  }
  delete(id: string): Observable<unknown> {
    return this.connection.track(this.repository.delete(id)).pipe(tap(() => this.state.next(this.state.value.filter((genre) => genre._id !== id))));
  }
  private upsert(genre: Genre): void {
    this.state.next([genre, ...this.state.value.filter((item) => item._id !== genre._id)]);
  }
}
