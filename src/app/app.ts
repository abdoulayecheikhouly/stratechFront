import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UpdateNotifier } from './core/services/update-notifier';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    inject(UpdateNotifier).watch();
  }
}
