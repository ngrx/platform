import { Injectable } from '@angular/core';
import { ComponentStore } from '@ngrx/component-store';
import { tapResponse } from '@ngrx/operators';
import { Observable, switchMap } from 'rxjs';
import { Movie, MoviesState } from './movies.model';
import { MoviesService } from './movies.service';

@Injectable()
export class MoviesStore extends ComponentStore<MoviesState> {
  readonly movies$ = this.select((state) => state.movies);

  readonly debouncedMovieCount$ = this.select((state) => state.movies.length, {
    debounce: true,
  });

  constructor(private readonly moviesService: MoviesService) {
    super({ movies: [] });
  }

  readonly addMovie = this.updater((state, movie: Movie) => ({
    movies: [...state.movies, movie],
  }));

  readonly loadMovies = this.effect((trigger$) =>
    trigger$.pipe(
      switchMap(() =>
        this.moviesService.loadMovies().pipe(
          tapResponse({
            next: (movies) => this.patchState({ movies }),
            error: () => this.patchState({ movies: [] }),
          })
        )
      )
    )
  );
}
