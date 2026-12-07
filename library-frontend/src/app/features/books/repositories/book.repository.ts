import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/api-base-url';
import { CollectionResponse, ItemResponse } from '../../../core/api-response.model';
import { Book, BookInput } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class BookRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/book`;

  getAll(): Observable<CollectionResponse<Book>> { return this.http.get<CollectionResponse<Book>>(this.url); }
  getById(id: string): Observable<ItemResponse<Book>> { return this.http.get<ItemResponse<Book>>(`${this.url}/${id}`); }
  search(title: string): Observable<CollectionResponse<Book>> {
    return this.http.get<CollectionResponse<Book>>(`${this.url}/search`, { params: new HttpParams().set('title', title) });
  }
  getByAuthor(authorId: string): Observable<CollectionResponse<Book>> { return this.http.get<CollectionResponse<Book>>(`${this.url}/author/${authorId}`); }
  create(input: BookInput): Observable<ItemResponse<Book>> { return this.http.post<ItemResponse<Book>>(this.url, input); }
  update(id: string, input: Partial<BookInput>): Observable<ItemResponse<Book>> { return this.http.put<ItemResponse<Book>>(`${this.url}/${id}`, input); }
  delete(id: string): Observable<unknown> { return this.http.delete(`${this.url}/${id}`); }
}
