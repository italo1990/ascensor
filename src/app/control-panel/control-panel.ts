import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ElevatorService } from '../elevator';
import { MatCardModule } from '@angular/material/card';
import { AsyncPipe } from '@angular/common';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ElevatorCabin } from '../elevator-cabin/elevator-cabin';

@Component({
  selector: 'app-control-panel',
  imports: [MatCardModule, AsyncPipe, CommonModule, HttpClientModule, ElevatorCabin ],
  templateUrl: './control-panel.html',
  styleUrl: './control-panel.scss'
})
export class ControlPanel implements OnInit {
  floors: number[] = [5, 4, 3, 2, 1]; // Botones para los pisos
  currentFloor$: any;
  isMoving$: any;
  areDoorsOpen$: any;

  elevatorStatus: any = {
    currentFloor: 0,
    direction: 'idle',
    destinationQueue: []
  };
  elevatorStatus$!: Observable<any>;
  private pendingRequests: { floor: number; direction: 'up' | 'down' }[] = [];

  constructor(private elevatorService: ElevatorService, private cd: ChangeDetectorRef, private http: HttpClient) {
    this.currentFloor$ = this.elevatorService.currentFloor$;
    this.isMoving$ = this.elevatorService.isMoving$;
    this.areDoorsOpen$ = this.elevatorService.areDoorsOpen$;
  }

  callElevator(floor: number): void {
    this.elevatorService.callElevator(floor);
  }

  ngOnInit(): void {
    this.elevatorStatus$ = this.elevatorService.getElevatorStatus();
    this.elevatorService.getElevatorStatus().subscribe(status => {
      if(status && status.length > 0){
        this.elevatorStatus = status;
        console.log(this.elevatorStatus);
        this.elevatorService.callElevator(status[0].currentFloor);
        console.log(status);
      }
      console.log('New status received:', status);
      this.cd.detectChanges();
    });
  }

  requestFloor(floor: number, direction: 'up' | 'down') {
    this.pendingRequests.push({ floor, direction });
     this.http.post('http://localhost:3000/elevator/request', { floor, direction })
      .subscribe({
        next: (response) => {
          console.log('Request sent successfully:', response);
          this.removePendingRequest(floor, direction);
        },
        error: (error) => {
          console.error('Error sending request:', error);
          this.removePendingRequest(floor, direction);
        }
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
