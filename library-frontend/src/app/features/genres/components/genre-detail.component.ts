import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { Genre } from '../models/genre.model';
import { GenreService } from '../services/genre.service';

@Component({
  standalone: true,
  selector: 'app-genre-detail',
  imports: [RouterLink],
  templateUrl: './genre-detail.component.html',
})
export class GenreDetailComponent implements OnInit {
  private readonly service = inject(GenreService);
  private readonly connection = inject(ApiConnectionService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  genre?: Genre;
  errorMessage = '';

  ngOnInit(): void {
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.load());
    this.load();
  }
  private load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.errorMessage = 'No se indicó el género.'; return; }
    this.service.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (genre) => { this.genre = genre; this.errorMessage = ''; },
      error: (error: unknown) => { this.errorMessage = error instanceof Error ? error.message : 'No se encontró el género.'; },
    });
  }
  relation(value: string | { name?: string; title?: string }): string {
    return typeof value === 'string' ? value : value.name ?? value.title ?? 'Relacionado';
  }
}
