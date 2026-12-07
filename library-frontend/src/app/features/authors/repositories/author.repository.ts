import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/api-base-url';
import { CollectionResponse, ItemResponse } from '../../../core/api-response.model';
import { Author, AuthorInput } from '../models/author.model';

@Injectable({ providedIn: 'root' })
export class AuthorRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/author`;

  getAll(): Observable<CollectionResponse<Author>> { return this.http.get<CollectionResponse<Author>>(this.url); }
  getById(id: string): Observable<ItemResponse<Author>> { return this.http.get<ItemResponse<Author>>(`${this.url}/${id}`); }
  search(name: string): Observable<CollectionResponse<Author>> {
    return this.http.get<CollectionResponse<Author>>(`${this.url}/search`, { params: new HttpParams().set('name', name) });
  }
  create(input: AuthorInput): Observable<ItemResponse<Author>> { return this.http.post<ItemResponse<Author>>(this.url, input); }
  update(id: string, input: Partial<AuthorInput>): Observable<ItemResponse<Author>> { return this.http.put<ItemResponse<Author>>(`${this.url}/${id}`, input); }
  delete(id: string): Observable<unknown> { return this.http.delete(`${this.url}/${id}`); }
}
