import { Component, Input } from '@angular/core';
import { Subscription } from 'rxjs';
import { ElevatorService } from '../elevator';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-elevator-cabin',
  imports: [CommonModule ,HttpClientModule],
  templateUrl: './elevator-cabin.html',
  styleUrl: './elevator-cabin.scss'
})
export class ElevatorCabin {
currentFloor: number = 1;
  areDoorsOpen: boolean = false;
  private subscriptions: Subscription = new Subscription();
  @Input() public elevatorStatus!: { id: number; currentFloor: number; direction: string };

  // Array para generar los botones de los pisos
  floors = [1, 2, 3, 4, 5];

  // Mapeo del piso a la posición Y (en porcentaje)
  // Ajusta estos valores según la altura de tu "shaft" y "cabin"
  private floorToYPositionMap: { [key: number]: string } = {
    1: '0%',    // Piso 1 abajo
    2: '-50%',  // Piso 2
    3: '-100%',  // Piso 3
    4: '-150%',  // Piso 4
    5: '-200%'  // Piso 5 arriba
  };

  constructor(private elevatorService: ElevatorService,private http: HttpClient) { }

  ngOnInit(): void {
    /*this.subscriptions.add(
      this.elevatorService.currentFloor$.subscribe(floor => {
        this.currentFloor = floor;
      })
    );
    this.subscriptions.add(
      this.elevatorService.areDoorsOpen$.subscribe(isOpen => {
        this.areDoorsOpen = isOpen;
      })
    );*/
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  getCabinPosition(): string {
    // Si la cabina está en el piso 1, su transform es 0%.
    // Si sube al 5, su transform es -100% (se mueve hacia arriba en la pantalla, el eje Y positivo va hacia abajo)
    return this.floorToYPositionMap[this.elevatorStatus.currentFloor] || '0%';
  }

  selectFloor(floor: number) {
    // Evita enviar una solicitud si ya estamos en ese piso
    if (floor === this.elevatorStatus.currentFloor) {
      console.log(`Elevator ${this.elevatorStatus.id} is already on floor ${floor}.`);
      return;
    }

    console.log(`Elevator ${this.elevatorStatus.id} - Requesting floor: ${floor}`);
    this.http.post('http://localhost:3000/elevator/select-floor', {
        elevatorId: this.elevatorStatus.id,
        floor: floor
      })
      .subscribe({
        next: (response) => console.log('Request sent successfully:', response),
        error: (error) => console.error('Error sending request:', error)
      });
  }
}
