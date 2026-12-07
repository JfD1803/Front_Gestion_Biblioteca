export interface Author {
  _id: string;
  name: string;
  nationality: string;
  birthYear?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type AuthorInput = Omit<Author, '_id' | 'createdAt' | 'updatedAt'>;
