import { Author } from '../../authors/models/author.model';

export interface Book {
  _id: string;
  title: string;
  json: string;
  authorId: string | Author;
  year?: number;
  available: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type BookInput = Omit<Book, '_id' | 'createdAt' | 'updatedAt'>;
