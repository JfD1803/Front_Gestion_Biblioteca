import { Author } from '../../authors/models/author.model';
import { Book } from '../../books/models/book.model';

export interface Genre {
  _id: string;
  name: string;
  description: string;
  authorId: string | Author;
  bookId: string | Book;
  createdAt?: string;
  updatedAt?: string;
}

export type GenreInput = Omit<Genre, '_id' | 'createdAt' | 'updatedAt'>;
