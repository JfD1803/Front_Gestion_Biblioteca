import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/api-base-url';
import { CollectionResponse, ItemResponse } from '../../../core/api-response.model';
import { Genre, GenreInput } from '../models/genre.model';

@Injectable({ providedIn: 'root' })
export class GenreRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/genre`;

  getAll(): Observable<CollectionResponse<Genre>> { return this.http.get<CollectionResponse<Genre>>(this.url); }
  getById(id: string): Observable<ItemResponse<Genre>> { return this.http.get<ItemResponse<Genre>>(`${this.url}/${id}`); }
  search(name: string): Observable<CollectionResponse<Genre>> {
    return this.http.get<CollectionResponse<Genre>>(`${this.url}/search`, { params: new HttpParams().set('name', name) });
  }
  create(input: GenreInput): Observable<ItemResponse<Genre>> { return this.http.post<ItemResponse<Genre>>(this.url, input); }
  update(id: string, input: Partial<GenreInput>): Observable<ItemResponse<Genre>> { return this.http.put<ItemResponse<Genre>>(`${this.url}/${id}`, input); }
  delete(id: string): Observable<unknown> { return this.http.delete(`${this.url}/${id}`); }
}
