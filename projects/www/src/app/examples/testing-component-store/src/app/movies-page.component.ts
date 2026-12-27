import { Component } from '@angular/core';
import { MoviesStore } from './movies.store';

@Component({
  selector: 'app-movies-page',
  template: ` <button type="button" (click)="add('New Movie')">Add</button> `,
  providers: [MoviesStore],
})
export class MoviesPageComponent {
  constructor(private readonly moviesStore: MoviesStore) {}

  add(name: string) {
    this.moviesStore.addMovie({ id: 'generated', name });
  }
}
