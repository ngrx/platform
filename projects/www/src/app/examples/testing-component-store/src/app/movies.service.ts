import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Movie } from './movies.model';

@Injectable({ providedIn: 'root' })
export class MoviesService {
  loadMovies(): Observable<Movie[]> {
    throw new Error('Not implemented');
  }
}
