import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ControlPanel } from './control-panel/control-panel';
import { ElevatorCabin } from './elevator-cabin/elevator-cabin';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ControlPanel, ElevatorCabin],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('ascensor');
}
