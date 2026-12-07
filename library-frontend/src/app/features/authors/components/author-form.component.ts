import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiConnectionService } from '../../../core/api-connection.service';
import { AuthorInput } from '../models/author.model';
import { AuthorService } from '../services/author.service';

@Component({
  standalone: true,
  selector: 'app-author-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './author-form.component.html',
})
export class AuthorFormComponent implements OnInit {
  private readonly service = inject(AuthorService);
  private readonly connection = inject(ApiConnectionService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  id = '';
  form: AuthorInput = { name: '', nationality: '', birthYear: undefined };
  errorMessage = '';
  saving = false;

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id') ?? '';
    this.connection.retryRequests$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.checkConnection());
    if (this.id) this.loadAuthor();
  }
  private loadAuthor(): void {
    this.service.get(this.id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (author) => { this.form = { name: author.name, nationality: author.nationality, birthYear: author.birthYear }; },
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
  }
  private checkConnection(): void {
    this.service.list(true).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      error: (error: unknown) => { this.errorMessage = this.message(error); },
    });
  }
  submit(): void {
    this.saving = true;
    this.service.save(this.form, this.id || undefined).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => { void this.router.navigateByUrl('/authors'); },
      error: (error: unknown) => { this.errorMessage = this.message(error); this.saving = false; },
    });
  }
  private message(error: unknown): string { return error instanceof Error ? error.message : 'No se pudo guardar el autor.'; }
}
