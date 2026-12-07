import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Author } from '../models/author.model';
import { AuthorRepository } from '../repositories/author.repository';
import { AuthorService } from './author.service';

describe('AuthorService list cache', () => {
  let getAllCalls: number;
  const author: Author = {
    _id: 'author-1',
    name: 'Ada Lovelace',
    nationality: 'Británica',
  };

  beforeEach(() => {
    getAllCalls = 0;
    TestBed.configureTestingModule({
      providers: [
        AuthorService,
        {
          provide: AuthorRepository,
          useValue: {
            getAll: () => {
              getAllCalls += 1;
              return of([author]);
            },
          },
        },
      ],
    });
  });

  it('reuses the loaded collection when the list is requested again', () => {
    const service = TestBed.inject(AuthorService);

    service.list().subscribe();
    service.list().subscribe();

    expect(getAllCalls).toBe(1);
  });

  it('requests a fresh collection when explicitly refreshed', () => {
    const service = TestBed.inject(AuthorService);

    service.list().subscribe();
    service.list(true).subscribe();

    expect(getAllCalls).toBe(2);
  });
});
