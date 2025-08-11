import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable, Subject, timer } from 'rxjs';
import { take, tap } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class ElevatorService {
  currentFloorSubject = new BehaviorSubject<number>(1);
  currentFloor$: Observable<number> = this.currentFloorSubject.asObservable();

  private isMovingSubject = new BehaviorSubject<boolean>(false);
  isMoving$: Observable<boolean> = this.isMovingSubject.asObservable();

  private areDoorsOpenSubject = new BehaviorSubject<boolean>(false);
  areDoorsOpen$: Observable<boolean> = this.areDoorsOpenSubject.asObservable();

  private destinationQueue: number[] = [];
  private readonly travelTimePerFloorMs = 1000; // 1 segundo por piso
  private readonly doorOperationTimeMs = 800; // 0.8 segundos para abrir/cerrar

  private socket: Socket;
  private elevatorsStatusSubject = new BehaviorSubject<any[]>([]);

  constructor(private ngZone: NgZone) {
    // Inicia el ciclo del ascensor
    this.processQueue();
    this.socket = io('http://localhost:3000');
    
    // Escucha el evento que envía el estado de todos los ascensores
    this.socket.on('elevatorsStatus', (statuses) => {
      this.ngZone.run(() => { 
        this.elevatorsStatusSubject.next(statuses);
      });
    });

    // Escucha el evento que envía una actualización de un solo ascensor
    this.socket.on('elevatorStatusUpdate', (status) => {
      this.ngZone.run(() => {
        // Obtenemos el array actual usando getValue() de forma segura
        const currentStatuses = this.elevatorsStatusSubject.getValue();
        const index = currentStatuses.findIndex(e => e.id === status.id);
        
        if (index !== -1) {
          // Si el ascensor ya existe en el array, lo actualizamos
          currentStatuses[index] = status;
        } else {
          // Si es un nuevo ascensor, lo agregamos
          currentStatuses.push(status);
        }
        
        // Emitimos el array actualizado
        this.elevatorsStatusSubject.next(currentStatuses);
      });
    });
  }

  // Llama al ascensor a un piso o selecciona un piso desde dentro
  callElevator(floor: number): void {
    if (floor < 1 || floor > 5) { // Suponemos 5 pisos
      console.warn(`Piso ${floor} fuera de rango.`);
      return;
    }
    if (!this.destinationQueue.includes(floor)) {
      this.destinationQueue.push(floor);
      this.destinationQueue.sort((a, b) => a - b); // Ordenar para un movimiento más lógico (simple)
      this.processQueue();
    }
  }

  private processQueue(): void {
    if (this.isMovingSubject.getValue() || this.destinationQueue.length === 0) {
      return;
    }

    const nextDestination = this.destinationQueue[0];
    if (nextDestination === this.currentFloorSubject.getValue()) {
      // Ya estamos en el piso de destino, abrimos puertas y quitamos de la cola
      this.openDoors();
      this.destinationQueue.shift(); // Quita el piso actual de la cola
      timer(this.doorOperationTimeMs * 2 + 500).subscribe(() => { // Espera a que se cierren las puertas
        this.processQueue(); // Procesa el siguiente de la cola
      });
      return;
    }

    this.isMovingSubject.next(true);
    this.closeDoors();

    timer(this.doorOperationTimeMs).pipe( // Espera a que las puertas se cierren
      tap(() => {
        const current = this.currentFloorSubject.getValue();
        const direction = nextDestination > current ? 1 : -1;
        const floorsToTravel = Math.abs(nextDestination - current);
        const totalTravelTime = floorsToTravel * this.travelTimePerFloorMs;

        console.log(`Ascensor moviéndose de ${current} a ${nextDestination}.`);

        timer(totalTravelTime).subscribe(() => {
          this.currentFloorSubject.next(nextDestination);
          this.isMovingSubject.next(false);
          this.openDoors();
          this.destinationQueue.shift(); // Quita el piso actual de la cola
          timer(this.doorOperationTimeMs * 2 + 500).subscribe(() => { // Espera a que se cierren las puertas
            this.processQueue(); // Procesa el siguiente de la cola
          });
        });
      })
    ).subscribe();
  }

  private openDoors(): void {
    this.areDoorsOpenSubject.next(true);
    console.log(`Puertas abriéndose en el piso ${this.currentFloorSubject.getValue()}.`);
    timer(this.doorOperationTimeMs).subscribe(() => {
      // Las puertas se mantienen abiertas por un tiempo y luego se cierran automáticamente
      this.closeDoors();
    });
  }

  private closeDoors(): void {
    this.areDoorsOpenSubject.next(false);
    console.log('Puertas cerrándose.');
  }

  getElevatorStatus(): Observable<any> {
    return this.elevatorsStatusSubject.asObservable();
  }
}
