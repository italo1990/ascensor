import { Component, OnInit } from '@angular/core';
import { ElevatorService } from '../elevator';
import { MatCardModule } from '@angular/material/card';
import { AsyncPipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { ElevatorCabin } from '../elevator-cabin/elevator-cabin';
import { ElevatorApiService } from '../services/elevator-api.service';

@Component({
  selector: 'app-control-panel',
  imports: [MatCardModule, AsyncPipe, CommonModule, ElevatorCabin ],
  providers: [ElevatorService, ElevatorApiService],
  standalone: true,
  templateUrl: './control-panel.html',
  styleUrl: './control-panel.scss'
})
export class ControlPanel implements OnInit {
  floors: number[] = [5, 4, 3, 2, 1]; // Botones para los pisos
  elevatorsStatus$!: Observable<any[]>;
  private pendingRequests: { floor: number; direction: 'up' | 'down' }[] = [];

  constructor(private elevatorService: ElevatorService,private elevatorApiService: ElevatorApiService) {
  }

  ngOnInit(): void {
    // Suscribimos al servicio que emite el estado de todos los ascensores
    this.elevatorsStatus$ = this.elevatorService.getElevatorsStatus()
  }

  requestFloor(floor: number, direction: 'up' | 'down') {
    this.pendingRequests.push({ floor, direction });
    this.elevatorApiService.requestFloor(floor, direction) // Usamos el nuevo servicio
      .subscribe({
        next: () => this.removePendingRequest(floor, direction),
        error: () => this.removePendingRequest(floor, direction)
      });
  }

  requestPending(floor: number, direction: 'up' | 'down'): boolean {
    return this.pendingRequests.some(req => req.floor === floor && req.direction === direction);
  }

  private removePendingRequest(floor: number, direction: 'up' | 'down'): void {
    const index = this.pendingRequests.findIndex(req => req.floor === floor && req.direction === direction);
    if (index > -1) {
      this.pendingRequests.splice(index, 1);
    }
  }
}
