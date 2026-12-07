import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'books' },
  { path: 'books', loadComponent: () => import('./features/books/components/book-list.component').then((module) => module.BookListComponent) },
  { path: 'books/new', loadComponent: () => import('./features/books/components/book-form.component').then((module) => module.BookFormComponent) },
  { path: 'books/:id/edit', loadComponent: () => import('./features/books/components/book-form.component').then((module) => module.BookFormComponent) },
  { path: 'books/:id', loadComponent: () => import('./features/books/components/book-detail.component').then((module) => module.BookDetailComponent) },
  { path: 'authors', loadComponent: () => import('./features/authors/components/author-list.component').then((module) => module.AuthorListComponent) },
  { path: 'authors/new', loadComponent: () => import('./features/authors/components/author-form.component').then((module) => module.AuthorFormComponent) },
  { path: 'authors/:id/edit', loadComponent: () => import('./features/authors/components/author-form.component').then((module) => module.AuthorFormComponent) },
  { path: 'authors/:id', loadComponent: () => import('./features/authors/components/author-detail.component').then((module) => module.AuthorDetailComponent) },
  { path: 'genres', loadComponent: () => import('./features/genres/components/genre-list.component').then((module) => module.GenreListComponent) },
  { path: 'genres/new', loadComponent: () => import('./features/genres/components/genre-form.component').then((module) => module.GenreFormComponent) },
  { path: 'genres/:id/edit', loadComponent: () => import('./features/genres/components/genre-form.component').then((module) => module.GenreFormComponent) },
  { path: 'genres/:id', loadComponent: () => import('./features/genres/components/genre-detail.component').then((module) => module.GenreDetailComponent) },
  { path: 'loans', loadComponent: () => import('./features/loans/components/loan-list.component').then((module) => module.LoanListComponent) },
  { path: 'loans/new', loadComponent: () => import('./features/loans/components/loan-form.component').then((module) => module.LoanFormComponent) },
  { path: 'loans/:id', loadComponent: () => import('./features/loans/components/loan-detail.component').then((module) => module.LoanDetailComponent) },
  { path: '**', redirectTo: 'books' },
];
