import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Author } from '../models/author.model';
import { AuthorService } from '../services/author.service';

@Component({
  standalone: true,
  selector: 'app-author-detail',
  imports: [RouterLink],
  templateUrl: './author-detail.component.html',
})
export class AuthorDetailComponent implements OnInit {
  private readonly service = inject(AuthorService);
  private readonly connection = inject(ApiConnectionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  author?: Author;
  errorMessage = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.load();
  }
  private load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMessage = 'No se indicó el autor.'; return; }
    this.service.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (author) => { this.author = author; this.errorMessage = ''; },
      error: (error: unknown) => { this.errorMessage = error instanceof Error ? error.message : 'No se encontró el autor.'; },
    });
  }
}
