# Testing

ComponentStore has no separate testing package. Unit tests typically construct the store directly; component tests replace a store that is registered on the component with `TestBed.overrideProvider`.

### Testing updaters and selectors

Create an instance of the store and use `setState` to arrange state. Assert on selector observables with the RxJS `TestScheduler` or subscribe and check emitted values.

<ngrx-code-example header="movies.store.spec.ts" path="testing-component-store/src/app/movies.store.spec.ts" region="updatersSelectors">

</ngrx-code-example>

### Testing selectors with `{ debounce: true }`

Debounced selectors emit after the current microtask queue is flushed. Use `flushMicrotasks` from `@angular/core/testing` before asserting emissions.

<ngrx-code-example header="movies.store.spec.ts" path="testing-component-store/src/app/movies.store.spec.ts" region="debounceSelector">

</ngrx-code-example>

### Testing effects

Mock dependencies, trigger the effect, and use a marble diagram with `TestScheduler` to assert how selectors change over time.

<ngrx-code-example header="movies.store.spec.ts" path="testing-component-store/src/app/movies.store.spec.ts" region="effect">

</ngrx-code-example>

### Mocking ComponentStore in component tests

When a ComponentStore is listed in a component's `providers` array, registering a mock in `TestBed.configureTestingModule` does not replace that instance. Call `TestBed.overrideProvider` after configuration instead.

<ngrx-code-example header="movies-page.component.spec.ts" path="testing-component-store/src/app/movies-page.component.spec.ts" region="overrideProvider">

</ngrx-code-example>

<ngrx-code-example header="movies-page.component.spec.ts" path="testing-component-store/src/app/movies-page.component.spec.ts" region="componentTest">

</ngrx-code-example>
