import { flushMicrotasks } from '@angular/core/testing';
import { TestScheduler } from 'rxjs/testing';
import { MoviesStore } from './movies.store';
import { MoviesService } from './movies.service';
import { Movie } from './movies.model';

describe('MoviesStore', () => {
  let moviesService: jasmine.SpyObj<MoviesService>;
  let store: MoviesStore;
  let testScheduler: TestScheduler;

  beforeEach(() => {
    moviesService = jasmine.createSpyObj<MoviesService>('MoviesService', [
      'loadMovies',
    ]);
    store = new MoviesStore(moviesService);
    testScheduler = new TestScheduler((actual, expected) => {
      expect(actual).toEqual(expected);
    });
  });

  //#docregion updatersSelectors
  it('adds a movie with the addMovie updater', () => {
    const movie: Movie = { id: '1', name: 'First' };

    store.addMovie(movie);

    testScheduler.run(({ expectObservable }) => {
      expectObservable(store.movies$).toBe('a', {
        a: [movie],
      });
    });
  });
  //#enddocregion updatersSelectors

  //#docregion debounceSelector
  it('emits debounced selector values after microtasks are flushed', () => {
    const emissions: number[] = [];

    store.debouncedMovieCount$.subscribe((count) => emissions.push(count));

    store.addMovie({ id: '1', name: 'First' });
    store.addMovie({ id: '2', name: 'Second' });

    expect(emissions).toEqual([]);

    flushMicrotasks();

    expect(emissions).toEqual([2]);
  });
  //#enddocregion debounceSelector

  //#docregion effect
  it('loads movies through the loadMovies effect', () => {
    const movies: Movie[] = [{ id: '1', name: 'Loaded' }];

    testScheduler.run(({ cold, expectObservable }) => {
      moviesService.loadMovies.and.returnValue(cold('--a|', { a: movies }));

      store.loadMovies();

      expectObservable(store.movies$).toBe('a--b', { a: [], b: movies });
    });
  });
  //#enddocregion effect
});
