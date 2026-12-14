import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { MoviesPageComponent } from './movies-page.component';

@NgModule({
  imports: [BrowserModule],
  declarations: [AppComponent, MoviesPageComponent],
  bootstrap: [AppComponent],
})
export class AppModule {}
