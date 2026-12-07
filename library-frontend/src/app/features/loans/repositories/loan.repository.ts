import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/api-base-url';
import { CollectionResponse, ItemResponse } from '../../../core/api-response.model';
import { Loan, LoanInput } from '../models/loan.model';

@Injectable({ providedIn: 'root' })
export class LoanRepository {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_BASE_URL}/loan`;

  getAll(): Observable<CollectionResponse<Loan>> { return this.http.get<CollectionResponse<Loan>>(this.url); }
  getById(id: string): Observable<ItemResponse<Loan>> { return this.http.get<ItemResponse<Loan>>(`${this.url}/${id}`); }
  create(input: LoanInput): Observable<ItemResponse<Loan>> { return this.http.post<ItemResponse<Loan>>(this.url, input); }
  returnLoan(id: string): Observable<ItemResponse<Loan>> { return this.http.put<ItemResponse<Loan>>(`${this.url}/${id}/return`, {}); }
  delete(id: string): Observable<unknown> { return this.http.delete(`${this.url}/${id}`); }
}
