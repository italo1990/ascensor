import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ElevatorApiService {
  private apiUrl = 'http://localhost:3000/elevator';
  
  constructor(private http: HttpClient) { }

  /**
   * Envía una solicitud de ascensor desde un piso específico.
   * @param floor El piso desde donde se hace la solicitud.
   * @param direction La dirección deseada ('up' o 'down').
   */
  requestFloor(floor: number, direction: 'up' | 'down'): Observable<any> {
    return this.http.post(`${this.apiUrl}/request`, { floor, direction });
  }

  /**
   * Envía una solicitud de piso desde el interior de un ascensor.
   * @param elevatorId El ID del ascensor.
   * @param floor El piso de destino.
   */
  selectFloorInElevator(elevatorId: number, floor: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/select-floor`, { elevatorId, floor });
  }  
}
