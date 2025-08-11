import { Injectable, NgZone } from '@angular/core';
import { BehaviorSubject, Observable, Subject, timer } from 'rxjs';
import { take, tap } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';

@Injectable({
  providedIn: 'root'
})
export class ElevatorService {
  private socket: Socket;
  private elevatorsStatusSubject = new BehaviorSubject<any[]>([]);

  constructor(private ngZone: NgZone) {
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
        const currentStatuses = this.elevatorsStatusSubject.getValue();
        const index = currentStatuses.findIndex(e => e.id === status.id);
        
        if (index !== -1) {
          currentStatuses[index] = status;
        } else {
          currentStatuses.push(status);
        }
        
        this.elevatorsStatusSubject.next(currentStatuses);
      });
    });
  }

  getElevatorsStatus(): Observable<any[]> {
    return this.elevatorsStatusSubject.asObservable();
  }
}
