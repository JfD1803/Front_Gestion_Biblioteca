import { Book } from '../../books/models/book.model';

export interface Loan {
  _id: string;
  bookId: string | Book;
  userName: string;
  loanDate: string;
  returnDate?: string;
  returned: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type LoanInput = Pick<Loan, 'bookId' | 'userName'>;
