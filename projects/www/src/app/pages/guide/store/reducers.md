# Reducers

Reducers in NgRx are responsible for handling transitions from one state to the next state in your application. Reducer functions handle these transitions by determining which [actions](guide/store/actions) to handle based on the action's type.

## Introduction

Reducers are pure functions in that they produce the same output for a given input. They are without side effects and handle each state transition synchronously. Each reducer function takes the latest `Action` dispatched, the current state, and determines whether to return a newly modified state or the original state. This guide shows you how to write reducer functions, register them in your `Store`, and compose feature states.

## The reducer function

There are a few consistent parts of every piece of state managed by a reducer.

- An interface or type that defines the shape of the state.
- The arguments including the initial state or current state and the current action.
- The functions that handle state changes for their associated action(s).

Below is an example of a set of actions to handle the state of a scoreboard,
and the associated reducer function.

First, define some actions for interacting with a piece of state.

<ngrx-code-example header="scoreboard-page.actions.ts">

```ts
import { createAction, props } from '@ngrx/store';

export const homeScore = createAction('[Scoreboard Page] Home Score');
export const awayScore = createAction('[Scoreboard Page] Away Score');
export const resetScore = createAction(
  '[Scoreboard Page] Score Reset'
);
export const setScores = createAction(
  '[Scoreboard Page] Set Scores',
  props<{ game: Game }>()
);
```

</ngrx-code-example>

Next, create a reducer file that imports the actions and define
a shape for the piece of state.

### Defining the state shape

Each reducer function is a listener of actions. The scoreboard actions defined above describe the possible transitions handled by the reducer. Import multiple sets of actions to handle additional state transitions within a reducer.

<ngrx-code-example header="scoreboard.reducer.ts">

```ts
import { Action, createReducer, on } from '@ngrx/store';
import * as ScoreboardPageActions from '../actions/scoreboard-page.actions';

export interface State {
  home: number;
  away: number;
}
```

</ngrx-code-example>

You define the shape of the state according to what you are capturing, whether it be a single type such as a number, or a more complex object with multiple properties.

### Setting the initial state

The initial state gives the state an initial value, or provides a value if the current state is `undefined`. You set the initial state with defaults for your required state properties.

Create and export a variable to capture the initial state with one or
more default values.

<ngrx-code-example header="scoreboard.reducer.ts">

```ts
export const initialState: State = {
  home: 0,
  away: 0,
};
```

</ngrx-code-example>

The initial values for the `home` and `away` properties of the state are 0.

### Creating the reducer function

The reducer function's responsibility is to handle the state transitions in an immutable way. Create a reducer function that handles the actions for managing the state of the scoreboard using the `createReducer` function.

<ngrx-code-example header="scoreboard.reducer.ts">

```ts
export const scoreboardReducer = createReducer(
  initialState,
  on(ScoreboardPageActions.homeScore, (state) => ({
    ...state,
    home: state.home + 1,
  })),
  on(ScoreboardPageActions.awayScore, (state) => ({
    ...state,
    away: state.away + 1,
  })),
  on(ScoreboardPageActions.resetScore, (state) => ({
    home: 0,
    away: 0,
  })),
  on(ScoreboardPageActions.setScores, (state, { game }) => ({
    home: game.home,
    away: game.away,
  }))
);
```

</ngrx-code-example>

In the example above, the reducer is handling 4 actions: `[Scoreboard Page] Home Score`, `[Scoreboard Page] Away Score`, `[Scoreboard Page] Score Reset` and `[Scoreboard Page] Set Scores`. Each action is strongly-typed. Each action handles the state transition immutably. This means that the state transitions are not modifying the original state, but are returning a new state object using the spread operator. The spread syntax copies the properties from the current state into the object, creating a new reference. This ensures that a new state is produced with each change, preserving the purity of the change. This also promotes referential integrity, guaranteeing that the old reference was discarded when a state change occurred.

<ngrx-docs-alert type="inform">

**Note:** The [spread operator](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax) only does shallow copying and does not handle deeply nested objects. You need to copy each level in the object to ensure immutability. There are libraries that handle deep copying including [lodash](https://lodash.com) and [immer](https://github.com/mweststrate/immer).

</ngrx-docs-alert>

When an action is dispatched, _all registered reducers_ receive the action. Whether they handle the action is determined by the `on` functions that associate one or more actions with a given state change.

<ngrx-docs-alert type="inform">

**Note:** You can also write reducers using switch statements, which was the previously defined way before reducer creators were introduced in NgRx. If you are looking for examples of reducers using switch statements, visit the documentation for [versions 7.x and prior](https://v7.ngrx.io/guide/store/reducers).

</ngrx-docs-alert>

## Registering root state

Register the global `Store` once in your application. For standalone Angular applications, use `provideStore()` in the application configuration and register root state with `provideState()`:

<ngrx-code-example header="app.config.ts">

```ts
import { ApplicationConfig } from '@angular/core';
import { provideStore, provideState } from '@ngrx/store';
import { scoreboardReducer } from './reducers/scoreboard.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore(),
    provideState({ name: 'game', reducer: scoreboardReducer }),
  ],
};
```

</ngrx-code-example>

`provideStore()` registers the global providers, including the `Store` service. `provideState()` registers the reducer and its state key. Keeping these responsibilities separate makes it easier to add feature state later.

### For NgModule-based applications

For applications bootstrapped with `NgModule`, register the root state with `StoreModule.forRoot()`:

<ngrx-code-example header="app.module.ts">

```ts
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { scoreboardReducer } from './reducers/scoreboard.reducer';

@NgModule({
  imports: [StoreModule.forRoot({ game: scoreboardReducer })],
})
export class AppModule {}
```

</ngrx-code-example>

Register root states that need to be available throughout the application immediately.

## Registering feature state

Feature states add keys and values to the global state object. The scoreboard reducer uses the `game` key:

<ngrx-code-example header="scoreboard.reducer.ts">

```ts
export const scoreboardFeatureKey = 'game';
```

</ngrx-code-example>

In standalone applications, register a feature at the route level when it should be loaded with that route:

<ngrx-code-example header="game-routes.ts">

```ts
import { Route } from '@angular/router';
import { provideState } from '@ngrx/store';
import {
  scoreboardFeatureKey,
  scoreboardReducer,
} from './reducers/scoreboard.reducer';

export const routes: Route[] = [
  {
    path: 'scoreboard',
    providers: [
      provideState({
        name: scoreboardFeatureKey,
        reducer: scoreboardReducer,
      }),
    ],
  },
];
```

</ngrx-code-example>

For a feature that should be available as soon as the application starts, add `provideState()` to the application configuration instead:

<ngrx-code-example header="app.config.ts">

```ts
import { ApplicationConfig } from '@angular/core';
import { provideStore, provideState } from '@ngrx/store';
import {
  scoreboardFeatureKey,
  scoreboardReducer,
} from './reducers/scoreboard.reducer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideStore(),
    provideState({
      name: scoreboardFeatureKey,
      reducer: scoreboardReducer,
    }),
  ],
};
```

</ngrx-code-example>

<ngrx-docs-alert type="inform">

**Note:** It is recommended to keep `provideStore()` empty and register feature reducers with `provideState()`.

</ngrx-docs-alert>

It is recommended to abstract a feature key string to prevent hardcoding strings when registering feature state and calling `createFeatureSelector`. Alternatively, use a [Feature Creator](guide/store/feature-creators), which automatically generates selectors for the feature state.

### For NgModule-based applications

For an application using `NgModule`, register an empty root state with `StoreModule.forRoot({})`:

<ngrx-code-example header="app.module.ts">

```ts
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';

@NgModule({
  imports: [StoreModule.forRoot({})],
})
export class AppModule {}
```

</ngrx-code-example>

Register a feature reducer with `StoreModule.forFeature()` in a feature module:

<ngrx-code-example header="scoreboard.module.ts">

```ts
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import {
  scoreboardFeatureKey,
  scoreboardReducer,
} from './reducers/scoreboard.reducer';

@NgModule({
  imports: [StoreModule.forFeature(scoreboardFeatureKey, scoreboardReducer)],
})
export class ScoreboardModule {}
```

</ngrx-code-example>

Import the feature module into the root module to load the feature state eagerly:

<ngrx-code-example header="app.module.ts">

```ts
import { NgModule } from '@angular/core';
import { StoreModule } from '@ngrx/store';
import { ScoreboardModule } from './scoreboard/scoreboard.module';

@NgModule({
  imports: [StoreModule.forRoot({}), ScoreboardModule],
})
export class AppModule {}
```

</ngrx-code-example>

After the feature is loaded, the `game` key becomes a property of the application state:

```json
{
  "game": { "home": 0, "away": 0 }
}
```

Whether feature states are loaded eagerly or lazily depends on the needs of your application. Feature states let you build up the state object over time and through different feature areas.

## Standalone API in module-based apps

If you have a module-based Angular application, you can still use standalone components. NgRx standalone APIs support this workflow as well.

For module-based apps, you have the `StoreModule.forRoot({...})` included in the `imports` array of your `AppModule`, which registers the root store for dependency injection. Standalone components look for a different injection token that can only be provided by the `provideStore({...})` function detailed above. In order to use NgRx in a standalone component, you must first add the `provideStore({...})` function to the `providers` array in your `AppModule` with the same configuration you have inside of your `forRoot({...})`. For module-based apps with standalone components, you will simply have both.

<ngrx-code-example header="app.module.ts">

```ts
import { NgModule } from '@angular/core';
import { StoreModule, provideStore } from '@ngrx/store';
import { scoreboardReducer } from './reducers/scoreboard.reducer';

@NgModule({
  imports: [StoreModule.forRoot({ game: scoreboardReducer })],
  providers: [provideStore({ game: scoreboardReducer })],
})
export class AppModule {}
```

</ngrx-code-example>

Note: Similarly, if you are using effects, you will need to register both `EffectsModule.forRoot([...])` and `provideEffects([...])`. For more info, see [Effects](guide/effects).

## Next Steps

Reducers are only responsible for deciding which state transitions need to occur for a given action.

In an application there is also a need to handle impure actions, such as AJAX requests, in NgRx we call them [Effects](guide/effects).
