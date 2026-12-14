import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MoviesPageComponent } from './movies-page.component';
import { MoviesStore } from './movies.store';

describe('MoviesPageComponent', () => {
  let fixture: ComponentFixture<MoviesPageComponent>;
  let mockMoviesStore: jasmine.SpyObj<MoviesStore>;

  beforeEach(async () => {
    mockMoviesStore = jasmine.createSpyObj<MoviesStore>('MoviesStore', [
      'addMovie',
    ]);

    await TestBed.configureTestingModule({
      declarations: [MoviesPageComponent],
    }).compileComponents();

    //#docregion overrideProvider
    TestBed.overrideProvider(MoviesStore, { useValue: mockMoviesStore });
    //#enddocregion overrideProvider

    fixture = TestBed.createComponent(MoviesPageComponent);
    fixture.detectChanges();
  });

  //#docregion componentTest
  it('calls addMovie when the button is clicked', () => {
    fixture.debugElement.query(By.css('button')).nativeElement.click();

    expect(mockMoviesStore.addMovie).toHaveBeenCalledWith({
      id: 'generated',
      name: 'New Movie',
    });
  });
  //#enddocregion componentTest
});
