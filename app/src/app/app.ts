import {Component} from '@angular/core';
import {AOC} from './AOC/AOC'

@Component({
  selector: 'app-root',
  imports: [AOC],
  template: `
  <main>
      <header class="brand-name">
        <img class="brand-logo" src="/public/aoc.png" alt="logo" aria-hidden="true" />
      </header>
      <section class="content">
        <app-problem />
      </section>
    </main>
    `
  ,
  styleUrl: './app.css',
})

export class App {
  title = 'Hello';
}
